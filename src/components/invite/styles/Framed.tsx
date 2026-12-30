import type { Layout } from '@/lib/templates/types';
import { ArtHero, colorsOf, SVG_FONT, SvgScript, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { PartyEvents } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder } from './photo';
import { CardText } from './scenery';

/*
 * Godh bharai designs with a frame for the family's photo (photos.cover):
 * the photo sits in the design's own frame (a circle in a rangoli, an arch of
 * marigolds, a heart balloon, a polaroid…). With no photo, the live invite
 * shows the design's emblem in the frame instead (a kalash, a lotus, bells…),
 * so it never looks empty; previews show a soft "your photo" placeholder.
 *
 * The art is drawn as SVG markup built from small helpers (marigolds, petals,
 * stars), at 390×844 like the phone it's made for; the words are HTML below
 * the frame (CardText), in the invite's own language.
 */

const W = 390, H = 844;
const f = (n: number) => n.toFixed(1);
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------------------------------------------------------------- drawing helpers (SVG markup)

function marigold(x: number, y: number, r: number, c1 = '#f28c18', c2 = '#f7c21b') {
  let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c1}"/>`;
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s += `<circle cx="${f(x + r * 0.55 * Math.cos(a))}" cy="${f(y + r * 0.55 * Math.sin(a))}" r="${f(r * 0.42)}" fill="${c2}" opacity=".85"/>`; }
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.3)}" fill="#c25a0c"/>`;
}
const petal = (x: number, y: number, rx: number, ry: number, ang: number, fill: string, op = 1) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" opacity="${op}" transform="rotate(${f(ang)} ${f(x)} ${f(y)})"/>`;
function star(x: number, y: number, r: number, fill = '#ffe9a8') {
  const pts = Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.45 : r, a = Math.PI / 2 + (i * Math.PI) / 5; return `${f(x + rr * Math.cos(a))},${f(y - rr * Math.sin(a))}`; });
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}
function rose(x: number, y: number, s: number, c = '#f2a0b4', d = '#d9708a') {
  const k = s / 120;
  let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">`;
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; o += petal(14 * Math.cos(a), 14 * Math.sin(a), 16, 22, (a * 180) / Math.PI + 90, c); }
  return o + `<circle r="13" fill="${d}"/></g>`;
}
const footprint = (x: number, y: number, a: number, c: string, s: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${a}) scale(${f(s)})"><path d="M0 -22C12 -22 14 -6 10 8C7 20 -7 20 -9 8C-12 -6 -11 -22 0 -22Z" fill="${c}"/>` +
  [[-8, -30, 4.2], [-1, -33, 3.4], [5, -32, 3], [10, -29, 2.6], [13, -24, 2.3]].map(([tx, ty, tr]) => `<circle cx="${tx}" cy="${ty}" r="${tr}" fill="${c}"/>`).join('') + '</g>';
const banana = (x: number, y: number, flip: number) =>
  `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0 0C70 20 92 70 60 110C40 80 10 60 0 40Z" fill="#3f8a2a"/><path d="M0 4C50 30 70 70 60 108" stroke="#a8d86a" stroke-width="1.6" fill="none"/></g>`;
const bell = (x: number, y: number, s: number, fill: string) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M-12 18Q-12 -2 0 -4Q12 -2 12 18Z" fill="${fill}"/><rect x="-14" y="17" width="28" height="4" rx="2" fill="#9a6416"/><circle cy="24" r="3" fill="#9a6416"/></g>`;

/** A frame's outline, in a box. */
type Shape = 'circle' | 'oval' | 'arch' | 'heart' | 'leaf' | 'rect' | 'jharokha';
function shape(kind: Shape, x: number, y: number, w: number, h: number) {
  const cx = x + w / 2, cy = y + h / 2;
  switch (kind) {
    case 'circle': { const r = w / 2; return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`; }
    case 'oval': return `M${f(x)} ${f(cy)}a${f(w / 2)} ${f(h / 2)} 0 1 0 ${f(w)} 0a${f(w / 2)} ${f(h / 2)} 0 1 0 ${f(-w)} 0Z`;
    case 'arch': { const r = w / 2; return `M${f(x)} ${f(y + h)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h)}Z`; }
    case 'heart': return `M${f(cx)} ${f(y + h)}C${f(x - w * 0.08)} ${f(y + h * 0.58)} ${f(x + w * 0.02)} ${f(y - h * 0.04)} ${f(cx)} ${f(y + h * 0.24)}C${f(x + w * 0.98)} ${f(y - h * 0.04)} ${f(x + w * 1.08)} ${f(y + h * 0.58)} ${f(cx)} ${f(y + h)}Z`;
    case 'leaf': return `M${f(cx)} ${f(y)}C${f(x + w * 0.92)} ${f(y + h * 0.22)} ${f(x + w * 1.04)} ${f(y + h * 0.86)} ${f(cx)} ${f(y + h)}C${f(x - w * 0.04)} ${f(y + h * 0.86)} ${f(x + w * 0.08)} ${f(y + h * 0.22)} ${f(cx)} ${f(y)}Z`;
    case 'rect': return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
    case 'jharokha': return `M${f(x)} ${f(y + h)}V${f(y + h * 0.38)}C${f(x)} ${f(y + h * 0.2)} ${f(x + w * 0.22)} ${f(y + h * 0.16)} ${f(x + w * 0.3)} ${f(y + h * 0.08)}C${f(x + w * 0.38)} ${f(y)} ${f(x + w * 0.46)} ${f(y)} ${f(cx)} ${f(y - h * 0.04)}C${f(x + w * 0.54)} ${f(y)} ${f(x + w * 0.62)} ${f(y)} ${f(x + w * 0.7)} ${f(y + h * 0.08)}C${f(x + w * 0.78)} ${f(y + h * 0.16)} ${f(x + w)} ${f(y + h * 0.2)} ${f(x + w)} ${f(y + h * 0.38)}V${f(y + h)}Z`;
  }
}

// ---------------------------------------------------------------- emblems (the frame with no photo)

type Emblem = (cx: number, cy: number, s: number) => string;
const emKalash: Emblem = (cx, cy, s) => {
  const k = s / 200, leaves = [0.47, 0.94, 1.41, 1.73, 2.2, 2.67].map((a, j) =>
    `<path d="M0 -62 q${f(20 * Math.cos(a))} ${f(-40 * Math.abs(Math.sin(a)) - 10)} ${f(48 * Math.cos(a))} ${f(-26 - 30 * Math.abs(Math.sin(a)))} q${f(-8 * Math.cos(a))} 20 ${f(-48 * Math.cos(a))} ${f(26 + 30 * Math.abs(Math.sin(a)))}Z" fill="${j % 2 ? '#3f7a2a' : '#5a9a3a'}"/>`).join('');
  return `<g transform="translate(${f(cx)} ${f(cy + 22 * k)}) scale(${f(k * 0.82)})">${leaves}<ellipse cx="0" cy="-84" rx="24" ry="28" fill="#6a4220"/><path d="M-34 -60h68l-6 14h-56Z" fill="#d9a234"/><path d="M-28 -46C-90 -20 -80 60 -34 70H34C80 60 90 -20 28 -46Z" fill="#d9a234"/><path d="M-60 4q60 26 120 0" stroke="#a8321e" stroke-width="5" fill="none"/></g>`;
};
const emDiya: Emblem = (cx, cy, s) => { const k = s / 120; return `<g transform="translate(${f(cx)} ${f(cy + 10 * k)}) scale(${f(k)})"><path d="M-34 0q34 28 68 0q-8 14-34 16q-26-2-34-16Z" fill="#d9a234"/><path d="M0 -40c12 16 12 28 0 36c-12 -8 -12 -20 0 -36Z" fill="#f7a21b"/><path d="M0 -28c6 9 6 15 0 20c-6 -5 -6 -11 0 -20Z" fill="#fff3c4"/></g>`; };
const emLotus: Emblem = (cx, cy, s) => { const k = s / 150; return `<g transform="translate(${f(cx)} ${f(cy + 18 * k)}) scale(${f(k * 1.2)})">${[-62, -31, 31, 62].map((a) => petal(0, 6, 13, 34, a, '#f39ab2')).join('')}${[-18, 18].map((a) => petal(0, 0, 12, 32, a, '#f7b6c8')).join('')}${petal(0, -4, 10, 30, 0, '#fbd2de')}<circle cx="0" cy="18" r="6" fill="#f6c94a"/></g>`; };
const emMoonStar: Emblem = (cx, cy, s) => { const r = s * 0.28; return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#f6d58a"/><circle cx="${f(cx + r * 0.45)}" cy="${f(cy - r * 0.3)}" r="${f(r * 0.9)}" fill="#3a2f6e"/>${star(cx - r * 0.35, cy + r * 0.35, r * 0.42, '#ffd36b')}`; };
const emHeart: Emblem = (cx, cy, s) => { const w = s * 0.42; return `<path d="${shape('heart', cx - w / 2, cy - w * 0.42, w, w * 0.9)}" fill="#f29bb0"/>`; };
const emFeet: Emblem = (cx, cy, s) => footprint(cx - s * 0.14, cy + s * 0.08, -14, '#f29bb0', s / 150) + footprint(cx + s * 0.14, cy - s * 0.06, 10, '#a8c8ec', s / 150);
const emBells: Emblem = (cx, cy, s) => { const k = s / 150; return [-34, 0, 34].map((dx) => `<line x1="${f(cx + dx * k)}" y1="${f(cy - 52 * k)}" x2="${f(cx + dx * k)}" y2="${f(cy - 16 * k)}" stroke="#d9a234" stroke-width="1.4"/>` + bell(cx + dx * k, cy - 10 * k, k * 1.4, '#d9a234')).join(''); };
const emMor: Emblem = (cx, cy, s) => { const k = s / 150; return `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(k)})">${petal(0, 0, 30, 42, 0, '#2f8a4a')}${petal(0, 0, 21, 30, 0, '#d9a234')}${petal(0, 2, 14, 20, 0, '#1a6aa8')}${petal(0, 4, 7, 10, 0, '#0a1a4a')}</g>`; };
const emMandala: Emblem = (cx, cy, s) => {
  let o = '';
  for (const [r0, n, r, c] of [[s * 0.3, 16, s * 0.07, '#f28c18'], [s * 0.2, 12, s * 0.055, '#ffffff'], [s * 0.11, 8, s * 0.045, '#f7c21b']] as const)
    for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI) / n; o += petal(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), r * 0.6, r, (a * 180) / Math.PI + 90, c); }
  return o + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 0.05)}" fill="#e2462a"/>`;
};
const BANGLES = ['#d6243a', '#1f9e5a', '#e8b84a', '#c2185b', '#7a3fc4'];
const emBangles: Emblem = (cx, cy, s) => Array.from({ length: 7 }, (_, j) => `<ellipse cx="${f(cx)}" cy="${f(cy + s * 0.18 - j * s * 0.06)}" rx="${f(s * 0.26)}" ry="${f(s * 0.09)}" fill="none" stroke="${BANGLES[j % 5]}" stroke-width="${f(s * 0.03)}"/>`).join('');
const emPaisley: Emblem = (cx, cy, s) => { const k = s / 110; return `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(k)})"><path d="M0 34C-34 34 -40 -6 -16 -30C-2 -44 22 -44 24 -26C26 -12 12 -8 6 -16" fill="none" stroke="#8a3a12" stroke-width="2.6" stroke-linecap="round"/><circle cx="-6" cy="4" r="6" fill="#8a3a12"/></g>`; };
const emRose: Emblem = (cx, cy, s) => rose(cx, cy, s * 0.5);
const emLeaf: Emblem = (cx, cy, s) => {
  const w = s * 0.36;
  let o = `<path d="${shape('leaf', cx - w / 2, cy - w * 0.6, w, w * 1.2)}" fill="none" stroke="#e8b84a" stroke-width="2.4"/><path d="M${f(cx)} ${f(cy - w * 0.6)}V${f(cy + w * 0.75)}" stroke="#e8b84a" stroke-width="1.6"/>`;
  for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) o += `<path d="M${f(cx)} ${f(cy - w * 0.3 + i * w * 0.22)} q${f(sg * w * 0.22)} ${f(-w * 0.12)} ${f(sg * w * 0.36)} ${f(-w * 0.06)}" stroke="#e8b84a" stroke-width="1.2" fill="none"/>`;
  return o;
};
const emUmbrella: Emblem = (cx, cy, s) => { const r = s * 0.28; return `<path d="M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(cy)}q${f(-r / 3)} ${f(-r * 0.15)} ${f((-r * 2) / 3)} 0q${f(-r / 3)} ${f(-r * 0.15)} ${f((-r * 2) / 3)} 0q${f(-r / 3)} ${f(-r * 0.15)} ${f((-r * 2) / 3)} 0Z" fill="#f29bb0"/><path d="M${f(cx)} ${f(cy)}v${f(r * 0.8)}q0 ${f(r * 0.2)} ${f(-r * 0.2)} ${f(r * 0.2)}" stroke="#8a5a7a" stroke-width="2" fill="none"/>`; };

// ---------------------------------------------------------------- the designs

type Design = {
  /** Art behind the frame, and art over it (a plank, a caption…). */
  back: (c: FullColors, id: string) => string; front?: (c: FullColors, id: string) => string;
  frame: Shape; box: [number, number, number, number]; rot?: number;
  /** The frame's border, drawn over the photo ({d} is its outline). */
  ring?: (c: FullColors, id: string) => string;
  /** What fills the frame with no photo: its ground and emblem. */
  ground: (c: FullColors) => string; emblem: Emblem;
  /** Where the words start (a top-[…%] class), and its value for the swatch. */
  text: string;
};
const linear = (id: string, a: string, b: string) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const radial = (id: string, a: string, b: string) => `<defs><radialGradient id="${id}" cx="50%" cy="28%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const gold = (id: string) => `<defs><linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c0"/><stop offset=".5" stop-color="#e8b84a"/><stop offset="1" stop-color="#9a6416"/></linearGradient><filter id="${id}-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#2a0a00" flood-opacity=".35"/></filter></defs>`;
const goldRing = (w = 6) => (_c: FullColors, id: string) => `<path d="{d}" fill="none" stroke="url(#${id}-g)" stroke-width="${w}" filter="url(#${id}-sh)"/>`;
const plainRing = (w: number, color: (c: FullColors) => string) => (c: FullColors) => `<path d="{d}" fill="none" stroke="${color(c)}" stroke-width="${w}"/>`;
const marigoldSwags = (y0 = 30) => { let o = ''; for (let sw = 0; sw < 3; sw++) for (let i = 0; i < 15; i++) { const t = i / 14; o += marigold(12 + sw * 122 + 122 * t, y0 + 38 * 4 * t * (1 - t), 7, i % 2 ? '#f28c18' : '#e2462a'); } return o; };
const strand = (x: number, y0: number, n: number, gap: number, white = true) => { let o = ''; for (let i = 0; i < n; i++) o += white && i % 3 === 0 ? marigold(x, y0 + i * gap, 6.2, '#fff3e0', '#ffffff') : marigold(x, y0 + i * gap, 6.2, '#f28c18'); return o; };

const DESIGNS: Record<string, Design> = {
  kangan: {
    back: (c, id) => {
      let o = radial(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (let i = 0; i < 9; i++) { const r = 148 - i * 6; o += `<path d="M${195 - r} 250A${r} ${r} 0 0 1 ${195 + r} 250" fill="none" stroke="${BANGLES[i % 5]}" stroke-width="4.6" stroke-linecap="round"/>`; }
      const R = rnd(7); for (let i = 0; i < 90; i++) { const a = Math.PI + R() * Math.PI, r = 100 + R() * 52; o += `<circle cx="${f(195 + r * Math.cos(a))}" cy="${f(250 + r * Math.sin(a))}" r="${f(0.4 + R())}" fill="#fff" opacity="${f(0.3 + R() * 0.6)}"/>`; }
      return o + `<rect x="40" y="248" width="40" height="5" rx="2.5" fill="url(#${id}-g)"/><rect x="310" y="248" width="40" height="5" rx="2.5" fill="url(#${id}-g)"/>`;
    },
    frame: 'circle', box: [110, 118, 170, 170], ring: goldRing(7), ground: (c) => c.heroVia, emblem: emBangles, text: 'top-[37.5%]'
  },
  chanda: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo);
      const R = rnd(2); for (let i = 0; i < 60; i++) o += `<circle cx="${f(R() * W)}" cy="${f(R() * 330)}" r="${f(0.5 + R())}" fill="#fff" opacity="${f(0.3 + R() * 0.6)}"/>`;
      for (const [x, L, r] of [[46, 80, 10], [344, 64, 9], [300, 150, 7], [86, 150, 7]]) o += `<line x1="${x}" y1="0" x2="${x}" y2="${L}" stroke="#f6d58a" stroke-width=".8"/>${star(x, L + r, r)}`;
      return o;
    },
    front: (c) => `<path d="M0 330q60-36 120 0t120 0t150 0V${H}H0Z" fill="${c.surface}"/>`,
    frame: 'circle', box: [98, 70, 194, 194], ring: () => '<path d="{d}" fill="none" stroke="#fff3c4" stroke-width="5"/><path d="{d}" fill="none" stroke="#f6d58a" stroke-width="16" opacity=".22"/>',
    ground: () => '#3a2f6e', emblem: emMoonStar, text: 'top-[41.5%]'
  },
  kumbh: {
    back: (c, id) => `<rect width="${W}" height="${H}" fill="${c.heroFrom}"/>${gold(id)}<rect width="${W}" height="${H}" fill="none" stroke="${c.primary}" stroke-width="10"/>${marigoldSwags()}${strand(44, 90, 15, 15)}${strand(346, 90, 15, 15)}`,
    frame: 'arch', box: [95, 82, 200, 232], ring: goldRing(6), ground: (c) => c.heroVia, emblem: emKalash, text: 'top-[39.5%]'
  },
  rangoli: {
    back: (c, id) => {
      let o = radial(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (const [r0, n, col, r] of [[150, 40, '#f28c18', 14], [128, 32, '#ffffff', 11], [108, 28, '#f7c21b', 10]] as const)
        for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI) / n; o += petal(195 + r0 * Math.cos(a), 200 + r0 * Math.sin(a), r * 0.62, r, (a * 180) / Math.PI + 90, col); }
      return o;
    },
    frame: 'circle', box: [103, 108, 184, 184], ring: goldRing(6), ground: (c) => c.heroVia, emblem: emMandala, text: 'top-[44%]'
  },
  jhulna: {
    back: (c, id) => `${linear(`${id}-bg`, c.heroFrom, c.heroTo)}${gold(id)}<rect x="20" y="30" width="350" height="14" rx="6" fill="#8a5a2a"/>${Array.from({ length: 15 }, (_, i) => marigold(100, 52 + i * 13, 6, i % 2 ? '#f28c18' : '#e2462a') + marigold(290, 52 + i * 13, 6, i % 2 ? '#f28c18' : '#e2462a')).join('')}`,
    front: () => `<path d="M86 316h218l-10 16h-198Z" fill="#8a5a2a"/>${Array.from({ length: 14 }, (_, i) => marigold(96 + i * 15, 340, 5, '#fff3e0', '#ffffff')).join('')}`,
    frame: 'oval', box: [108, 90, 174, 222], ring: goldRing(7), ground: (c) => c.heroVia, emblem: emDiya, text: 'top-[43%]'
  },
  paalna: {
    back: (c, id) => `${linear(`${id}-bg`, c.heroFrom, c.heroTo)}${gold(id)}<line x1="195" y1="0" x2="195" y2="40" stroke="#9aa8c0"/><rect x="125" y="38" width="140" height="4" rx="2" fill="#c9a06a"/>${[[135, 26], [255, 30]].map(([x, L]) => `<line x1="${x}" y1="42" x2="${x}" y2="${42 + L}" stroke="#9aa8c0" stroke-width=".8"/>${star(x, 52 + L, 8, '#f6c94a')}`).join('')}<g filter="url(#${id}-sh)"><rect x="98" y="88" width="194" height="228" fill="#fff" transform="rotate(-4 195 202)"/></g>`,
    front: (c) => `<text x="195" y="300" text-anchor="middle" font-size="24" fill="${c.accent}" transform="rotate(-4 195 202)" style="font-family:${SVG_FONT.vibes}">baby on the way</text>`,
    frame: 'rect', box: [110, 100, 170, 170], rot: -4, ground: (c) => c.heroVia, emblem: emMoonStar, text: 'top-[41%]'
  },
  mor: {
    back: (c, id) => {
      let o = radial(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (let k = 0; k < 15; k++) {
        const a = ((-172 + k * (164 / 14)) * Math.PI) / 180, L = 170, x2 = 195 + L * Math.cos(a), y2 = 215 + L * Math.sin(a), d = (a * 180) / Math.PI + 90;
        o += `<line x1="195" y1="215" x2="${f(x2)}" y2="${f(y2)}" stroke="#8ab84a" stroke-width="1.2" opacity=".7"/>${petal(x2, y2, 15, 21, d, '#2f8a4a')}${petal(x2, y2, 10, 14, d, '#d9a234')}${petal(x2, y2, 6, 9, d, '#1a6aa8')}`;
      }
      return o;
    },
    frame: 'circle', box: [117, 137, 156, 156], ring: goldRing(6), ground: (c) => c.heroVia, emblem: emMor, text: 'top-[38%]'
  },
  kamal: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroVia) + gold(id) + `<rect y="300" width="${W}" height="${H - 300}" fill="${c.heroTo}"/>`;
      for (let y = 312; y < 840; y += 22) o += `<path d="M0 ${y}q48-6 97 0t97 0t97 0t97 0" stroke="#fff" stroke-width="1" fill="none" opacity=".5"/>`;
      return o;
    },
    front: () => `<g transform="translate(195 262) scale(1.15)"><ellipse cx="0" cy="30" rx="70" ry="13" fill="#3f8a5a"/>${[-62, -31, 31, 62].map((a) => petal(0, 6, 13, 34, a, '#f39ab2')).join('')}${[-18, 18].map((a) => petal(0, 0, 12, 32, a, '#f7b6c8')).join('')}</g>`,
    frame: 'circle', box: [117, 60, 156, 156], ring: plainRing(4, (c) => c.alt), ground: () => '#fbe1e8', emblem: emLotus, text: 'top-[41.2%]'
  },
  thali: {
    back: (c, id) => {
      let o = radial(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id) + `<circle cx="195" cy="200" r="150" fill="url(#${id}-g)" filter="url(#${id}-sh)"/>`;
      for (let k = 0; k < 36; k++) o += `<circle cx="${f(195 + 140 * Math.cos((k * Math.PI) / 18))}" cy="${f(200 + 140 * Math.sin((k * Math.PI) / 18))}" r="2" fill="#9a6416"/>`;
      for (let a = 0; a < 360; a += 45) o += marigold(195 + 112 * Math.cos((a * Math.PI) / 180), 200 + 112 * Math.sin((a * Math.PI) / 180), 9);
      return o;
    },
    frame: 'circle', box: [120, 125, 150, 150], ring: plainRing(4, () => '#9a6416'), ground: () => '#c99a3a', emblem: emDiya, text: 'top-[43.8%]'
  },
  kolam: {
    back: (c, id) => {
      let o = `<rect width="${W}" height="${H}" fill="${c.heroFrom}"/>${gold(id)}`;
      for (let i = 0; i < 4; i++) o += banana(0, -30 + i * 80, 1) + banana(W, -30 + i * 80, -1);
      for (let k = 0; k < 20; k++) { const a = (k * Math.PI) / 10; o += marigold(195 + 112 * Math.cos(a), 190 + 112 * Math.sin(a), 6.6); }
      return o + '<circle cx="195" cy="190" r="98" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 6"/>';
    },
    frame: 'circle', box: [115, 110, 160, 160], ring: plainRing(3, () => '#fff'), ground: (c) => c.heroTo, emblem: emMandala, text: 'top-[40.5%]'
  },
  mehndi: {
    back: (c) => {
      const ink = c.accent;
      let o = `<rect width="${W}" height="${H}" fill="${c.heroFrom}"/><rect x="10" y="10" width="370" height="824" fill="none" stroke="${ink}" stroke-width="1.2" stroke-dasharray="6 4"/>`;
      for (const [x, y, s, a] of [[52, 120, 1, -20], [338, 120, 1, 200], [48, 280, 0.8, 30], [342, 280, 0.8, 150]]) o += `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 34C-34 34 -40 -6 -16 -30C-2 -44 22 -44 24 -26C26 -12 12 -8 6 -16" fill="none" stroke="${ink}" stroke-width="2.2"/><circle cx="-6" cy="4" r="4.5" fill="${ink}"/></g>`;
      return o;
    },
    frame: 'arch', box: [100, 60, 190, 244], ring: plainRing(3, (c) => c.accent), ground: (c) => c.heroVia, emblem: emPaisley, text: 'top-[39%]'
  },
  gubbara: {
    back: (c, id) => `${linear(`${id}-bg`, c.heroFrom, c.heroTo)}${gold(id)}${[[70, 120, '#f6d58a'], [320, 100, '#bfe3c8'], [330, 230, '#d6c2f0'], [60, 250, '#a8c8ec']].map(([x, y, col]) => `<line x1="${x}" y1="${(y as number) + 30}" x2="195" y2="330" stroke="#8a98b0" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="24" ry="30" fill="${col}"/>`).join('')}<line x1="195" y1="300" x2="195" y2="330" stroke="#8a98b0"/>`,
    frame: 'heart', box: [108, 82, 174, 200], ring: (c, id) => `<path d="{d}" fill="none" stroke="${c.alt}" stroke-width="6" filter="url(#${id}-sh)"/>`, ground: () => '#fde4ea', emblem: emHeart, text: 'top-[41.7%]'
  },
  padchinh: {
    back: (c, id) => `<rect width="${W}" height="${H}" fill="${c.heroFrom}"/>${gold(id)}${[[40, 320, -10], [62, 280, 8], [46, 240, -10], [330, 120, 10], [352, 80, -8], [334, 40, 10]].map(([x, y, a], i) => footprint(x, y, a, i % 2 ? c.alt : '#a8c8ec', 0.7)).join('')}<g filter="url(#${id}-sh)"><rect x="98" y="62" width="194" height="240" fill="#fff" transform="rotate(3 195 182)"/></g>`,
    front: (c) => `<text x="195" y="288" text-anchor="middle" font-size="24" fill="${c.accent}" transform="rotate(3 195 182)" style="font-family:${SVG_FONT.vibes}">tiny feet, big love</text>`,
    frame: 'rect', box: [110, 74, 170, 180], rot: 3, ground: () => '#fbe8ee', emblem: emFeet, text: 'top-[40.3%]'
  },
  ghantika: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id) + '<path d="M40 330V170Q40 40 195 40Q350 40 350 170V330" fill="none" stroke="#e8b84a" stroke-width="5"/>';
      for (let k = 0; k < 13; k++) { const a = Math.PI * (1 - k / 12); o += marigold(195 + 155 * Math.cos(a), 170 - 130 * Math.sin(a), 6.6, k % 2 ? '#f28c18' : '#e2462a'); }
      for (const [x, L] of [[78, 90], [312, 90]]) o += `<line x1="${x}" y1="60" x2="${x}" y2="${60 + L}" stroke="#e8b84a"/>${bell(x, 64 + L, 1, `url(#${id}-g)`)}`;
      return o;
    },
    frame: 'arch', box: [110, 88, 170, 214], ring: goldRing(5), ground: (c) => c.heroTo, emblem: emBells, text: 'top-[39%]'
  },
  jharokha: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (let y = 0; y < H; y += 26) for (let x = (y / 26) % 2 ? 0 : 13; x < 400; x += 26) o += `<path d="M${x} ${y - 5}l5 5-5 5-5-5Z" fill="${c.primary}" opacity=".12"/>`;
      return o;
    },
    front: (c) => `<path d="M80 316h230v12h-230Z" fill="${c.primary}"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${88 + i * 14}" cy="334" r="3.5" fill="${c.primary}"/>`).join('')}`,
    frame: 'jharokha', box: [92, 74, 206, 240], ring: (c) => `<path d="{d}" fill="none" stroke="${c.primary}" stroke-width="12"/><path d="{d}" fill="none" stroke="#f3c26a" stroke-width="3"/>`,
    ground: (c) => c.heroVia, emblem: emDiya, text: 'top-[41.7%]'
  },
  phoolmala: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (let k = 0; k < 26; k++) { const a = (k * 2 * Math.PI) / 26, x = 195 + 102 * Math.cos(a), y = 192 + 102 * Math.sin(a); o += petal(x, y, 10, 15, (a * 180) / Math.PI, '#9ab88a') + rose(x, y, k % 2 ? 34 : 40, k % 3 ? c.alt : '#fbe0c8', k % 3 ? c.primary : '#e8a07a'); }
      return o;
    },
    frame: 'circle', box: [110, 107, 170, 170], ground: () => '#fde8ec', emblem: emRose, text: 'top-[39%]'
  },
  peepal: {
    back: (c, id) => {
      let o = radial(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      const R = rnd(5); for (let i = 0; i < 30; i++) { const x = R() * W, y = R() * 340; o += `<path d="${shape('leaf', x - 8, y - 10, 16, 20)}" fill="#e8b84a" opacity=".12"/>`; }
      return o;
    },
    front: (_c, id) => `<path d="M195 314v30" stroke="url(#${id}-g)" stroke-width="5"/>`,
    frame: 'leaf', box: [102, 52, 186, 262], ring: goldRing(6), ground: (c) => c.heroVia, emblem: emLeaf, text: 'top-[42.2%]'
  },
  sonera: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id) + `<rect x="74" y="54" width="242" height="276" rx="10" fill="none" stroke="url(#${id}-g)" stroke-width="14" filter="url(#${id}-sh)"/>`;
      for (const [x, y] of [[74, 54], [316, 54], [74, 330], [316, 330]]) o += `<circle cx="${x}" cy="${y}" r="14" fill="url(#${id}-g)"/><circle cx="${x}" cy="${y}" r="6" fill="${c.heroFrom}"/>`;
      for (const [x, y] of [[195, 54], [195, 330], [74, 192], [316, 192]]) o += petal(x, y, 6, 14, x === 195 ? 0 : 90, '#e8b84a');
      return o;
    },
    frame: 'rect', box: [90, 70, 210, 244], ground: (c) => c.heroVia, emblem: emKalash, text: 'top-[41.7%]'
  },
  chhatri: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id) + `<path d="M50 120A145 120 0 0 1 340 120q-48-18-97 0q-48-18-97 0q-48-18-96 0Z" fill="${c.alt}" filter="url(#${id}-sh)"/>`;
      for (let x = 70; x < 330; x += 40) { const L = 40 + ((x % 80) >> 1); o += `<path d="M${x} 124v${L}" stroke="#c9a0b8" stroke-width=".8"/>${emHeart(x, 130 + L, 40)}`; }
      const R = rnd(9); for (let i = 0; i < 30; i++) o += `<circle cx="${f(30 + R() * 330)}" cy="${f(140 + R() * 190)}" r="${f(1.5 + R() * 1.5)}" fill="#a8c8ec" opacity=".7"/>`;
      return o;
    },
    frame: 'circle', box: [125, 140, 140, 140], ring: plainRing(5, (c) => c.alt), ground: () => '#fbe6ef', emblem: emUmbrella, text: 'top-[38%]'
  },
  gulabi: {
    back: (c, id) => {
      let o = linear(`${id}-bg`, c.heroFrom, c.heroTo) + gold(id);
      for (let k = 0; k < 22; k++) { const a = Math.PI * (1 - k / 21), x = 195 + 122 * Math.cos(a), y = 190 - 122 * Math.sin(a); o += petal(x, y, 8, 14, (-a * 180) / Math.PI, '#9ab88a') + rose(x, y, 30 + (k % 3) * 6, k % 2 ? '#f2c4b0' : c.alt, k % 2 ? '#e08a70' : c.primary); }
      for (let y = 200; y < 330; y += 22) o += rose(73, y, 32, c.alt, c.primary) + rose(317, y, 32, c.alt, c.primary);
      return o;
    },
    frame: 'arch', box: [105, 100, 180, 226], ring: () => '<path d="{d}" fill="none" stroke="#fff" stroke-width="4"/>', ground: () => '#fdeee8', emblem: emRose, text: 'top-[41.7%]'
  },
};

// ---------------------------------------------------------------- the look

function Art({ d, c, id, pic, placeholder }: { d: Design; c: FullColors; id: string; pic: ReturnType<typeof picOf>; placeholder: boolean }) {
  const [x, y, w, h] = d.box, outline = shape(d.frame, x, y, w, h), s = Math.min(w, h);
  const turn = d.rot ? `rotate(${d.rot} ${x + w / 2} ${y + h / 2})` : undefined;
  return (
    <>
      <g dangerouslySetInnerHTML={{ __html: d.back(c, id) }} />
      <g transform={turn}>
        <clipPath id={`${id}-clip`}><path d={outline} /></clipPath>
        <g clipPath={`url(#${id}-clip)`}>
          {pic ? <SvgPic pic={pic} x={x} y={y} w={w} h={h} fill={0.62} faceY={0.45} />
            : placeholder ? <SvgPicPlaceholder id={id} x={x} y={y} w={w} h={h} label="Your photo" tint={c.heroVia} ink={c.accent} kind="grown" />
            : <><path d={outline} fill={d.ground(c)} /><g dangerouslySetInnerHTML={{ __html: d.emblem(x + w / 2, y + h / 2, s) }} /></>}
        </g>
        {d.ring && <g dangerouslySetInnerHTML={{ __html: d.ring(c, id).replaceAll('{d}', outline) }} />}
      </g>
      {d.front && <g dangerouslySetInnerHTML={{ __html: d.front(c, id) }} />}
    </>
  );
}

function framed(layout: Layout): StyleView {
  const d = DESIGNS[layout];
  function Hero({ invite, design, framed: inFrame, H1, t }: StyleProps) {
    const c = colorsOf(design), id = `fr-${design.id}`;
    return (
      <ArtHero framed={inFrame}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <Art d={d} c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, inFrame)} />
        </svg>
        <CardText invite={invite} t={t} H1={H1} box={`inset-x-[8%] bottom-[3%] ${d.text}`} ink={c.heroText} accent={c.accent} names="inline" title titleFirst
          namesClass="font-script text-[9cqw]" titleClass="font-script text-[13cqw]" blessingClass="text-[3.6cqw]" kickerClass="text-[3.6cqw] opacity-90" date="line" />
      </ArtHero>
    );
  }
  function Events(props: StyleProps) {
    return <PartyEvents {...props} c={colorsOf(props.design)} title="font-script text-[48px] font-normal" />;
  }
  function Swatch({ design, names: [a, b], size }: SwatchProps) {
    const c = colorsOf(design), id = `frs-${design.id}`, s = b ? `${a} & ${b}` : a;
    // The top of the phone at its own proportions: the frame, then the names where the words begin.
    return (
      <SwatchSvg size={size} band={110}>
        <g transform="translate(5 0)"><Art d={d} c={c} id={id} pic={null} placeholder /></g>
        {size === 'lg' && <SvgScript text={s} y={(parseFloat(d.text.slice(5)) / 100) * H + 92} size={38} fill={c.accent} latinFont={SVG_FONT.vibes} width={320} />}
      </SwatchSvg>
    );
  }
  return { Hero, Events, Swatch, rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] font-normal text-inv-heading', subClass: 'text-muted' } };
}

export const kangan = framed('kangan'), chanda = framed('chanda'), kumbh = framed('kumbh'), rangoli = framed('rangoli'), jhulna = framed('jhulna');
export const paalna = framed('paalna'), mor = framed('mor'), kamal = framed('kamal'), thali = framed('thali'), kolam = framed('kolam');
export const mehndi = framed('mehndi'), gubbara = framed('gubbara'), padchinh = framed('padchinh'), ghantika = framed('ghantika'), jharokha = framed('jharokha');
export const phoolmala = framed('phoolmala'), peepal = framed('peepal'), sonera = framed('sonera'), chhatri = framed('chhatri'), gulabi = framed('gulabi');
