import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { site } from '@/config/site';
import { inLaunchOffer, offerEndLabel, paymentsEnabled } from '@/lib/payments/config';
import { FREE_FAMILY_CARDS, REPEAT_DISCOUNT } from '@/lib/payments/plan';
import { templateCount } from '@/lib/themes';
import { PackageCards } from '@/components/marketing/PlanBits';

export const metadata: Metadata = {
  title: 'Pricing',
  description: `Design and preview your invitation on ${site.name} free. To share it, pick one of three packages, paid once per invite, with the video invite included: Basic, Plus (no Nimantran name, shagun register, your own link) or Complete (with blessings and family cards).`,
  alternates: { canonical: '/pricing' },
};

const FREE = [
  `All ${templateCount().toLocaleString('en-IN')} designs, in 13 Indian languages`,
  'Every function, with venues, maps and timings',
  'Live preview: see your invite exactly as guests will',
  'A preview of the video invite',
  `${FREE_FAMILY_CARDS === 1 ? 'A preview of one family card' : `Previews of ${FREE_FAMILY_CARDS} family cards`}`,
];

const QA = [
  { q: 'Is it a subscription?', a: 'No. You pay once for one invite. Nothing renews and there is nothing to cancel.' },
  { q: 'Do I have to pay before I see anything?', a: 'No. Sign up, pick a design and fill in everything. You see the finished invite, and watch its video, before you pay. You pay only when you want to share the invite or make the video file.' },
  { q: 'Is the video invite extra?', a: 'No. Every package includes the invite and its video invite. With Basic the video carries a small getnimantran.com mark; Plus and Complete remove it.' },
  { q: 'Can I upgrade later?', a: 'Yes, anytime from your invite. You pay only the difference: a wedding on Basic pays ₹500 more for Plus, or ₹800 more for Complete.' },
  { q: 'Is there a discount for a second invite?', a: `Yes. Once you have paid for one invite, every invite after it is ${REPEAT_DISCOUNT}% off, upgrades included.` },
  { q: 'Which price is for my occasion?', a: 'Weddings have their own price. Engagements, birthdays, griha pravesh, godh bharai, naamkaran and anniversaries share the other price. Prayer meeting (shradhanjali) invites are free: we don’t ask for money at a time of grief.' },
  { q: 'Can I make more than one invite?', a: 'Yes, as many as you need, for any occasion: two weddings in the family, an engagement, a birthday and a griha pravesh can all be in one account. Each invite has its own package, and every invite after your first paid one is 10% off. You can design and preview up to 25 invites at a time before choosing packages.' },
  { q: 'How do I pay?', a: 'UPI, debit or credit card, netbanking or wallets, through Razorpay. We never see your card or UPI PIN.' },
  { q: 'What if I change my mind?', a: <>Write to us within 7 days of paying for a full refund. See the <Link href="/refund-policy" className="underline">refund policy</Link>.</> },
];

export default function PricingPage() {
  return <Suspense fallback={<main className="container-page min-h-screen py-12 sm:py-16" />}><Pricing /></Suspense>;
}

// "On sale" is read per request, so dashboard env changes show without a rebuild.
async function Pricing() {
  await connection();
  const onSale = paymentsEnabled();
  const offer = inLaunchOffer(), until = offerEndLabel();
  return (
    <main className="container-page py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link> › Pricing</nav>
      <h1 className="max-w-2xl font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">{offer ? `Everything free till ${until}.` : 'Design it free. Pay once when you share it.'}</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink/80">{offer
        ? `Our launch offer: design, publish and share your invite with every feature, free. Invites you make before ${until} keep it all free. After it, new invites pick one of the packages below.`
        : 'Build your whole invite and watch its video without paying. When it’s ready, pick a package for that invite. Every package includes the invite and its video invite.'}</p>
      {!onSale && !offer && <p className="mt-4 inline-block rounded-xl bg-cream px-4 py-2.5 text-sm text-ink">Packages are launching soon. Until then, every invite can be published free, with no limits.</p>}

      <section aria-labelledby="free-title" className="card mt-10 max-w-5xl p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="free-title" className="font-display text-2xl font-semibold text-maroon-900">Free, before you share</h2>
          <p><span className="font-display text-3xl font-semibold text-maroon-900">₹0</span> <span className="text-sm text-muted">design and preview</span></p>
        </div>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {FREE.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-1 h-4 w-4 flex-none text-green-700" />{f}</li>)}
        </ul>
        <p className="mt-4 text-sm text-muted">Only you can see your invite until you publish it.</p>
      </section>

      <div className="mt-10 max-w-5xl"><PackageCards detailed /></div>
      <ul className="mt-6 max-w-5xl space-y-1.5 text-sm text-ink/85">
        <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" />Guest replies with headcount per function, maps, countdown and every language, in every package</li>
        <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" />{REPEAT_DISCOUNT}% off every invite after your first paid one</li>
        <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" />Upgrade anytime and pay only the difference</li>
        <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" />Prayer meeting (shradhanjali) invites are free</li>
      </ul>
      <Link href="/signup" className="btn btn-primary mt-6">Start designing free</Link>

      <section aria-labelledby="qa-title" className="mt-14 max-w-3xl">
        <h2 id="qa-title" className="font-display text-3xl font-semibold text-maroon-900">Questions about paying</h2>
        <dl className="mt-4 divide-y divide-line">
          {QA.map((x) => (
            <div key={x.q} className="py-4">
              <dt className="font-semibold text-ink">{x.q}</dt>
              <dd className="mt-1 text-ink/80">{x.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-muted">Prices are in Indian rupees and include applicable taxes. Payments are processed securely by Razorpay. Questions? <Link href="/contact" className="underline">Contact us</Link>.</p>
      </section>
    </main>
  );
}
