'use client';

/*
 * The video invite, showcased: a live, silent preview of the couple's own
 * video looping in a little phone, with what's still to add and a way in.
 * Shown on My invite and on Share.
 */
import { useEffect, useRef } from 'react';
import { Check, Clapperboard, ImagePlus, Music, Sparkles } from 'lucide-react';
import { PageLink } from '@/components/ui/PageLink';
import { useCanShare } from '@/components/premium/Upgrade';
import { drawVideoFrame, VIDEO_H, VIDEO_W, videoSeconds, type VideoInput } from '@/lib/video/scene';
import { useVideoInput } from './useVideoInput';
import type { InviteData } from '@/lib/types';

export function VideoFeatureCard({ inv, from }: { inv: InviteData; from: 'invite' | 'share' }) {
  // The teaser never carries the SAMPLE mark; the video page explains that.
  const { input, probes } = useVideoInput(inv, false, 360);
  const shareable = useCanShare(inv);
  const photos = [inv.photos.groom, inv.photos.bride].filter(Boolean).length;
  const started = photos > 0 || !!inv.song;
  const href = `/dashboard/invites/${inv.id}/video?from=${from}`;

  return (
    <section aria-labelledby="vf-title" data-tour="video-card"
      className="relative overflow-hidden rounded-3xl border border-gold/40 bg-[radial-gradient(120%_90%_at_0%_0%,#5a1220_0%,#2c0710_55%,#1a050b_100%)] p-5 text-cream shadow-[0_20px_50px_-20px_rgba(61,7,16,0.6)] sm:p-7">
      {/* A soft gold glow behind the phone. */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative flex gap-5 sm:gap-7">
        <PageLink href={href} aria-label="Open your video invite" className="flex-none">
          <MiniPlayer input={input} />
        </PageLink>
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gold-200">
            <Sparkles className="h-3.5 w-3.5" /> Nimantran special
          </p>
          <h2 id="vf-title" className="mt-2 font-display text-3xl leading-tight font-semibold text-gold-200 sm:text-4xl">Your invite, as a film</h2>
          <p className="mt-2 text-sm text-cream/80">
            A short film of your names, your photos, your song and every function, one by one, ready for WhatsApp Status and chats.
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <Item done={photos === 2} icon={<ImagePlus className="h-3.5 w-3.5" />}>{photos === 2 ? 'Your photos are in' : photos === 1 ? 'One photo added' : 'Add your photos'}</Item>
            <Item done={!!inv.song} icon={<Music className="h-3.5 w-3.5" />}>{inv.song ? inv.song.name : 'Add your song'}</Item>
          </ul>
          <PageLink href={href} className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-200 to-gold px-5 py-2.5 font-semibold text-maroon-900 shadow-lg transition hover:brightness-105">
            <Clapperboard className="h-4 w-4" /> {started ? 'Open your video invite' : 'Make your video invite'}
          </PageLink>
          {shareable === false && <p className="mt-2 text-xs text-cream/60">Until you choose a package you get a sample with a watermark; every package includes the full video.</p>}
        </div>
      </div>
      {probes}
    </section>
  );
}

function Item({ done, icon, children }: { done: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className={`flex items-center gap-2 ${done ? 'text-cream' : 'text-cream/70'}`}>
      <span className={`grid h-5 w-5 flex-none place-items-center rounded-full ${done ? 'bg-gold text-maroon-900' : 'border border-cream/40'}`}>{done ? <Check className="h-3 w-3" /> : icon}</span>
      <span className="truncate">{children}</span>
    </li>
  );
}

/** The video, small and silent, looping while it's on screen. */
function MiniPlayer({ input }: { input: VideoInput | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext('2d');
    if (!c || !g || !input) return;
    const scale = c.width / VIDEO_W;
    const draw = (t: number) => { g.setTransform(scale, 0, 0, scale, 0, 0); drawVideoFrame(g, input, t); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(7.5); return; }
    let raf = 0, visible = true;
    const start = performance.now() - 4000; // begin as the couple arrive
    const tick = () => { if (visible) draw(((performance.now() - start) / 1000) % videoSeconds(input)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [input]);
  return (
    <div className="w-32 rounded-[1.4rem] border-[5px] border-[#120307] bg-[#120307] shadow-2xl ring-1 ring-gold/40 sm:w-40">
      <canvas ref={canvas} width={VIDEO_W / 3} height={VIDEO_H / 3} className="block aspect-[9/16] w-full rounded-[1rem] bg-maroon-900" />
    </div>
  );
}
