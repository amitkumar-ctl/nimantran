'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { sharePath } from '@/lib/links';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarHeart, Compass, Crown, ExternalLink, Loader2, Pencil, Users } from 'lucide-react';
import { PriceLine, UpgradeButton, usePlan } from '@/components/premium/Upgrade';
import { canShareWith, rupees } from '@/lib/payments/plan';
import { api, ApiError, queryKeys } from '@/lib/api-client';
import { createInviteSchema, fieldErrors } from '@/lib/validation';
import { DEFAULT_THEME, isTheme, type Theme } from '@/lib/themes';
import { TemplateBrowser } from '@/components/templates/TemplateBrowser';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { formatLongDate, pastDateErrors, todayIST } from '@/lib/format';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { DeleteInvite } from '@/components/invite/DeleteInvite';
import { DASHBOARD_TOUR } from '@/components/tour/tours';
import { goToPage, PageLink } from '@/components/ui/PageLink';

export function DashboardHome() {
  const { data: invites, isPending, isError, error } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites });
  // Arriving from "Use this design" (/dashboard?template=…).
  const raw = useSearchParams().get('template');
  const template = raw && isTheme(raw) ? raw : null;
  const count = invites?.length ?? 0;
  const plan = usePlan();
  const unpaid = plan?.enabled ? invites?.find((inv) => !canShareWith(inv, plan)) : undefined;

  // One invite per account: the dashboard *is* that invite, so go straight to it.
  const only = count === 1 && !template ? invites![0].id : null;
  useEffect(() => { if (only) goToPage(`/dashboard/invites/${only}`); }, [only]);

  if (isPending || only) return <div className="container-page py-8 sm:py-12"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-8 sm:py-12"><p className="card p-6 text-red-800" role="alert">{error.message}</p></div>;

  // No invite yet: start one.
  if (count === 0) {
    return (
      <div className="container-page py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold text-maroon-900">Start your invite</h1>
            <p className="text-muted">Just the basics. You can change everything later.</p>
          </div>
          <TourButton id="dashboard"><Compass className="h-4 w-4" /> Tour</TourButton>
        </div>
        <GuidedTour id="dashboard" steps={DASHBOARD_TOUR} />
        <CreateInviteCard key={template ?? 'default'} initialTheme={template ?? DEFAULT_THEME} />
      </div>
    );
  }

  // Already has an invite and picked a design on the Designs page: offer it for that invite.
  if (template) return <UseDesignOnMyInvite invites={invites!} theme={template} />;

  // Accounts from before "one invite per account" may have several: let them pick.
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-semibold text-maroon-900">Your invites</h1>
        <p className="max-w-2xl text-muted">Your account has more than one invite from before. Open the one you’re working on. New invites can’t be added; edit an existing one instead.</p>
      </div>

      {/* Unpaid invite: say plainly that guests can't see it yet, and what Premium adds. */}
      {unpaid && (
        <section aria-labelledby="premium-banner" className="mb-6 grid gap-5 rounded-2xl border-2 border-gold bg-gradient-to-br from-[#fff8e8] to-white p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <h2 id="premium-banner" className="flex items-center gap-2 font-display text-2xl font-semibold text-maroon-900"><Crown className="h-5 w-5 text-gold" /> Your invite is a private preview</h2>
            <p className="mt-1 max-w-2xl text-ink/80">Design it as much as you like, free. When it’s ready, publish it with Premium to share it with guests: one link for WhatsApp, a QR code, guest replies, family cards for everyone, your own short link and no footer.</p>
            <PriceLine className="mt-3" />
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <UpgradeButton inviteId={unpaid.id} className="btn btn-primary px-6 py-3" />
            <a href="/pricing" target="_blank" className="text-sm text-muted underline underline-offset-2 hover:text-ink">What’s included · refunds</a>
          </div>
        </section>
      )}

      {(
        <ul className="mt-6 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {invites!.map((inv, i) => (
            <li key={inv.id} data-tour={i === 0 ? 'invite-card' : undefined} className="card overflow-hidden">
              <ThemeSwatch theme={inv.theme} names={[inv.partner1, inv.partner2]} />
              <div className="p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm text-muted"><CalendarHeart className="h-4 w-4" />{formatLongDate(inv.weddingDate)}</p>
                  <span className="flex flex-none gap-1.5">
                    {inv.premium && <span className="rounded-full bg-[#fff3d1] px-2 py-0.5 text-[11px] font-semibold text-[#7a5410]">Premium</span>}
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${inv.published ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {inv.published ? 'Live' : 'Draft'}
                    </span>
                  </span>
                </div>
                {/* One row: Edit · replies/Guests · View, and delete on the right. */}
                <div className="flex flex-wrap items-center gap-2 [&>.btn]:whitespace-nowrap">
                  <PageLink href={`/dashboard/invites/${inv.id}`} className="btn btn-outline btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</PageLink>
                  {/* Replies only come in once guests can open it. */}
                  {!(plan?.enabled && !canShareWith(inv, plan)) && (
                    <PageLink href={`/dashboard/invites/${inv.id}/guests`} className="btn btn-outline btn-sm"><Users className="h-3.5 w-3.5" /> {inv.rsvpEnabled || inv.rsvpCount ? `${inv.rsvpCount} ${inv.rsvpCount === 1 ? 'reply' : 'replies'}` : 'Guests'}</PageLink>
                  )}
                  {inv.published && (
                    <a href={sharePath(inv)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><ExternalLink className="h-3.5 w-3.5" /> View</a>
                  )}
                  {plan?.enabled && !canShareWith(inv, plan) && (
                    <UpgradeButton inviteId={inv.id} className="btn btn-sm border border-gold bg-[#fff3d1] text-[#5c3d06] hover:bg-[#ffe9ad]">Publish · {rupees(plan.price)}</UpgradeButton>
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

/** "Use this design" when an invite already exists: one invite per account, so apply it there. */
function UseDesignOnMyInvite({ invites, theme }: { invites: { id: string; partner1: string; partner2: string }[]; theme: Theme }) {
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
          <h1 className="font-display text-3xl font-semibold text-maroon-900">You already have an invite</h1>
          <p className="mt-1 text-ink/80">Each account has one invite, and you can change its design, names and dates anytime. Use this design on your invite? Your names, functions and guest replies stay as they are.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {invites.map((inv) => (
              <button key={inv.id} type="button" className="btn btn-primary" disabled={apply.isPending} onClick={() => apply.mutate(inv.id)}>
                {apply.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Use it on {invites.length > 1 ? `${inv.partner1} & ${inv.partner2}` : 'my invite'}
              </button>
            ))}
            <PageLink href="/templates" className="btn btn-ghost">Keep looking</PageLink>
          </div>
          {apply.isError && <p className="mt-3 text-sm text-red-700" role="alert">{apply.error.message}</p>}
          <p className="mt-4 text-sm text-muted">Want to start completely fresh? Delete your invite at the bottom of <b>My invite</b> first; then you can create a new one.</p>
        </div>
      </div>
    </div>
  );
}

function CreateInviteCard({ initialTheme, onCancel }: { initialTheme: Theme; onCancel?: () => void }) {
  const qc = useQueryClient();
  const plan = usePlan();
  const [form, setForm] = useState({ partner1: '', partner2: '', weddingDate: '', theme: initialTheme });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const create = useMutation({
    mutationFn: api.createInvite,
    onSuccess: (invite) => {
      qc.invalidateQueries({ queryKey: queryKeys.invites });
      qc.setQueryData(queryKeys.invite(invite.id), invite);
      goToPage(`/dashboard/invites/${invite.id}`); // full load: see PageLink
    },
    onError: (err) => setErrors(err instanceof ApiError && err.fields ? err.fields : {}),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = createInviteSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    const past = pastDateErrors({ weddingDate: parsed.data.weddingDate });
    if (past.weddingDate) return setErrors(past);
    setErrors({});
    create.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-8" noValidate>
      <h2 className="font-display text-3xl font-semibold text-maroon-900">Start your invitation ✨</h2>
      <p className="mb-6 text-sm text-muted">Just the basics. You can add every function, venue and your UPI shagun next.{plan?.enabled ? ' Designing and previewing is free; you pay only when you publish it for guests.' : ''}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['partner1', 'partner2'] as const).map((k, i) => (
          <div key={k} data-tour={i === 0 ? 'create-names' : undefined}>
            <label htmlFor={k} className="label">{i === 0 ? "Groom's / partner's name" : "Bride's / partner's name"}</label>
            <input id={k} className="input" value={form[k]} placeholder={i === 0 ? 'Aarav' : 'Meera'} aria-invalid={!!errors[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
            {errors[k] && <p className="mt-1 text-xs text-red-700">{errors[k]}</p>}
          </div>
        ))}
        <div data-tour="create-date">
          <label htmlFor="weddingDate" className="label">Wedding date</label>
          <input id="weddingDate" type="date" className="input" min={todayIST()} value={form.weddingDate} aria-invalid={!!errors.weddingDate}
            onChange={(e) => setForm((f) => ({ ...f, weddingDate: e.target.value }))} />
          {errors.weddingDate && <p className="mt-1 text-xs text-red-700">{errors.weddingDate}</p>}
        </div>
      </div>

      <fieldset className="mt-6" data-tour="create-design">
        <legend className="label">Choose a design</legend>
        <TemplateBrowser
          mode="pick" className="mt-1" selected={form.theme}
          onSelect={(theme) => setForm((f) => ({ ...f, theme }))}
          names={form.partner1 && form.partner2 ? [form.partner1, form.partner2] : undefined}
        />
      </fieldset>

      {create.isError && !Object.keys(errors).length && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{create.error.message}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" data-tour="create-submit" className="btn btn-primary" disabled={create.isPending}>
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create invite
        </button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
