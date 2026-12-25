/*
 * The video invite, drawn frame by frame on a canvas. Every frame is a pure
 * function of time, so the live preview and the exported MP4 are identical,
 * and any frame can be drawn in any order.
 *
 * 720×1280 (9:16, for WhatsApp Status, Reels and chats), 24 seconds or more:
 *   0–5s     the top of the invite (or a blooming mandala and "you are cordially invited")
 *   5–12s    the couple: photos slide in inside gold rings, names below
 *   11.6s–   every function in its own scene, one after another: a painted
 *            backdrop for that kind of function (Haldi, Mehndi, Sangeet, puja,
 *            wedding, reception…) with a card of its name, date, time and place
 *   last 4s  "Will you join us?" and the couple, then a fade out
 * See plan() for the timing.
 */
import type { Colors, Frame, Layout, Ornament } from '@/lib/templates/types';
import type { PhotoCrop } from '@/lib/types';
import { scriptOf } from '@/lib/templates/languages';
import { diamond, fitSize, withAlpha } from '@/lib/family-card';
import { BACK_H, BACK_W, backdrop, type FnKind } from './backdrops';

export const VIDEO_W = 720;
export const VIDEO_H = 1280;
export const VIDEO_FPS = 30;
export const VIDEO_SECONDS = 24;

export type VideoPhoto = { img: CanvasImageSource & { width: number; height: number }; crop: PhotoCrop };

/**
 * The couple's invite exactly as guests see it on a phone, as one tall
 * picture 720 video pixels wide. When present, the video is made from it, so
 * it always matches the design they chose.
 */
export type VideoPage = {
  img: CanvasImageSource & { width: number; height: number };
  /** Picture pixels per video pixel. */
  scale: number;
  /** Where the functions section starts, in video pixels from the top (the opening stops above it). */
  eventsTop: number;
  /** A soft, blurred copy of the top of the invite, behind the couple and the closing. */
  backdrop: CanvasImageSource;
};

/** The design's shape: it decides how the functions' scenes look and move. */
export type VideoLook = { layout: Layout; ornament: Ornament; frame: Frame };

export type VideoFonts = { script: string; display: string; body: string; blessing: string; lang: string };

export type VideoInput = {
  partner1: string; partner2: string;
  blessing: string;
  /** "You and your family are cordially invited" in the guest language. */
  invited: string;
  weekday: string; day: number; month: string; year: number;
  time: string; place: string;
  /** Heading over the functions, and the closing line, in the guest language. */
  celebrations: string; closing: string; and: string;
  /** Every function, in order; the wedding day itself when the invite lists none. */
  events: { name: string; date: string; time: string; place: string; kind: FnKind }[];
  colors: Colors;
  look: VideoLook;
  /** The couple's photos, with the round crop they chose (fractions of each photo). */
  photos: { groom?: VideoPhoto; bride?: VideoPhoto };
  fonts: VideoFonts;
  /** The invite itself; without it the video uses its own drawn style. */
  page?: VideoPage;
  /** Unpaid: SAMPLE across every frame. */
  sample: boolean;
};

// ---------------------------------------------------------------- timing

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const easeInOut = (x: number) => { const k = clamp01(x); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
/** 0 → 1 over [start, start + dur]. */
const prog = (t: number, start: number, dur: number) => clamp01((t - start) / dur);
/** Overshoots a little and settles: for things that pop into place. */
const easeOutBack = (x: number) => { const k = clamp01(x), c = 1.5; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };

// Each function gets its own scene, from FN_START, then the closing.
const FN_START = 11.6, FN_SLOT = 4.6, FN_MIN = 3.4, FN_IRIS = 0.75, CLOSE_LEN = 4.4, MAX_SECONDS = 60;

/**
 * When things happen: each function gets `slot` seconds (4.6, less when there
 * are many, so the video stays within a minute), then the closing.
 */
function plan(input: VideoInput) {
  const n = input.events.length;
  const slot = n ? Math.max(FN_MIN, Math.min(FN_SLOT, (MAX_SECONDS - FN_START - CLOSE_LEN) / n)) : 0;
  const closeAt = Math.max(VIDEO_SECONDS - CLOSE_LEN, FN_START + n * slot);
  return { n, slot, closeAt, total: closeAt + CLOSE_LEN };
}

/** How long this video runs, in seconds. */
export const videoSeconds = (input: VideoInput) => plan(input).total;
/** Visible between `from` and `to`, fading over `fade` seconds at each end. */
const windowAlpha = (t: number, from: number, to: number, fade = 0.6) =>
  Math.min(clamp01((t - from) / fade), clamp01((to - t) / fade));

// Deterministic "random" numbers, so every render of a frame is the same.
const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- text

type Ctx = CanvasRenderingContext2D;

/** The font for a piece of text: its own script's font when it isn't Latin. */
function fontFor(f: VideoFonts, text: string, kind: keyof VideoFonts) {
  if (kind === 'blessing') return f.blessing;
  return scriptOf(text) === 'latin' ? f[kind] : f.lang;
}

function textAt(g: Ctx, s: string, x: number, y: number, opts: { font: (px: number) => string; size: number; width: number; color: string; alpha?: number; min?: number }) {
  if (!s) return;
  g.save();
  g.globalAlpha *= opts.alpha ?? 1;
  fitSize(g, s, opts.font, opts.size, opts.width, opts.min ?? 16);
  g.fillStyle = opts.color;
  g.fillText(s, x, y);
  g.restore();
}

// ---------------------------------------------------------------- decoration

function background(g: Ctx, k: Colors, t: number) {
  const bg = g.createRadialGradient(VIDEO_W / 2, -160, 40, VIDEO_W / 2, -160, VIDEO_H * 1.3);
  bg.addColorStop(0, k.heroFrom); bg.addColorStop(0.5, k.heroVia); bg.addColorStop(1, k.heroTo);
  g.fillStyle = bg; g.fillRect(0, 0, VIDEO_W, VIDEO_H);
  // A slow light sweep, so the background is never quite still.
  const sweep = g.createLinearGradient(0, 0, VIDEO_W, VIDEO_H);
  const p = ((t % VIDEO_SECONDS) / VIDEO_SECONDS) * 1.4 - 0.2;
  sweep.addColorStop(clamp01(p - 0.15), 'rgba(255,255,255,0)');
  sweep.addColorStop(clamp01(p), 'rgba(255,255,255,0.06)');
  sweep.addColorStop(clamp01(p + 0.15), 'rgba(255,255,255,0)');
  g.fillStyle = sweep; g.fillRect(0, 0, VIDEO_W, VIDEO_H);
}

function frame(g: Ctx, k: Colors) {
  g.save();
  g.strokeStyle = withAlpha(k.accent, 0.55); g.lineWidth = 2; g.strokeRect(28, 28, VIDEO_W - 56, VIDEO_H - 56);
  g.lineWidth = 1; g.strokeRect(40, 40, VIDEO_W - 80, VIDEO_H - 80);
  g.fillStyle = k.accent;
  for (const [x, y] of [[40, 40], [VIDEO_W - 40, 40], [40, VIDEO_H - 40], [VIDEO_W - 40, VIDEO_H - 40]]) diamond(g, x, y, 7);
  g.restore();
}

/** A mandala of petal rings that blooms open and turns slowly. */
function mandala(g: Ctx, k: Colors, cx: number, cy: number, r: number, bloom: number, t: number, alpha: number) {
  if (bloom <= 0 || alpha <= 0) return;
  g.save();
  g.translate(cx, cy);
  g.globalAlpha *= alpha;
  const rings = [{ n: 8, len: 1, w: 0.32 }, { n: 12, len: 0.72, w: 0.22 }, { n: 16, len: 0.46, w: 0.16 }];
  rings.forEach((ring, i) => {
    const open = easeOut((bloom - i * 0.15) / 0.7);
    if (open <= 0) return;
    g.save();
    g.rotate(t * (i % 2 ? -0.12 : 0.08) + i * 0.2);
    for (let p = 0; p < ring.n; p++) {
      g.rotate((Math.PI * 2) / ring.n);
      const L = r * ring.len * open, W = r * ring.w * open;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(W, -L * 0.5, 0, -L);
      g.quadraticCurveTo(-W, -L * 0.5, 0, 0);
      g.fillStyle = withAlpha(i === 1 ? (k.alt ?? k.accent) : k.accent, 0.16 + 0.08 * i);
      g.strokeStyle = withAlpha(k.accent, 0.55);
      g.lineWidth = 1.2;
      g.fill(); g.stroke();
    }
    g.restore();
  });
  g.beginPath(); g.arc(0, 0, r * 0.12 * easeOut(bloom), 0, Math.PI * 2);
  g.fillStyle = k.accent; g.fill();
  g.restore();
}

/** Petals drifting down; position is a function of time alone. */
function petals(g: Ctx, k: Colors, t: number) {
  const colours = [k.accent, k.alt ?? k.accent, '#f2a7b5', '#f6d27a'];
  for (let i = 0; i < 22; i++) {
    const speed = 55 + rand(i) * 70;
    const y = ((rand(i + 50) * (VIDEO_H + 120) + speed * t) % (VIDEO_H + 120)) - 60;
    const x = rand(i + 100) * VIDEO_W + Math.sin(t * (0.6 + rand(i + 7)) + i) * 26;
    const s = 7 + rand(i + 9) * 8;
    g.save();
    g.translate(x, y);
    g.rotate(t * (rand(i + 3) - 0.5) * 2.4 + i);
    g.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * 1.7 + i)));
    g.beginPath();
    g.moveTo(0, -s);
    g.bezierCurveTo(s, -s * 0.6, s * 0.7, s * 0.8, 0, s);
    g.bezierCurveTo(-s * 0.7, s * 0.8, -s, -s * 0.6, 0, -s);
    g.fillStyle = withAlpha(colours[i % colours.length], 0.55);
    g.fill();
    g.restore();
  }
}

function sparkles(g: Ctx, k: Colors, cx: number, cy: number, p: number) {
  if (p <= 0 || p >= 1) return;
  g.save();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rand(i) * 0.3;
    const d = 60 + easeOut(p) * (140 + rand(i + 4) * 90);
    const s = (1 - p) * (3 + rand(i + 8) * 4);
    g.fillStyle = withAlpha(k.accent, 1 - p);
    diamond(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, s);
  }
  g.restore();
}

/** A round photo (or initials) inside a gold ring that draws itself. */
function portrait(g: Ctx, input: VideoInput, which: 'groom' | 'bride', cx: number, cy: number, r: number, t: number, appear: number) {
  const k = input.colors;
  const photo = input.photos[which];
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.closePath();
  g.fillStyle = withAlpha(k.heroTo, 0.6); g.fill();
  g.clip();
  if (photo) {
    // The couple's crop fills the circle, with a slow Ken Burns zoom into its centre.
    const { img, crop } = photo;
    const zoom = 1 + 0.08 * clamp01((t - 4) / 8);
    const sw = (crop.w * img.width) / zoom, sh = (crop.h * img.height) / zoom;
    const sx = crop.x * img.width + (crop.w * img.width - sw) / 2, sy = crop.y * img.height + (crop.h * img.height - sh) / 2;
    g.drawImage(img, sx, sy, sw, sh, cx - r, cy - r, 2 * r, 2 * r);
  } else {
    const name = which === 'groom' ? input.partner1 : input.partner2;
    g.fillStyle = withAlpha(k.accent, 0.18); g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    g.font = `${Math.round(r * 0.95)}px ${fontFor(input.fonts, name, 'script')}`;
    g.fillStyle = k.accent; g.textBaseline = 'middle';
    g.fillText([...name.trim()][0]?.toUpperCase() ?? '', cx, cy + r * 0.05);
    g.textBaseline = 'alphabetic';
  }
  g.restore();
  // Ring: drawn around as the photo arrives.
  g.save();
  g.strokeStyle = k.accent; g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeInOut(appear)); g.stroke();
  g.strokeStyle = withAlpha(k.accent, 0.45); g.lineWidth = 1.5;
  g.beginPath(); g.arc(cx, cy, r + 16, 0, Math.PI * 2 * easeInOut(appear)); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- scenes

function sceneOpening(g: Ctx, input: VideoInput, t: number, a: number) {
  if (a <= 0) return;
  const { colors: k, fonts: f } = input;
  g.save(); g.globalAlpha = a;
  textAt(g, input.blessing, VIDEO_W / 2, 300, { font: (px) => `${px}px ${fontFor(f, input.blessing, 'blessing')}`, size: 50, width: 560, color: k.accent, alpha: easeOut(prog(t, 0.3, 1)) });
  mandala(g, k, VIDEO_W / 2, 600, 190, prog(t, 0.2, 1.6), t, 1);
  const inv = input.invited;
  const rise = 20 * (1 - easeOut(prog(t, 1.8, 1)));
  textAt(g, inv, VIDEO_W / 2, 900 + rise, { font: (px) => (scriptOf(inv) === 'latin' ? `italic ${px}px ${f.display}` : `${px}px ${f.lang}`), size: 40, width: 600, color: k.heroText, alpha: easeOut(prog(t, 1.8, 1)) });
  g.restore();
}

function sceneCouple(g: Ctx, input: VideoInput, t: number, a: number) {
  if (a <= 0) return;
  const { colors: k, fonts: f } = input;
  g.save(); g.globalAlpha = a;
  const r = 140, cy = 500;
  const inL = easeOut(prog(t, 4.2, 1.1)), inR = easeOut(prog(t, 4.5, 1.1));
  portrait(g, input, 'groom', VIDEO_W / 2 - 128 - (1 - inL) * 420, cy, r, t, prog(t, 4.6, 1.2));
  portrait(g, input, 'bride', VIDEO_W / 2 + 128 + (1 - inR) * 420, cy, r, t, prog(t, 4.9, 1.2));
  const name = (s: string, y: number, start: number) => {
    const p = easeOut(prog(t, start, 0.9));
    textAt(g, s, VIDEO_W / 2, y + 24 * (1 - p), { font: (px) => `${px}px ${fontFor(f, s, 'script')}`, size: 96, width: 600, color: k.accent, alpha: p, min: 40 });
  };
  name(input.partner1, 800, 5.8);
  textAt(g, input.and, VIDEO_W / 2, 880, { font: (px) => (scriptOf(input.and) === 'latin' ? `italic ${px}px ${f.display}` : `${px}px ${f.lang}`), size: 42, width: 300, color: k.heroText, alpha: easeOut(prog(t, 6.4, 0.8)) });
  name(input.partner2, 990, 6.8);
  sparkles(g, k, VIDEO_W / 2, cy, prog(t, 5.6, 1.4));
  g.restore();
}

/** Up to two lines of `s` at most `width` wide, at `size` px (shrinking a little when one word is too long). */
function wrapLines(g: Ctx, s: string, font: (px: number) => string, size: number, width: number): { lines: string[]; size: number } {
  let px = size;
  for (; px >= size * 0.7; px -= 2) {
    g.font = font(px);
    const words = s.split(/\s+/).filter(Boolean), lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (g.measureText(next).width <= width || !cur) cur = next; else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length <= 2 && lines.every((l) => g.measureText(l).width <= width)) return { lines, size: px };
  }
  // Still too long: two lines, the second cut short.
  g.font = font(px);
  const words = s.split(/\s+/); const half = Math.ceil(words.length / 2);
  let second = words.slice(half).join(' ');
  while (second.length > 1 && g.measureText(`${second}…`).width > width) second = second.slice(0, -1);
  return { lines: [words.slice(0, half).join(' '), `${second}…`], size: px };
}

// ---------------------------------------------------------------- the functions, in the invite's own style

/** How a design moves between functions, and how its cards arrive. */
type Motion = 'ring' | 'doors' | 'curtain' | 'bloom' | 'film';
const MOTION: Partial<Record<Layout, Motion>> = {
  rajwada: 'ring', kovil: 'ring', monogram: 'ring',
  haveli: 'doors', mandap: 'doors', jaali: 'doors', lifafa: 'doors',
  patrika: 'curtain', pichwai: 'curtain', mehfil: 'curtain', chikan: 'curtain',
  bagh: 'bloom', phulkari: 'bloom', madhubani: 'bloom', warli: 'bloom',
  filmy: 'film',
};
/** Classic designs move by their ornament. */
const ORNAMENT_MOTION: Partial<Record<Ornament, Motion>> = {
  marigold: 'bloom', lotus: 'bloom', leaves: 'bloom', hearts: 'bloom', paisley: 'curtain',
  arch: 'doors', kalash: 'doors', lamp: 'curtain', moon: 'ring', sun: 'ring',
};
const motionOf = (look: VideoLook): Motion => MOTION[look.layout] ?? ORNAMENT_MOTION[look.ornament] ?? 'ring';
/** The cards' entrances for each motion, used in turn. */
const ENTRANCES: Record<Motion, Entrance[]> = {
  ring: ['rise', 'pop'], doors: ['unfold', 'flip'], curtain: ['drop', 'unfold'], bloom: ['twirl', 'rise'], film: ['swoop', 'swoop-back'],
};
type Entrance = 'rise' | 'pop' | 'unfold' | 'flip' | 'drop' | 'twirl' | 'swoop' | 'swoop-back';

/** Relative brightness of a #rrggbb colour, 0 (black) to 1 (white). */
function lum(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0.5;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

/** The card's colours, from the design: its page colour, headings and gold. */
function cardColours(k: Colors) {
  const light = lum(k.surface) > 0.55;
  const paper = light ? k.surface : '#fffaf0';
  const ink = lum(k.heading) < 0.55 ? k.heading : k.primary;
  // The accent where it reads on paper, else the button colour.
  const accent = lum(k.accent) < 0.75 ? k.accent : k.primary;
  return { paper, ink: lum(ink) < 0.6 ? ink : '#3a2a1a', accent };
}

/** The painted backdrop, drifting and zooming in slowly, washed in the design's colours. */
function fnBackdrop(g: Ctx, input: VideoInput, kind: FnKind, u: number) {
  const img = backdrop(kind), k = input.colors;
  const z = 1 + 0.07 * clamp01(u / (FN_SLOT + 1));
  const w = VIDEO_W * 1.1 * z, h = VIDEO_W * 1.1 * z * (BACK_H / BACK_W);
  g.drawImage(img, (VIDEO_W - w) / 2 + Math.sin(u * 0.25) * 10, (VIDEO_H - h) / 2, w, h);
  g.save();
  // A wash of the design's hero colours (soft light keeps the scene's own detail)…
  g.globalCompositeOperation = 'soft-light';
  const wash = g.createLinearGradient(0, 0, 0, VIDEO_H);
  wash.addColorStop(0, k.heroFrom); wash.addColorStop(0.5, k.heroVia); wash.addColorStop(1, k.heroTo);
  g.globalAlpha = 0.75; g.fillStyle = wash; g.fillRect(0, 0, VIDEO_W, VIDEO_H);
  // …and its deepest colour rising from the bottom and falling from the top.
  g.globalCompositeOperation = 'source-over';
  const edge = g.createLinearGradient(0, 0, 0, VIDEO_H);
  edge.addColorStop(0, withAlpha(k.heroTo, 0.55)); edge.addColorStop(0.22, withAlpha(k.heroTo, 0));
  edge.addColorStop(0.75, withAlpha(k.heroTo, 0)); edge.addColorStop(1, withAlpha(k.heroTo, 0.7));
  g.globalAlpha = 1; g.fillStyle = edge; g.fillRect(0, 0, VIDEO_W, VIDEO_H);
  g.restore();
  frame(g, k);
}

/** What falls in each scene, in the scene's and the design's colours. */
function fnParticles(g: Ctx, input: VideoInput, kind: FnKind, i: number, u: number, a: number) {
  if (a <= 0) return;
  const k = input.colors;
  g.save();
  for (let n = 0; n < 30; n++) {
    const r = (m: number) => rand(n * 7 + i * 131 + m);
    const speed = 40 + r(1) * 70, size = 5 + r(2) * 8;
    const y = ((r(3) * (VIDEO_H + 80) + speed * u) % (VIDEO_H + 80)) - 40;
    const x = r(4) * VIDEO_W + Math.sin(u * 1.3 + r(5) * 6) * 30;
    if (kind === 'reception' || kind === 'sangeet' || kind === 'mehndi') {
      // Soft lights rising (or twinkling, for Mehndi), in the design's accent.
      const tw = kind === 'mehndi' ? (Math.sin(u * 4 + n) + 1) / 2 : 1;
      const gy = kind === 'mehndi' ? r(6) * VIDEO_H : VIDEO_H - y;
      const gr = g.createRadialGradient(x, gy, 0, x, gy, size * 2.6);
      gr.addColorStop(0, withAlpha(n % 2 ? k.accent : (k.alt ?? '#ffdc96'), 0.75 * a * tw)); gr.addColorStop(1, withAlpha(k.accent, 0));
      g.fillStyle = gr; g.fillRect(x - size * 3, gy - size * 3, size * 6, size * 6);
      continue;
    }
    const own = kind === 'haldi' ? ['#ffb000', '#ffd400'] : kind === 'puja' ? ['#ff8a00', '#ffc400'] : kind === 'general' ? ['#e91e63', '#ffffff'] : ['#d3122c', '#ff8fa3'];
    const cols = [...own, k.accent, k.alt ?? k.accent];
    g.globalAlpha = 0.85 * a;
    g.save(); g.translate(x, y); g.rotate(u * 2 + n);
    g.fillStyle = cols[n % cols.length];
    g.beginPath(); g.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();
}

/** The card's outline, in the shape of the design's frame. */
function cardPath(g: Ctx, fr: Frame, w: number, h: number) {
  const x = -w / 2, y = -h / 2;
  g.beginPath();
  if (fr === 'arch') {
    const rise = Math.min(w * 0.3, h * 0.3);
    g.moveTo(x, y + h); g.lineTo(x, y + rise);
    g.ellipse(0, y + rise, w / 2, rise, 0, Math.PI, 0);
    g.lineTo(x + w, y + h); g.closePath();
  } else if (fr === 'toran') {
    // Scallops along the top edge.
    const n = 9, sw = w / n;
    g.moveTo(x, y + h); g.lineTo(x, y + 12);
    for (let i = 0; i < n; i++) g.arc(x + sw * (i + 0.5), y + 12, sw / 2, Math.PI, 0);
    g.lineTo(x + w, y + h); g.closePath();
  } else {
    g.roundRect(x, y, w, h, fr === 'single' ? 10 : fr === 'kasavu' || fr === 'corners' ? 4 : 26);
  }
}

/** The card's inner decoration, after the design's frame. */
function cardBorder(g: Ctx, fr: Frame, w: number, h: number, accent: string) {
  g.save(); g.strokeStyle = accent; g.fillStyle = accent;
  const x = -w / 2, y = -h / 2;
  if (fr === 'corners') {
    g.lineWidth = 1; g.strokeRect(x + 22, y + 22, w - 44, h - 44);
    g.lineWidth = 4; const L = 46;
    for (const [cx, cy, sx, sy] of [[x + 14, y + 14, 1, 1], [x + w - 14, y + 14, -1, 1], [x + 14, y + h - 14, 1, -1], [x + w - 14, y + h - 14, -1, -1]]) {
      g.beginPath(); g.moveTo(cx, cy + sy * L); g.lineTo(cx, cy); g.lineTo(cx + sx * L, cy); g.stroke();
      diamond(g, cx + sx * 12, cy + sy * 12, 5);
    }
  } else if (fr === 'kasavu') {
    // Gold bands top and bottom, like a Kerala sari border.
    g.fillRect(x, y + 16, w, 12); g.fillRect(x, y + h - 28, w, 12);
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + w, y + 34); g.moveTo(x, y + h - 34); g.lineTo(x + w, y + h - 34); g.stroke();
  } else if (fr === 'single') {
    g.lineWidth = 2; g.beginPath(); g.roundRect(x + 14, y + 14, w - 28, h - 28, 6); g.stroke();
  } else if (fr === 'arch' || fr === 'toran') {
    g.lineWidth = 2; g.save(); g.scale((w - 32) / w, (h - 32) / h); cardPath(g, fr === 'toran' ? 'single' : fr, w, h); g.restore(); g.stroke();
    if (fr === 'toran') for (let i = 0; i < 12; i++) { const bx = x + 40 + (i * (w - 80)) / 11; g.beginPath(); g.moveTo(bx - 9, y + 34); g.lineTo(bx + 9, y + 34); g.lineTo(bx, y + 52); g.fill(); }
  } else {
    g.lineWidth = 2.5; g.beginPath(); g.roundRect(x + 14, y + 14, w - 28, h - 28, 18); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.roundRect(x + 22, y + 22, w - 44, h - 44, 14); g.stroke();
  }
  g.restore();
}

/** A small mark of the design's ornament above the function's name. */
function cardMark(g: Ctx, look: VideoLook, k: Colors, accent: string, y: number) {
  g.save(); g.translate(0, y); g.fillStyle = accent; g.strokeStyle = accent; g.lineWidth = 2;
  const o = look.ornament;
  if (o === 'mandala' || o === 'sun' || o === 'marigold' || o === 'lotus') {
    const n = o === 'lotus' ? 7 : 10;
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(o === 'lotus' ? -Math.PI / 2 + ((i - 3) / 6) * Math.PI * 0.9 : (i / n) * Math.PI * 2);
      g.beginPath(); g.ellipse(0, -11, 4, 10, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    g.fillStyle = k.alt ?? accent; g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill();
  } else if (o === 'rings' || o === 'monogram' || o === 'hearts') {
    g.beginPath(); g.arc(-9, 0, 12, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(9, 0, 12, 0, Math.PI * 2); g.stroke();
  } else if (o === 'moon') {
    g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(6, -4, 12, 0, Math.PI * 2); g.fill();
  } else if (o === 'lamp' || o === 'kalash') {
    g.beginPath(); g.ellipse(0, 8, 18, 7, 0, 0, Math.PI); g.fill();
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(8, -4, 0, 4); g.quadraticCurveTo(-8, -4, 0, -18); g.fill();
  } else {
    diamond(g, 0, 0, 9); diamond(g, -22, 0, 5); diamond(g, 22, 0, 5);
  }
  g.restore();
}

/**
 * One function: its backdrop in the design's colours, the couple's names at
 * the top, and a card in the design's frame, colours and fonts with the
 * name, date, time and place. Cards arrive in the design's own way.
 */
function sceneFunction(g: Ctx, input: VideoInput, i: number, u: number, pl: ReturnType<typeof plan>) {
  const ev = input.events[i], f = input.fonts, k = input.colors, look = input.look;
  const th = cardColours(k), fr = look.frame;
  fnBackdrop(g, input, ev.kind, u);
  fnParticles(g, input, ev.kind, i, u, clamp01((u - 0.3) / 0.6));

  // The couple, small, at the top, on the design's dark colour.
  const couple = `${input.partner1} & ${input.partner2}`;
  g.save(); g.globalAlpha = clamp01((u - 0.5) / 0.6);
  // The design's darkest colour behind light letters, so the names read on light designs too.
  const dark = [k.heroTo, k.heroFrom, k.heading, k.deep ?? k.heroTo].reduce((x, y) => (lum(y) < lum(x) ? y : x));
  g.fillStyle = withAlpha(lum(dark) < 0.35 ? dark : '#2a1a10', 0.72); g.beginPath(); g.roundRect(VIDEO_W / 2 - 230, 92, 460, 92, 46); g.fill();
  g.strokeStyle = withAlpha(k.accent, 0.8); g.lineWidth = 1.5; g.stroke();
  textAt(g, couple, VIDEO_W / 2, 156, { font: (px) => `${px}px ${fontFor(f, couple, 'script')}`, size: 58, width: 400, color: lum(k.heroText) > 0.6 ? k.heroText : '#fff3d0', min: 30 });
  g.restore();

  // The card's lines, measured first so the card fits them.
  const cw = 580, inner = cw - 90;
  const top = fr === 'arch' ? 120 : fr === 'toran' || fr === 'kasavu' ? 62 : 40;
  const nameFont = (px: number) => `${scriptOf(ev.name) === 'latin' ? '600 ' : ''}${px}px ${fontFor(f, ev.name, 'display')}`;
  const placeFont = (px: number) => `600 ${px}px ${fontFor(f, ev.place, 'display')}`;
  g.save(); const nameSize = fitSize(g, ev.name, nameFont, 80, inner, 40); g.restore();
  const place = ev.place ? wrapLines(g, ev.place, placeFont, 36, inner) : { lines: [], size: 36 };
  const rows: { h: number; draw: (y: number) => void }[] = [];
  rows.push({ h: 44, draw: (y) => cardMark(g, look, k, th.accent, y + 20) });
  rows.push({ h: nameSize * 1.15, draw: (y) => textAt(g, ev.name, 0, y + nameSize * 0.9, { font: nameFont, size: 80, width: inner, color: th.ink, min: 40 }) });
  rows.push({ h: 36, draw: (y) => {
    g.strokeStyle = th.accent; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-150, y + 18); g.lineTo(-14, y + 18); g.moveTo(14, y + 18); g.lineTo(150, y + 18); g.stroke();
    g.fillStyle = th.accent; diamond(g, 0, y + 18, 7);
  } });
  if (ev.date) rows.push({ h: 50, draw: (y) => textAt(g, ev.date, 0, y + 38, { font: (px) => `600 ${px}px ${fontFor(f, ev.date, 'body')}`, size: 34, width: inner, color: th.ink, min: 20 }) });
  if (ev.time) rows.push({ h: 48, draw: (y) => textAt(g, ev.time, 0, y + 38, { font: (px) => (scriptOf(ev.time) === 'latin' ? `italic ${px}px ${f.display}` : `${px}px ${f.lang}`), size: 38, width: inner, color: lum(th.accent) < 0.5 ? th.accent : th.ink, min: 20 }) });
  if (place.lines.length) rows.push({ h: 14 + place.lines.length * place.size * 1.25, draw: (y) => {
    g.font = placeFont(place.size); g.fillStyle = th.ink;
    place.lines.forEach((l, n) => g.fillText(l, 0, y + 14 + place.size + n * place.size * 1.25));
  } });
  const ch = top + 40 + rows.reduce((s, r) => s + r.h, 0);
  const cy = Math.min(800, 1070 - ch / 2);

  // Arrive in the design's way, hold, then lift away before the next.
  const v = u - 0.35, p = clamp01(v / 0.7);
  const out = i === pl.n - 1 ? 0 : clamp01((u - (pl.slot - 0.1)) / 0.4);
  const list = ENTRANCES[motionOf(look)], how = list[i % list.length];
  g.save();
  g.globalAlpha = clamp01(v / 0.25) * (1 - out);
  g.translate(VIDEO_W / 2, cy - out * 80);
  if (how === 'rise') g.translate(0, (1 - easeOutBack(p)) * 420);
  else if (how === 'drop') g.translate(0, -(1 - easeOutBack(p)) * 560);
  else if (how === 'flip') g.scale(Math.max(0.001, easeOutBack(p)), 1);
  else if (how === 'unfold') { g.translate(0, -ch / 2); g.scale(1, Math.max(0.001, easeOut(p))); g.translate(0, ch / 2); }
  else if (how === 'pop') { const z = 0.5 + 0.5 * easeOutBack(p); g.scale(z, z); }
  else if (how === 'twirl') { const z = 0.3 + 0.7 * easeOutBack(p); g.scale(z, z); g.rotate((1 - easeOut(p)) * -0.9); }
  else { const e = easeOut(p), side = how === 'swoop' ? 1 : -1; g.translate((1 - e) * 820 * side, 0); g.rotate((1 - e) * 0.25 * side); }
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
  g.fillStyle = withAlpha(th.paper, 0.94); cardPath(g, fr, cw, ch); g.fill();
  g.shadowColor = 'transparent';
  cardBorder(g, fr, cw, ch, th.accent);
  // The lines appear one after another.
  let y = -ch / 2 + top;
  const base = g.globalAlpha;
  rows.forEach((r, n) => {
    const q = clamp01((v - 0.45 - n * 0.12) / 0.35);
    g.save(); g.globalAlpha = base * q; g.translate(0, (1 - easeOut(q)) * 14); r.draw(y); g.restore();
    y += r.h;
  });
  // A shine in the design's accent once it has landed.
  const sh = clamp01((v - 0.9) / 0.8);
  if (sh > 0 && sh < 1) {
    g.save(); g.globalAlpha = base * 0.5;
    cardPath(g, fr, cw, ch); g.clip();
    const x = -cw / 2 - 200 + sh * (cw + 400);
    g.rotate(-0.25);
    const gr = g.createLinearGradient(x - 90, 0, x + 90, 0);
    gr.addColorStop(0, withAlpha('#ffffff', 0)); gr.addColorStop(0.5, withAlpha(lum(k.accent) > 0.5 ? k.accent : '#fff0be', 0.9)); gr.addColorStop(1, withAlpha('#ffffff', 0));
    g.fillStyle = gr; g.fillRect(x - 90, -ch, 180, ch * 2);
    g.restore();
  }
  g.restore();

  // Dots counting the functions off, in the design's accent.
  if (pl.n > 1) {
    const gap = Math.min(26, 520 / pl.n), x0 = VIDEO_W / 2 - (gap * (pl.n - 1)) / 2;
    g.save(); g.globalAlpha = clamp01((u - 0.3) / 0.4);
    for (let n = 0; n < pl.n; n++) {
      g.beginPath(); g.arc(x0 + n * gap, 1112, n === i ? 7 : 5, 0, Math.PI * 2);
      g.fillStyle = n === i ? k.accent : withAlpha(k.heroText, 0.45); g.fill();
    }
    g.restore();
  }
}

/** Clip to the part of the frame the next scene has reached, `e` from 0 to 1, and stroke its edge. */
function revealShape(g: Ctx, m: Motion, e: number, accent: string, apply: () => void) {
  const W = VIDEO_W, H = VIDEO_H;
  g.save();
  g.beginPath();
  if (m === 'doors') {
    const half = (W / 2) * e;
    g.rect(W / 2 - half, 0, half * 2, H);
  } else if (m === 'curtain') {
    // Falls from the top with a scalloped hem.
    const yy = -60 + (H + 120) * e, n = 8, sw = W / n;
    g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, yy);
    for (let i = n - 1; i >= 0; i--) g.arc(sw * (i + 0.5), yy, sw / 2, 0, Math.PI);
    g.closePath();
  } else if (m === 'bloom') {
    // A six-petal flower opening and turning.
    const R = Math.hypot(W, H) * 0.7 * e, cx = W / 2, cy = H * 0.45;
    for (let s = 0; s <= 120; s++) {
      const a = (s / 120) * Math.PI * 2, r = R * (0.72 + 0.28 * Math.cos(6 * (a + e * 0.8)));
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (s) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.closePath();
  } else {
    g.arc(W / 2, H * 0.45, Math.max(1, Math.hypot(W, H) * 0.62 * e), 0, Math.PI * 2);
  }
  g.save(); g.clip(); apply(); g.restore();
  g.strokeStyle = accent; g.lineWidth = 6; g.stroke();
  g.restore();
}

/**
 * Every function, in turn, moving the design's way: a gold ring opening,
 * doors parting, a curtain falling, a flower blooming, or a film sliding
 * on. The last fades out into the closing.
 */
function sceneFunctions(g: Ctx, input: VideoInput, t: number) {
  const pl = plan(input);
  if (!pl.n || t < FN_START || t > pl.closeAt + 0.7) return;
  const i = Math.min(pl.n - 1, Math.floor((t - FN_START) / pl.slot));
  const u = t - (FN_START + i * pl.slot);
  const m = motionOf(input.look), accent = input.colors.accent;
  g.save(); g.globalAlpha = 1 - clamp01((t - pl.closeAt) / 0.6);
  if (u >= FN_IRIS) sceneFunction(g, input, i, u, pl);
  else if (m === 'film') {
    // The next scene slides on from the right, pushing the last one off, with a strip of film between.
    const e = easeInOut(u / FN_IRIS), off = VIDEO_W * e;
    if (i > 0) { g.save(); g.translate(-off, 0); sceneFunction(g, input, i - 1, u + pl.slot, pl); g.restore(); }
    g.save(); g.translate(VIDEO_W - off, 0);
    if (i === 0) { g.beginPath(); g.rect(0, 0, VIDEO_W, VIDEO_H); g.clip(); }
    sceneFunction(g, input, i, u, pl); g.restore();
    const sx = VIDEO_W - off - 18;
    g.fillStyle = '#111'; g.fillRect(sx, 0, 36, VIDEO_H);
    g.fillStyle = accent; for (let y = 10; y < VIDEO_H; y += 40) g.fillRect(sx + 10, y, 16, 22);
  } else {
    if (i > 0) sceneFunction(g, input, i - 1, u + pl.slot, pl);
    revealShape(g, m, easeInOut(u / FN_IRIS), accent, () => sceneFunction(g, input, i, u, pl));
  }
  g.restore();
}

function sceneClosing(g: Ctx, input: VideoInput, t: number, a: number) {
  if (a <= 0) return;
  const { colors: k, fonts: f } = input;
  g.save(); g.globalAlpha = a;
  mandala(g, k, VIDEO_W / 2, 330, 120, prog(t, 20.4, 1.4), t, 0.9);
  textAt(g, input.closing, VIDEO_W / 2, 600, { font: (px) => `${px}px ${fontFor(f, input.closing, 'script')}`, size: 72, width: 600, color: k.accent, alpha: easeOut(prog(t, 20.8, 0.9)) });
  const couple = `${input.partner1} & ${input.partner2}`;
  textAt(g, couple, VIDEO_W / 2, 690, { font: (px) => `${px}px ${fontFor(f, couple, 'display')}`, size: 44, width: 600, color: k.heroText, alpha: easeOut(prog(t, 21.2, 0.9)) });
  // A gold rule under the names (every function's date and place came before).
  const line = easeOut(prog(t, 21.6, 0.8));
  g.save(); g.strokeStyle = withAlpha(k.accent, 0.8); g.lineWidth = 2;
  g.beginPath(); g.moveTo(VIDEO_W / 2 - 140 * line, 770); g.lineTo(VIDEO_W / 2 + 140 * line, 770); g.stroke();
  g.fillStyle = k.accent; diamond(g, VIDEO_W / 2, 770, 7 * line); g.restore();
  g.restore();
}

// ---------------------------------------------------------------- made from the invite page

/** Draw the page with video row `y` at the top of the frame, zoomed in about the centre. */
function pageAt(g: Ctx, p: VideoPage, y: number, zoom = 1) {
  const s = p.scale, pageH = p.img.height / s;
  const w = VIDEO_W / zoom, h = VIDEO_H / zoom;
  const sy = Math.max(0, Math.min(y, pageH - h));
  const sh = Math.min(h, pageH - sy);
  g.drawImage(p.img, ((VIDEO_W - w) / 2) * s, sy * s, w * s, sh * s, 0, 0, VIDEO_W, sh * zoom);
}

/** Two panels in the design's colours that part to reveal the invite. */
function doors(g: Ctx, k: Colors, t: number, open: number) {
  if (open >= 1) return;
  const half = VIDEO_W / 2, shift = half * easeInOut(open);
  g.save();
  for (const side of [-1, 1]) {
    const x = side < 0 ? -shift : half + shift;
    const grad = g.createLinearGradient(0, 0, 0, VIDEO_H);
    grad.addColorStop(0, k.heroFrom); grad.addColorStop(0.5, k.heroVia); grad.addColorStop(1, k.heroTo);
    g.fillStyle = grad; g.fillRect(x, 0, half, VIDEO_H);
    g.strokeStyle = withAlpha(k.accent, 0.7); g.lineWidth = 3;
    g.strokeRect(x + 26, 26, half - 52, VIDEO_H - 52);
    // The meeting edge, in gold.
    g.fillStyle = k.accent; g.fillRect(side < 0 ? x + half - 2 : x - 2, 0, 4, VIDEO_H);
  }
  mandala(g, k, half, VIDEO_H / 2, 150, 1, t, 1 - clamp01(open * 3));
  g.restore();
}

/** The top of the invite, revealed by the doors, drifting down to the end of its first screen. */
function sceneInviteTop(g: Ctx, input: VideoInput, p: VideoPage, t: number, a: number) {
  if (a <= 0) return;
  const travel = Math.max(0, Math.min(p.eventsTop, p.img.height / p.scale) - VIDEO_H);
  g.save(); g.globalAlpha = a;
  pageAt(g, p, travel * easeInOut(prog(t, 2, 3.4)), 1.06 - 0.06 * easeOut(prog(t, 0.6, 2.4)));
  doors(g, input.colors, t, prog(t, 0.6, 1.4));
  g.restore();
}

/** The blurred invite behind the couple and the closing, tinted with the design's own colour. */
function pageBackdrop(g: Ctx, k: Colors, p: VideoPage, a: number) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  g.drawImage(p.backdrop, 0, 0, VIDEO_W, VIDEO_H);
  g.fillStyle = withAlpha(k.heroTo, 0.72); g.fillRect(0, 0, VIDEO_W, VIDEO_H);
  g.restore();
}

function drawFromPage(g: Ctx, input: VideoInput, p: VideoPage, t: number) {
  const k = input.colors, pl = plan(input);
  const couple = windowAlpha(t, 5.4, 12.6), closing = windowAlpha(t, pl.closeAt, pl.total + 1);
  pageBackdrop(g, k, p, Math.max(couple, closing));
  sceneInviteTop(g, input, p, t, windowAlpha(t, -1, 6));
  const behind = Math.max(couple, closing);
  if (behind > 0) { g.save(); g.globalAlpha = behind; frame(g, k); g.restore(); }
  petals(g, k, t);
  // The couple's scene runs 1.4 s later than in the drawn style.
  sceneCouple(g, input, t - 1.4, couple);
  sceneClosing(g, input, t - (pl.closeAt - 20.2), closing);
  sceneFunctions(g, input, t);
}

/** Our mark, small, on every frame (not a link: it's for anyone who wants an invite like it). */
const BRAND = 'getnimantran.com';
function brand(g: Ctx, f: VideoFonts, sample: boolean) {
  g.save();
  g.font = `600 22px ${f.body}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(BRAND).width + 36, h = 40;
  // Above the sample bar on samples; near the bottom edge otherwise.
  const y = sample ? VIDEO_H - 150 : VIDEO_H - 62;
  g.fillStyle = 'rgba(0,0,0,0.38)';
  g.beginPath(); g.roundRect(VIDEO_W / 2 - w / 2, y - h / 2, w, h, h / 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.fillText(BRAND, VIDEO_W / 2, y + 1);
  g.restore();
}

function watermark(g: Ctx, f: VideoFonts) {
  g.save();
  g.translate(VIDEO_W / 2, VIDEO_H / 2); g.rotate(-Math.PI / 6);
  g.font = `700 150px ${f.body}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.4)'; g.fillStyle = 'rgba(160,20,30,0.32)';
  for (const y of [-380, 0, 380]) { g.strokeText('SAMPLE', 0, y); g.fillText('SAMPLE', 0, y); }
  g.restore();
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, VIDEO_H - 110, VIDEO_W, 110);
  g.font = `600 24px ${f.body}`; g.fillStyle = '#fff'; g.textAlign = 'center';
  g.fillText('Sample · publish with Premium for the full video', VIDEO_W / 2, VIDEO_H - 50);
  g.restore();
}

/** Draw the frame at time `t` (seconds). */
export function drawVideoFrame(g: Ctx, input: VideoInput, t: number) {
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  background(g, input.colors, t);
  if (input.page) {
    drawFromPage(g, input, input.page, t);
  } else {
    frame(g, input.colors);
    petals(g, input.colors, t);
    sceneOpening(g, input, t, windowAlpha(t, -1, 4.6));
    sceneCouple(g, input, t, windowAlpha(t, 4.0, 12.6));
    const pl = plan(input);
    sceneClosing(g, input, t - (pl.closeAt - 20.2), windowAlpha(t, pl.closeAt, pl.total + 1));
    sceneFunctions(g, input, t);
  }
  // Fade to the darkest colour at the very end.
  const total = videoSeconds(input);
  const out = prog(t, total - 0.8, 0.8);
  if (out > 0) { g.fillStyle = withAlpha(input.colors.heroTo, out); g.fillRect(0, 0, VIDEO_W, VIDEO_H); }
  brand(g, input.fonts, input.sample);
  if (input.sample) watermark(g, input.fonts);
  g.restore();
}
