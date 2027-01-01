# Homepage, Navbar & Footer Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the web homepage, navbar and footer a modern, calm, premium look that works well on phones, built on shared design tokens that the rest of the site can use.

**Architecture:** Restyle in place. Keep every component's state and handlers, and swap class names onto new Tailwind tokens. A headless-Chrome layout check script is the test harness. It asserts that nothing overflows horizontally and that the key elements exist at phone, tablet and desktop widths.

**Tech Stack:** Next.js 14 app router, Tailwind 3.4, lucide-react, next/font (Playfair Display + Plus Jakarta Sans), puppeteer-core driving the local Google Chrome.

**Spec:** `docs/superpowers/specs/2027-01-01-homepage-redesign-design.md`

## Global Constraints

- Light base. Accents: ink `#161513`, gold `#d9b884`. Primary actions use the single brand emerald `#0f6b4f`.
- No horizontal overflow at 360, 390, 768 or 1440px widths.
- Labels use sentence case. Remove the `uppercase` + `tracking-widest` micro-labels from the restyled files.
- At most one badge on a listing photo.
- Keep every existing custom Tailwind color name (other pages use them). Only add names; never rename or remove one.
- Don't change behavior: city switch, search submit/routing, filter tabs, compare, favorites, WhatsApp links, mortgage sliders, voice advisor, auto-play slider.
- Commit only by explicit path (`git commit -m "…" -- <paths>`). The repo index already holds unrelated staged deletions, and they must not go into any commit.

## Review Focus

1. Long listing titles and prices (e.g. "₹12.50 Cr") on 360px cards should wrap, not overflow. Covered by the overflow check at 360.
2. The mobile menu in the navbar opens and closes, and its links navigate. Covered by the menu-toggle check in Task 3.
3. Switching city (Hyderabad ⇄ Bengaluru) still updates the hero search and listings. Covered by the city-switch check in Task 4.
4. Hero text must stay readable over any video frame (contrast overlay). Manual screenshot review in Task 6.
5. Pages other than `/` keep rendering with the old color names. Covered by `/about` and `/search` in the overflow script's smoke list (status 200, no console errors).

---

### Task 1: Layout check harness

**Files:**
- Create: `tests/e2e/layout-check.mjs`
- Modify: `tests/package.json` (add devDependency `puppeteer-core@^23`, script `"layout": "node e2e/layout-check.mjs"`)

**Interfaces:**
- Produces: `pnpm --filter @estateflow/tests layout`, which exits 0 when every check passes and 1 otherwise, printing `FAIL <width> <path> <reason>` lines. Env `BASE_URL` defaults to `http://localhost:3000`. Chrome path is `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`.
- Produces: `checks` array, where each entry is `{ name, widths: number[], path, run(page) => Promise<string|null> }` (a string is a failure reason). Later tasks append to it.

- [ ] **Step 1: Write the script with these checks:**
  - `no-overflow` on `/` at [360, 390, 768, 1440]: `document.documentElement.scrollWidth <= window.innerWidth`.
  - `has-h1` on `/`: exactly one `h1`.
  - `has-search` on `/`: an element with `[data-testid="hero-search-submit"]`.
  - `smoke` on `/about` and `/search` at 1440: response status 200 and no `pageerror`.
- [ ] **Step 2: Run it against the running dev server.** Run: `pnpm --filter @estateflow/tests layout`. Expected: FAIL for `no-overflow` at 360/390 and for `has-search` (that testid doesn't exist yet). This confirms the harness catches the current bugs.
- [ ] **Step 3: Commit** `tests/e2e/layout-check.mjs tests/package.json pnpm-lock.yaml`.

### Task 2: Design tokens

**Files:**
- Modify: `apps/web/tailwind.config.ts`, `apps/web/app/globals.css`

**Interfaces:**
- Produces these Tailwind colors: `ink` (`DEFAULT #161513`, `soft #2a2825`), `gold` (`DEFAULT #d9b884`, `deep #b8955a`, `tint #f6efe2`), `brand` (`DEFAULT #0f6b4f`, `hover #0c5a42`, `tint #e8f3ee`), `canvas #faf9f7`, `line #ebe8e3`, `muted #6b6760`.
- Produces: `shadow-card` (`0 1px 2px rgba(22,21,19,.04), 0 8px 24px -12px rgba(22,21,19,.12)`), `shadow-lift` (`0 12px 32px -12px rgba(22,21,19,.18)`), `rounded-card` (`1.25rem`), `max-w-site` (`1200px`).
- Produces: component classes in globals.css: `.container-site` (max-w-site, mx-auto, px-5 sm:px-8), `.eyebrow` (text-sm font-medium text-gold-deep), `.h-display` (font-serif, clamp(2.25rem, 5vw, 3.75rem), leading-tight, tracking-tight), `.h-section` (font-serif text-3xl sm:text-4xl), `.btn-primary`, `.btn-secondary` (ink outline), `.card` (bg-white rounded-card border border-line shadow-card).
- Also: `html, body { overflow-x: clip }` as a last-line safety net. The Task 1 check must still pass on real layout, so before adding it, temporarily measure `document.body.scrollWidth` in the check as well.

- [ ] **Step 1:** Add the `body-scroll` check to the script (`document.body.scrollWidth <= innerWidth`) at 360.
- [ ] **Step 2:** Add the tokens and component classes. Body background becomes `canvas` and text becomes `ink`.
- [ ] **Step 3:** Run `pnpm --filter @estateflow/web typecheck` (expect PASS) and the layout script (`smoke` passes; homepage failures are still expected).
- [ ] **Step 4: Commit** both files.

### Task 3: Navbar and footer

**Files:**
- Modify: `apps/web/components/Navbar.tsx`, `apps/web/components/Footer.tsx`

**Interfaces:**
- Consumes: Task 2 tokens.
- Produces: the mobile menu button has `data-testid="nav-menu-toggle"`, and the menu panel has `data-testid="nav-menu-panel"`.

- [ ] **Step 1:** Add a check `nav-menu` at 390: click the toggle, the panel becomes visible, click again, and it's hidden.
- [ ] **Step 2:** Run it. Expected: FAIL (the testids are missing).
- [ ] **Step 3:** Restyle the navbar:
  - White, 64px tall, `border-b border-line`, becomes sticky with a blur once scrolled.
  - Logo on the left, about 5 primary links in the center (lg+).
  - On the right: a city pill, a "Post property" secondary button, and a "Sign in" primary button.
  - Below lg, a hamburger opens a full-width panel holding all the links.
  - The existing "Tools & Desks" dropdown content moves into that panel, and into a lg+ dropdown.
- [ ] **Step 4:** Restyle the footer on an ink background:
  - Gold accents and a 4-column link grid that collapses to 2 columns at sm and 1 below that.
  - Small print on the bottom row.
  - Keep all existing links.
- [ ] **Step 5:** Run the layout script. Expected: `nav-menu` passes, and there are no new failures.
- [ ] **Step 6: Commit** both files and the script.

### Task 4: Hero, search and ticker

**Files:**
- Modify: `apps/web/app/page.tsx` (sections 1–3, lines ~259–680)
- Create: `apps/web/components/home/ValuationSection.tsx` (the AI valuation widget pulled out of the hero; its state is passed as props from page.tsx)

**Interfaces:**
- Produces: `ValuationSection({ selectedCity, ...existing valuation state and setters })`. Reuse whatever names the current widget uses in page.tsx, moved as they are.
- Produces: `data-testid="hero-search-submit"` on the search button and `data-testid="city-switch"` on the city toggle.

- [ ] **Step 1:** Add a check `city-switch` at 1440: click the Bengaluru option, and the hero search locality input value or placeholder contains "Bengaluru".
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Ticker: a thin ink strip with gold text and sentence case. Show one scrolling line on mobile, and hide the currency/RERA side blocks below md.
- [ ] **Step 4:** Hero:
  - Video behind an `bg-gradient-to-b from-ink/70 via-ink/40 to-ink/80` overlay, min-height ~80svh.
  - Remove the "Hyderabad" text clash by cropping with `object-cover object-center`.
  - Add an eyebrow, an `h1.h-display` of at most 8 words, one paragraph of at most 25 words, and the search card.
  - Under the search, a single trust line: "₹8,400 Cr+ transacted · 99.4% verified titles · 14,200+ homes".
- [ ] **Step 5:** Search card:
  - White `.card`, with tabs (Buy / Rent / New launches / Commercial / Fractional) that scroll horizontally on mobile.
  - Fields stack on mobile and sit in one row at lg.
  - Brand-colored submit button.
- [ ] **Step 6:** Render `ValuationSection` immediately after the listings section.
- [ ] **Step 7:** Run the layout script. Expected: `has-search` and `city-switch` pass, and `no-overflow` passes for the hero region (later sections may still fail).
- [ ] **Step 8: Commit.**

### Task 5: Listings and lower sections

**Files:**
- Modify: `apps/web/app/page.tsx` (sections 4–8)
- Create: `apps/web/components/home/ListingCard.tsx`

**Interfaces:**
- Produces: `ListingCard({ property, isFavorite, onToggleFavorite, isCompared, onToggleCompare })`, where `property` is the element type of `DEMO_PROPERTIES` in `apps/web/lib/mockData`.

- [ ] **Step 1:** Add a check `listing-card` on `/` at 360: at least 3 `[data-testid="listing-card"]`, each with `scrollWidth <= clientWidth`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** ListingCard:
  - 4:3 photo with one badge ("Verified", gold tint) and a heart button.
  - Body order: price (serif, xl), then title (2-line clamp), then location, then an inline "3 BHK · 3 baths · 1,850 sq ft" row.
  - Footer: agent name and a WhatsApp icon button.
  - The compare toggle is kept as a small checkbox.
- [ ] **Step 4:** Lower sections all use `.container-site`, `.eyebrow` and `.h-section`:
  - Mortgage: two columns at lg, stacked on mobile.
  - Developers: cards with a gold-outline CTA instead of solid amber.
  - Corridors: image cards.
  - VIP banner: ink background with gold.
  - Section padding is `py-20 sm:py-28`.
- [ ] **Step 5:** Run the full layout script. Expected: all checks PASS.
- [ ] **Step 6: Commit.**

### Task 6: Final verification

- [ ] **Step 1:** Run `pnpm --filter @estateflow/web typecheck` and `pnpm --filter @estateflow/web build`. Expected: both succeed.
- [ ] **Step 2:** Run `pnpm --filter @estateflow/tests layout` and `pnpm --filter @estateflow/tests test`. Expected: all pass.
- [ ] **Step 3:** Take headless screenshots at 390 and 1440 into the scratchpad and check them by eye:
  - Hero contrast.
  - No all-caps micro-labels.
  - One badge per card.
  - The voice advisor and WhatsApp buttons don't cover the content.
- [ ] **Step 4:** Report to the user with the screenshots and any leftovers.
