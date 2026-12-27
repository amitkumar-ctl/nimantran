'use client';

import type { SealKind } from '@/lib/occasions';
/*
 * Premium animated invite: a sealed envelope in the design's colours,
 * addressed to the family on family links, with the couple's initials
 * pressed in a wax seal. When the guest taps the seal it cracks in two,
 * the flap opens, the card rises and grows while the couple's names write
 * themselves, and petals fall as the invite appears. Shown once per visit;
 * a tap during the opening skips to the invite.
 *
 * Music never starts by itself: when the couple has a song, a small button
 * lets the guest play or pause it.
 *
 * `opening={false}` (the envelope and haveli designs, which open themselves)
 * keeps the music button and the petals only.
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
/** How long the envelope takes to open before the invite shows. */
const OPEN_MS = 3900;
/** A name's first letter as a reader sees it (a whole Devanagari conjunct, not half of one). */
function initial(name: string) {
  const s = name.trim();
  if (!s) return '';
  const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)[Symbol.iterator]().next().value?.segment : undefined;
  return (seg ?? [...s][0]).toUpperCase();
}

export function InviteIntro({ partner1, partner2, blessing, music, opening = true, seal = 'initials' }: {
  partner1: string; partner2: string; blessing: string;
  /** What's pressed into the wax seal: the couple's initials, a pair of rings (engagement) or a kalash (griha pravesh). */
  seal?: SealKind;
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
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const finish = () => { timers.current.forEach(clearTimeout); remember(); setPhase('open'); };
  const open = () => {
    if (reducedMotion()) { finish(); return; }
    setPhase('opening');
    timers.current.push(window.setTimeout(() => setPetals(true), 1800));
    timers.current.push(window.setTimeout(finish, OPEN_MS));
    timers.current.push(window.setTimeout(() => setPetals(false), 14000));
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
        <div className={`nm-env-cover fixed inset-0 z-[60] overflow-hidden bg-gradient-to-b from-inv-hero-from via-inv-hero-via to-inv-hero-to text-inv-hero-text ${phase === 'opening' ? 'is-opening' : ''}`}
          role="dialog" aria-modal="true" aria-label={t.openInvitation} onClick={phase === 'opening' ? finish : undefined}>
          <div className="relative mx-auto flex h-full w-full max-w-md flex-col items-center justify-center px-6 text-center">
            <div className="nm-env-label mb-8">
              {blessing && <ScriptText text={blessing} className="text-lg text-inv-accent" latinClass="font-display text-xs tracking-[0.3em] uppercase" />}
              {family && (
                <p className="mt-3 text-sm opacity-85">
                  <Say text={t.withLoveFor} lang={t.lang} />
                  <span className="mt-1 block font-script text-4xl leading-tight text-inv-accent">{family}</span>
                </p>
              )}
            </div>

            <div className="nm-env relative w-full" aria-hidden="true">
              <div className="nm-env-back" />
              <div className="nm-env-card">
                <div className="nm-env-card-in">
                  {blessing && <ScriptText text={blessing} className="text-base text-inv-primary" latinClass="font-display text-[10px] tracking-[0.3em] uppercase" />}
                  <p className="mt-3 font-script text-5xl leading-tight text-inv-heading">
                    <span className="nm-write block">{partner1}</span>
                    {/* One name (a birthday): no "&" line. */}
                    {partner2.trim() && <><span className="nm-write nm-write-2 block text-3xl text-inv-accent">&amp;</span>
                    <span className="nm-write nm-write-3 block">{partner2}</span></>}
                  </p>
                </div>
              </div>
              <div className="nm-env-front" />
              <div className="nm-env-flap" />
              <button type="button" onClick={open} autoFocus aria-label={t.openInvitation} className="nm-seal">
                {(['l', 'r'] as const).map((side) => (
                  <span key={side} className={`nm-seal-half nm-seal-${side}`} aria-hidden="true">
                    <span className="nm-seal-wax" /><span className="nm-seal-ring" />
                    <SealMark seal={seal} a={initial(partner1)} b={initial(partner2)} />
                  </span>
                ))}
              </button>
            </div>

            <p className="nm-env-hint mt-10 font-display text-lg italic opacity-90"><Say text={t.tapToOpen} lang={t.lang} /></p>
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

/** What's pressed into the envelope's wax seal: initials, a pair of rings (engagement) or a kalash (griha pravesh). */
export function SealMark({ seal, a, b }: { seal: SealKind; a: string; b: string }) {
  if (seal === 'diya') return (
    <svg viewBox="6 6 48 48" className="nm-seal-mono m-auto h-full w-[60%]" aria-hidden="true" fill="currentColor">
      <path d="M12 34q18 16 36 0l-4 -4H16z" /><path d="M30 10c-5 7 -4 13 0 15c4 -2 5 -8 0 -15z" />
    </svg>
  );
  if (seal === 'hearts') return (
    <svg viewBox="4 8 52 44" className="nm-seal-mono m-auto h-full w-[64%]" aria-hidden="true" fill="currentColor">
      <path d="M22 18c-4 -6 -14 -4 -14 4c0 8 14 16 14 16s14 -8 14 -16c0 -8 -10 -10 -14 -4z" />
      <path d="M38 24c-3 -5 -11 -3 -11 3c0 6 11 13 11 13s11 -7 11 -13c0 -6 -8 -8 -11 -3z" opacity=".75" />
    </svg>
  );
  if (seal === 'cradle') return (
    <svg viewBox="4 6 52 46" className="nm-seal-mono m-auto h-full w-[64%]" aria-hidden="true" fill="currentColor">
      <path d="M10 26h40c0 12 -9 18 -20 18s-20 -6 -20 -18z" /><path d="M14 26L30 10l16 16" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M12 48c6 -3 30 -3 36 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
  if (seal === 'bangles') return (
    <svg viewBox="4 10 52 40" className="nm-seal-mono m-auto h-full w-[66%]" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
      <ellipse cx="30" cy="22" rx="20" ry="7" /><ellipse cx="30" cy="30" rx="20" ry="7" /><ellipse cx="30" cy="38" rx="20" ry="7" />
    </svg>
  );
  if (seal === 'cake') return (
    <svg viewBox="8 4 44 50" className="nm-seal-mono m-auto h-full w-[60%]" aria-hidden="true" fill="currentColor">
      <rect x="14" y="36" width="32" height="14" rx="2" /><rect x="19" y="25" width="22" height="10" rx="2" />
      <rect x="28.5" y="15" width="3" height="9" /><path d="M30 6c-3 4-3 7 0 8 3-1 3-4 0-8z" />
    </svg>
  );
  if (seal === 'kalash') return (
    <svg viewBox="8 6 44 48" className="nm-seal-mono m-auto h-full w-[64%]" aria-hidden="true" fill="currentColor">
      <path d="M18 50C13 40 19 30 24 28H36C41 30 47 40 42 50Z" /><rect x="23" y="23" width="14" height="4" rx="1" />
      <path d="M30 23c-3-4-9-5-12-3 3 2 8 3 12 3zM30 23c3-4 9-5 12-3-3 2-8 3-12 3zM30 23c-2-4-2-8 0-11 2 3 2 7 0 11z" />
      <circle cx="30" cy="14" r="5" />
    </svg>
  );
  if (seal === 'rings') return (
    <svg viewBox="0 0 60 40" className="nm-seal-mono m-auto h-full w-[62%]" aria-hidden="true">
      <circle cx="23" cy="22" r="12" fill="none" stroke="currentColor" strokeWidth="3.2" /><circle cx="37" cy="22" r="12" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <path d="M37 6.5l3-4.5 3 4.5-3 3z" fill="currentColor" />
    </svg>
  );
  return <span className="nm-seal-mono font-script">{a}<span className="text-xl">&amp;</span>{b}</span>;
}
