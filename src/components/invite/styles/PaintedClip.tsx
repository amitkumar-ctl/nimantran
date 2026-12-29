'use client';

import { useEffect, useRef } from 'react';

/**
 * A painted design's looping clip: muted, inline, starting by itself, its
 * still picture shown until it plays. With reduced motion asked for, it stays still.
 */
export function PaintedClip({ src, poster, className, style }: { src: string; poster: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => { if (still.matches) v.pause(); else v.play().catch(() => {}); };
    apply();
    still.addEventListener('change', apply);
    return () => still.removeEventListener('change', apply);
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline autoPlay preload="auto" aria-hidden="true" className={className} style={style} />;
}
