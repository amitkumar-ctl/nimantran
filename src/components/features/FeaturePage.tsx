import type { ReactNode } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { absoluteUrl, site } from '@/config/site';
import { JsonLd } from '@/components/marketing/JsonLd';
import { FEATURES, type FeatureSlug } from '@/lib/features';
import { launchFreeUntil, offerEndLabel } from '@/lib/payments/config';

/**
 * One feature's own page (/video-invitation, /shagun-register…): what it is,
 * a working demo, how it works, what you get, questions, and a way in.
 * The content lives in lib/features.ts.
 */
export function FeaturePage({ slug, demo }: { slug: FeatureSlug; demo: ReactNode }) {
  const f = FEATURES[slug];
  // Built ahead of time, so the offer line names its end date rather than checking the clock.
  const offer = launchFreeUntil() ? `Free during our launch offer, till ${offerEndLabel()}` : 'Free to design';
  const others = (Object.keys(FEATURES) as FeatureSlug[]).filter((s) => s !== slug);
  return (
    <main>
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: f.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: f.name, item: absoluteUrl(`/${slug}`) },
        ] },
      ]} />

      <section className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link> › {f.name}</nav>
          <h1 className="font-display text-4xl font-semibold leading-tight text-maroon-900 sm:text-5xl">{f.h1}</h1>
          <p className="mt-4 max-w-xl text-lg text-ink/80">{f.lede}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="btn btn-primary btn-shine px-6 py-3.5">{f.cta}</Link>
            <Link href="/templates" className="btn btn-outline px-6 py-3.5">See the designs</Link>
          </div>
          <p className="mt-3 text-sm text-muted">{offer} · No app for guests · {site.name}</p>
        </div>
        <div>{demo}</div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-labelledby="how-title">
        <div className="container-page">
          <h2 id="how-title" className="font-display text-3xl font-semibold text-maroon-900 sm:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {f.steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-maroon font-semibold text-white" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-maroon-900">{s.title}</h3>
                <p className="mt-1 text-ink/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-14 sm:py-16" aria-labelledby="get-title">
        <h2 id="get-title" className="font-display text-3xl font-semibold text-maroon-900 sm:text-4xl">{f.getTitle}</h2>
        <ul className="mt-6 grid max-w-4xl gap-x-8 gap-y-3 md:grid-cols-2">
          {f.points.map((p) => <li key={p} className="flex gap-2.5 text-ink/90"><Check className="mt-1 h-5 w-5 flex-none text-green-700" />{p}</li>)}
        </ul>
      </section>

      <section className="bg-cream/60 py-14 sm:py-16" aria-labelledby="faq-title">
        <div className="container-page max-w-3xl">
          <h2 id="faq-title" className="font-display text-3xl font-semibold text-maroon-900 sm:text-4xl">Questions</h2>
          <dl className="mt-4 divide-y divide-line">
            {f.faq.map((x) => (
              <div key={x.q} className="py-4">
                <dt className="font-semibold text-ink">{x.q}</dt>
                <dd className="mt-1 text-ink/80">{x.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page py-14 text-center sm:py-16">
        <h2 className="font-display text-3xl font-semibold text-maroon-900 sm:text-4xl">{f.closing}</h2>
        <Link href="/signup" className="btn btn-primary btn-shine mt-6 px-7 py-3.5">{f.cta}</Link>
        <p className="mt-10 text-sm text-muted">Also on {site.name}:{' '}
          {others.map((s, i) => <span key={s}>{i ? ' · ' : ''}<Link href={`/${s}`} className="font-semibold text-maroon underline underline-offset-2">{FEATURES[s].name}</Link></span>)}
        </p>
      </section>
    </main>
  );
}
