'use client';

/*
 * Position a photo inside the round frame it will appear in: drag to move,
 * pinch, scroll or use the slider to zoom. Keyboard: arrows move, + and − zoom.
 * Returns the square crop as fractions of the photo (PhotoCrop).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { PhotoCrop } from '@/lib/types';

const MAX_ZOOM = 5;
type View = { z: number; ox: number; oy: number }; // zoom (1 = cover), image offset in px

export function PhotoCropper({ src, name, initial, busy = false, error, onDone, onCancel, title, square = false }: {
  src: string; name: string; initial?: PhotoCrop | null; busy?: boolean; error?: string;
  /** Heading (default: "Fit <name>’s photo"). */ title?: string;
  /** A square frame instead of a circle (the photo on the invite: designs frame it in many shapes around this). */ square?: boolean;
  onDone: (crop: PhotoCrop) => void; onCancel: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(300);           // the square viewport, px
  const [img, setImg] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState<View>({ z: 1, ox: 0, oy: 0 });
  const [failed, setFailed] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; z: number } | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const base = img ? size / Math.min(img.w, img.h) : 1; // scale at zoom 1: the photo just covers the circle
  /** Keep the photo covering the whole square. */
  const clampView = useCallback((v: View): View => {
    if (!img) return v;
    const z = Math.min(MAX_ZOOM, Math.max(1, v.z));
    const S = base * z;
    return { z, ox: Math.min(0, Math.max(size - img.w * S, v.ox)), oy: Math.min(0, Math.max(size - img.h * S, v.oy)) };
  }, [img, base, size]);

  // When the photo loads: start from the saved crop, or centred a little high (faces are usually in the upper half).
  const onLoad = (w: number, h: number) => {
    const V = box.current?.clientWidth || size;
    const b = V / Math.min(w, h);
    let v: View;
    if (initial && initial.w > 0) {
      const S = V / (initial.w * w);
      v = { z: S / b, ox: -initial.x * w * S, oy: -initial.y * h * S };
    } else {
      v = { z: 1, ox: (V - w * b) / 2, oy: (V - h * b) * 0.3 };
    }
    const S = b * Math.min(MAX_ZOOM, Math.max(1, v.z));
    setImg({ w, h });
    setView({ z: S / b, ox: Math.min(0, Math.max(V - w * S, v.ox)), oy: Math.min(0, Math.max(V - h * S, v.oy)) });
  };

  /** Zoom to `z`, keeping the point (px, py) of the viewport still. */
  const zoomAt = (z: number, px = size / 2, py = size / 2) => setView((v) => {
    const k = Math.min(MAX_ZOOM, Math.max(1, z)) / v.z;
    return clampView({ z: v.z * k, ox: px - (px - v.ox) * k, oy: py - (py - v.oy) * k });
  });

  const local = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), z: view.z };
    }
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = local(e);
    pointers.current.set(e.pointerId, now);
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      zoomAt(pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.dist), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pointers.current.size === 1) {
      setView((v) => clampView({ ...v, ox: v.ox + now.x - prev.x, oy: v.oy + now.y - prev.y }));
    }
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 12;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) { e.preventDefault(); setView((v) => clampView({ ...v, ox: v.ox + moves[e.key][0], oy: v.oy + moves[e.key][1] })); }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(view.z * 1.15); }
    if (e.key === '-') { e.preventDefault(); zoomAt(view.z / 1.15); }
  };
  // Wheel zoom needs a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setView((v) => {
        const k = Math.min(MAX_ZOOM, Math.max(1, v.z * Math.exp(-e.deltaY / 400))) / v.z;
        const px = e.clientX - r.left, py = e.clientY - r.top;
        return clampView({ z: v.z * k, ox: px - (px - v.ox) * k, oy: py - (py - v.oy) * k });
      });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [clampView]);
  useEffect(() => {
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [busy, onCancel]);

  const done = () => {
    if (!img) return;
    const S = base * view.z;
    const w = size / (img.w * S), h = size / (img.h * S);
    const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
    onDone({ x: clamp(-view.ox / (img.w * S), 1 - w), y: clamp(-view.oy / (img.h * S), 1 - h), w, h });
  };

  const S = base * view.z;
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[rgba(30,10,6,0.6)] p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="crop-title" className="relative w-full max-w-sm animate-pop rounded-2xl bg-white p-5 shadow-2xl">
        <button type="button" className="btn btn-ghost btn-sm absolute top-3 right-3 px-2" aria-label="Cancel" disabled={busy} onClick={onCancel}><X className="h-4 w-4" /></button>
        <h2 id="crop-title" className="pr-8 font-display text-2xl font-semibold text-maroon-900">{title ?? `Fit ${name}’s photo`}</h2>
        <p className="mt-0.5 text-sm text-muted">{square ? 'Keep the face in the middle: each design frames the photo around it. Drag to move; pinch or use the slider to zoom.' : 'Drag to move. Pinch or use the slider to zoom.'}</p>

        <div ref={box} tabIndex={0} onKeyDown={onKey} aria-label="Photo position. Arrow keys move it, plus and minus zoom."
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          className="relative mt-4 aspect-square w-full cursor-grab touch-none overflow-hidden rounded-xl bg-ink select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon active:cursor-grabbing">
          {/* eslint-disable-next-line @next/next/no-img-element -- local or owner-only image */}
          <img src={src} alt="" draggable={false}
            onLoad={(e) => onLoad(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
            onError={() => setFailed(true)}
            className="pointer-events-none absolute top-0 left-0 max-w-none origin-top-left"
            style={img ? { width: img.w, height: img.h, transform: `translate(${view.ox}px, ${view.oy}px) scale(${S})` } : { opacity: 0 }} />
          {/* The round frame the photo will appear in. */}
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${square ? 'rounded-md' : 'rounded-full'} border-2 border-gold-200 shadow-[0_0_0_999px_rgba(20,8,4,0.55)]`} />
          {failed && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-cream">This photo can’t be shown. Please choose another.</p>}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" className="btn btn-ghost btn-sm px-2" aria-label="Zoom out" onClick={() => zoomAt(view.z / 1.2)}><Minus className="h-4 w-4" /></button>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={view.z} aria-label="Zoom" className="min-w-0 flex-1 accent-maroon"
            onChange={(e) => zoomAt(Number(e.target.value))} />
          <button type="button" className="btn btn-ghost btn-sm px-2" aria-label="Zoom in" onClick={() => zoomAt(view.z * 1.2)}><Plus className="h-4 w-4" /></button>
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-outline" disabled={busy} onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={busy || !img} onClick={done}>{busy ? 'Saving…' : 'Use photo'}</button>
        </div>
      </div>
    </div>
  );
}

/** CSS for showing a crop of a photo in a box (thumbnails). */
export function cropStyle(url: string, c: PhotoCrop) {
  const pos = (start: number, size: number) => (size >= 0.999 ? 0 : (start / (1 - size)) * 100);
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: `${100 / c.w}% ${100 / c.h}%`,
    backgroundPosition: `${pos(c.x, c.w)}% ${pos(c.y, c.h)}%`,
  };
}
