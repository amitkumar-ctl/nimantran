import { connection } from 'next/server';
import { Star } from 'lucide-react';
import { REVIEWS } from '@/config/reviews';
import { SHOW_COUPLES_FROM, SHOW_REPLIES_FROM, siteStats } from '@/lib/stats';

/**
 * Real numbers and real reviews on the home page. Each part appears only
 * when there's something true to show; with neither, nothing at all.
 */
export async function Trust() {
  await connection();
  const stats = await siteStats();
  const couples = stats && stats.couples >= SHOW_COUPLES_FROM ? stats.couples : 0;
  const replies = stats && stats.replies >= SHOW_REPLIES_FROM ? stats.replies : 0;
  if (!couples && !replies && !REVIEWS.length) return null;
  const n = (x: number) => x.toLocaleString('en-IN');
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="trust-title">
      <h2 id="trust-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">From couples who used it</h2>
      {(couples > 0 || replies > 0) && (
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-ink/80">
          {couples > 0 && <><b className="font-display text-3xl text-maroon">{n(couples)}</b> couples have shared their invite on Nimantran</>}
          {couples > 0 && replies > 0 && ', and '}
          {replies > 0 && <><b className="font-display text-3xl text-maroon">{n(replies)}</b> guests have replied</>}.
        </p>
      )}
      {REVIEWS.length > 0 && (
        <ul className="mt-10 flex flex-wrap justify-center gap-6">
          {REVIEWS.map((r) => (
            <li key={`${r.names}-${r.text.slice(0, 20)}`} className="card w-full p-6 md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
              <p className="flex gap-0.5 text-gold" aria-label={`${r.rating} out of 5`}>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-current' : 'opacity-30'}`} aria-hidden="true" />)}
              </p>
              <blockquote className="mt-3 text-ink/90">“{r.text}”</blockquote>
              <p className="mt-4 font-semibold text-maroon-900">{r.names}<span className="font-normal text-muted">{[r.city, r.month].filter(Boolean).length ? ` · ${[r.city, r.month].filter(Boolean).join(', ')}` : ''}</span></p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
