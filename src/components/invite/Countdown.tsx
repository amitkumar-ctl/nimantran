'use client';

import { useSyncExternalStore } from 'react';
import { weddingTimestamp } from '@/lib/format';
import { useGuestText } from '@/lib/i18n/guest/context';
import { Say } from './Say';

const UNITS = [
  ['cdDays', 86_400_000],
  ['cdHours', 3_600_000],
  ['cdMinutes', 60_000],
  ['cdSeconds', 1000],
] as const;

// A once-per-second clock shared by every Countdown on the page.
function subscribe(onTick: () => void) {
  const t = setInterval(onTick, 1000);
  return () => clearInterval(t);
}
const getNow = () => Math.floor(Date.now() / 1000) * 1000;
const getServerNow = () => null; // server HTML and hydration show "–" placeholders

// Boxes share the available width (never wider than the hero's border);
// `compact` keeps phone sizes inside the editor's phone-frame preview.
// `variant="text"` is a single quiet line ("41 days to go") for minimal looks;
// `className` replaces the default spacing/width of the boxes.
export function Countdown({ date, time, compact = false, variant = 'boxes', className }: { date: string; time: string; compact?: boolean; variant?: 'boxes' | 'text'; className?: string }) {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  const t = useGuestText();
  const target = weddingTimestamp(date, time);
  const left = now === null ? 0 : Math.max(0, target - now);

  if (now !== null && left === 0) {
    return <p className={variant === 'text' ? className : 'mt-8 font-display text-2xl italic text-inv-accent'}><Say text={t.justMarried} lang={t.lang} /></p>;
  }
  if (variant === 'text') {
    const days = Math.ceil(left / 86_400_000);
    return (
      <p className={className} role="timer" aria-label={t.timeUntil} data-video-skip>
        {now === null ? '\u00a0' : <Say text={days <= 1 ? t.tomorrow : t.daysToGo(days)} lang={t.lang} />}
      </p>
    );
  }

  return (
    <div className={`grid w-full grid-cols-4 gap-2 ${className ?? (compact ? 'mt-6 max-w-[280px]' : 'mt-6 max-w-[280px] sm:mt-8 sm:max-w-[356px] sm:gap-3')}`} role="timer" aria-label={t.timeUntil} data-video-skip>
      {UNITS.map(([label, ms], i) => {
        const bigger = i === 0 ? Infinity : UNITS[i - 1][1];
        const value = Math.floor((left % bigger) / ms);
        return (
          <div key={label} className="min-w-0 rounded-xl border border-inv-accent/50 bg-inv-chip py-2.5 text-center">
            <b className={`block font-display font-semibold leading-tight text-inv-accent tabular-nums ${compact ? 'text-[26px]' : 'text-[26px] sm:text-3xl'}`}>
              {now === null ? '–' : String(value).padStart(2, '0')}
            </b>
            <span className="block truncate text-[10px] uppercase tracking-[0.12em] opacity-80"><Say text={t[label]} lang={t.lang} /></span>
          </div>
        );
      })}
    </div>
  );
}
