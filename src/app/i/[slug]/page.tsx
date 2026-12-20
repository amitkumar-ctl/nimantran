import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicInvite } from '@/lib/invites';
import { getTemplate } from '@/lib/themes';
import { guestTextFor } from '@/lib/i18n/guest';
import { InviteView } from '@/components/invite/InviteView';
import { RsvpForm } from '@/components/invite/RsvpForm';
import { Shagun } from '@/components/invite/Shagun';
import { MadeWith } from '@/components/invite/MadeWith';
import { BlessingsOnInvite } from '@/components/blessings/BlessingsOnInvite';
import { pagePath } from '@/lib/links';

type Props = PageProps<'/i/[slug]'>;

// Render each invite on the server per request (from the cached lookup) instead
// of streaming into a static shell, so missing invites get a real 404 status
// and WhatsApp/Google always receive the finished HTML in one response.
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const invite = await getPublicInvite(slug);
  if (!invite) notFound(); // real 404 status for crawlers and link previews

  const t = guestTextFor(invite, getTemplate(invite.theme));
  const couple = `${invite.partner1} & ${invite.partner2}`;
  const description = t.metaDescription(couple, t.longDate(invite.weddingDate), invite.city);
  const shareTitle = t.metaShareTitle(couple);
  return {
    title: { absolute: t.metaTitle(couple) },
    description,
    // Personal invitations stay out of search results. Link previews
    // (WhatsApp etc.) still work because they read the Open Graph tags.
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { canonical: pagePath(invite) },
    openGraph: { title: shareTitle, description, url: pagePath(invite), type: 'website' },
    twitter: { title: shareTitle, description },
  };
}

export default async function InvitePage({ params }: Props) {
  // Checked before anything streams, so a missing or unpublished invite
  // returns a real 404 status. getPublicInvite is cached, so this is fast.
  const { slug } = await params;
  const invite = await getPublicInvite(slug);
  if (!invite) notFound();
  const couple = `${invite.partner1} & ${invite.partner2}`;

  return (
    <>
      <InviteView
        invite={invite}
        rsvpSlot={<RsvpForm slug={invite.slug} events={invite.events.map((e) => e.name)} />}
        shagunSlot={<Shagun upiId={invite.upiId} upiName={invite.upiName} couple={couple} slug={invite.slug} />}
        blessingsSlot={<BlessingsOnInvite slug={invite.slug} couple={couple} />}
      />
      {!invite.premium && <MadeWith t={guestTextFor(invite, getTemplate(invite.theme))} />}
    </>
  );
}
