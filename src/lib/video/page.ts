'use client';

/*
 * Turns the couple's invite, rendered as guests see it on a phone, into one
 * tall picture for the video. Runs on the couple's device, like the rest of
 * the video: nothing is uploaded.
 */
import { getFontEmbedCSS, toCanvas } from 'html-to-image';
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
 * Picture of `node` (the invite's root, laid out PAGE_CSS_WIDTH wide), `outWidth`
 * pixels across. Elements marked `data-video-skip` (the live countdown) are left out.
 */
export async function capturePage(node: HTMLElement, outWidth: number = VIDEO_W): Promise<VideoPage> {
  // Laying the page out starts its fonts loading; then wait for them.
  const cssW = node.offsetWidth;
  await node.ownerDocument.fonts.ready;
  const k = VIDEO_W / cssW;
  const top = node.getBoundingClientRect().top;
  const ev = node.querySelector('#celebrations')?.getBoundingClientRect();
  const total = node.offsetHeight * k;
  const options = {
    pixelRatio: outWidth / cssW,
    fontEmbedCSS: await getFontEmbedCSS(node),
    // (Elements in the frame aren't `instanceof HTMLElement` of this window, so check for dataset.)
    filter: (n: HTMLElement) => n.dataset?.videoSkip === undefined,
  };
  if (isSafari()) await toCanvas(node, options).catch(() => {});
  const img = await toCanvas(node, options);
  return {
    img,
    scale: img.width / VIDEO_W,
    eventsTop: ev ? (ev.top - top) * k : total,
    eventsEnd: ev ? (ev.bottom - top) * k : total,
    backdrop: backdrop(img),
  };
}
