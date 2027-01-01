// @ts-nocheck -- ported verbatim from the supplied liquid-sign-in.js (plain JS animation code).
/**
 * Liquid sign-in animation: the liquid surface sweeps between the sign-in and sign-up forms.
 * Usage: const api = liquidSignIn(rootEl, { mode: 'login' }); api.show('register'); api.destroy();
 */
/**
 * The two edges of the liquid surface, traced from the reference video (15 frames a second).
 * Each row holds nine points from the top of the card to the bottom, in thousandths of its width.
 * This is the way from sign-in to sign-up; the way back is its mirror image.
 */
const FRAME_SECONDS = 1 / 15;
/** The front edge, from the first frame. It ends up outside the card. */
const LEAD = [
    [465, 475, 498, 525, 536, 529, 507, 485, 475],
    [473, 484, 505, 529, 538, 527, 507, 491, 484],
    [504, 516, 530, 549, 555, 535, 515, 512, 513],
    [541, 548, 556, 575, 579, 553, 532, 534, 539],
    [592, 589, 589, 609, 613, 582, 560, 564, 569],
    [653, 637, 627, 647, 652, 620, 598, 601, 603],
    [720, 690, 668, 687, 693, 665, 647, 644, 640],
    [788, 744, 712, 728, 737, 716, 703, 694, 677],
    [853, 798, 758, 770, 801, 790, 765, 750, 721],
    [912, 850, 806, 810, 850, 851, 830, 811, 770],
    [970, 901, 853, 853, 888, 890, 894, 875, 826],
    [1031, 950, 900, 895, 916, 918, 957, 940, 885],
    [1091, 1001, 952, 946, 950, 942, 992, 1000, 945],
    [1151, 1051, 990, 962, 955, 948, 1024, 1060, 1004],
    [1210, 1102, 1030, 978, 960, 958, 1058, 1120, 1063],
    [1246, 1150, 1070, 994, 966, 968, 1094, 1170, 1122],
    [1250, 1192, 1100, 994, 970, 984, 1130, 1210, 1181],
    [1250, 1220, 1130, 1014, 982, 1004, 1160, 1230, 1220],
    [1250, 1240, 1160, 1040, 1002, 1030, 1190, 1240, 1240],
    [1250, 1250, 1190, 1080, 1040, 1070, 1220, 1250, 1250],
];
/** The back edge, which enters the card at frame TRAIL_START. */
const TRAIL_START = 8;
const TRAIL = [
    [-75, -80, -162, -277, -296, -247, -129, -111, -147],
    [-30, -32, -113, -248, -277, -208, -94, -62, -82],
    [15, 17, -61, -195, -227, -162, -60, -13, -17],
    [61, 65, -10, -131, -163, -116, -25, 36, 48],
    [107, 114, 42, -66, -99, -69, 9, 84, 112],
    [151, 162, 94, -1, -35, -23, 43, 133, 177],
    [192, 206, 144, 63, 29, 23, 77, 182, 242],
    [230, 246, 193, 126, 89, 68, 112, 230, 303],
    [266, 282, 240, 192, 153, 113, 149, 277, 359],
    [303, 316, 286, 258, 221, 164, 191, 322, 409],
    [340, 348, 328, 322, 290, 219, 235, 363, 451],
    [381, 378, 365, 381, 356, 275, 280, 400, 485],
    [424, 405, 396, 431, 416, 329, 324, 431, 507],
    [468, 432, 419, 468, 464, 380, 366, 454, 520],
    [509, 456, 435, 499, 506, 424, 405, 472, 523],
    [543, 477, 446, 521, 537, 458, 440, 485, 521],
    [566, 495, 453, 499, 518, 477, 465, 492, 515],
    [577, 509, 459, 477, 495, 484, 481, 498, 511],
    [577, 520, 469, 467, 480, 483, 490, 503, 511],
    [569, 526, 480, 464, 470, 480, 494, 506, 513],
    [553, 527, 492, 468, 464, 475, 494, 510, 518],
    [542, 526, 499, 472, 462, 472, 493, 512, 521],
    [536, 525, 501, 474, 463, 471, 493, 514, 524],
    [535, 525, 502, 475, 464, 471, 493, 514, 525],
    [535, 525, 502, 475, 464, 471, 493, 515, 525],
];

/** Seconds from one resting state to the other. */
const DURATION = (TRAIL_START + TRAIL.length - 1) * FRAME_SECONDS;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const catmull = (a, b, c, d, k) => b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
/** One traced edge at a moment in time, as nine shares of the card, 0 to 1. */
function sample(rows, frame) {
    const at = Math.min(rows.length - 1, Math.max(0, frame));
    const i = Math.floor(at);
    const row = (n) => rows[Math.min(rows.length - 1, Math.max(0, n))];
    return row(i).map((_, p) => catmull(row(i - 1)[p], row(i)[p], row(i + 1)[p], row(i + 2)[p], at - i) / 1000);
}
const leadEdge = (t) => sample(LEAD, t / FRAME_SECONDS);
const trailEdge = (t) => sample(TRAIL, t / FRAME_SECONDS - TRAIL_START);
/** How far the spheres have travelled, 0 to 1, in the same video. */
const TRAVEL = [0, 0, 0.01, 0.03, 0.07, 0.11, 0.17, 0.21, 0.26, 0.33, 0.39, 0.45, 0.51, 0.57, 0.62, 0.66, 0.71, 0.77, 0.82, 0.86, 0.89, 0.92, 0.945, 0.965, 0.98, 0.99, 1];
function travel(t) {
    const at = Math.min(TRAVEL.length - 1, Math.max(0, t / FRAME_SECONDS));
    const i = Math.min(TRAVEL.length - 2, Math.floor(at));
    return lerp(TRAVEL[i], TRAVEL[i + 1], at - i);
}
/** The old welcome text is gone before the surface covers the card; the new one follows it out. */
const oldTextOpacity = (t) => clamp01(1 - (t - 0.08) / 0.34);
const newTextOpacity = (t) => clamp01((t - 1.1) / 0.42);
/**
 * Turns a traced point into pixels. The video shows two equal halves. When stacked, the green panel
 * is smaller than the form, so each edge is stretched to rest where its own panel ends.
 */
function place(s, edge, u, v) {
    if (!s.stacked)
        return [(s.mirrored ? 1 - u : u) * s.width, v * s.height];
    const share = edge === 'lead' ? s.panel / s.height : 1 - s.panel / s.height;
    const along = u < 0.5 ? u * 2 * share : share + (u - 0.5) * 2 * (1 - share);
    return [v * s.width, (s.mirrored ? 1 - along : along) * s.height];
}
const edgePoints = (s, edge, values) => values.map((u, i) => place(s, edge, u, i / (values.length - 1)));
const n = (x) => x.toFixed(1);
/** A smooth line through the points, continuing from the current position. */
function curve(p) {
    let d = '';
    for (let i = 0; i < p.length - 1; i += 1) {
        const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
        d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d;
}
const open = (p) => `M${n(p[0][0])} ${n(p[0][1])}${curve(p)}`;
const join = (a, b) => {
    const back = [...b].reverse();
    return `${open(a)}L${n(back[0][0])} ${n(back[0][1])}${curve(back)}Z`;
};
/** Every shape for one moment of the transition. */
function shapes(s, t) {
    const lead = edgePoints(s, 'lead', leadEdge(t));
    const trail = edgePoints(s, 'trail', trailEdge(t));
    const start = edgePoints(s, 'trail', Array(9).fill(-0.35));
    const end = edgePoints(s, 'lead', Array(9).fill(1.35));
    return {
        surface: join(lead, trail),
        leadLine: open(lead),
        trailLine: open(trail),
        /** What the surface has not reached yet, and what it has already left. */
        ahead: join(lead, end),
        behind: join(trail, start),
    };
}
/**
 * Droplets: [start, edge, across, speed, drift, length, tilt, life]; lengths in shares of the card.
 * The front edge throws its drops ahead. Those at the back edge hang on to it and fall behind.
 */
const DROPS = [
    [0.27, 'lead', 0.52, 1.7, 0.05, 0.034, 28, 0.72],
    [0.33, 'lead', 0.55, 1.4, 0.07, 0.016, 40, 0.62],
    [0.33, 'lead', 0.48, 1.35, -0.05, 0.015, -12, 0.6],
    [0.45, 'lead', 0.48, 1.45, 0.03, 0.028, 8, 0.6],
    [0.46, 'lead', 0.45, 1.5, -0.22, 0.02, -50, 0.56],
    [0.48, 'lead', 0.54, 1.4, 0.12, 0.018, 35, 0.52],
    [0.3, 'lead', 0.13, 1.35, 0.03, 0.012, -8, 0.6],
    [0.36, 'lead', 0.88, 1.45, 0.12, 0.018, 38, 0.6],
    [0.5, 'lead', 0.76, 1.4, -0.02, 0.018, -30, 0.45],
    [0.94, 'trail', 0.15, 0.02, 0.0, 0.01, 0, 0.62],
    [0.98, 'trail', 0.3, 0.05, 0.0, 0.015, 25, 0.66],
    [1.04, 'trail', 0.42, 0.05, 0.0, 0.017, 20, 0.66],
    [1.08, 'trail', 0.5, 0.03, 0.02, 0.01, 0, 0.66],
    [1.1, 'trail', 0.58, 0.07, 0.0, 0.015, 25, 0.7],
    [1.14, 'trail', 0.68, 0.06, 0.0, 0.017, 20, 0.7],
    [1.2, 'trail', 0.84, 0.03, 0.0, 0.011, 0, 0.6],
];
const DROP_COUNT = DROPS.length;
/** SVG transform and size of one droplet, or null while it does not exist. */
function droplet(s, index, t) {
    const [start, edge, across, speed, drift, length, tilt, life] = DROPS[index];
    const age = t - start;
    if (age <= 0 || age >= life)
        return null;
    const v = across + drift * age + 0.05 * age * age;
    const at = (values) => {
        const i = Math.min(7, Math.floor(v * 8));
        return lerp(values[i], values[i + 1], v * 8 - i);
    };
    const u = edge === 'lead'
        ? at(leadEdge(start)) - 0.02 + (speed * (1 - Math.exp(-3.2 * age))) / 3.2
        : at(trailEdge(t)) - 0.012 - speed * age;
    const [x, y] = place(s, edge, u, v);
    const size = Math.min(1, age / 0.1, (life - age) / 0.2) * length * (s.stacked ? 1.5 : 1) * s.width;
    return { x, y, rx: size, ry: size * 0.5, tilt: s.stacked ? 90 - tilt : s.mirrored ? -tilt : tilt };
}

const PHONE_PANEL = 208;
const WIDE = '(min-width: 700px)';
const FLOW_LINES = [0.07, 0.15, 0.225, 0.315, 0.405, 0.53, 0.62, 0.71, 0.8, 0.89];
const MODES = ['login', 'register'];
const mix = (a, b, k) => a + (b - a) * k;
let count = 0;

const sphere = (id, part) => `<g data-part="${part}">
  <circle r="116" cy="14" fill="url(#${id}-shade)"/><circle r="100" fill="url(#${id}-ball)"/>
  <circle r="100" fill="url(#${id}-rim)"/><circle r="100" fill="url(#${id}-shine)"/></g>`;
const stops = (list) =>
  list.map(([at, color, opacity = 1]) => `<stop offset="${at}" style="stop-color:var(--liquid-${color});stop-opacity:${opacity}"/>`).join('');
const drawing = (id) => `
  <defs>
    <clipPath id="${id}-clip"><path data-part="surface"/></clipPath>
    <linearGradient id="${id}-lime" x1="0" y1="0" x2="0" y2="1">${stops([[0, 'top'], [0.28, 'main'], [0.7, 'main'], [1, 'bottom']])}</linearGradient>
    <radialGradient id="${id}-ball" data-light cx=".58" cy=".42" r=".66" fx=".66" fy=".32">${stops([[0, 'ball-1'], [0.22, 'ball-2'], [0.62, 'ball-3'], [0.88, 'ball-4'], [1, 'ball-5']])}</radialGradient>
    <radialGradient id="${id}-rim">${stops([[0.86, 'shadow', 0], [0.97, 'shadow', 0.13], [1, 'shadow', 0.06]])}</radialGradient>
    <radialGradient id="${id}-shine" data-light cx=".6" cy=".32" r=".24" fx=".66" fy=".32">${stops([[0, 'shine', 0.8], [0.4, 'shine', 0.36], [1, 'shine', 0]])}</radialGradient>
    <radialGradient id="${id}-shade">${stops([[0.7, 'shadow', 0.17], [1, 'shadow', 0]])}</radialGradient>
    <linearGradient id="${id}-drop" x1="0" y1="0" x2="1" y2="1">${stops([[0, 'ball-1'], [1, 'bottom']])}</linearGradient>
  </defs>
  <g fill="none" stroke-linecap="round">${['lead', 'trail']
    .map((edge) => `<path data-part="${edge}" style="stroke:var(--liquid-shine)" stroke-width="9" stroke-opacity=".75"/><path data-part="${edge}" stroke="#fff" stroke-width="6"/>`)
    .join('')}</g>
  ${`<ellipse data-part="drop" fill="url(#${id}-drop)"/>`.repeat(DROP_COUNT)}
  <path data-part="surface" fill="url(#${id}-lime)"/>
  <g clip-path="url(#${id}-clip)">
    <g fill="none" stroke-width="1.3">${FLOW_LINES.map((_, i) => `<path data-part="flow" style="stroke:var(--liquid-${i % 2 ? 'shadow' : 'shine'})" stroke-opacity="${i % 2 ? 0.3 : 0.6}"/>`).join('')}</g>
    ${sphere(id, 'sphere')}<g opacity=".9">${sphere(id, 'small').repeat(2)}</g>
  </g>`;

/**
 * Brings the markup of one card to life. `root` is any element that contains the .la-card.
 * Options: mode ('login' or 'register'), onChange(mode) after a click on a [data-liquid-show] link.
 * Returns { show(mode), destroy() }.
 */
function liquidSignInImpl(root, { mode = 'login', onChange } = {}) {
  const card = root.querySelector('.la-card');
  const forms = Object.fromEntries(MODES.map((m) => [m, card.querySelector(`.la-form-${m}`)]));
  const texts = Object.fromEntries(MODES.map((m) => [m, card.querySelector(`.la-welcome-${m}`)]));
  const inner = (m) => forms[m].firstElementChild;

  const id = `liquid-${(count += 1)}`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'la-liquid');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = drawing(id);
  card.insertBefore(svg, texts.login);
  const all = (selector) => [...svg.querySelectorAll(selector)];
  const part = Object.fromEntries(
    ['surface', 'lead', 'trail', 'flow', 'drop', 'sphere', 'small'].map((name) => [name, all(`[data-part="${name}"]`)])
  );
  const lights = all('[data-light]');
  const set = (el, attrs) => Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));

  // Resting at `base`, or `time` seconds on the way to the other side
  let base = mode;
  let target = mode;
  let time = 0;
  let frame = 0;

  function draw() {
    const other = base === 'login' ? 'register' : 'login';
    const stacked = !matchMedia(WIDE).matches;
    const width = card.clientWidth;
    const progress = travel(time);
    // Layout height (not getBoundingClientRect), so a CSS scale on the popup does not distort it.
  const tall = (m) => inner(m).offsetHeight;

    // Tall enough for the form, also when it shows errors
    const height = Math.round(
      stacked ? PHONE_PANEL + mix(tall(base), tall(other), progress) : Math.max(width / 1.178, tall('login'), tall('register'))
    );
    card.style.height = `${height}px`;

    const stage = { width, height, stacked, panel: PHONE_PANEL, mirrored: base === 'register' };
    const s = shapes(stage, time);
    set(svg, { viewBox: `0 0 ${width} ${height}` });
    part.surface.forEach((el) => set(el, { d: s.surface }));
    part.lead.forEach((el) => set(el, { d: s.leadLine }));
    part.trail.forEach((el) => set(el, { d: s.trailLine }));

    // Spheres: 0 is the sign-in side and 1 the sign-up side
    const side = base === 'login' ? progress : 1 - progress;
    const radius = stacked ? 66 : width * 0.134;
    const x = stacked ? width - radius - 30 : mix(0.236, 0.764, side) * width;
    const y = stacked ? mix(PHONE_PANEL - 44, height - 48, side) : height * 0.846;
    const swell = 1 + 0.05 * Math.sin(Math.PI * progress);
    const apart = (stacked ? radius * 1.12 : width * 0.158) * swell;
    const smallY = stacked ? y + radius * 0.52 : height * 0.968;
    set(part.sphere[0], { transform: `translate(${x} ${y}) scale(${(radius / 100) * swell})` });
    part.small.forEach((el, i) => set(el, { transform: `translate(${x + (i ? apart : -apart)} ${smallY}) scale(${radius / 200})` }));
    // The light always comes from the form's side
    lights.forEach((el) => set(el, { fx: mix(0.66, 0.34, side), cx: mix(0.58, 0.42, side) }));

    part.flow.forEach((el, i) => {
      let d = '';
      for (let k = 0; k <= 12; k += 1) {
        const v = k / 12;
        const u =
          FLOW_LINES[i] +
          0.022 * Math.sin(v * 5.4 + i * 1.7 + progress * 5) +
          0.05 * Math.sin(Math.PI * progress) * Math.sin(v * 3 + i);
        d += `${k ? 'L' : 'M'}${(u * width).toFixed(1)} ${(v * height).toFixed(1)}`;
      }
      set(el, { d });
    });
    part.drop.forEach((el, i) => {
      const drop = time > 0 ? droplet(stage, i, time) : null;
      set(el, drop ? { rx: drop.rx, ry: drop.ry, transform: `translate(${drop.x} ${drop.y}) rotate(${drop.tilt})` } : { rx: 0, ry: 0 });
    });

    // Each form shows only where the surface is not
    for (const m of MODES) {
      forms[m].style.clipPath = time > 0 ? `path('${m === base ? s.ahead : s.behind}')` : '';
      forms[m].style.visibility = time > 0 || m === base ? 'visible' : 'hidden';
      forms[m].toggleAttribute('inert', m !== target);
      texts[m].style.opacity = m === base ? oldTextOpacity(time) : newTextOpacity(time);
      texts[m].setAttribute('aria-hidden', String(m !== target));
    }
  }

  function show(next) {
    if (next === target || !MODES.includes(next)) return;
    target = next;
    cancelAnimationFrame(frame);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      base = next;
      time = 0;
      draw();
    } else {
      let last = performance.now();
      const step = (now) => {
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
        last = now;
        // Switching back half-way runs the same motion backwards, without a jump
        time = Math.max(0, time + (target === base ? -dt * 1.4 : dt));
        if (time >= DURATION) {
          base = target;
          time = 0;
        }
        draw();
        if (time > 0) frame = requestAnimationFrame(step);
      };
      time = Math.max(time, 0.001);
      draw();
      frame = requestAnimationFrame(step);
    }

    // The link that was just used is now under the surface: move on to the new form
    forms[next].querySelector('h2')?.focus({ preventScroll: true });
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function click(event) {
    const link = event.target.closest('[data-liquid-show]');
    if (link) {
      event.preventDefault();
      show(link.dataset.liquidShow);
      onChange?.(link.dataset.liquidShow);
    }
    const eye = event.target.closest('.la-eye');
    if (eye) {
      const input = eye.parentElement.querySelector('input');
      const hidden = input.type === 'password';
      input.type = hidden ? 'text' : 'password';
      eye.setAttribute('aria-label', hidden ? 'Hide password' : 'Show password');
    }
  }

  draw();
  const observer = new ResizeObserver(draw);
  [card, inner('login'), inner('register')].forEach((el) => observer.observe(el));
  root.addEventListener('click', click);

  return {
    show,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('click', click);
      svg.remove();
    },
  };
}

export type LiquidMode = 'login' | 'register';
export interface LiquidSignIn {
  show(mode: LiquidMode): void;
  destroy(): void;
}
/** Typed entry point for the ported animation. */
export const liquidSignIn = liquidSignInImpl as (
  root: HTMLElement,
  options?: { mode?: LiquidMode; onChange?: (mode: LiquidMode) => void },
) => LiquidSignIn;
