// Headless-Chrome layout checks for the web app.
// Usage: BASE_URL=http://localhost:3000 node e2e/layout-check.mjs
import puppeteer from 'puppeteer-core';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const ALL = [360, 390, 768, 1440];

export /** Open the hero's city dropdown and pick a city. */
async function chooseCity(page, city) {
  await page.click('[data-testid="city-switch"] button[aria-haspopup="listbox"]');
  await page.waitForSelector('[data-testid="city-switch"] [role="option"]', { timeout: 1500 });
  await page.evaluate((c) => [...document.querySelectorAll('[data-testid="city-switch"] [role="option"]')].find((o) => o.textContent.includes(c)).click(), city);
}

const checks = [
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
    widths: [1280, 1440],
    path: '/',
    run: async (page) => {
      const sw = await page.$('[data-testid="city-switch"]');
      if (!sw) return 'missing [data-testid="city-switch"]';
      if (page.viewport().width === 1280) {
        // Short laptop screen: the open list must still be fully visible.
        await page.setViewport({ width: 1280, height: 680 });
        await page.reload({ waitUntil: 'networkidle2' });
      }
      const trigger = await page.$('[data-testid="city-switch"] button[aria-haspopup="listbox"]');
      if (!trigger) return 'city picker is not a dropdown (no button with aria-haspopup="listbox")';
      if (await page.$('[data-testid="city-switch"] [role="listbox"]')) return 'city list is open before clicking';
      await trigger.click();
      const opt = await page.waitForSelector('[data-testid="city-switch"] [role="option"]', { timeout: 1500 }).catch(() => null);
      if (!opt) return 'clicking the city picker did not open a list';
      const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-testid="city-switch"] [role="option"]')].filter((o) => {
        const r = o.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !hit || !o.contains(hit);
      }).map((o) => o.textContent));
      if (hidden.length) return `city options hidden or clipped: ${hidden.join(', ')}`;
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 250));
      if (await page.$('[data-testid="city-switch"] [role="listbox"]')) return 'Escape did not close the city list';
      if (await page.$('[role="dialog"]')) return 'Escape opened something else';
      await chooseCity(page, 'Bengaluru');
      await new Promise((r) => setTimeout(r, 400));
      if (await page.$('[data-testid="city-switch"] [role="listbox"]')) return 'city list stayed open after choosing';
      const label = await page.$eval('[data-testid="city-switch"] button[aria-haspopup="listbox"]', (b) => b.textContent);
      if (!label.includes('Bengaluru')) return `picker does not show the chosen city ("${label}")`;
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
      await chooseCity(page, 'Bengaluru');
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
    name: 'listing-link',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const href = await page.$eval('[data-testid="listing-card"] a[href^="/property/"]', (a) => a.getAttribute('href')).catch(() => null);
      if (!href) return 'listing card has no link to /property/...';
      const card = await page.$('[data-testid="listing-card"]');
      await card.evaluate((c) => c.scrollIntoView({ block: 'center' }));
      await new Promise((r) => setTimeout(r, 300));
      const box = await card.boundingBox();
      // Click the card body (below the photo, away from Compare/WhatsApp); Next.js navigates client-side.
      await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.6);
      const went = await page.waitForFunction((h) => location.pathname === h, { timeout: 30000 }, href).catch(() => null);
      if (!went) return `clicking the card went to ${page.url()}, expected ${href}`;
      return null;
    },
  },
  {
    name: 'listing-price',
    widths: [1440],
    path: '/',
    run: async (page) => {
      for (const tab of ['All', 'Commercial']) {
        await page.evaluate((t) => [...document.querySelectorAll('button')].find((b) => b.offsetParent && b.innerText.trim() === t && b.closest('section'))?.click(), tab);
        await new Promise((r) => setTimeout(r, 300));
        const bad = await page.$$eval('[data-testid="listing-card"]', (cs) => cs.map((c) => c.querySelector('p')?.innerText || '').filter((t) => /₹0\.\d+ Cr/.test(t)));
        if (bad.length) return `${tab}: nonsense prices ${bad.join(', ')}`;
      }
      return null;
    },
  },
  {
    name: 'compare-modal',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const toggles = await page.$$('[data-testid="listing-card"] button[aria-pressed]');
      if (toggles.length < 2) return 'fewer than 2 compare toggles';
      await toggles[0].click(); await toggles[1].click();
      await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.innerText.includes('Compare now'))?.click());
      const modal = await page.waitForSelector('[data-testid="compare-modal"]', { timeout: 3000 }).catch(() => null);
      if (!modal) return '"Compare now" did not open a comparison';
      const cols = await page.$$eval('[data-testid="compare-modal"] [data-testid="compare-col"]', (c) => c.length);
      if (cols !== 2) return `comparison shows ${cols} homes, expected 2`;
      return null;
    },
  },
  {
    name: 'corridors-city',
    widths: [1440],
    path: '/',
    before: (page) => page.evaluateOnNewDocument(() => localStorage.setItem('estateflow_city', 'Bengaluru')),
    run: async (page) => {
      const txt = await page.$eval('[data-testid="corridors"]', (s) => s.innerText).catch(() => null);
      if (txt === null) return 'missing [data-testid="corridors"]';
      if (/Gachibowli|Kokapet/.test(txt)) return 'Bengaluru selected but corridors show Hyderabad areas';
      return null;
    },
  },
  {
    name: 'enquiry-forms',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const posts = [];
      page.on('request', (r) => r.method() === 'POST' && posts.push({ url: r.url(), body: r.postData() }));
      // Developer desk enquiry
      await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.innerText.includes('Contact developer'))?.click());
      const form = await page.waitForSelector('[role="dialog"] [data-testid="enquiry-form"]', { timeout: 3000 }).catch(() => null);
      if (!form) return 'developer popup has no enquiry form';
      await page.type('[role="dialog"] input[name="name"]', 'Test Buyer');
      await page.type('[role="dialog"] input[name="phone"]', '9876543210');
      await page.type('[role="dialog"] input[name="email"]', 'buyer@example.com');
      await page.click('[role="dialog"] [data-testid="enquiry-form"] button[type="submit"]');
      const ok = await page.waitForSelector('[role="dialog"] [data-testid="enquiry-success"]', { timeout: 5000 }).catch(() => null);
      if (!ok) return 'developer enquiry showed no success message';
      const lead = posts.find((p) => p.url.endsWith('/api/leads'));
      if (!lead || !lead.body.includes('9876543210')) return 'developer enquiry was not sent to /api/leads';
      await page.keyboard.press('Escape');
      await page.evaluate(() => document.querySelector('[role="dialog"] button[aria-label="Close"]')?.click());
      // Newsletter
      await page.type('#circle-email', 'buyer@example.com');
      await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.innerText.includes('Join the circle'))?.click());
      await new Promise((r) => setTimeout(r, 1500));
      if (!posts.some((p) => p.url.endsWith('/api/v1/newsletter') && p.body.includes('buyer@example.com'))) return 'newsletter sign-up was not sent to /api/v1/newsletter';
      return null;
    },
  },
  {
    name: 'service-popups',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const labels = ['Home loans', 'Interiors', 'Valuation', 'Stamp duty', 'RERA check', 'Rent agreement', 'Legal check', 'NRI desk'];
      for (const label of labels) {
        const clicked = await page.evaluate((l) => {
          const el = [...document.querySelectorAll('[data-testid="service-item"]')].find((e) => e.innerText.trim() === l);
          if (!el) return false;
          el.click();
          return true;
        }, label);
        if (!clicked) return `no service item "${label}"`;
        const dlg = await page.waitForSelector('[role="dialog"] [data-testid="enquiry-form"]', { timeout: 3000 }).catch(() => null);
        if (new URL(page.url()).pathname !== '/') return `"${label}" navigated to ${page.url()}`;
        if (!dlg) return `"${label}" did not open a popup with an enquiry form`;
        const title = await page.$eval('[role="dialog"] h3', (h) => h.innerText).catch(() => '');
        if (!title.toLowerCase().includes(label.toLowerCase().split(' ')[0])) return `"${label}" popup titled "${title}"`;
        await page.keyboard.press('Escape');
        const closed = await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), { timeout: 2000 }).catch(() => null);
        if (!closed) return `"${label}" popup did not close on Escape`;
      }
      return null;
    },
  },
  {
    name: 'popup-ux',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const open = await page.evaluate(() => {
        const el = [...document.querySelectorAll('[data-testid="service-item"]')].find((e) => e.innerText.trim() === 'Home loans');
        el?.focus(); el?.click(); return !!el;
      });
      if (!open) return 'no Home loans item';
      await page.waitForSelector('[role="dialog"]', { timeout: 3000 });
      await new Promise((r) => setTimeout(r, 500));
      const r = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"]');
        if (getComputedStyle(document.body).overflow !== 'hidden' && getComputedStyle(document.documentElement).overflow !== 'hidden') return 'page behind still scrolls';
        if (!d.contains(document.activeElement)) return 'focus did not move into the popup';
        const lbl = [...d.querySelectorAll('label')].find((l) => /mobile/i.test(l.innerText) && l.offsetParent && !l.classList.contains('sr-only') && l.getBoundingClientRect().height > 8);
        if (!lbl) return 'mobile field has no visible label';
        if (!/\+91/.test(d.innerText)) return 'no +91 prefix on mobile number';
        if (!d.querySelector('[role="radiogroup"] [role="radio"]')) return 'no quick-choice options';
        return null;
      });
      if (r) return r;
      // Focus stays inside on Tab
      for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement));
      if (!inside) return 'Tab moved focus out of the popup';
      // Submit -> next steps
      await page.click('[role="dialog"] [role="radio"]');
      await page.type('[role="dialog"] input[name="name"]', 'Test Buyer');
      await page.type('[role="dialog"] input[name="phone"]', '9876543210');
      await page.type('[role="dialog"] input[name="email"]', 'buyer@example.com');
      await page.click('[role="dialog"] [data-testid="enquiry-form"] button[type="submit"]');
      const ok = await page.waitForSelector('[role="dialog"] [data-testid="enquiry-success"]', { timeout: 5000 }).catch(() => null);
      if (!ok) return 'no success screen';
      if (!/what happens next/i.test(await ok.evaluate((e) => e.innerText))) return 'success screen has no next steps';
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), { timeout: 2000 });
      const back = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
      if (back !== 'service-item') return `focus did not return to the service button (on ${back})`;
      if (await page.evaluate(() => getComputedStyle(document.body).overflow === 'hidden')) return 'scroll still locked after close';
      return null;
    },
  },
  {
    name: 'auth-liquid',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const vw = page.viewport().width;
      if (vw < 1280) { await page.click('[data-testid="nav-menu-toggle"]'); await new Promise((r) => setTimeout(r, 300)); }
      const opened = await page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.innerText.trim().startsWith('Sign in'));
        b?.click(); return !!b;
      });
      if (!opened) return 'no visible Sign in button';
      const card = await page.waitForSelector('[role="dialog"] .la-card svg.la-liquid', { timeout: 4000 }).catch(() => null);
      if (!card) return 'sign-in popup has no liquid card';
      const state = () => page.evaluate(() => ({
        login: !document.querySelector('.la-form-login').hasAttribute('inert'),
        register: !document.querySelector('.la-form-register').hasAttribute('inert'),
      }));
      let st = await state();
      if (!st.login || st.register) return 'login form should be active first';
      await page.evaluate(() => document.querySelector('.la-form-login [data-liquid-show="register"]').click());
      await new Promise((r) => setTimeout(r, 2200));
      st = await state();
      if (!st.register || st.login) return 'switch to sign-up did not happen';
      // Sign up
      await page.type('.la-form-register input[name="fullName"]', 'Ananya Rao');
      await page.type('.la-form-register input[name="email"]', 'ananya@example.com');
      await page.type('.la-form-register input[name="password"]', 'password123');
      await page.evaluate(() => document.querySelector('.la-form-register [role="radio"]:nth-child(2)').click());
      await page.evaluate(() => document.querySelector('.la-form-register button[type="submit"]').click());
      const closed = await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), { timeout: 6000 }).catch(() => null);
      if (!closed) {
        const err = await page.$eval('.la-alert', (e) => e.innerText).catch(() => '');
        return `sign-up did not complete ${err}`;
      }
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('estateflow_user') || 'null'));
      if (!saved || saved.fullName !== 'Ananya Rao' || saved.role !== 'OWNER') return `signed-up user not stored correctly: ${JSON.stringify(saved)}`;
      return null;
    },
  },
  {
    name: 'auth-fit',
    widths: [1280],
    path: '/',
    run: async (page) => {
      for (const [w, h] of [[1280, 720], [1366, 680], [1440, 900]]) {
        await page.setViewport({ width: w, height: h });
        await page.reload({ waitUntil: 'networkidle2' });
        await page.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.innerText.trim().startsWith('Sign in')).click());
        await page.waitForSelector('[role="dialog"] .la-card svg.la-liquid', { timeout: 4000 });
        await new Promise((r) => setTimeout(r, 700));
        const measure = () => page.evaluate(() => {
          const d = document.querySelector('[role="dialog"]');
          const scrollers = [...d.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
          const c = document.querySelector('.la-card').getBoundingClientRect();
          return { scrollers: scrollers.length, top: c.top, bottom: c.bottom, h: Math.round(c.height), vh: innerHeight };
        });
        const a = await measure();
        if (a.scrollers) return `${w}x${h}: popup has a scrollbar`;
        if (a.top < 0 || a.bottom > a.vh) return `${w}x${h}: card does not fit the screen (${Math.round(a.top)}..${Math.round(a.bottom)} of ${a.vh})`;
        await page.evaluate(() => document.querySelector('.la-form-login [data-liquid-show="register"]').click());
        await new Promise((r) => setTimeout(r, 2200));
        const b = await measure();
        if (b.scrollers) return `${w}x${h}: sign-up has a scrollbar`;
        if (Math.abs(b.h - a.h) > 1) return `${w}x${h}: card height jumps ${a.h} -> ${b.h} when switching`;
      }
      return null;
    },
  },
  {
    name: 'dialog-exit',
    widths: [1440],
    path: '/',
    run: async (page) => {
      await page.evaluate(() => [...document.querySelectorAll('[data-testid="service-item"]')][0].click());
      await page.waitForSelector('[role="dialog"]');
      await new Promise((r) => setTimeout(r, 400));
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 60));
      const closing = await page.evaluate(() => document.querySelector('[role="dialog"]')?.getAttribute('data-state'));
      if (closing !== 'closing') return `popup did not animate out (state: ${closing})`;
      const gone = await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), { timeout: 1000 }).catch(() => null);
      if (!gone) return 'popup did not finish closing';
      return null;
    },
  },
  {
    name: 'mono-palette',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const scan = () => page.evaluate(() => {
        const sat = (c) => {
          const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
          if (!m || (m[4] !== undefined && +m[4] < 0.05)) return 0;
          const [r, g, b] = [+m[1], +m[2], +m[3]];
          return Math.max(r, g, b) - Math.min(r, g, b);
        };
        const bad = new Map();
        for (const el of document.querySelectorAll('body *')) {
          if (el.closest('video,img,picture,[data-allow-colour],.btn-gold') || !el.getClientRects().length) continue;
          const cs = getComputedStyle(el);
          const fills = el instanceof SVGElement ? [cs.fill, cs.stroke] : [];
          for (const c of [cs.color, cs.backgroundColor, cs.borderTopColor, ...fills]) {
            if (sat(c) > 24) {
              const key = `${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ').slice(0, 3).join('.')} ${c}`;
              bad.set(key, (bad.get(key) || 0) + 1);
            }
          }
        }
        return [...bad.keys()].slice(0, 8);
      });
      const home = await scan();
      if (home.length) return `coloured (not white/grey/black) on homepage: ${home.join(' | ')}`;
      await page.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.innerText.trim().startsWith('Sign in')).click());
      await page.waitForSelector('[role="dialog"] .la-card svg.la-liquid');
      await new Promise((r) => setTimeout(r, 600));
      const auth = await scan();
      if (auth.length) return `coloured in sign-in popup: ${auth.join(' | ')}`;
      return null;
    },
  },
  {
    name: 'hero-fit',
    widths: [1280],
    path: '/',
    run: async (page) => {
      for (const [w, h] of [[1280, 680], [1280, 720], [1366, 680], [1440, 780], [1440, 900], [1536, 760], [1920, 1080]]) {
        await page.setViewport({ width: w, height: h });
        await page.reload({ waitUntil: 'networkidle2' });
        const r = await page.evaluate(() => {
          const items = [...document.querySelectorAll('[data-testid="service-item"]')];
          const panel = items[0].parentElement.getBoundingClientRect();
          const header = document.querySelector('header').getBoundingClientRect();
          const h1 = document.querySelector('h1').getBoundingClientRect();
          return { panelBottom: panel.bottom, headerBottom: header.bottom, h1Top: h1.top, vh: innerHeight, scrollY };
        });
        if (r.panelBottom > r.vh) return `${w}x${h}: service icons cut off (${Math.round(r.panelBottom)} > ${r.vh})`;
        if (r.vh - r.panelBottom > 48) return `${w}x${h}: first screen leaves a ${Math.round(r.vh - r.panelBottom)}px gap under the services`;
        if (r.h1Top < r.headerBottom) return `${w}x${h}: heading hidden under header`;
      }
      return null;
    },
  },
  {
    name: 'logo-gold',
    widths: [1440],
    path: '/',
    run: async (page) => {
      const r = await page.evaluate(() => {
        const mark = document.querySelector('header [data-testid="brand-mark"]');
        const frame = getComputedStyle(mark.querySelectorAll('path')[2]).fill;
        const word = [...document.querySelectorAll('header span')].find((s) => s.textContent === 'Flow');
        return { frame, word: word && getComputedStyle(word).color };
      });
      const gold = (c) => { const m = c && c.match(/(\d+),\s*(\d+),\s*(\d+)/); return m && +m[1] > 180 && +m[1] - +m[3] > 60; };
      if (!gold(r.frame)) return `logo mark is not gold (${r.frame})`;
      if (!gold(r.word)) return `"Flow" is not gold (${r.word})`;
      const btn = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="hero-search-submit"]')).backgroundColor);
      if (!gold(btn)) return `Search button is not gold (${btn})`;
      const h2 = await page.evaluate(() => getComputedStyle(document.querySelector('h1 span')).color);
      if (!gold(h2)) return `hero heading second line is not gold (${h2})`;
      const tile = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="service-item"] > span')).backgroundColor);
      const grey = (c) => { const m = c.match(/(\d+),\s*(\d+),\s*(\d+)/); return m && Math.max(+m[1], +m[2], +m[3]) - Math.min(+m[1], +m[2], +m[3]) < 8 && +m[1] < 250 && +m[1] > 150; };
      if (!grey(tile)) return `service icon background should be grey (${tile})`;
      const badge = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="hero-tab-badge"]')).backgroundColor);
      if (!gold(badge)) return `FREE badge is not gold (${badge})`;
      return null;
    },
  },
  {
    name: 'buy-page',
    widths: [1440],
    path: '/search?transactionType=BUY&city=Hyderabad',
    run: async (page) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const state = () => page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent || '',
        count: document.querySelector('[data-testid="result-count"]')?.textContent || '',
        cards: [...document.querySelectorAll('[data-testid="result-card"]')].map((c) => ({ price: +c.dataset.price, text: c.textContent })),
        url: location.search,
      }));
      let s = await state();
      if (!/Hyderabad/.test(s.h1)) return `heading should name the city, got "${s.h1}"`;
      if (s.cards.length < 10) return `expected at least 10 result cards, got ${s.cards.length}`;
      const total = +(s.count.match(/\d+/) || [0])[0];
      if (total < s.cards.length) return `result count "${s.count}" is below the cards shown`;
      if (!(await page.$('[data-testid="search-filters"]'))) return 'missing left filters';
      if (!(await page.$('[data-testid="new-projects-strip"]'))) return 'missing new projects strip';
      for (const sel of ['[data-testid="sort"]', '[data-testid="quick-pills"]', '[data-testid="breadcrumb"]']) if (!(await page.$(sel))) return `missing ${sel}`;
      const btns = await page.$$eval('[data-testid="result-card"]:first-child button, [data-testid="result-card"]:first-child a', (els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
      for (const want of [/contact/i, /whatsapp/i, /shortlist/i, /compare/i]) if (!btns.some((b) => want.test(b))) return `card is missing a ${want.source} action`;

      // Show more
      if (total > s.cards.length) {
        await page.click('[data-testid="show-more"]'); await wait(300);
        const more = (await state()).cards.length;
        if (more <= s.cards.length) return 'Show more did not load more homes';
      }
      // BHK filter (sidebar chip) updates URL and results
      await page.evaluate(() => [...document.querySelectorAll('[data-testid="search-filters"] button')].find((b) => b.textContent.trim() === '3 BHK').click());
      await wait(400); s = await state();
      if (!/bhk=3/.test(s.url)) return `BHK filter not in URL (${s.url})`;
      if (!s.cards.length || s.cards.some((c) => !/3 BHK/.test(c.text))) return 'BHK filter shows non-3 BHK homes';
      // Sort by price low to high
      await page.click('[data-testid="sort"]');
      await page.evaluate(() => [...document.querySelectorAll('[role="option"]')].find((o) => /low to high/i.test(o.textContent)).click());
      await wait(400); s = await state();
      const prices = s.cards.map((c) => c.price);
      if (prices.join() !== [...prices].sort((a, b) => a - b).join()) return `not sorted by price: ${prices.join(',')}`;
      // Quick pill
      await page.evaluate(() => [...document.querySelectorAll('[data-testid="quick-pills"] button')].find((b) => /owner/i.test(b.textContent)).click());
      await wait(300);
      if (!/pill=OWNER/.test((await state()).url)) return 'quick pill not applied';
      // Clear all, then switch city
      await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /clear all/i.test(b.textContent)).click());
      await wait(300);
      if (/bhk=|pill=/.test((await state()).url)) return 'Clear all left filters in the URL';
      await chooseCity(page, 'Bengaluru'); await wait(500); s = await state();
      if (!/Bengaluru/.test(s.h1) || !/city=Bengaluru/.test(s.url)) return `city switch failed (${s.h1} / ${s.url})`;
      if (s.cards.some((c) => /Hyderabad/.test(c.text))) return 'Hyderabad homes shown after choosing Bengaluru';
      // Contact opens the enquiry popup
      await page.evaluate(() => [...document.querySelectorAll('[data-testid="result-card"] button')].find((b) => /contact/i.test(b.textContent)).click());
      if (!(await page.waitForSelector('[role="dialog"] form', { timeout: 2000 }).catch(() => null))) return 'Contact did not open the enquiry popup';
      return null;
    },
  },
  {
    name: 'buy-page-layout',
    widths: [1280, 1440],
    path: '/search?transactionType=BUY&city=Hyderabad',
    run: async (page) => {
      const r = await page.evaluate(() => {
        const card = document.querySelector('[data-testid="result-card"]');
        const cut = [...card.querySelectorAll('dd, dt, h2, p')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim());
        const price = card.querySelector('[data-testid="result-price"]');
        const heart = card.querySelector('[aria-label="Shortlist"]');
        const img = card.querySelector('img');
        const inPhoto = heart && img && (() => { const a = heart.getBoundingClientRect(), b = img.getBoundingClientRect(); return a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom; })();
        return {
          w: card.getBoundingClientRect().width, cut,
          priceLines: price ? Math.round(price.getBoundingClientRect().height / parseFloat(getComputedStyle(price).lineHeight)) : 0,
          inPhoto, summary: !!document.querySelector('[data-testid="city-summary"]'),
          budgetStrip: !!document.querySelector('[data-testid="budget-strip"]'),
          viewNumber: [...card.querySelectorAll('button')].some((b) => /view number/i.test(b.textContent)),
        };
      });
      if (r.w < 700) return `result cards are too narrow (${Math.round(r.w)}px)`;
      if (r.cut.length) return `card text is cut off: ${r.cut.slice(0, 3).join(' | ')}`;
      if (r.priceLines !== 1) return `price wraps onto ${r.priceLines} lines`;
      if (!r.inPhoto) return 'shortlist heart should sit on the photo';
      if (!r.viewNumber) return 'card is missing "View number"';
      if (!r.summary) return 'missing city summary paragraph';
      if (!r.budgetStrip) return 'missing budget tiles between results';
      return null;
    },
  },
  {
    name: 'buy-hub',
    widths: [390, 1440],
    path: '/search?transactionType=BUY',
    run: async (page) => {
      await page.evaluate(() => localStorage.setItem('estateflow_city', 'Bengaluru'));
      await page.reload({ waitUntil: 'networkidle2' });
      const r = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent || '',
        tiles: [...document.querySelectorAll('[data-testid="city-tile"]')].map((t) => t.textContent),
        sections: ['hub-search', 'type-links', 'featured-projects', 'hub-localities', 'hub-tools', 'hub-faq'].filter((id) => !document.querySelector(`[data-testid="${id}"]`)),
        cards: document.querySelectorAll('[data-testid="result-card"]').length,
        wide: document.documentElement.scrollWidth - innerWidth,
      }));
      if (!/find/i.test(r.h1)) return `hub heading should invite a search, got "${r.h1}"`;
      if (r.cards) return 'hub should not list results before a city is chosen';
      if (r.tiles.length < 2 || !r.tiles.some((t) => /Hyderabad/.test(t))) return `expected city tiles, got ${r.tiles.length}`;
      if (r.sections.length) return `hub is missing: ${r.sections.join(', ')}`;
      if (r.wide > 1) return `hub scrolls sideways by ${r.wide}px`;
      // Type links lead to the city page with a type filter
      const href = await page.$eval('[data-testid="type-links"] a', (a) => a.getAttribute('href'));
      if (!/city=/.test(href) || !/type=/.test(href)) return `type link should filter by city and type (${href})`;
      // Hub search goes to the city page with the text
      await page.type('[data-testid="hub-search"] input', 'Kondapur');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => /city=/.test(location.search), { timeout: 5000 }).catch(() => {});
      const url = await page.evaluate(() => location.search);
      if (!/city=Hyderabad/.test(url) || !/q=Kondapur/.test(url)) return `hub search should open Kondapur in Hyderabad (${url})`;
      // City tile opens the city page
      await page.goBack({ waitUntil: 'networkidle2' });
      await page.evaluate(() => [...document.querySelectorAll('[data-testid="city-tile"]')].find((t) => /Bengaluru/.test(t.textContent)).click());
      await page.waitForFunction(() => /city=Bengaluru/.test(location.search), { timeout: 5000 }).catch(() => {});
      const h1 = await page.$eval('h1', (h) => h.textContent).catch(() => '');
      if (!/Bengaluru/.test(h1)) return `city tile did not open the Bengaluru page ("${h1}")`;
      return null;
    },
  },
  {
    name: 'buy-page-mobile',
    widths: [390],
    path: '/search?transactionType=BUY&city=Hyderabad',
    run: async (page) => {
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 1) return `page scrolls sideways by ${wide}px`;
      const sidebarVisible = await page.$eval('[data-testid="search-filters"]', (e) => !!e.offsetParent).catch(() => false);
      if (sidebarVisible) return 'left filters should be hidden on phones';
      const cards = await page.$$('[data-testid="result-card"]');
      if (cards.length < 10) return `expected results on phone, got ${cards.length}`;
      await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.offsetParent && /^filters/i.test(b.textContent.trim())).click());
      const sheet = await page.waitForSelector('[role="dialog"] [data-testid="search-filters"]', { timeout: 2000 }).catch(() => null);
      if (!sheet) return 'Filters button did not open the filter sheet';
      return null;
    },
  },
  {
    name: 'full-width',
    widths: [1920],
    path: '/',
    run: async (page) => {
      const { r, vw } = await page.evaluate(() => ({ vw: innerWidth, r: [...document.querySelectorAll('.container-site')].filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().width)) }));
      const narrow = r.filter((w) => w < vw * 0.9);
      return narrow.length ? `${narrow.length} section(s) are not full width at 1920px (e.g. ${narrow[0]}px)` : null;
    },
  },
  {
    name: 'menu-grey',
    widths: [390, 1440],
    path: '/',
    run: async (page) => {
      const r = await page.evaluate(() => {
        const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
        const header = document.querySelector('header');
        const bg = rgb(getComputedStyle(header).backgroundColor);
        const texts = [...header.querySelectorAll('a, button, span')].filter((e) => e.offsetParent && e.childElementCount === 0 && e.textContent.trim() && !e.closest('[data-allow-colour], .btn-gold'))
          .map((e) => ({ t: e.textContent.trim(), c: rgb(getComputedStyle(e).color) }));
        const wing = header.querySelector('[data-testid="brand-mark"] path');
        return { bg, light: texts.filter((x) => x.c[0] > 150).map((x) => x.t), wing: wing && rgb(getComputedStyle(wing).fill) };
      });
      const [r0, g0, b0] = r.bg;
      if (!(r0 > 225 && r0 < 250 && Math.max(r0, g0, b0) - Math.min(r0, g0, b0) < 6)) return `menu bar should be light grey (rgb ${r.bg.join(',')})`;
      if (r.light.length) return `light text on the grey bar: ${r.light.slice(0, 4).join(', ')}`;
      if (!r.wing || r.wing[0] > 120) return `logo doorway wing should be dark on the grey bar (${r.wing})`;
      return null;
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
        // Fresh private context per check, so logins and saved state never leak between checks.
        const context = await browser.createBrowserContext();
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.setViewport({ width, height: 900 });
        if (check.before) await check.before(page);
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
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(failures.length ? `${failures.length} failing check(s)` : 'all layout checks passed');
  process.exit(failures.length ? 1 : 0);
}

main();
