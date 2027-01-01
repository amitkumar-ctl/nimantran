import { namesOf } from '@/lib/occasions';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicInvite } from '@/lib/invites';
import { inviteFeatures } from '@/lib/payments/config';
import { getTemplate } from '@/lib/themes';
import { guestTextFor } from '@/lib/i18n/guest';
import type { LangCode } from '@/lib/templates/languages';
import { InviteView } from '@/components/invite/InviteView';
import { RsvpForm } from '@/components/invite/RsvpForm';
import { Shagun } from '@/components/invite/Shagun';
import { MadeWith } from '@/components/invite/MadeWith';
import { BlessingsOnInvite } from '@/components/blessings/BlessingsOnInvite';
import { pagePath } from '@/lib/links';

/*
 * The public invite page, shared by /i/<slug> and /i/<slug>/<lang>. A language
 * link only changes the words guests read (buttons, forms, dates, headings and
 * the WhatsApp preview); the couple's own text stays as they wrote it.
 */

/** The published invite, with the link's language in place of the couple's choice. Real 404 otherwise. */
async function load(slug: string, lang?: LangCode) {
  const invite = await getPublicInvite(slug);
  if (!invite) notFound(); // real 404 status for crawlers and link previews
  return lang ? { ...invite, guestLang: lang } : invite;
}

export async function inviteMetadata(slug: string, lang?: LangCode): Promise<Metadata> {
  const invite = await load(slug, lang);
  const t = guestTextFor(invite, getTemplate(invite.theme));
  const couple = namesOf(invite.partner1, invite.partner2);
  const description = t.metaDescription(couple, t.longDate(invite.weddingDate), invite.city);
  const shareTitle = t.metaShareTitle(couple);
  const path = `${pagePath(invite)}${lang ? `/${lang}` : ''}`;
  return {
    title: { absolute: t.metaTitle(couple) },
    description,
    // Personal invitations stay out of search results. Link previews
    // (WhatsApp etc.) still work because they read the Open Graph tags.
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { canonical: path },
    openGraph: { title: shareTitle, description, url: path, type: 'website', locale: t.lang === 'en' ? 'en_IN' : `${t.lang}_IN` },
    twitter: { title: shareTitle, description },
  };
}

export async function InvitePageBody({ slug, lang }: { slug: string; lang?: LangCode }) {
  // Checked before anything streams, so a missing or unpublished invite
  // returns a real 404 status. getPublicInvite is cached, so this is fast.
  const invite = await load(slug, lang);
  const couple = namesOf(invite.partner1, invite.partner2);
  // What its package includes (read per request: the cached invite carries what was paid for).
  const has = inviteFeatures(invite);
  return (
    <>
      <InviteView
        invite={invite}
        rsvpSlot={<RsvpForm slug={invite.slug} events={invite.events.map((e) => e.name)} />}
        shagunSlot={has.shagun ? <Shagun upiId={invite.upiId} upiName={invite.upiName} couple={couple} slug={invite.slug} /> : null}
        blessingsSlot={has.blessings ? <BlessingsOnInvite slug={invite.slug} couple={couple} /> : null}
      />
      {!has.noBrand && <MadeWith t={guestTextFor(invite, getTemplate(invite.theme))} />}
    </>
  );
}
