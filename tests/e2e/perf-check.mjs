// Cold-load performance of the homepage on an emulated mid-range phone over slow 4G
// (Lighthouse mobile defaults: 150ms RTT, 1.6 Mbps down, 4x CPU slowdown).
// Usage: BASE_URL=http://localhost:3100 node e2e/perf-check.mjs   (run against `next start`, not `next dev`)
import puppeteer from 'puppeteer-core';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3100';
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PATH = process.env.PAGE || '/';

// Budgets: web.dev "good" thresholds; bytesKB = everything fetched before the load event
// (the hero video is deliberately started after load, so it is reported but not budgeted).
const BUDGET = { lcp: 2500, fcp: 1800, cls: 0.1, tbt: 200, bytesKB: 800 };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
const cdp = await page.target().createCDPSession();
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
});
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

const requests = new Map();
cdp.on('Network.responseReceived', (e) =>
  requests.set(e.requestId, { url: e.response.url, type: e.type, bytes: 0 }));
// Bytes on the wire (compressed). Final count on completion; running count while in flight.
cdp.on('Network.dataReceived', (e) => {
  const r = requests.get(e.requestId);
  if (r && !r.done) r.bytes += e.encodedDataLength;
});
cdp.on('Network.loadingFinished', (e) => {
  const r = requests.get(e.requestId);
  if (r) Object.assign(r, { bytes: e.encodedDataLength, done: true });
});

await page.evaluateOnNewDocument(() => {
  window.__perf = { lcp: 0, cls: 0, tbt: 0 };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__perf.lcp = e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__perf.tbt += Math.max(0, e.duration - 50);
  }).observe({ type: 'longtask', buffered: true });
});

const t0 = Date.now();
await page.goto(BASE_URL + PATH, { waitUntil: 'load', timeout: 120000 }).catch(() => {});
const loadMs = Date.now() - t0;
let bytesAtLoad = 0;
for (const r of requests.values()) bytesAtLoad += r.bytes;
await new Promise((r) => setTimeout(r, Math.max(0, 8000 - loadMs)));

const m = await page.evaluate(() => ({
  ...window.__perf,
  fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
  lcpEl: (() => {
    const e = performance.getEntriesByType('largest-contentful-paint').pop();
    return e?.element ? `${e.element.tagName.toLowerCase()} ${e.url || ''}`.trim().slice(0, 90) : '';
  })(),
}));
await browser.close();

const byType = {};
let total = 0;
for (const r of requests.values()) {
  byType[r.type] = (byType[r.type] || 0) + r.bytes;
  total += r.bytes;
}
const top = [...requests.values()].sort((a, b) => b.bytes - a.bytes).slice(0, 6);

const kb = (b) => `${Math.round(b / 1024)} KB`;
const rows = [
  ['FCP', `${Math.round(m.fcp)} ms`, m.fcp <= BUDGET.fcp],
  ['LCP', `${Math.round(m.lcp)} ms  (${m.lcpEl})`, m.lcp <= BUDGET.lcp],
  ['CLS', m.cls.toFixed(3), m.cls <= BUDGET.cls],
  ['TBT', `${Math.round(m.tbt)} ms`, m.tbt <= BUDGET.tbt],
  ['Load', `${loadMs} ms, ${kb(bytesAtLoad)} before load`, bytesAtLoad / 1024 <= BUDGET.bytesKB],
  ['Bytes (8s)', `${kb(total)} in ${requests.size} requests (incl. deferred video)`, true],
];
for (const [k, v, ok] of rows) console.log(`${ok ? 'PASS' : 'FAIL'} ${k.padEnd(10)} ${v}`);
console.log('by type:', Object.entries(byType).map(([t, b]) => `${t} ${kb(b)}`).join(', '));
console.log('largest:');
for (const r of top) console.log(`  ${kb(r.bytes).padStart(8)}  ${r.url.slice(0, 110)}`);
process.exit(rows.every((r) => r[2]) ? 0 : 1);
