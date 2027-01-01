'use client';

import { useEffect, useState } from 'react';
import { sharePath } from '@/lib/links';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarHeart, Crown, ExternalLink, Loader2, Pencil, Plus, Users } from 'lucide-react';
import { PriceLine, startingPrice, UpgradeButton, usePlan } from '@/components/premium/Upgrade';
import { canShareWith, levelOf, PACKAGES, rupees, type Tier } from '@/lib/payments/plan';
import { api, queryKeys } from '@/lib/api-client';
import { forOccasion, getTemplate, isTheme, type Theme } from '@/lib/themes';
import { aOccasion, isOccasion, namesOf, OCCASION_INFO, ONE_PER_ACCOUNT, onePerAccount, type Occasion } from '@/lib/occasions';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { formatLongDate } from '@/lib/format';
import { DeleteInvite } from '@/components/invite/DeleteInvite';
import { StartInvite } from './StartInvite';
import { AlreadyHaveInvite } from './AlreadyHaveInvite';
import { goToPage, PageLink } from '@/components/ui/PageLink';

export function DashboardHome() {
  const { data: invites, isPending, isError, error } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites });
  // Arriving from "Use this design" (/dashboard?template=…).
  const params = useSearchParams();
  const raw = params.get('template');
  // Arriving from "Start designing free" while logged in (/dashboard?new=1).
  // Arriving from an occasion card on the home page (/dashboard?occasion=engagement): skip that question.
  const rawOccasion = params.get('occasion');
  const occasion = rawOccasion && isOccasion(rawOccasion) ? rawOccasion : null;
  // Follows the address (the account menu's "New invite" links here while the dashboard is open); closing the dialog drops it for this address.
  const [droppedAt, setDroppedAt] = useState<string | null>(null);
  const wantsNew = droppedAt !== params.toString() && (params.get('new') === '1' || !!occasion);
  const dropNew = () => { setDroppedAt(params.toString()); window.history.replaceState(null, '', '/dashboard'); };
  const template = raw && isTheme(raw) ? raw : null;
  // Names (and a birthday's age) typed on the home page, so Start your invite has them filled in.
  const prefill = { partner1: (params.get('p1') ?? '').slice(0, 60), partner2: (params.get('p2') ?? '').slice(0, 60), age: (params.get('age') ?? '').replace(/\D/g, '').slice(0, 3) };
  const count = invites?.length ?? 0;
  const plan = usePlan();
  const unpaid = plan?.enabled ? invites?.find((inv) => !canShareWith(inv, plan)) : undefined;

  // Occasions limited to one invite per account (ONE_PER_ACCOUNT: none now, so any number of each).
  const ofKind = (o: Occasion) => invites?.filter((i) => i.occasion === o) ?? [];
  // The one-per-account occasions this account already has, and the invite for each.
  const made: Partial<Record<Occasion, string>> = Object.fromEntries(ONE_PER_ACCOUNT.flatMap((o) => (ofKind(o)[0] ? [[o, ofKind(o)[0].id]] : [])));
  // What the visitor asked to make: the occasion they chose, else the picked design's (wedding designs have none).
  const wanted: Occasion | null = occasion ?? (template ? getTemplate(template).occasion ?? 'wedding' : null);
  // A second wedding (or engagement) while one exists: offer this design on it, or explain the rule.
  const sameKind = wanted && onePerAccount(wanted) ? ofKind(wanted) : [];
  const second = sameKind.length > 0;
  // A wedding design picked without an occasion may still suit an engagement: offer a new engagement invite with it.
  const [startEngagement, setStartEngagement] = useState(false);

  // Just one invite and nothing new asked for: the dashboard *is* that invite, so go straight to it
  // (unless they asked to see all their invites, from the account menu).
  const only = count === 1 && !template && !wantsNew && params.get('all') !== '1' ? invites![0].id : null;
  useEffect(() => { if (only) goToPage(`/dashboard/invites/${only}`); }, [only]);

  if (isPending || only) return <div className="container-page py-8 sm:py-12"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-8 sm:py-12"><p className="card p-6 text-red-800" role="alert">{error.message}</p></div>;

  // No invite yet, or a new one asked for that the account can have: a few questions, then names, date and design.
  // (With no occasion chosen, the occasion question shows a wedding or engagement already made, with a link to it.)
  if (count === 0 || startEngagement || ((wantsNew || template) && !second)) {
    return <StartInvite key={startEngagement ? 'engagement' : wanted ?? 'any'} template={template} occasion={startEngagement ? 'engagement' : wanted} made={made} prefill={prefill} />;
  }

  // Asked for a second wedding (or engagement) invite: explain, and offer edit / view / delete and start again, or another occasion.
  if (second && wanted && !template) {
    return (
      <>
        <div className="container-page py-8 sm:py-12"><div className="card h-96" /></div>
        <AlreadyHaveInvite invites={sameKind} occasion={wanted} onStartNew={dropNew}
          onOtherOccasion={() => goToPage('/dashboard?new=1')}
          onClose={() => (count === 1 ? goToPage(`/dashboard/invites/${invites![0].id}`) : goToPage('/dashboard?all=1'))} />
      </>
    );
  }

  // Picked a design for an occasion the account already has an invite for: offer it on that invite
  // (and, for a wedding design that suits an engagement too, a new engagement invite with it).
  if (template && second && wanted) {
    return <UseDesignOnMyInvite invites={sameKind} occasion={wanted} theme={template}
      onNewInvite={wanted === 'wedding' && !occasion && !made.engagement && forOccasion(getTemplate(template), 'engagement') ? () => setStartEngagement(true) : undefined} />;
  }

  // Several invites: pick one, or start another.
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-maroon-900">Your invites</h1>
          <p className="max-w-2xl text-muted">Open the one you’re working on, or make a new invite for another occasion.</p>
        </div>
        <PageLink href="/dashboard?new=1" className="btn btn-primary"><Plus className="h-4 w-4" /> New invite</PageLink>
      </div>

      {/* Unpaid invite: say plainly that guests can't see it yet, and what the packages add. */}
      {unpaid && (
        <section aria-labelledby="premium-banner" className="mb-6 grid gap-5 rounded-2xl border-2 border-gold bg-gradient-to-br from-[#fff8e8] to-white p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <h2 id="premium-banner" className="flex items-center gap-2 font-display text-2xl font-semibold text-maroon-900"><Crown className="h-5 w-5 text-gold" /> Your invite is a private preview</h2>
            <p className="mt-1 max-w-2xl text-ink/80">Design it as much as you like, free. When it’s ready, choose a package to share it with guests: one link for WhatsApp, a QR code, guest replies and the video invite. Plus and Complete add the shagun register, blessings, family cards and no Nimantran name.</p>
            <PriceLine occasion={unpaid.occasion} className="mt-3" />
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <UpgradeButton inviteId={unpaid.id} className="btn btn-primary px-6 py-3">Choose a package</UpgradeButton>
            <a href="/pricing" target="_blank" className="text-sm text-muted underline underline-offset-2 hover:text-ink">What’s included · refunds</a>
          </div>
        </section>
      )}

      {(
        <ul className="mt-6 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {invites!.map((inv, i) => (
            <li key={inv.id} data-tour={i === 0 ? 'invite-card' : undefined} className="card overflow-hidden">
              <PageLink href={`/dashboard/invites/${inv.id}`} tabIndex={-1} aria-hidden="true" className="block"><ThemeSwatch theme={inv.theme} names={[inv.partner1, inv.partner2]} /></PageLink>
              <div className="p-4">
                <PageLink href={`/dashboard/invites/${inv.id}`} className="font-display text-xl font-semibold leading-tight text-maroon-900 hover:underline">{namesOf(inv.partner1, inv.partner2)}</PageLink>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm text-muted"><CalendarHeart className="h-4 w-4" />{OCCASION_INFO[inv.occasion].title} · {formatLongDate(inv.weddingDate)}</p>
                  <span className="flex flex-none gap-1.5">
                    {inv.premium && <span className="rounded-full bg-[#fff3d1] px-2 py-0.5 text-[11px] font-semibold text-[#7a5410]">{PACKAGES[levelOf(inv) as Tier]?.name ?? 'Paid'}</span>}
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${inv.published ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {inv.published ? 'Live' : 'Draft'}
                    </span>
                  </span>
                </div>
                {/* One row: Edit · replies/Guests · View, and delete on the right. */}
                <div className="flex flex-wrap items-center gap-2 [&>.btn]:whitespace-nowrap">
                  <PageLink href={`/dashboard/invites/${inv.id}/edit`} className="btn btn-outline btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</PageLink>
                  {/* Replies only come in once guests can open it. */}
                  {!(plan?.enabled && !canShareWith(inv, plan)) && (
                    <PageLink href={`/dashboard/invites/${inv.id}/guests`} className="btn btn-outline btn-sm"><Users className="h-3.5 w-3.5" /> {inv.rsvpEnabled || inv.rsvpCount ? `${inv.rsvpCount} ${inv.rsvpCount === 1 ? 'reply' : 'replies'}` : 'Guests'}</PageLink>
                  )}
                  {inv.published && (
                    <a href={sharePath(inv)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><ExternalLink className="h-3.5 w-3.5" /> View</a>
                  )}
                  {plan?.enabled && !canShareWith(inv, plan) && (
                    <UpgradeButton inviteId={inv.id} className="btn btn-sm border border-gold bg-[#fff3d1] text-[#5c3d06] hover:bg-[#ffe9ad]">Publish · from {rupees(startingPrice(plan, inv.occasion))}</UpgradeButton>
                  )}
                  <DeleteInvite id={inv.id} published={inv.published} rsvpCount={inv.rsvpCount} tour={i === 0 ? 'invite-delete' : undefined} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "Use this design" (a wedding design) when a wedding invite already exists: one per account, so apply it there. */
function UseDesignOnMyInvite({ invites, occasion, theme, onNewInvite }: { invites: { id: string; partner1: string; partner2: string }[]; occasion: Occasion; theme: Theme; onNewInvite?: () => void }) {
  const kind = OCCASION_INFO[occasion].noun;
  const qc = useQueryClient();
  const apply = useMutation({
    mutationFn: (id: string) => api.updateInvite(id, { theme }),
    onSuccess: (inv) => { qc.setQueryData(queryKeys.invite(inv.id), inv); qc.invalidateQueries({ queryKey: queryKeys.invites }); goToPage(`/dashboard/invites/${inv.id}`); },
  });
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="card mx-auto max-w-2xl overflow-hidden">
        <ThemeSwatch theme={theme} names={[invites[0].partner1, invites[0].partner2]} />
        <div className="p-5 sm:p-6">
          <h1 className="font-display text-3xl font-semibold text-maroon-900">You already have {aOccasion(occasion)} invite</h1>
          <p className="mt-1 text-ink/80">Each account has one {kind} invite, and you can change its design, names and dates anytime. Use this design on it? Your names, functions and guest replies stay as they are.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {invites.map((inv) => (
              <button key={inv.id} type="button" className="btn btn-primary" disabled={apply.isPending} onClick={() => apply.mutate(inv.id)}>
                {apply.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Use it on {invites.length > 1 ? namesOf(inv.partner1, inv.partner2) : `my ${kind} invite`}
              </button>
            ))}
            {onNewInvite && <button type="button" className="btn btn-outline" onClick={onNewInvite}><Plus className="h-4 w-4" /> New invite for an engagement</button>}
            <PageLink href="/templates" className="btn btn-ghost">Keep looking</PageLink>
          </div>
          {apply.isError && <p className="mt-3 text-sm text-red-700" role="alert">{apply.error.message}</p>}
          <p className="mt-4 text-sm text-muted">Want a fresh {kind} invite? Delete this one at the bottom of <b>My invite</b> first; then you can create a new one. Invites for other occasions (a birthday, a griha pravesh…) can be made anytime from <PageLink href="/dashboard?new=1" className="underline underline-offset-2">New invite</PageLink>.</p>
        </div>
      </div>
    </div>
  );
}
