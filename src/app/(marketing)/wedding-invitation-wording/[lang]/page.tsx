import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { absoluteUrl, ogImage, site } from '@/config/site';
import { JsonLd } from '@/components/marketing/JsonLd';
import { WORDING, wordingBySlug } from '@/lib/wording';
import { getLanguage, scriptProps } from '@/lib/templates/languages';
import { guestText } from '@/lib/i18n/guest';

/** The sample dates, written in each language. */
const WEDDING = '2027-02-13', REPLY_BY = '2027-01-25';

export function generateStaticParams() {
  return WORDING.map((w) => ({ lang: w.slug }));
}

export async function generateMetadata({ params }: PageProps<'/wedding-invitation-wording/[lang]'>): Promise<Metadata> {
  const w = wordingBySlug((await params).lang);
  if (!w) return {};
  const title = `${w.name} Wedding Invitation Wording (${w.cardName}): Copy-Paste Samples`;
  const description = `Ready-to-use ${w.name} wedding invitation wording in ${getLanguage(w.lang).native}: a formal card from the parents, a short warm version, a WhatsApp message, reply lines and function names, each with its meaning in English.`;
  return { title, description, alternates: { canonical: `/wedding-invitation-wording/${w.slug}` }, openGraph: { type: 'article', title, description, images: [ogImage] } };
}

export default async function LanguageWording({ params }: PageProps<'/wedding-invitation-wording/[lang]'>) {
  const w = wordingBySlug((await params).lang);
  if (!w) notFound();
  const t = guestText(w.lang), native = getLanguage(w.lang);
  const fill = (s: string) => s.replaceAll('{date}', t.longDate(WEDDING));
  const lines = [
    { label: 'Asking guests to reply', text: t.replyBy(t.shortDate(REPLY_BY)), meaning: 'Please let us know by 25 January.' },
    { label: 'Welcome line', text: native.welcome ?? '', meaning: 'Your presence is our honour (a line for under the reply button or at the end of the card).' },
    { label: 'Inviting the whole family', text: native.invited, meaning: 'You and your family are cordially invited.' },
  ].filter((l) => l.text);
  const others = WORDING.filter((o) => o.slug !== w.slug);
  const Text = ({ text, big }: { text: string; big?: boolean }) => {
    const p = scriptProps(text, w.lang);
    return <blockquote lang={p.lang} dir={p.dir} className={`whitespace-pre-line leading-relaxed ${p.className} ${big ? 'text-[17px]' : 'text-[16px]'}`}>{text}</blockquote>;
  };

  return (
    <main className="container-page max-w-3xl py-12 sm:py-16">
      <JsonLd data={[
        {
          '@context': 'https://schema.org', '@type': 'Article',
          headline: `${w.name} wedding invitation wording`, inLanguage: [`${w.lang}-IN`, 'en-IN'],
          author: { '@type': 'Organization', name: site.name },
          publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') } },
          mainEntityOfPage: absoluteUrl(`/wedding-invitation-wording/${w.slug}`),
        },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Wedding invitation wording', item: absoluteUrl('/wedding-invitation-wording') },
          { '@type': 'ListItem', position: 3, name: w.name, item: absoluteUrl(`/wedding-invitation-wording/${w.slug}`) },
        ] },
      ]} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:underline">Home</Link> › <Link href="/wedding-invitation-wording" className="hover:underline">Wedding invitation wording</Link> › {w.name}
      </nav>
      <article className="prose-page">
        <h1 className="font-display text-5xl font-semibold leading-tight text-maroon-900">{w.name} wedding invitation wording <span className={`block text-3xl text-gold ${scriptProps(native.native, w.lang).className}`} lang={scriptProps(native.native, w.lang).lang}>{native.native}</span></h1>
        <p className="mt-4 text-lg">{w.intro}</p>
        <p>Copy any sample below, change the names, date and venue, and it’s ready. Each one shows what it says in English. Customs differ from family to family, so it’s worth asking an elder to read your final wording.</p>

        <h2>{w.name} wedding card wording</h2>
        {w.samples.map((s) => (
          <figure key={s.label} className="card my-4 p-5">
            <figcaption className="label">{s.label}</figcaption>
            <Text text={fill(s.text)} big />
            <p className="!mt-3 !mb-0 text-sm text-muted"><b>In English:</b> {s.meaning}</p>
          </figure>
        ))}

        <h2>Lines to reuse</h2>
        {lines.map((l) => (
          <figure key={l.label} className="card my-4 p-5">
            <figcaption className="label">{l.label}</figcaption>
            <Text text={l.text} />
            <p className="!mt-2 !mb-0 text-sm text-muted"><b>In English:</b> {l.meaning}</p>
          </figure>
        ))}

        <h2>{w.name} names for the functions</h2>
        <ul className="!list-none !pl-0 grid gap-2 sm:grid-cols-2">
          {w.functions.map(([nat, en]) => {
            const p = scriptProps(nat, w.lang);
            return <li key={nat} className="card !m-0 flex items-baseline justify-between gap-3 px-4 py-3"><span lang={p.lang} dir={p.dir} className={`text-lg ${p.className}`}>{nat}</span><span className="text-sm text-muted">{en}</span></li>;
          })}
        </ul>
      </article>

      <div className="mt-12 rounded-3xl bg-maroon-900 p-8 text-center text-cream">
        <p className="font-display text-3xl font-semibold text-gold-200">Make your {w.name} invite in minutes</p>
        <p className="mt-2 text-cream/80">{site.name} writes your invite in {w.name} for you: the opening line, every function with its date, time and map, replies and blessings, in one WhatsApp link.</p>
        <Link href="/signup" className="btn mt-6 bg-gold-200 text-maroon-900">Make your invite free</Link>
      </div>

      <p className="mt-10 text-sm text-muted">Wording in other languages:{' '}
        <Link href="/wedding-invitation-wording" className="font-semibold text-maroon underline underline-offset-2">Hindi &amp; English</Link>
        {others.map((o) => <span key={o.slug}> · <Link href={`/wedding-invitation-wording/${o.slug}`} className="font-semibold text-maroon underline underline-offset-2">{o.name}</Link></span>)}
      </p>
    </main>
  );
}
