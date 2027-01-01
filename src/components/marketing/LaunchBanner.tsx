'use client';

/*
 * The launch-offer strip at the top of the marketing pages. The server says
 * when the offer ends; the browser hides the strip once that moment passes,
 * so a page built before the end never shows an offer that's over.
 */
import Link from 'next/link';
import { useSyncExternalStore } from 'react';

const noSubscribe = () => () => {};

export function LaunchBanner({ until, label }: { until: string; label: string }) {
  // The browser checks the real time (the page is built ahead); nothing shows until it has.
  const on = useSyncExternalStore(noSubscribe, () => Date.now() <= new Date(until).getTime(), () => false);
  if (!on) return null;
  return (
    <div className="bg-maroon-900 px-4 py-2 text-center text-sm text-cream">
      <span aria-hidden="true">🎉 </span>
      <b className="font-semibold text-gold-200">Launch offer:</b> everything you need is free till {label}.{' '}
      <Link href="/pricing" className="whitespace-nowrap font-semibold underline underline-offset-2 hover:text-gold-200">See what’s included</Link>
    </div>
  );
}
