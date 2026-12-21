'use client';

/*
 * Premium animated invite: an opening screen in the design's colours (top
 * line, a blooming mandala, the family's name for family links, the couple),
 * which parts like doors when the guest taps it. That tap also starts the
 * music (phones allow sound only after a tap), and petals fall for a few
 * seconds. A small button pauses or plays the music. Shown once per visit.
 *
 * `opening={false}` (the envelope design, which opens itself) keeps the music
 * button and the petals only, with the music off until tapped.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Music, Pause } from 'lucide-react';
import { useGuestText } from '@/lib/i18n/guest/context';
import { Say } from './Say';
import { ScriptText } from './styles/common';

const noSubscribe = () => () => {};
const KEY = 'nm_intro_seen';
const seenThisVisit = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
const familyName = () => new URLSearchParams(window.location.search).get('to')?.trim().slice(0, 40) ?? '';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function InviteIntro({ partner1, partner2, blessing, music, opening = true }: {
  partner1: string; partner2: string; blessing: string;
  /** The couple's song clip, or null for no music. */
  music: string | null;
  opening?: boolean;
}) {
  const t = useGuestText();
  // Server and first paint: the opening screen (so the invite never flashes first).
  const seen = useSyncExternalStore(noSubscribe, seenThisVisit, () => false);
  const family = useSyncExternalStore(noSubscribe, familyName, () => '');
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>('closed');
  const [playing, setPlaying] = useState(false);
  const [petals, setPetals] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const showCover = opening && !seen && phase !== 'open';

  // Keep the page from scrolling behind the cover.
  useEffect(() => {
    if (!showCover) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; };
  }, [showCover]);
  useEffect(() => () => audio.current?.pause(), []);

  const startMusic = () => {
    if (!music) return;
    audio.current ??= Object.assign(new Audio(music), { loop: true, volume: 0.7 });
    audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const toggleMusic = () => {
    if (playing) { audio.current?.pause(); setPlaying(false); } else startMusic();
  };
  // Remembered only once the doors have opened (reading it earlier would drop the cover mid-animation).
  const remember = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode */ } };
  const open = () => {
    startMusic();
    if (reducedMotion()) { remember(); setPhase('open'); return; }
    setPhase('opening');
    setPetals(true);
    setTimeout(() => { remember(); setPhase('open'); }, 1100);
    setTimeout(() => setPetals(false), 12000);
  };
  // The envelope design: petals once, when the page loads.
  useEffect(() => {
    if (opening || reducedMotion()) return;
    const on = setTimeout(() => setPetals(true), 0);
    const off = setTimeout(() => setPetals(false), 12000);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, [opening]);

  return (
    <>
      {showCover && (
        <div className={`fixed inset-0 z-[60] overflow-hidden ${phase === 'opening' ? 'pointer-events-none' : ''}`} role="dialog" aria-modal="true" aria-label={t.openInvitation}>
          {/* Two doors in the hero colours; they slide apart on open. */}
          {(['left', 'right'] as const).map((side) => (
            <div key={side} aria-hidden="true"
              className={`absolute inset-y-0 w-1/2 bg-gradient-to-b from-inv-hero-from via-inv-hero-via to-inv-hero-to transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.25,1)] ${side === 'left' ? 'left-0' : 'right-0'} ${phase === 'opening' ? (side === 'left' ? '-translate-x-full' : 'translate-x-full') : ''}`} />
          ))}
          <div className={`relative flex h-full flex-col items-center justify-center px-8 text-center text-inv-hero-text transition-opacity duration-300 ${phase === 'opening' ? 'opacity-0' : ''}`}>
            {blessing && <ScriptText text={blessing} className="animate-fade-up text-xl text-inv-accent" latinClass="font-display text-sm tracking-[0.3em] uppercase" />}
            <Mandala />
            {family && (
              <p className="animate-fade-up text-sm opacity-85 [animation-delay:600ms]">
                <Say text={t.withLoveFor} lang={t.lang} /> <span className="font-semibold">{family}</span>
              </p>
            )}
            <p className="mt-2 animate-fade-up font-script text-5xl leading-tight text-inv-accent [animation-delay:800ms] sm:text-6xl">
              {partner1} <span className="text-3xl text-inv-hero-text/80">&amp;</span> {partner2}
            </p>
            <button type="button" onClick={open} autoFocus
              className="mt-10 inline-flex animate-fade-up items-center gap-2 rounded-full border border-inv-accent bg-inv-accent px-7 py-3.5 font-semibold text-inv-hero-to shadow-lg transition hover:brightness-110 [animation-delay:1200ms]">
              <Say text={t.openInvitation} lang={t.lang} />
            </button>
            {music && <Music className="mt-4 h-4 w-4 animate-fade-up opacity-70 [animation-delay:1400ms]" aria-hidden="true" />}
          </div>
        </div>
      )}

      {petals && <Petals />}

      {music && (phase === 'open' || seen || !opening) && (
        <button type="button" onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? t.pauseMusic : t.playMusic}
          className="fixed bottom-4 left-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-inv-accent/60 bg-inv-hero-to/85 text-inv-accent shadow-lg backdrop-blur transition hover:scale-105">
          {playing ? <Pause className="h-5 w-5" /> : <Music className="h-5 w-5" />}
          {playing && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border border-inv-accent/50 [animation-duration:2.4s]" />}
        </button>
      )}
    </>
  );
}

/**
 * Petal rings that open and turn, drawn in the accent colour. Each ring is its
 * own layer, scaled and spun as a whole (CSS transforms on SVG groups rotate
 * about the wrong point in some browsers).
 */
const RINGS = [
  { n: 8, len: 92, w: 30, delay: '0s', spin: 'animate-[spin_40s_linear_infinite]' },
  { n: 12, len: 66, w: 20, delay: '0.25s', spin: 'animate-[spin_30s_linear_infinite_reverse]' },
  { n: 16, len: 42, w: 14, delay: '0.5s', spin: 'animate-[spin_24s_linear_infinite]' },
];
function Mandala() {
  return (
    <div className="relative my-8 h-44 w-44 text-inv-accent sm:h-52 sm:w-52" aria-hidden="true">
      {RINGS.map((r, i) => (
        <div key={i} className="intro-bloom absolute inset-0" style={{ animationDelay: r.delay }}>
          <div className={`h-full w-full ${r.spin}`}>
            <svg viewBox="-100 -100 200 200" className="h-full w-full">
              {Array.from({ length: r.n }, (_, k) => (
                <path key={k} transform={`rotate(${(360 / r.n) * k})`} d={`M0 0 Q${r.w} ${-r.len / 2} 0 ${-r.len} Q${-r.w} ${-r.len / 2} 0 0`}
                  fill="currentColor" fillOpacity={0.14 + i * 0.08} stroke="currentColor" strokeOpacity={0.6} strokeWidth={1} />
              ))}
            </svg>
          </div>
        </div>
      ))}
      <div className="intro-bloom absolute inset-[45%] rounded-full bg-current" />
    </div>
  );
}

const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100, delay: (i * 0.53) % 4, dur: 6 + ((i * 7) % 5), size: 10 + ((i * 5) % 9), sway: ((i % 2 ? 1 : -1) * (20 + ((i * 13) % 50))),
  colour: ['var(--color-inv-accent)', 'var(--color-inv-alt)', '#f2a7b5', '#f6d27a'][i % 4],
}));

function Petals() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {PETALS.map((p, i) => (
        <span key={i} className="absolute -top-8 block rounded-[60%_10%_60%_10%] opacity-0"
          style={{
            left: `${p.left}%`, width: p.size, height: p.size * 1.3, background: p.colour,
            animation: `petal-fall ${p.dur}s linear ${p.delay}s 1 both`, ['--sway' as string]: `${p.sway}px`,
          }} />
      ))}
    </div>
  );
}
