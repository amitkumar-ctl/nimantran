'use client';

import { useEffect, useState } from 'react';

/**
 * Cards for every occasion, dealt one by one: the current card stands in the
 * middle, the one before it leans left, the next leans right, and every few
 * seconds the next occasion comes to the front. The cards themselves are
 * drawn on the server and passed in.
 */
export function OccasionDeck({ cards }: { cards: { label: string; card: React.ReactNode }[] }) {
  const [at, setAt] = useState(0);
  const n = cards.length;

  useEffect(() => {
    const id = window.setInterval(() => { if (!document.hidden) setAt((i) => (i + 1) % n); }, 2800);
    return () => window.clearInterval(id);
  }, [n]);

  return (
    <div className="relative flex h-[min(400px,40dvh)] w-full items-center justify-center" aria-hidden="true">
      {cards.map((c, i) => {
        // Where this card is relative to the one in front: -1 left, 0 front, 1 right, anything else waits behind.
        let d = (i - at + n) % n;
        if (d > n / 2) d -= n;
        const place = d === 0 ? 'z-20 -translate-y-2 opacity-100'
          : d === -1 ? 'z-10 -translate-x-[62%] translate-y-6 -rotate-[9deg] opacity-100'
          : d === 1 ? 'z-10 translate-x-[62%] translate-y-6 rotate-[9deg] opacity-100'
          : 'z-0 translate-y-6 scale-90 opacity-0';
        return (
          <figure key={c.label} className={`absolute w-[min(220px,23dvh)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${place}`}>
            <div className="relative overflow-hidden rounded-2xl bg-cream shadow-[0_24px_50px_-12px_rgba(0,0,0,.55)] ring-1 ring-white/15">
              {c.card}
              <figcaption className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-maroon-900/85 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-gold-200 backdrop-blur-sm">{c.label}</figcaption>
            </div>
          </figure>
        );
      })}
    </div>
  );
}
