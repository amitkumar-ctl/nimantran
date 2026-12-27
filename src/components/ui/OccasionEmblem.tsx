import type { Occasion } from '@/lib/occasions';

/*
 * One small drawn emblem per occasion, in currentColor: a mandap arch for a
 * wedding, rings, a kalash, a cake, bangles, a cradle, two hearts and a diya
 * (the same marks as the envelope seals).
 */
export function OccasionEmblem({ occasion, className = 'h-full w-full' }: { occasion: Occasion; className?: string }) {
  const p = { className, 'aria-hidden': true as const };
  switch (occasion) {
    case 'wedding': return <svg viewBox="4 4 52 52" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...p}><path d="M12 52V26c0-10 8-17 18-17s18 7 18 17v26" /><path d="M20 52V30c0-6 4-10 10-10s10 4 10 10v22" /><path d="M8 52h44" /><circle cx="30" cy="9" r="2.5" fill="currentColor" stroke="none" /></svg>;
    case 'engagement': return <svg viewBox="0 0 60 44" {...p}><circle cx="23" cy="26" r="12" fill="none" stroke="currentColor" strokeWidth="3.2" /><circle cx="37" cy="26" r="12" fill="none" stroke="currentColor" strokeWidth="3.2" /><path d="M37 10.5l3-4.5 3 4.5-3 3z" fill="currentColor" /></svg>;
    case 'griha-pravesh': return <svg viewBox="8 6 44 48" fill="currentColor" {...p}><path d="M18 50C13 40 19 30 24 28H36C41 30 47 40 42 50Z" /><rect x="23" y="23" width="14" height="4" rx="1" /><path d="M30 23c-3-4-9-5-12-3 3 2 8 3 12 3zM30 23c3-4 9-5 12-3-3 2-8 3-12 3zM30 23c-2-4-2-8 0-11 2 3 2 7 0 11z" /><circle cx="30" cy="14" r="5" /></svg>;
    case 'birthday': return <svg viewBox="8 4 44 50" fill="currentColor" {...p}><rect x="14" y="36" width="32" height="14" rx="2" /><rect x="19" y="25" width="22" height="10" rx="2" /><rect x="28.5" y="15" width="3" height="9" /><path d="M30 6c-3 4-3 7 0 8 3-1 3-4 0-8z" /></svg>;
    case 'godh-bharai': return <svg viewBox="4 10 52 40" fill="none" stroke="currentColor" strokeWidth="3" {...p}><ellipse cx="30" cy="22" rx="20" ry="7" /><ellipse cx="30" cy="30" rx="20" ry="7" /><ellipse cx="30" cy="38" rx="20" ry="7" /></svg>;
    case 'naamkaran': return <svg viewBox="4 6 52 46" fill="currentColor" {...p}><path d="M10 26h40c0 12 -9 18 -20 18s-20 -6 -20 -18z" /><path d="M14 26L30 10l16 16" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M12 48c6 -3 30 -3 36 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
    case 'anniversary': return <svg viewBox="4 8 52 44" fill="currentColor" {...p}><path d="M22 18c-4 -6 -14 -4 -14 4c0 8 14 16 14 16s14 -8 14 -16c0 -8 -10 -10 -14 -4z" /><path d="M38 24c-3 -5 -11 -3 -11 3c0 6 11 13 11 13s11 -7 11 -13c0 -6 -8 -8 -11 -3z" opacity=".75" /></svg>;
    case 'shradhanjali': return <svg viewBox="6 6 48 48" fill="currentColor" {...p}><path d="M12 34q18 16 36 0l-4 -4H16z" /><path d="M30 10c-5 7 -4 13 0 15c4 -2 5 -8 0 -15z" /></svg>;
  }
}
