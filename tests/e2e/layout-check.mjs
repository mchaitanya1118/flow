// Headless-Chrome layout checks for the web app.
// Usage: BASE_URL=http://localhost:3000 node e2e/layout-check.mjs
import puppeteer from 'puppeteer-core';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const ALL = [360, 390, 768, 1440];

export const checks = [
  {
    name: 'no-overflow',
    widths: ALL,
    path: '/',
    run: async (page) => {
      const r = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
      }));
      return r.sw <= r.iw ? null : `documentElement.scrollWidth ${r.sw} > innerWidth ${r.iw}`;
    },
  },
  {
    name: 'body-scroll',
    widths: [360],
    path: '/',
    run: async (page) => {
      const r = await page.evaluate(() => {
        // Measure real content width, ignoring any overflow clipping safety net.
        let max = 0;
        for (const el of document.body.querySelectorAll('*')) {
          const s = getComputedStyle(el);
          if (s.position === 'fixed' || s.display === 'none') continue;
          // Skip descendants of intentionally horizontally-scrollable/clipped containers.
          let p = el.parentElement;
          let clipped = false;
          while (p && p !== document.body) {
            const ps = getComputedStyle(p);
            if (['auto', 'scroll', 'hidden', 'clip'].includes(ps.overflowX)) { clipped = true; break; }
            p = p.parentElement;
          }
          if (clipped) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.right > max) max = rect.right;
        }
        return { max: Math.round(max), iw: window.innerWidth };
      });
      return r.max <= r.iw + 1 ? null : `content extends to ${r.max}px > ${r.iw}px`;
    },
  },
  {
    name: 'has-h1',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const n = await page.$$eval('h1', (els) => els.length);
      return n === 1 ? null : `expected 1 h1, found ${n}`;
    },
  },
  {
    name: 'has-search',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const el = await page.$('[data-testid="hero-search-submit"]');
      return el ? null : 'missing [data-testid="hero-search-submit"]';
    },
  },
  {
    name: 'smoke',
    widths: [1440],
    path: '/about',
    run: async () => null,
  },
  {
    name: 'smoke',
    widths: [1440],
    path: '/search',
    run: async () => null,
  },
];

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const failures = [];
  try {
    for (const check of checks) {
      for (const width of check.widths) {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.setViewport({ width, height: 900 });
        let reason = null;
        try {
          const res = await page.goto(BASE_URL + check.path, { waitUntil: 'networkidle2', timeout: 60000 });
          if (!res || res.status() !== 200) reason = `status ${res && res.status()}`;
          else {
            await new Promise((r) => setTimeout(r, 500));
            reason = await check.run(page);
            if (!reason && errors.length) reason = `pageerror: ${errors[0]}`;
          }
        } catch (e) {
          reason = `exception: ${e.message}`;
        }
        const tag = `${check.name} ${width} ${check.path}`;
        if (reason) { failures.push(tag); console.log(`FAIL ${tag} ${reason}`); }
        else console.log(`PASS ${tag}`);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(failures.length ? `${failures.length} failing check(s)` : 'all layout checks passed');
  process.exit(failures.length ? 1 : 0);
}

main();
