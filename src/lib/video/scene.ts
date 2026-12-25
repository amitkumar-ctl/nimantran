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
import type { Colors } from '@/lib/templates/types';
import type { PhotoCrop } from '@/lib/types';
import { scriptOf } from '@/lib/templates/languages';
import { diamond, fitSize, withAlpha } from '@/lib/family-card';
import { BACK_H, BACK_W, backdrop, FN_THEME, type FnKind } from './backdrops';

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

/** The painted backdrop for a function, drifting and zooming in slowly. */
function fnBackdrop(g: Ctx, kind: FnKind, u: number) {
  const img = backdrop(kind);
  const z = 1 + 0.07 * clamp01(u / (FN_SLOT + 1));
  const w = VIDEO_W * 1.1 * z, h = VIDEO_W * 1.1 * z * (BACK_H / BACK_W);
  g.drawImage(img, (VIDEO_W - w) / 2 + Math.sin(u * 0.25) * 10, (VIDEO_H - h) / 2, w, h);
}

/** What falls in each kind of scene: marigold petals, rose petals, twinkles or soft lights. */
function fnParticles(g: Ctx, kind: FnKind, i: number, u: number, a: number) {
  if (a <= 0) return;
  g.save();
  for (let k = 0; k < 30; k++) {
    const r = (n: number) => rand(k * 7 + i * 131 + n);
    const speed = 40 + r(1) * 70, size = 5 + r(2) * 8;
    const y = ((r(3) * (VIDEO_H + 80) + speed * u) % (VIDEO_H + 80)) - 40;
    const x = r(4) * VIDEO_W + Math.sin(u * 1.3 + r(5) * 6) * 30;
    if (kind === 'reception' || kind === 'sangeet' || kind === 'mehndi') {
      // Soft lights rising (or twinkling, for Mehndi).
      const tw = kind === 'mehndi' ? (Math.sin(u * 4 + k) + 1) / 2 : 1;
      const gx = x, gy = kind === 'mehndi' ? (r(6) * VIDEO_H) : VIDEO_H - y;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, size * 2.6);
      const col = kind === 'sangeet' && k % 2 ? '255,130,220' : '255,220,150';
      gr.addColorStop(0, `rgba(${col},${0.7 * a * tw})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(gx - size * 3, gy - size * 3, size * 6, size * 6);
      continue;
    }
    const cols = kind === 'haldi' ? ['#ffb000', '#ffd400'] : kind === 'puja' ? ['#ff8a00', '#ffc400', '#e53935'] : kind === 'general' ? ['#e91e63', '#ffffff', '#f48fb1'] : ['#d3122c', '#ff8fa3', '#ff8a00'];
    g.globalAlpha = 0.85 * a;
    g.save(); g.translate(x, y); g.rotate(u * 2 + k);
    g.fillStyle = cols[k % cols.length];
    g.beginPath(); g.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();
}

/**
 * One function: its backdrop, the couple's names at the top, and a card with
 * the name, date, time and place. Cards arrive in turn by rising, flipping,
 * unfolding or popping in; a gold shine crosses each, and dots count them off.
 */
function sceneFunction(g: Ctx, input: VideoInput, i: number, u: number, pl: ReturnType<typeof plan>) {
  const ev = input.events[i], f = input.fonts, th = FN_THEME[ev.kind];
  fnBackdrop(g, ev.kind, u);
  fnParticles(g, ev.kind, i, u, clamp01((u - 0.3) / 0.6));

  // The couple, small, at the top.
  const couple = `${input.partner1} & ${input.partner2}`;
  g.save(); g.globalAlpha = clamp01((u - 0.5) / 0.6);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(VIDEO_W / 2 - 230, 92, 460, 92, 46); g.fill();
  textAt(g, couple, VIDEO_W / 2, 156, { font: (px) => `${px}px ${fontFor(f, couple, 'script')}`, size: 58, width: 400, color: '#fff3d0', min: 30 });
  g.restore();

  // The card's lines, measured first so the card fits them.
  const cw = 580, inner = cw - 90;
  const nameFont = (px: number) => `${scriptOf(ev.name) === 'latin' ? '600 ' : ''}${px}px ${fontFor(f, ev.name, 'display')}`;
  const placeFont = (px: number) => `600 ${px}px ${fontFor(f, ev.place, 'display')}`;
  g.save(); fitSize(g, ev.name, nameFont, 80, inner, 40); const nameSize = parseInt(g.font.match(/(\d+)px/)?.[1] ?? '80', 10); g.restore();
  const place = ev.place ? wrapLines(g, ev.place, placeFont, 36, inner) : { lines: [], size: 32 };
  const rows: { h: number; draw: (y: number) => void }[] = [];
  rows.push({ h: nameSize * 1.15, draw: (y) => textAt(g, ev.name, 0, y + nameSize * 0.9, { font: nameFont, size: 80, width: inner, color: th.ink, min: 40 }) });
  rows.push({ h: 36, draw: (y) => {
    g.strokeStyle = th.accent; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-150, y + 18); g.lineTo(-14, y + 18); g.moveTo(14, y + 18); g.lineTo(150, y + 18); g.stroke();
    g.fillStyle = th.accent; diamond(g, 0, y + 18, 8);
  } });
  if (ev.date) rows.push({ h: 50, draw: (y) => textAt(g, ev.date, 0, y + 38, { font: (px) => `600 ${px}px ${fontFor(f, ev.date, 'body')}`, size: 34, width: inner, color: th.ink, min: 20 }) });
  if (ev.time) rows.push({ h: 48, draw: (y) => textAt(g, ev.time, 0, y + 38, { font: (px) => (scriptOf(ev.time) === 'latin' ? `italic ${px}px ${f.display}` : `${px}px ${f.lang}`), size: 38, width: inner, color: th.accent, min: 20 }) });
  if (place.lines.length) rows.push({ h: 14 + place.lines.length * place.size * 1.25, draw: (y) => {
    g.font = placeFont(place.size); g.fillStyle = th.ink;
    place.lines.forEach((l, k) => g.fillText(l, 0, y + 14 + place.size + k * place.size * 1.25));
  } });
  const ch = 70 + rows.reduce((s, r) => s + r.h, 0);
  const cy = Math.min(820, 1070 - ch / 2);

  // Arrive (in turn: rise, flip, unfold, pop), hold, then lift away before the next.
  const v = u - 0.35, p = clamp01(v / 0.7);
  const out = i === pl.n - 1 ? 0 : clamp01((u - (pl.slot - 0.1)) / 0.4);
  g.save();
  g.globalAlpha = clamp01(v / 0.25) * (1 - out);
  g.translate(VIDEO_W / 2, cy - out * 80);
  const style = i % 4;
  if (style === 0) g.translate(0, (1 - easeOutBack(p)) * 420);
  else if (style === 1) g.scale(Math.max(0.001, easeOutBack(p)), 1);
  else if (style === 2) { g.translate(0, -ch / 2); g.scale(1, Math.max(0.001, easeOut(p))); g.translate(0, ch / 2); }
  else { const z = 0.5 + 0.5 * easeOutBack(p); g.scale(z, z); g.rotate((1 - easeOut(p)) * -0.12); }
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
  g.fillStyle = th.paper; g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 26); g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = th.accent; g.lineWidth = 2.5; g.beginPath(); g.roundRect(-cw / 2 + 14, -ch / 2 + 14, cw - 28, ch - 28, 18); g.stroke();
  g.lineWidth = 1; g.beginPath(); g.roundRect(-cw / 2 + 22, -ch / 2 + 22, cw - 44, ch - 44, 14); g.stroke();
  // The lines appear one after another.
  let y = -ch / 2 + 35;
  const base = g.globalAlpha;
  rows.forEach((r, k) => {
    const q = clamp01((v - 0.45 - k * 0.12) / 0.35);
    g.save(); g.globalAlpha = base * q; g.translate(0, (1 - easeOut(q)) * 14); r.draw(y); g.restore();
    y += r.h;
  });
  // A gold shine once it has landed.
  const sh = clamp01((v - 0.9) / 0.8);
  if (sh > 0 && sh < 1) {
    g.save(); g.globalAlpha = base * 0.55;
    g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 26); g.clip();
    const x = -cw / 2 - 200 + sh * (cw + 400);
    g.rotate(-0.25);
    const gr = g.createLinearGradient(x - 90, 0, x + 90, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,240,190,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x - 90, -ch, 180, ch * 2);
    g.restore();
  }
  g.restore();

  // Dots counting the functions off.
  if (pl.n > 1) {
    const gap = Math.min(26, 520 / pl.n), x0 = VIDEO_W / 2 - (gap * (pl.n - 1)) / 2;
    g.save(); g.globalAlpha = clamp01((u - 0.3) / 0.4);
    for (let k = 0; k < pl.n; k++) {
      g.beginPath(); g.arc(x0 + k * gap, 1112, k === i ? 7 : 5, 0, Math.PI * 2);
      g.fillStyle = k === i ? '#ffd56b' : 'rgba(255,255,255,0.45)'; g.fill();
    }
    g.restore();
  }
}

/**
 * Every function, in turn. Each scene opens through a growing circle with a
 * gold edge over what came before (the couple, or the previous function);
 * the last fades out into the closing.
 */
function sceneFunctions(g: Ctx, input: VideoInput, t: number) {
  const pl = plan(input);
  if (!pl.n || t < FN_START || t > pl.closeAt + 0.7) return;
  const i = Math.min(pl.n - 1, Math.floor((t - FN_START) / pl.slot));
  const u = t - (FN_START + i * pl.slot);
  const fade = 1 - clamp01((t - pl.closeAt) / 0.6);
  g.save(); g.globalAlpha = fade;
  if (u < FN_IRIS) {
    if (i > 0) sceneFunction(g, input, i - 1, u + pl.slot, pl);
    const r = Math.max(1, easeInOut(u / FN_IRIS) * Math.hypot(VIDEO_W, VIDEO_H) * 0.62), cx = VIDEO_W / 2, cy = VIDEO_H * 0.45;
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    sceneFunction(g, input, i, u, pl);
    g.restore();
    g.strokeStyle = 'rgba(255,214,120,0.9)'; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  } else sceneFunction(g, input, i, u, pl);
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
