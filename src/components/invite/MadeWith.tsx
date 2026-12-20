import Link from 'next/link';
import { site } from '@/config/site';
import { Diya } from '@/components/marketing/Festive';
import { templateCount } from '@/lib/themes';
import { guestText, type GuestText } from '@/lib/i18n/guest';

// Tagged so Vercel Analytics shows how many visitors came from guests' invites.
const UTM = 'utm_source=invite&utm_medium=footer&utm_campaign=made_with';

/** "Made with Nimantran" footer on public invites: every guest is a potential couple. */
export function MadeWith({ t = guestText() }: { t?: GuestText }) {
  const [before, after] = t.madeWithLove('\u0000').split('\u0000');
  return (
    <footer className="bg-maroon-900 px-5 py-10 text-center text-cream" lang={t.lang} dir={t.dir}>
      <Link href={`/?${UTM}`} className="inline-flex items-center gap-2 font-display text-xl text-gold-200 hover:underline">
        <Diya className="h-6 w-6" /> <span>{before}<b className="font-semibold">{site.name}</b>{after}</span>
      </Link>
      <p className="mx-auto mt-2 max-w-sm text-sm text-cream/75">
        {t.footerPitch}
      </p>
      <Link href={`/signup?${UTM}`} className="btn btn-shine mt-5 bg-gold-200 text-maroon-900 hover:bg-gold">
        {t.createYourOwn}
      </Link>
      <p className="mt-4 text-xs text-cream/50">{t.footerFeatures(templateCount().toLocaleString('en-IN'))}</p>
    </footer>
  );
}
