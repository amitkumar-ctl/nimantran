'use client';

/*
 * My invite: the invite as guests will see it, with Edit at hand. Opening the
 * app lands here rather than in the editor, so couples see their invite first
 * and edit only when they mean to.
 */
import { OCCASION_INFO, occasionOf, namesOf } from '@/lib/occasions';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Compass, ExternalLink, Languages, MapPin, Pencil, Send } from 'lucide-react';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { INVITE_TOUR } from '@/components/tour/tours';
import { api, queryKeys } from '@/lib/api-client';
import { PageLink } from '@/components/ui/PageLink';
import { InviteView } from '@/components/invite/InviteView';
import { ReviewCard } from '@/components/dashboard/ReviewCard';
import { ToWeddingCard } from '@/components/dashboard/ToWeddingCard';
import { VideoFeatureCard } from '@/components/video/VideoFeatureCard';
import { RsvpForm } from '@/components/invite/RsvpForm';
import { Shagun } from '@/components/invite/Shagun';
import { BlessingsOnInvite } from '@/components/blessings/BlessingsOnInvite';
import { useCanShare } from '@/components/premium/Upgrade';
import { getTemplate } from '@/lib/themes';
import { formatLongDate, formatShortDate } from '@/lib/format';
import { guestLangOf, traditionOf } from '@/lib/i18n/guest';
import { getLanguage, TRADITIONS } from '@/lib/templates/languages';
import { sharePath } from '@/lib/links';
import type { InviteData } from '@/lib/types';

export function InviteOverview({ id }: { id: string }) {
  const { data: inv, isPending, isError, error } = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const shareable = useCanShare(inv);
  // Phones: a floating Edit button once the one at the top has scrolled away.
  const topEdit = useRef<HTMLAnchorElement>(null);
  const [showFloat, setShowFloat] = useState(false);
  useEffect(() => {
    const el = topEdit.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowFloat(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [inv]);

  if (isPending) return <div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-800" role="alert">{error.message}</p></div>;

  const editHref = `/dashboard/invites/${id}/edit`;
  const live = inv.published && shareable !== false;
  const couple = namesOf(inv.partner1, inv.partner2);

  return (
    <div className="container-page py-6 sm:py-10">
      <GuidedTour id="invite" steps={INVITE_TOUR} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[420px_minmax(0,1fr)] lg:items-start">
        {/* Details and actions: first on phones, beside the preview on computers. */}
        <section className="lg:order-2 lg:sticky lg:top-24" aria-labelledby="ov-title">
          <p className={`text-sm font-semibold ${live ? 'text-green-700' : 'text-amber-700'}`}>
            {live ? '● Live: guests can open it' : '● Draft: only you can see it'}
          </p>
          <h1 id="ov-title" className="mt-1 font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">{couple}</h1>

          <div className="mt-5 flex flex-wrap gap-2">
            <PageLink ref={topEdit} href={editHref} className="btn btn-primary" data-tour="ov-edit"><Pencil className="h-4 w-4" /> Edit invite</PageLink>
            {live ? (
              <>
                <PageLink href={`/dashboard/invites/${id}/share`} className="btn btn-outline" data-tour="ov-share"><Send className="h-4 w-4" /> Share</PageLink>
                <a href={sharePath(inv)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><ExternalLink className="h-4 w-4" /> Open live invite</a>
              </>
            ) : (
              <PageLink href={`/dashboard/invites/${id}/share`} className="btn btn-outline" data-tour="ov-share"><Send className="h-4 w-4" /> Publish &amp; share</PageLink>
            )}
            <TourButton id="invite"><Compass className="h-4 w-4" /> Tour</TourButton>
          </div>

          <div className="mt-6"><VideoFeatureCard inv={inv} from="invite" /></div>

          <Facts inv={inv} />
          {inv.occasion === 'engagement' && <ToWeddingCard inv={inv} />}
          {live && <ReviewCard inv={inv} />}
        </section>

        <section className="lg:order-1" aria-label="Preview of your invite" data-tour="ov-preview">
          <p className="mb-2 text-center text-xs font-semibold text-muted">This is how guests see it</p>
          {/* A phone frame on computers; on phones the invite simply scrolls with the page. */}
          <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-2xl border border-line bg-white shadow-lg lg:rounded-[2.2rem] lg:border-[10px] lg:border-ink lg:bg-ink lg:shadow-2xl">
            <div className="bg-white lg:h-[72vh] lg:max-h-[780px] lg:overflow-y-auto lg:rounded-[1.6rem]">
              <InviteView
                framed
                invite={inv}
                rsvpSlot={<RsvpForm preview slug={inv.slug} events={inv.events.map((e) => e.name)} />}
                shagunSlot={<Shagun upiId={inv.upiId} upiName={inv.upiName} couple={couple} preview />}
                blessingsSlot={<BlessingsOnInvite slug={inv.slug} couple={couple} preview />}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Phones: Edit stays in reach while scrolling the preview, above the tab bar. */}
      <PageLink href={editHref} aria-label="Edit invite" aria-hidden={!showFloat} tabIndex={showFloat ? undefined : -1}
        className={`btn btn-primary fixed right-4 bottom-20 z-30 shadow-xl transition lg:hidden ${showFloat ? '' : 'pointer-events-none translate-y-4 opacity-0'}`}>
        <Pencil className="h-4 w-4" /> Edit
      </PageLink>
    </div>
  );
}

/** The essentials at a glance, so couples can spot what still needs filling in. */
function Facts({ inv }: { inv: InviteData }) {
  const design = getTemplate(inv.theme);
  const lang = getLanguage(guestLangOf(inv, design));
  const tradition = TRADITIONS.find((t) => t.id === traditionOf(inv, design));
  const noVenue = inv.events.filter((e) => !e.venue).length;
  return (
    <dl className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
      <Fact icon={<CalendarDays className="h-4 w-4" />} label={OCCASION_INFO[occasionOf(inv)].title}>
        {formatLongDate(inv.weddingDate)}{inv.city ? `, ${inv.city}` : ''}
      </Fact>
      <Fact icon={<MapPin className="h-4 w-4" />} label={`${inv.events.length} ${inv.events.length === 1 ? 'function' : 'functions'}`}>
        {inv.events.length ? inv.events.map((e) => `${e.name} (${formatShortDate(e.date)})`).join(', ') : 'None yet'}
        {noVenue > 0 && <span className="mt-0.5 block text-amber-700">{noVenue === inv.events.length ? 'Add venues so guests can find them' : `${noVenue} without a venue yet`}</span>}
      </Fact>
      <Fact icon={<Languages className="h-4 w-4" />} label="Guests read">
        {lang.name}{tradition ? ` · ${tradition.name} ${OCCASION_INFO[occasionOf(inv)].noun}` : ''}
      </Fact>
      <Fact icon={<span aria-hidden="true">🎨</span>} label="Design">{design.name}</Fact>
    </dl>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex-none text-maroon">{icon}</span>
      <div className="min-w-0">
        <dt className="font-semibold text-ink">{label}</dt>
        <dd className="text-muted">{children}</dd>
      </div>
    </div>
  );
}
