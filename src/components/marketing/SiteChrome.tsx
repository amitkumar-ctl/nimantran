import Link from 'next/link';
import { FEATURES, type FeatureSlug } from '@/lib/features';
import { Logo } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { FEATURED_IDS, getTemplate, templateCount } from '@/lib/themes';
import { COLLECTIONS } from '@/lib/templates/collections';
import { HeaderAuth, MobileLoginChip } from './HeaderAuth';

const NAV = [
  { href: '/templates', label: 'Templates' },
  { href: '/wedding-invitation-wording', label: 'Wording ideas' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="btn-ghost btn btn-sm text-sm">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <HeaderAuth />
        </div>
      </div>
      {/* Mobile: section links in a scrollable row */}
      <nav aria-label="Main mobile" className="container-page -mt-1 flex gap-1 overflow-x-auto pb-2 md:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="chip shrink-0 bg-white text-xs">{n.label}</Link>
        ))}
        <MobileLoginChip />
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-maroon-900 text-cream/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo light />
          <p className="mt-3 max-w-xs text-sm">{site.description}</p>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-gold-200">Templates</h2>
          <ul className="space-y-2 text-sm">
            {FEATURED_IDS.slice(0, 4).map((t) => (
              <li key={t}><Link className="hover:text-white" href={`/templates/${t}`}>{getTemplate(t).name}</Link></li>
            ))}
            {COLLECTIONS.filter((c) => ['red', 'pastel', 'nikah', 'south-indian'].includes(c.slug)).map((c) => (
              <li key={c.slug}><Link className="hover:text-white" href={`/templates/c/${c.slug}`}>{c.h1}</Link></li>
            ))}
            <li><Link className="font-semibold text-gold-200 hover:text-white" href="/templates">All {templateCount().toLocaleString('en-IN')} designs →</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-gold-200">Guides</h2>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/wedding-invitation-wording">Wedding invitation wording</Link></li>
            {(Object.keys(FEATURES) as FeatureSlug[]).map((f) => <li key={f}><Link className="hover:text-white" href={`/${f}`}>{FEATURES[f].name}</Link></li>)}
            <li><Link className="hover:text-white" href="/#faq">FAQ</Link></li>
            <li><Link className="hover:text-white" href="/contact">Help &amp; contact</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-gold-200">Get started</h2>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/signup">Create your invite</Link></li>
            <li><Link className="hover:text-white" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-white" href="/login">Log in</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-page flex flex-col items-center justify-between gap-2 border-t border-white/10 py-5 text-xs sm:flex-row">
        <p>© {site.name}. Made in India with ♥</p>
        <nav aria-label="Legal" className="flex gap-4">
          <Link className="hover:text-white" href="/privacy">Privacy Policy</Link>
          <Link className="hover:text-white" href="/terms">Terms of Service</Link>
          <Link className="hover:text-white" href="/refund-policy">Refunds</Link>
          <Link className="hover:text-white" href="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
