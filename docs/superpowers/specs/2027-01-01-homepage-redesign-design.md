# Homepage, Navbar & Footer Redesign — Short Design

## Intent
Make EstateFlow feel like a modern, premium property platform that buyers and investors trust at first glance, especially on mobile. Current homepage overflows on phones, shouts (all-caps micro labels, emerald/amber/cyan/teal competing, heavy shadows/glass), and crams the hero.

## Goals
- Zero horizontal overflow at 360–430px widths; everything readable on phones.
- One shared design system (tokens in Tailwind + globals.css) the rest of the site inherits.
- Light base; charcoal `#161513` + gold `#d9b884` as accents (matches the Voice Advisor popup); one emerald brand color kept for primary actions.
- Sentence-case labels, calmer shadows, generous whitespace, clear type hierarchy (Playfair for display, Plus Jakarta for UI).
- Hero simplified: short headline over cleaner video, one prominent search bar, a small trust line. AI valuation widget moves to its own section lower on the page.
- Listing cards: larger photo, price + location first, at most one badge on the image.

## Non-goals (this round)
- The other ~45 pages and the admin app (they inherit tokens; page-by-page restyle is round two).
- New features, data, API or copy rewrites beyond trimming jargon.

## Anti-goals
- Breaking existing behavior (city switch, search, filters, compare, WhatsApp, mortgage calculator, voice advisor, auto-play slider).
- Breaking other pages that use the existing custom Tailwind color names.

## Approaches considered
1. **Restyle in place (chosen)** — keep page structure/state logic, replace class names, add tokens. Lowest risk, preserves behavior.
2. Full rewrite into new components — cleaner code but high risk of losing behavior in a 1,300-line page.
3. Adopt a UI kit (shadcn etc.) — adds dependencies and a second styling language; overkill for this round.

## Left to the builder
Exact spacing/sizes, section order below the hero, icon choices, motion details.

## Update 2027-01-01 — Square Yards-style layout (user decision)
The user asked for a layout like squareyards.com, keeping EstateFlow's own colours:
- Dark (ink) top bar with white links and gold outline/solid buttons.
- Photo/video hero with a bold sans headline and a tabbed search bar (Buy / Rent / Projects / Valuation / Post property / Agents) attached to a white bar with city select, locality search and a gold Search button.
- Light grey page with white rounded panels for each section; dark active filter chips.
- A row of service icons (home loans, interiors, valuation, stamp duty, RERA check, post property).
- Headings in bold sans (Plus Jakarta Sans), not serif.
- Palette unchanged: ink #161513, gold #d9b884, brand green kept only for WhatsApp/success.
- No Square Yards name, logo, imagery or copy.
