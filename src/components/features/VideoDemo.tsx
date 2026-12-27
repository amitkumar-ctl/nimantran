'use client';

/*
 * A sample couple's video invite playing silently in a phone, made live in
 * the browser from a real design, exactly as the video page makes a couple's.
 */
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { sampleEngagementInvite, sampleInvite } from '@/lib/sample';
import { DEMO_NAMES, type Occasion } from '@/lib/occasions';
import { useVideoInput } from '@/components/video/useVideoInput';
import { drawVideoFrame, VIDEO_H, VIDEO_W, videoSeconds } from '@/lib/video/scene';

const noSubscribe = () => () => {};

export function VideoDemo({ theme = 's-rajwada-hindu-maroon', occasion = 'wedding' }: { theme?: string; occasion?: Occasion }) {
  // Only once the page is running in the browser: the video is made from a hidden copy of the invite,
  // which must load after the page is interactive to be noticed.
  const live = useSyncExternalStore(noSubscribe, () => true, () => false);
  const inv = useMemo(() => (live ? { ...(occasion === 'engagement' ? sampleEngagementInvite(theme) : occasion === 'wedding' ? sampleInvite(theme) : { ...sampleInvite(theme), partner1: DEMO_NAMES[occasion][0], partner2: DEMO_NAMES[occasion][1] }), id: 'demo', photos: { groom: null, bride: null }, song: null } : undefined), [theme, live, occasion]);
  const { input, probes } = useVideoInput(inv, false, 360);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current, g = c?.getContext('2d');
    if (!c || !g || !input) return;
    const scale = c.width / VIDEO_W;
    const draw = (t: number) => { g.setTransform(scale, 0, 0, scale, 0, 0); drawVideoFrame(g, input, t); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(20); return; }
    let raf = 0, visible = true;
    const start = performance.now();
    const tick = () => { if (visible) draw(((performance.now() - start) / 1000) % videoSeconds(input)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [input]);
  return (
    <figure className="mx-auto w-[250px] sm:w-[290px]">
      <div className="rounded-[2rem] border-[9px] border-ink bg-ink shadow-2xl">
        <canvas ref={canvas} width={VIDEO_W / 2} height={VIDEO_H / 2} className="block aspect-[9/16] w-full rounded-[1.4rem] bg-maroon-900" aria-label="A sample video invite playing" role="img" />
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">A sample couple’s video, playing silently</figcaption>
      {probes}
    </figure>
  );
}
