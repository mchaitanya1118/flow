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
    widths: [360, 390, 768],
    path: '/',
    run: async (page) => {
      // Any visible text or control that extends past the viewport edge, even if a parent
      // clips it with overflow:hidden (that is still cut-off content for the user).
      // Skips intentionally scrollable rows (overflow-x auto/scroll), marquees, fixed and aria-hidden elements.
      const r = await page.evaluate(() => {
        const iw = window.innerWidth;
        const bad = [];
        const isSkipped = (el) => {
          for (let p = el; p && p !== document.body; p = p.parentElement) {
            const ps = getComputedStyle(p);
            if (['auto', 'scroll'].includes(ps.overflowX)) return true;
            if (ps.position === 'fixed') return true;
            if (p.getAttribute('aria-hidden') === 'true') return true;
            if (p.classList.contains('animate-marquee')) return true;
            if (ps.display === 'none' || ps.visibility === 'hidden') return true;
          }
          return false;
        };
        for (const el of document.body.querySelectorAll('*')) {
          const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          const isControl = ['BUTTON', 'INPUT', 'SELECT', 'A'].includes(el.tagName);
          if (!hasText && !isControl) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (rect.right <= iw + 1 && rect.left >= -1) continue;
          if (isSkipped(el)) continue;
          bad.push(`${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 30)}" [${Math.round(rect.left)},${Math.round(rect.right)}]`);
        }
        return bad;
      });
      return r.length ? `${r.length} element(s) past viewport, e.g. ${r.slice(0, 3).join('; ')}` : null;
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
    name: 'city-switch',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const sw = await page.$('[data-testid="city-switch"]');
      if (!sw) return 'missing [data-testid="city-switch"]';
      const clicked = await page.evaluate(() => {
        const btn = [...document.querySelectorAll('[data-testid="city-switch"] button')].find((b) =>
          b.textContent.includes('Bengaluru'));
        if (!btn) return false;
        btn.click();
        return true;
      });
      if (!clicked) return 'no Bengaluru button in city switch';
      await new Promise((r) => setTimeout(r, 400));
      const val = await page.$eval('[data-testid="hero-search-location"]', (i) => i.value + ' ' + i.placeholder)
        .catch(() => null);
      await page.evaluate(() => localStorage.removeItem('estateflow_city'));
      if (val === null) return 'missing [data-testid="hero-search-location"]';
      return val.includes('Bengaluru') ? null : `location input did not switch: "${val}"`;
    },
  },
  {
    name: 'listing-card',
    widths: [360, 1440],
    path: '/',
    run: async (page) => {
      const r = await page.$$eval('[data-testid="listing-card"]', (cards) =>
        cards.map((c) => ({ sw: c.scrollWidth, cw: c.clientWidth, badges: c.querySelectorAll('[data-badge]').length })));
      if (r.length < 3) return `expected >= 3 listing cards, found ${r.length}`;
      const wide = r.filter((c) => c.sw > c.cw + 1).length;
      if (wide) return `${wide} card(s) overflow horizontally`;
      const many = r.filter((c) => c.badges > 1).length;
      return many ? `${many} card(s) have more than one photo badge` : null;
    },
  },
  {
    name: 'city-video',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const heroSrc = () =>
        page.$eval('[data-testid="hero-video"]', (v) => v.getAttribute('src')).catch(() => null);
      // The video is deferred until after load + idle; wait for it to mount.
      await page.waitForSelector('[data-testid="hero-video"][src]', { timeout: 10000 }).catch(() => {});
      const before = await heroSrc();
      if (!before) return 'missing [data-testid="hero-video"] with a src';
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('[data-testid="city-switch"] button')].find((b) =>
          b.textContent.includes('Bengaluru'));
        btn && btn.click();
      });
      await new Promise((r) => setTimeout(r, 2500));
      const after = await heroSrc();
      const res = await fetch(new URL('/video/hero-bengaluru.mp4', page.url()), { method: 'HEAD' });
      const hasBengaluruFile = res.ok && (res.headers.get('content-type') || '').includes('video');
      await page.evaluate(() => localStorage.removeItem('estateflow_city'));
      if (hasBengaluruFile) {
        return after && after.includes('bengaluru') ? null : `expected Bengaluru video, got "${after}"`;
      }
      // No Bengaluru file yet: must fall back to the Hyderabad video, never a broken/blank hero.
      return after === before ? null : `expected fallback to "${before}", got "${after}"`;
    },
  },
  {
    name: 'nav-desktop',
    widths: [1024, 1180, 1280, 1440],
    path: '/',
    run: async (page) => {
      // Header row must not wrap, and its visible items must not overlap each other.
      const r = await page.evaluate(() => {
        const row = document.querySelector('header > div');
        const kids = [...row.children].filter((k) => getComputedStyle(k).display !== 'none');
        const rects = kids.map((k) => k.getBoundingClientRect());
        const overlaps = rects.some((a, i) => rects.slice(i + 1).some((b) => a.right > b.left + 1));
        const tall = [...row.querySelectorAll('a, button')].some(
          (el) => el.offsetParent && el.getBoundingClientRect().height > 48);
        return { overlaps, tall, h: Math.round(row.getBoundingClientRect().height) };
      });
      if (r.overlaps) return 'header items overlap';
      if (r.tall) return 'a header link/button wrapped onto two lines';
      // Tools mega menu (desktop only) must fit inside the viewport.
      const tools = [];
      for (const btn of await page.$$('header nav button[aria-expanded]')) {
        if (await btn.evaluate((el) => !!el.offsetParent)) tools.push(btn);
      }
      if (tools.length) {
        await tools[0].click();
        await new Promise((res) => setTimeout(res, 300));
        const box = await page.evaluate(() => {
          const m = document.querySelector('header nav button[aria-expanded="true"] + div');
          if (!m) return null;
          const b = m.getBoundingClientRect();
          return { l: Math.round(b.left), r: Math.round(b.right), iw: window.innerWidth };
        });
        if (box && (box.l < 0 || box.r > box.iw)) return `Tools menu spans ${box.l}..${box.r} in ${box.iw}px`;
      }
      return null;
    },
  },
  {
    name: 'hero-tab-badge',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      // The "Free" badge on the Post property tab must not be clipped by the scrolling tab row.
      const r = await page.evaluate(() => {
        const badge = document.querySelector('[data-testid="hero-tab-badge"]');
        if (!badge) return 'missing';
        const b = badge.getBoundingClientRect();
        for (let p = badge.parentElement; p && p !== document.body; p = p.parentElement) {
          const cs = getComputedStyle(p);
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
            const c = p.getBoundingClientRect();
            if (b.top < c.top - 0.5 || b.bottom > c.bottom + 0.5) return `clipped: badge ${Math.round(b.top)}..${Math.round(b.bottom)}, container ${Math.round(c.top)}..${Math.round(c.bottom)}`;
          }
        }
        return null;
      });
      return r === 'missing' ? 'missing [data-testid="hero-tab-badge"]' : r;
    },
  },
  {
    name: 'brand-logo',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const r = await page.evaluate(async () => {
        for (const where of ['header', 'footer']) {
          const m = document.querySelector(`${where} [data-testid="brand-mark"]`);
          if (!m || m.tagName.toLowerCase() !== 'svg') return `no vector brand mark in ${where}`;
          if (m.closest('[class*="bg-white"]') || getComputedStyle(m).backgroundColor !== 'rgba(0, 0, 0, 0)') return `${where} mark sits on a tile instead of the page`;
          const b = m.getBoundingClientRect();
          if (b.width < 28 || b.width > 48) return `${where} mark is ${Math.round(b.width)}px wide`;
        }
        const icon = document.querySelector('link[rel="icon"]');
        if (!icon) return 'no favicon link';
        const res = await fetch(icon.href);
        if (!res.ok) return `favicon ${icon.getAttribute('href')} -> ${res.status}`;
        return null;
      });
      return r;
    },
  },
  {
    name: 'nav-menu',
    widths: [390],
    path: '/',
    run: async (page) => {
      const toggle = await page.$('[data-testid="nav-menu-toggle"]');
      if (!toggle) return 'missing [data-testid="nav-menu-toggle"]';
      const panelVisible = () =>
        page.evaluate(() => {
          const el = document.querySelector('[data-testid="nav-menu-panel"]');
          return !!el && el.getBoundingClientRect().height > 0;
        });
      if (await panelVisible()) return 'menu panel visible before toggle';
      await toggle.click();
      await new Promise((r) => setTimeout(r, 300));
      if (!(await panelVisible())) return 'menu panel did not open';
      const links = await page.$$eval('[data-testid="nav-menu-panel"] a[href]', (a) => a.length);
      if (links < 10) return `menu panel has only ${links} links`;
      await toggle.click();
      await new Promise((r) => setTimeout(r, 300));
      if (await panelVisible()) return 'menu panel did not close';
      return null;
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
    const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
    for (const check of checks) {
      if (only && !only.includes(check.name)) continue;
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
