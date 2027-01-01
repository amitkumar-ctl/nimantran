'use client';

import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Crown, Loader2, X } from 'lucide-react';
import { api, ApiError, queryKeys, type CheckoutSuccess, type UpgradeOrder } from '@/lib/api-client';
import { canShareWith, featuresFor, levelOf, PACKAGES, priceGroup, rupees, TIERS, type Features, type PlanInfo, type Tier, type UpgradeQuote } from '@/lib/payments/plan';
import type { InviteData } from '@/lib/types';
import { useEditorStore } from '@/stores/editor-store';

/** Is Premium on sale, and its price. Undefined while loading. */
export function usePlan() {
  return useQuery({ queryKey: queryKeys.plan, queryFn: api.plan, staleTime: 10 * 60_000 }).data;
}

type Billable = { premium?: boolean; tier?: number; perks?: boolean; createdAt?: string; occasion?: string };

/** Can this invite go live? undefined while the plan is loading. */
export function useCanShare(inv: Billable | undefined) {
  const plan = usePlan();
  return plan && inv ? canShareWith(inv, plan) : undefined;
}

/** What this invite's package includes. undefined while the plan is loading. */
export function useFeatures(inv: Billable | undefined): Features | undefined {
  const plan = usePlan();
  return plan && inv ? featuresFor(levelOf(inv), inv.occasion, plan.enabled) : undefined;
}

/** The lowest package price for this occasion, in paise (0 for a prayer meeting). */
export function startingPrice(plan: PlanInfo | undefined, occasion: string | undefined) {
  const g = priceGroup(occasion);
  return !plan || g === 'free' ? 0 : plan.prices[g][1];
}

// ---- Razorpay Checkout (https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/) ----

type RazorpayInstance = { open: () => void; on: (event: 'payment.failed', cb: (r: { error?: { description?: string } }) => void) => void };
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;
declare global { interface Window { Razorpay?: RazorpayCtor } }

let loader: Promise<RazorpayCtor> | null = null;
function loadCheckout(): Promise<RazorpayCtor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  loader ??= new Promise<RazorpayCtor>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('no Razorpay')));
    s.onerror = () => { loader = null; reject(new Error('blocked')); };
    document.head.appendChild(s);
  });
  return loader;
}

type Stage = 'idle' | 'starting' | 'paying' | 'confirming';

/**
 * The buy button: opens the package chooser for this invite (what each higher
 * package costs it now), then Razorpay Checkout (UPI, cards, netbanking,
 * wallets), then confirms the payment with our server. `minTier` is the
 * package the feature being asked for needs; it's chosen to begin with.
 */
export function UpgradeButton({ inviteId, className = 'btn btn-primary', children, onPaid, minTier = 1 }: {
  inviteId: string; className?: string; children?: React.ReactNode; minTier?: Tier;
  /** After paying. Default: publish the invite (that's what a package is bought for). */
  onPaid?: (invite: InviteData) => unknown;
}) {
  const plan = usePlan();
  const [open, setOpen] = useState(false);
  if (!plan?.enabled) return null;
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <Crown className="h-4 w-4" /> {children ?? 'Choose a package'}
      </button>
      {/* On the page itself, so no parent (a card with a transform, a narrow box) can squeeze it. */}
      {open && createPortal(<PackageChooser inviteId={inviteId} minTier={minTier} onPaid={onPaid} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function PackageChooser({ inviteId, minTier, onPaid, onClose }: { inviteId: string; minTier: Tier; onPaid?: (invite: InviteData) => unknown; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: quote, error: quoteError } = useQuery<UpgradeQuote, Error>({ queryKey: ['upgrade-quote', inviteId], queryFn: () => api.upgradeQuote(inviteId), staleTime: 0 });
  const [pick, setPick] = useState<Tier | null>(null);
  const [stage, setStage] = useState<Stage>('idle');
  const [err, setErr] = useState('');
  const busy = stage !== 'idle';
  // The package asked for, or the lowest one left.
  const chosen = pick ?? (quote?.options.find((o) => o.tier >= minTier) ?? quote?.options[0])?.tier ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && stage !== 'paying' && stage !== 'confirming') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, stage]);

  const done = async (paid: InviteData | null) => {
    let invite = paid;
    if (invite) {
      if (useEditorStore.getState().draft?.id === inviteId) useEditorStore.getState().patchSaved({ premium: invite.premium, tier: invite.tier, customSlug: invite.customSlug });
      if (onPaid) await Promise.resolve(onPaid(invite)).catch(() => {});
      else if (!invite.published) invite = await api.updateInvite(inviteId, { published: true }).catch(() => invite);
      if (invite && useEditorStore.getState().draft?.id === inviteId) useEditorStore.getState().patchSaved({ published: invite.published });
      if (invite) qc.setQueryData(queryKeys.invite(inviteId), invite);
    }
    qc.invalidateQueries({ queryKey: queryKeys.invites });
    qc.invalidateQueries({ queryKey: queryKeys.invite(inviteId) });
    qc.invalidateQueries({ queryKey: ['upgrade-quote', inviteId] });
    setStage('idle');
    onClose();
  };

  async function start(tier: Tier) {
    setErr('');
    setStage('starting');
    let order: UpgradeOrder;
    let Razorpay: RazorpayCtor;
    try {
      [order, Razorpay] = await Promise.all([api.upgrade(inviteId, tier), loadCheckout()]);
    } catch (e) {
      setStage('idle');
      if (e instanceof ApiError && e.status === 409) return void done(null); // already has it (e.g. paid in another tab)
      return setErr(e instanceof ApiError ? e.message : 'The payment window could not load. Check your internet connection, or turn off an ad blocker, and try again.');
    }
    const rzp = new Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: order.name,
      description: order.description,
      prefill: order.prefill,
      theme: { color: '#6b0f1a' },
      handler: async (res: CheckoutSuccess) => {
        setStage('confirming');
        try {
          await done(await api.verifyPayment(res));
        } catch (e) {
          setStage('idle');
          setErr(e instanceof Error ? e.message : 'We could not confirm the payment yet. Refresh in a minute.');
        }
      },
      modal: { ondismiss: () => setStage((s) => (s === 'paying' ? 'idle' : s)), confirm_close: true },
    });
    rzp.on('payment.failed', (r) => setErr(`Payment failed${r.error?.description ? `: ${r.error.description}` : ''}. No money was taken; you can try again.`));
    setStage('paying');
    rzp.open();
  }

  const level = quote?.level ?? 0;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[rgba(30,10,6,0.6)] p-4" role="dialog" aria-modal="true" aria-labelledby="pkg-title"
      onClick={() => { if (!busy) onClose(); }}>
      <div className="relative w-full max-w-4xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="absolute top-3 right-3 rounded-full p-2 text-muted hover:bg-cream hover:text-ink" onClick={onClose} disabled={busy} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <h2 id="pkg-title" className="pr-10 font-display text-3xl font-semibold text-maroon-900">{level ? 'Upgrade your package' : 'Choose a package'}</h2>
        <p className="mt-1 text-sm text-muted">
          {level ? `You have ${PACKAGES[level as Tier].name}. You pay only the difference.` : 'Pay once for this invite. Every package includes the invite and its video invite.'}
          {quote?.repeat && <b className="ml-1 font-semibold text-green-800">10% off: this isn’t your first invite.</b>}
        </p>
        {quoteError && <p className="mt-4 text-sm text-red-700" role="alert">{quoteError.message}</p>}
        {!quote && !quoteError && <div className="mt-5 h-64 animate-pulse rounded-xl bg-cream" />}
        {quote?.free && <p className="mt-4 rounded-xl bg-cream p-4 text-ink">A prayer meeting invite is free. Publish it from the editor; there is nothing to pay.</p>}
        {quote && !quote.free && (
          <>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {TIERS.map((t) => {
                const option = quote.options.find((o) => o.tier === t), owned = t <= level, on = chosen === t;
                return (
                  <button key={t} type="button" disabled={owned || busy} onClick={() => setPick(t)} aria-pressed={on}
                    className={`flex flex-col rounded-2xl border-2 p-4 text-left transition-colors ${owned ? 'border-line bg-cream/60 opacity-70' : on ? 'border-maroon bg-[#fff8e8] shadow-[0_8px_24px_rgba(107,15,26,0.14)]' : 'border-line bg-white hover:border-gold'}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-semibold text-maroon-900">{PACKAGES[t].name}</span>
                      {t === 3 && !owned && <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-[#7a5410]">Everything</span>}
                      {owned && <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">Yours</span>}
                    </span>
                    <span className="mt-0.5 text-xs text-muted">{PACKAGES[t].tagline}</span>
                    {option && (
                      <span className="mt-3 block">
                        <span className="font-display text-3xl font-semibold text-ink">{rupees(option.amount)}</span>
                        {option.amount !== option.list && <span className="ml-1.5 text-xs text-muted">{level ? `difference${quote.repeat ? ', 10% off' : ''}` : '10% off'}</span>}
                      </span>
                    )}
                    <span className="mt-3 block text-xs font-semibold text-ink/70">{t === 1 ? 'Includes' : `Everything in ${PACKAGES[(t - 1) as Tier].name}, plus`}</span>
                    <ul className="mt-2 space-y-2.5 text-sm">
                      {PACKAGES[t].adds.map((a) => <li key={a.key} className="flex gap-1.5"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" /><span><span className="font-semibold text-ink">{a.title}</span><span className="mt-0.5 block text-xs leading-snug text-muted">{a.detail}</span></span></li>)}
                    </ul>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" className="btn btn-primary px-6" disabled={!chosen || busy} onClick={() => chosen && start(chosen)}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                {stage === 'confirming' ? 'Confirming payment…' : chosen ? `Pay ${rupees(quote.options.find((o) => o.tier === chosen)?.amount ?? 0)} for ${PACKAGES[chosen].name}` : 'Pay'}
              </button>
              <a href="/pricing" target="_blank" className="text-sm text-muted underline underline-offset-2 hover:text-ink">Pricing and refunds</a>
            </div>
            {err && <p className="mt-3 text-sm text-red-700" role="alert">{err}</p>}
            <p className="mt-3 text-xs text-muted">Pay once for this invite; nothing renews. Full refund within 7 days.</p>
          </>
        )}
      </div>
    </div>
  );
}

/** Price line: "from ₹500, once for this invite". */
export function PriceLine({ occasion, className = '' }: { occasion?: string; className?: string }) {
  const plan = usePlan();
  const from = startingPrice(plan, occasion);
  if (!plan || !from) return null;
  return (
    <p className={className}>
      <span className="text-sm text-muted">from</span>
      <span className="ml-1.5 font-display text-3xl font-semibold text-maroon-900">{rupees(from)}</span>
      <span className="ml-2 text-sm text-muted">once, for this invite</span>
    </p>
  );
}

/** Why a feature is locked, the package it comes with, and the button to get it. */
export function PremiumOffer({ inviteId, reason, minTier = 1, compact = false }: { inviteId: string; reason?: string; minTier?: Tier; compact?: boolean }) {
  const plan = usePlan();
  if (!plan?.enabled) return null;
  const pkg = PACKAGES[minTier];
  return (
    <div className={`rounded-2xl border border-gold/60 bg-gradient-to-b from-[#fff8e8] to-white ${compact ? 'p-4' : 'p-5'}`}>
      {reason && <p className="mb-2 font-semibold text-ink">{reason}</p>}
      <p className="text-sm text-muted">{minTier === 1 ? 'Every package publishes your invite and its video invite.' : `Comes with ${pkg.name}${minTier < 3 ? ' and Complete' : ''}.`}</p>
      {!compact && (
        <ul className="mt-3 space-y-1.5 text-sm">
          {pkg.adds.map((a) => <li key={a.key} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 flex-none text-green-700" /><span><span className="font-semibold text-ink">{a.title}</span><span className="mt-0.5 block text-xs leading-snug text-muted">{a.detail}</span></span></li>)}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <UpgradeButton inviteId={inviteId} minTier={minTier} className="btn btn-primary btn-sm">See packages</UpgradeButton>
        <a href="/pricing" target="_blank" className="text-sm text-muted underline underline-offset-2 hover:text-ink">Pricing and refunds</a>
      </div>
    </div>
  );
}
