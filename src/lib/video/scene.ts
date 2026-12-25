/*
 * The video invite, drawn frame by frame on a canvas. Every frame is a pure
 * function of time, so the live preview and the exported MP4 are identical,
 * and any frame can be drawn in any order.
 *
 * 720×1280 (9:16, for WhatsApp Status, Reels and chats), 24 seconds or more
 * (made from the invite page, each function gets its own moment: see plan()).
 * The drawn style, used when the invite can't be pictured:
 *   0–4.6s    the top line, a blooming mandala, "you are cordially invited"
 *   4–11s     the couple: photos slide in inside gold rings, names below
 *   10.6–16s  the date, large, with weekday, time and place
 *   15–21s    every function, one after another
 *   20–24s    "Will you join us?" and the invite link, then a fade out
 * Petals fall throughout.
 */
import type { Colors } from '@/lib/templates/types';
import type { PhotoCrop } from '@/lib/types';
import { scriptOf } from '@/lib/templates/languages';
import { diamond, fitSize, withAlpha } from '@/lib/family-card';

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
  /** Where the functions section starts and ends, in video pixels from the top. */
  eventsTop: number; eventsEnd: number;
  /** Each function's card on the page, in video pixels: shown one by one. */
  cards: { x: number; y: number; w: number; h: number }[];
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
  events: { name: string; when: string }[];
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

// The functions, one by one (video made from the invite page).
const EV_START = 11.6, EV_HEAD = 1.8, EV_SLOT = 2.8, CLOSE_LEN = 4.4, MAX_SECONDS = 60;

/**
 * When things happen. With the invite page, the functions section opens at
 * 11.6 s with its own heading, then each function card gets `slot` seconds,
 * then the closing. Short lists keep the 24 s video (with longer slots);
 * long lists make it longer, up to a minute.
 */
function plan(input: VideoInput) {
  const n = input.page?.cards.length ?? 0;
  if (!input.page || !n) return { n: 0, slot: 0, cardsAt: 0, closeAt: 20.2, total: VIDEO_SECONDS };
  const fill = (VIDEO_SECONDS - CLOSE_LEN + 0.4 - EV_START - EV_HEAD) / n;
  const slot = Math.max(EV_SLOT, Math.min(fill, 4.5));
  const cardsAt = EV_START + EV_HEAD;
  const closeAt = Math.min(cardsAt + n * slot - 0.4, MAX_SECONDS - CLOSE_LEN);
  return { n, slot: Math.min(slot, (closeAt + 0.4 - cardsAt) / n), cardsAt, closeAt, total: Math.max(VIDEO_SECONDS, closeAt + CLOSE_LEN) };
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

function sceneDate(g: Ctx, input: VideoInput, t: number, a: number) {
  if (a <= 0) return;
  const { colors: k, fonts: f } = input;
  g.save(); g.globalAlpha = a;
  textAt(g, input.weekday, VIDEO_W / 2, 470, { font: (px) => `600 ${px}px ${fontFor(f, input.weekday, 'body')}`, size: 34, width: 560, color: k.heroText, alpha: easeOut(prog(t, 11, 0.7)) });
  // The day number grows in, with a burst of sparkles.
  const pop = easeOut(prog(t, 11.1, 0.9));
  g.save();
  g.translate(VIDEO_W / 2, 650); g.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop);
  g.globalAlpha *= pop;
  g.font = `600 280px ${f.display}`; g.fillStyle = k.accent; g.textBaseline = 'middle';
  g.fillText(String(input.day), 0, 0);
  g.restore();
  sparkles(g, k, VIDEO_W / 2, 650, prog(t, 11.4, 1.3));
  const my = `${input.month} ${input.year}`;
  textAt(g, my, VIDEO_W / 2, 860, { font: (px) => `${px}px ${fontFor(f, my, 'display')}`, size: 56, width: 600, color: k.heroText, alpha: easeOut(prog(t, 11.7, 0.8)) });
  // Divider, then time and place.
  const line = easeOut(prog(t, 12.1, 0.8));
  g.save(); g.strokeStyle = withAlpha(k.accent, 0.8); g.lineWidth = 2;
  g.beginPath(); g.moveTo(VIDEO_W / 2 - 160 * line, 915); g.lineTo(VIDEO_W / 2 + 160 * line, 915); g.stroke();
  g.fillStyle = k.accent; diamond(g, VIDEO_W / 2, 915, 8 * line); g.restore();
  textAt(g, input.time, VIDEO_W / 2, 985, { font: (px) => `600 ${px}px ${f.body}`, size: 36, width: 560, color: k.heroText, alpha: easeOut(prog(t, 12.4, 0.8)) });
  textAt(g, input.place, VIDEO_W / 2, 1045, { font: (px) => `${px}px ${fontFor(f, input.place, 'display')}`, size: 38, width: 580, color: withAlpha(k.heroText, 0.85), alpha: easeOut(prog(t, 12.7, 0.8)) });
  g.restore();
}

function sceneFunctions(g: Ctx, input: VideoInput, t: number, a: number) {
  if (a <= 0) return;
  const { colors: k, fonts: f } = input;
  g.save(); g.globalAlpha = a;
  textAt(g, input.celebrations, VIDEO_W / 2, 250, { font: (px) => `${px}px ${fontFor(f, input.celebrations, 'script')}`, size: 76, width: 580, color: k.accent, alpha: easeOut(prog(t, 15.4, 0.8)) });
  const shown = input.events.length > 6 ? input.events.slice(0, 5) : input.events;
  const more = input.events.length - shown.length;
  const rows = shown.length + (more ? 1 : 0);
  const gap = Math.min(150, 760 / Math.max(rows, 1));
  const top = 360 + (760 - gap * rows) / 2;
  shown.forEach((ev, i) => {
    const p = easeOut(prog(t, 15.9 + i * 0.45, 0.7));
    const y = top + i * gap, dx = (i % 2 ? 1 : -1) * 40 * (1 - p);
    g.save(); g.globalAlpha *= p; g.translate(dx, 0);
    g.fillStyle = k.accent; diamond(g, VIDEO_W / 2, y - 52, 6);
    textAt(g, ev.name, VIDEO_W / 2, y, { font: (px) => `600 ${px}px ${fontFor(f, ev.name, 'display')}`, size: 50, width: 580, color: k.heroText });
    textAt(g, ev.when, VIDEO_W / 2, y + 42, { font: (px) => `${px}px ${fontFor(f, ev.when, 'body')}`, size: 28, width: 580, color: withAlpha(k.heroText, 0.8) });
    g.restore();
  });
  if (more) {
    textAt(g, `+${more}`, VIDEO_W / 2, top + shown.length * gap, { font: (px) => `600 ${px}px ${f.display}`, size: 44, width: 300, color: k.accent, alpha: easeOut(prog(t, 15.9 + shown.length * 0.45, 0.7)) });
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
  // A gold rule, then the date and the place: what guests should remember.
  const line = easeOut(prog(t, 21.6, 0.8));
  g.save(); g.strokeStyle = withAlpha(k.accent, 0.8); g.lineWidth = 2;
  g.beginPath(); g.moveTo(VIDEO_W / 2 - 140 * line, 770); g.lineTo(VIDEO_W / 2 + 140 * line, 770); g.stroke();
  g.fillStyle = k.accent; diamond(g, VIDEO_W / 2, 770, 7 * line); g.restore();
  const date = `${input.weekday}, ${input.day} ${input.month} ${input.year}`;
  textAt(g, date, VIDEO_W / 2, 845, { font: (px) => `600 ${px}px ${fontFor(f, date, 'body')}`, size: 36, width: 600, color: k.heroText, alpha: easeOut(prog(t, 21.9, 0.8)) });
  textAt(g, input.place, VIDEO_W / 2, 905, { font: (px) => `${px}px ${fontFor(f, input.place, 'display')}`, size: 34, width: 600, color: withAlpha(k.heroText, 0.85), alpha: easeOut(prog(t, 22.2, 0.8)) });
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

/**
 * The functions, one at a time: the section's own heading first (it then
 * rises to the top), then each card from the invite flies in (a flip, a pop
 * or a swoop, in turn), gets a gold shine across it, holds, and lifts away
 * as the next arrives. Dots underneath count them off.
 */
function sceneCards(g: Ctx, input: VideoInput, p: VideoPage, t: number, pl: ReturnType<typeof plan>, a: number) {
  if (a <= 0) return;
  const k = input.colors, s = p.scale;
  // The heading: the section from its top to the first card.
  const headH = Math.max(0, p.cards[0].y - p.eventsTop);
  if (headH > 24) {
    const rise = easeInOut(prog(t, pl.cardsAt - 0.5, 0.7));
    const sc = Math.min(1, 640 / VIDEO_W) * (1 - 0.42 * rise);
    const cy = 600 - (600 - 150) * rise, h = Math.min(headH, 520);
    g.save(); g.globalAlpha = a * easeOut(prog(t, EV_START, 0.6));
    g.translate(VIDEO_W / 2, cy); g.scale(sc * (0.92 + 0.08 * easeOutBack(prog(t, EV_START, 0.7))), sc * (0.92 + 0.08 * easeOutBack(prog(t, EV_START, 0.7))));
    g.drawImage(p.img, 0, p.eventsTop * s, VIDEO_W * s, h * s, -VIDEO_W / 2, -h / 2, VIDEO_W, h);
    g.restore();
  }
  p.cards.forEach((c, i) => {
    const u = t - (pl.cardsAt + i * pl.slot);
    if (u < 0 || u > pl.slot + 0.5) return;
    const enter = prog(u, 0, 0.65), exit = i === pl.n - 1 ? 0 : easeOut(prog(u, pl.slot - 0.1, 0.5));
    const fit = Math.min(640 / c.w, 760 / c.h, 1.2);
    const dw = c.w * fit, dh = c.h * fit;
    g.save();
    g.globalAlpha = a * (1 - exit) * Math.min(1, enter * 3);
    g.translate(VIDEO_W / 2, 690 - exit * 110);
    const style = i % 3;
    if (style === 0) g.scale(Math.max(0.02, easeOutBack(enter)), 1);                          // flip open
    else if (style === 1) { const z = 0.4 + 0.6 * easeOutBack(enter); g.scale(z, z); }       // pop
    else { const e = easeOut(enter); g.translate((1 - e) * 820 * (i % 2 ? -1 : 1), 0); g.rotate((1 - e) * 0.3 * (i % 2 ? 1 : -1)); } // swoop
    g.scale(1 - 0.08 * exit, 1 - 0.08 * exit);
    g.shadowColor = 'rgba(0,0,0,0.38)'; g.shadowBlur = 46; g.shadowOffsetY = 20;
    g.drawImage(p.img, c.x * s, c.y * s, c.w * s, c.h * s, -dw / 2, -dh / 2, dw, dh);
    g.shadowColor = 'transparent';
    // A gold shine sweeps across once it lands.
    const q = prog(u, 0.55, 0.9);
    if (q > 0 && q < 1) {
      g.beginPath(); g.rect(-dw / 2, -dh / 2, dw, dh); g.clip();
      const x = -dw / 2 - 200 + (dw + 400) * q;
      const sh = g.createLinearGradient(x - 120, -dh / 2, x + 120, dh / 2);
      sh.addColorStop(0, 'rgba(255,240,200,0)'); sh.addColorStop(0.5, 'rgba(255,240,200,0.42)'); sh.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = sh; g.fillRect(-dw / 2, -dh / 2, dw, dh);
    }
    g.restore();
  });
  // Dots counting the functions off.
  if (pl.n > 1 && t >= pl.cardsAt - 0.2) {
    const cur = Math.min(pl.n - 1, Math.floor((t - pl.cardsAt) / pl.slot));
    const gap = Math.min(30, 560 / pl.n), x0 = VIDEO_W / 2 - (gap * (pl.n - 1)) / 2;
    g.save(); g.globalAlpha = a * easeOut(prog(t, pl.cardsAt - 0.2, 0.5));
    for (let i = 0; i < pl.n; i++) {
      g.beginPath(); g.arc(x0 + i * gap, 1135, i === cur ? 8 : 5, 0, Math.PI * 2);
      g.fillStyle = i === cur ? k.accent : withAlpha(k.heroText, i < cur ? 0.7 : 0.3); g.fill();
    }
    g.restore();
  }
}

/** Scroll through the invite's own functions section (when its cards couldn't be found). */
function scenePageEvents(g: Ctx, p: VideoPage, t: number, a: number) {
  if (a <= 0) return;
  const h = p.eventsEnd - p.eventsTop;
  const from = h <= VIDEO_H ? p.eventsTop - (VIDEO_H - h) / 2 : p.eventsTop;
  const to = h <= VIDEO_H ? from : p.eventsEnd - VIDEO_H;
  g.save(); g.globalAlpha = a;
  pageAt(g, p, from + (to - from) * easeInOut(prog(t, 12.4, 7.4)));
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
  const couple = windowAlpha(t, 5.4, 12.2), events = windowAlpha(t, EV_START, pl.closeAt + 0.4), closing = windowAlpha(t, pl.closeAt, pl.total + 1);
  const behind = Math.max(couple, closing, pl.n ? events : 0);
  pageBackdrop(g, k, p, behind);
  sceneInviteTop(g, input, p, t, windowAlpha(t, -1, 6));
  if (behind > 0) { g.save(); g.globalAlpha = behind; frame(g, k); g.restore(); }
  if (pl.n) sceneCards(g, input, p, t, pl, events);
  else scenePageEvents(g, p, t, events);
  petals(g, k, t);
  // The couple's scene runs 1.4 s later than in the drawn style; the closing whenever the functions end.
  sceneCouple(g, input, t - 1.4, couple);
  sceneClosing(g, input, t - (pl.closeAt - 20.2), closing);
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
    sceneCouple(g, input, t, windowAlpha(t, 4.0, 11.2));
    sceneDate(g, input, t, windowAlpha(t, 10.6, 15.9));
    sceneFunctions(g, input, t, windowAlpha(t, 15.3, 21.0));
    sceneClosing(g, input, t, windowAlpha(t, 20.4, VIDEO_SECONDS + 1));
  }
  // Fade to the darkest colour at the very end.
  const total = videoSeconds(input);
  const out = prog(t, total - 0.8, 0.8);
  if (out > 0) { g.fillStyle = withAlpha(input.colors.heroTo, out); g.fillRect(0, 0, VIDEO_W, VIDEO_H); }
  brand(g, input.fonts, input.sample);
  if (input.sample) watermark(g, input.fonts);
  g.restore();
}
