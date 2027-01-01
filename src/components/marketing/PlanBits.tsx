import Link from 'next/link';
import { connection } from 'next/server';
import { Check, Crown } from 'lucide-react';
import { inLaunchOffer, offerEndLabel, paymentsEnabled } from '@/lib/payments/config';
import { PACKAGES, PRICES, REPEAT_DISCOUNT, rupees, TIERS, type Tier } from '@/lib/payments/plan';

// Price-dependent bits of static marketing pages, read per request (wrap in <Suspense>),
// so switching payments on never needs a rebuild.

/** Hero chip: "Free to design · from ₹300 to share". */
export async function HeroPlanChip() {
  await connection();
  if (inLaunchOffer()) return <>Launch offer · Free till {offerEndLabel()}</>;
  return <>{paymentsEnabled() ? `Free to design · from ${rupees(PRICES.other[1])} to share` : 'Free to create · Ready in 5 minutes'}</>;
}

/**
 * The three packages side by side, each with its wedding price and its price
 * for every other occasion, and what it adds to the one before.
 */
export function PackageCards({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {TIERS.map((t) => (
        <section key={t} aria-labelledby={`pkg-${t}`}
          className={t === 3 ? 'relative rounded-2xl border-2 border-gold bg-gradient-to-b from-[#fff8e8] to-white p-6 shadow-[0_10px_30px_rgba(201,162,75,0.18)]' : 'card p-6'}>
          {t === 3 && <p className="absolute -top-3 left-6 rounded-full bg-maroon px-3 py-1 text-xs font-semibold text-cream">Everything included</p>}
          <h3 id={`pkg-${t}`} className="flex items-center gap-2 font-display text-2xl font-semibold text-maroon-900">{t === 3 && <Crown className="h-5 w-5 text-gold" />}{PACKAGES[t].name}</h3>
          <p className="mt-0.5 text-sm text-muted">{PACKAGES[t].tagline}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div><dt className="text-xs text-muted">Wedding</dt><dd className="font-display text-3xl font-semibold text-maroon-900">{rupees(PRICES.wedding[t])}</dd></div>
            <div><dt className="text-xs text-muted">Other occasions</dt><dd className="font-display text-3xl font-semibold text-maroon-900">{rupees(PRICES.other[t])}</dd></div>
          </dl>
          <p className="mt-1 text-xs text-muted">Once, per invite. Invite and video invite included.</p>
          <p className="mt-4 text-sm font-semibold text-ink">{t === 1 ? 'Includes' : `Everything in ${PACKAGES[(t - 1) as Tier].name}, plus`}</p>
          <ul className="mt-2 space-y-2">
            {PACKAGES[t].adds.map((a) => <li key={a.key} className="flex gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" /><span><span className="font-semibold text-ink">{a.title}</span><span className="mt-0.5 block text-xs leading-snug text-muted">{a.detail}</span></span></li>)}
          </ul>
          {detailed && t === 1 && <p className="mt-3 text-xs text-muted">Your invite ends with a small “Made with Nimantran” line, and the video carries getnimantran.com.</p>}
        </section>
      ))}
    </div>
  );
}

/** Home page pricing: the launch offer while it runs, the packages once payments are on, nothing while they're off. */
export async function HomePricing() {
  await connection();
  if (inLaunchOffer()) return <LaunchOffer />;
  if (!paymentsEnabled()) return null;
  return (
    <section id="pricing" className="container-page py-16 sm:py-20" aria-labelledby="home-pricing-title">
      <h2 id="home-pricing-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">Design free. Pay once when you share.</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-lg text-ink/80">Try every design and see your invite exactly as guests will, free. When it’s ready, pick a package. Guest replies, maps and every language come with all three.</p>
      <div className="mx-auto mt-10 max-w-5xl"><PackageCards /></div>
      <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted">{REPEAT_DISCOUNT}% off every invite after your first. Upgrade anytime and pay only the difference. Prayer meeting invites are free.</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <Link href="/signup" className="btn btn-primary">Start designing free</Link>
        <Link href="/pricing" className="text-sm text-muted underline underline-offset-2 hover:text-ink">Full details · 7-day refund</Link>
      </div>
    </section>
  );
}

/** During the launch offer: everything free. */
function LaunchOffer() {
  const until = offerEndLabel();
  return (
    <section id="pricing" className="container-page py-16 sm:py-20" aria-labelledby="home-pricing-title">
      <div className="mx-auto max-w-3xl rounded-2xl border-2 border-gold bg-gradient-to-b from-[#fff8e8] to-white p-7 text-center shadow-[0_10px_30px_rgba(201,162,75,0.18)] sm:p-10">
        <p className="font-semibold text-[#7a5410]">🎉 Launch offer</p>
        <h2 id="home-pricing-title" className="mt-1 font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">Everything free till {until}</h2>
        <p className="mx-auto mt-3 max-w-xl text-ink/80">Publish your invite with every feature, free. Invites made before {until} keep it all free, even after it.</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link href="/signup" className="btn btn-primary">Make your invite free</Link>
          <Link href="/pricing" className="text-sm text-muted underline underline-offset-2 hover:text-ink">What happens after {until}</Link>
        </div>
      </div>
    </section>
  );
}
