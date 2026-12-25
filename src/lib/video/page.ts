'use client';

/*
 * Turns the couple's invite, rendered as guests see it on a phone, into one
 * tall picture for the video. Runs on the couple's device, like the rest of
 * the video: nothing is uploaded.
 */
import { toCanvas } from 'html-to-image';
import { VIDEO_H, VIDEO_W, type VideoPage } from './scene';

/** Width the invite is laid out at for the video: a phone screen. */
export const PAGE_CSS_WIDTH = 360;

/**
 * Get a blank frame ready to lay the invite out in: a phone-width window of
 * its own, so the invite uses its phone layout even on a computer, with the
 * site's styles and fonts.
 */
export async function prepareFrame(frame: HTMLIFrameElement): Promise<Document | null> {
  const doc = frame.contentDocument;
  if (!doc) return null;
  doc.documentElement.className = document.documentElement.className;
  doc.documentElement.lang = document.documentElement.lang;
  doc.body.className = document.body.className;
  doc.body.style.margin = '0';
  const loads: Promise<unknown>[] = [];
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((s) => {
    const copy = s.cloneNode(true) as HTMLElement;
    if (copy instanceof HTMLLinkElement) loads.push(new Promise((done) => { copy.onload = copy.onerror = done; }));
    doc.head.append(copy);
  });
  await Promise.all(loads);
  return doc;
}

// Safari draws embedded fonts and pictures only from the second pass.
const isSafari = () => /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

/** A small, soft copy of the top screen of the page, scaled up when drawn. */
function backdrop(img: HTMLCanvasElement): HTMLCanvasElement {
  let src: CanvasImageSource = img, sw = img.width, sh = Math.min(img.height, (img.width * VIDEO_H) / VIDEO_W);
  for (const [w, h] of [[36, 64], [180, 320]]) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, 0, 0, sw, sh, 0, 0, w, h);
    src = c; sw = w; sh = h;
  }
  return src as HTMLCanvasElement;
}

/**
 * Make sure every font the page uses has arrived. Some design fonts load only
 * when first needed, and the picture would otherwise catch a fallback font.
 */
async function loadFonts(node: HTMLElement): Promise<Set<string>> {
  const doc = node.ownerDocument, win = doc.defaultView ?? window;
  const wanted = new Map<string, string>();
  const families = new Set<string>();
  for (const el of [node, ...node.querySelectorAll<HTMLElement>('*')]) {
    const s = win.getComputedStyle(el);
    for (const f of s.fontFamily.split(',')) families.add(f.trim().replace(/["']/g, ''));
    const text = el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) ? el.textContent!.trim().slice(0, 40) : '';
    if (!text) continue;
    const key = `${s.fontStyle} ${s.fontWeight} 16px ${s.fontFamily}`;
    wanted.set(key, (wanted.get(key) ?? '') + text);
  }
  await Promise.all([...wanted].map(([font, text]) => doc.fonts.load(font, text.slice(0, 200)).catch(() => [])));
  await doc.fonts.ready;
  return families;
}

const asDataUrl = (blob: Blob) => new Promise<string>((done, fail) => {
  const r = new FileReader();
  r.onload = () => done(r.result as string); r.onerror = () => fail(r.error);
  r.readAsDataURL(blob);
});

/**
 * The @font-face rules for `families`, with their files inlined, for the
 * picture. (html-to-image's own getFontEmbedCSS misses fonts inside a frame:
 * its element check fails across windows, so it only sees the root's font.)
 */
async function fontEmbedCSS(doc: Document, families: Set<string>): Promise<string> {
  const files = new Map<string, Promise<string>>();
  const out: string[] = [];
  for (const sheet of [...doc.styleSheets]) {
    let rules: CSSRule[];
    try { rules = [...sheet.cssRules]; } catch { continue; }
    for (const rule of rules) {
      if (rule.constructor.name !== 'CSSFontFaceRule') continue;
      const face = rule as CSSFontFaceRule;
      if (!families.has(face.style.getPropertyValue('font-family').trim().replace(/["']/g, ''))) continue;
      let css = face.cssText;
      for (const [, url] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        if (url.startsWith('data:')) continue;
        const abs = new URL(url, sheet.href ?? doc.baseURI).href;
        if (!files.has(abs)) files.set(abs, fetch(abs).then((r) => r.blob()).then(asDataUrl).catch(() => ''));
        const data = await files.get(abs)!;
        if (data) css = css.split(url).join(data);
      }
      out.push(css);
    }
  }
  return out.join('\n');
}

/**
 * Picture of `node` (the invite's root, laid out PAGE_CSS_WIDTH wide), `outWidth`
 * pixels across. Elements marked `data-video-skip` (the live countdown) are
 * hidden (not removed, so nothing moves: see .nm-capture in globals.css).
 */
export async function capturePage(node: HTMLElement, outWidth: number = VIDEO_W): Promise<VideoPage> {
  const cssW = node.offsetWidth;
  const families = await loadFonts(node);
  const k = VIDEO_W / cssW;
  const box = node.getBoundingClientRect();
  const section = node.querySelector('#celebrations');
  const ev = section?.getBoundingClientRect();
  const total = node.offsetHeight * k;
  // Each function's card (the items of the section's list), with a little room for borders and shadows.
  const PAD = 8;
  const cards = [...(section?.querySelector('ol')?.children ?? [])].map((li) => {
    const r = li.getBoundingClientRect();
    const x = Math.max(0, r.left - box.left - PAD), y = Math.max(0, r.top - box.top - PAD);
    return { x: x * k, y: y * k, w: Math.min(cssW - x, r.width + 2 * PAD) * k, h: (r.height + 2 * PAD) * k };
  }).filter((c) => c.w > 40 && c.h > 40);
  const options = { pixelRatio: outWidth / cssW, fontEmbedCSS: await fontEmbedCSS(node.ownerDocument, families) };
  if (isSafari()) await toCanvas(node, options).catch(() => {});
  const img = await toCanvas(node, options);
  return {
    img,
    scale: img.width / VIDEO_W,
    eventsTop: ev ? (ev.top - box.top) * k : total,
    eventsEnd: ev ? (ev.bottom - box.top) * k : total,
    cards,
    backdrop: backdrop(img),
  };
}
