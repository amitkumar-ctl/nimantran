import 'server-only';
import { canShareWith, featuresFor, FREE_FAMILY_CARDS, levelOf, MAX_INVITES, PRICES, REPEAT_DISCOUNT, type PlanInfo } from './plan';

/*
 * Payments are off until PAYMENTS_ENABLED=true. While off, nothing about
 * Premium is shown and every invite works exactly as before (no limits).
 * While on, an invite must be paid for (Premium) before it can be published
 * and opened by guests. Invites that already paid keep their perks either way.
 *
 * Launch offer: until LAUNCH_FREE_UNTIL everything was free, with every
 * feature, and nothing asked for payment. Invites created before then keep
 * every feature for good; new invites after it buy a package (see plan.ts).
 * The offer ended on 1 January 2027: set LAUNCH_FREE_UNTIL to the moment the
 * packages go live, so every invite made while the site still said "free"
 * stays free.
 */

// Forgiving about how it's typed in the hosting dashboard: true, TRUE, "true", 1, yes, on.
const truthy = (v: string | undefined) => ['true', '1', 'yes', 'on'].includes((v ?? '').trim().replace(/^["']|["']$/g, '').toLowerCase());
/** Payments switched on in the hosting dashboard (they still wait for the launch offer to end). */
const paymentsSwitchedOn = () => truthy(process.env.PAYMENTS_ENABLED);

const DEFAULT_FREE_UNTIL = '2027-01-01T23:59:59+05:30';
/** When the launch offer ends. LAUNCH_FREE_UNTIL can move it (ISO date); "off" ends it now. */
export function launchFreeUntil(): Date | null {
  const raw = (process.env.LAUNCH_FREE_UNTIL ?? '').trim().replace(/^["']|["']$/g, '');
  if (raw.toLowerCase() === 'off') return null;
  const d = new Date(raw || DEFAULT_FREE_UNTIL);
  return Number.isNaN(d.getTime()) ? new Date(DEFAULT_FREE_UNTIL) : d;
}
/** The offer's last day as people say it, in India time: "31 March". */
export function offerEndLabel() {
  const end = launchFreeUntil();
  return end ? end.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }) : '';
}
/** Is the launch offer on right now? */
export const inLaunchOffer = (now = Date.now()) => { const end = launchFreeUntil(); return !!end && now <= end.getTime(); };

/** Are payments being asked for right now? Not during the launch offer. */
export const paymentsEnabled = () => paymentsSwitchedOn() && !inLaunchOffer();

/**
 * When "pay to publish" began. Invites created before it keep working for free.
 * PAYWALL_START can move it (ISO date, e.g. 2026-11-01T00:00:00+05:30).
 */
export function paywallStart() {
  const raw = (process.env.PAYWALL_START ?? '').trim().replace(/^["']|["']$/g, '');
  let d = new Date(raw || '2026-11-01T00:00:00+05:30');
  if (Number.isNaN(d.getTime())) d = new Date('2026-11-01T00:00:00+05:30');
  // Invites made during the launch offer stay free: the paywall begins when it ends,
  // and never before 1 January 2027 (the site promised "free for good" until then), even with "off".
  const end = launchFreeUntil() ?? new Date(DEFAULT_FREE_UNTIL);
  if (end && end > d) d = end;
  return d.toISOString();
}

export const planInfo = (): PlanInfo => ({
  enabled: paymentsEnabled(), prices: PRICES, repeatDiscount: REPEAT_DISCOUNT,
  freeFamilyCards: FREE_FAMILY_CARDS, maxInvites: MAX_INVITES, paywallStart: paywallStart(),
  freeUntil: inLaunchOffer() ? launchFreeUntil()!.toISOString() : '',
});

type Billable = { premium?: boolean | null; tier?: number | null; createdAt?: string | Date | null; occasion?: string | null };

/** Can guests open this invite (and can it be published)? See canShareWith. */
export const canShare = (inv: Billable) => canShareWith(inv, { enabled: paymentsEnabled(), paywallStart: paywallStart() });

/** Made before the paywall began (which includes the whole launch offer): every feature, free, for good. */
export const fullPerks = (inv: { createdAt?: string | Date | null }) =>
  !!inv.createdAt && new Date(inv.createdAt).getTime() < new Date(paywallStart()).getTime();

/** The package this invite has (0 = none), counting the old Premium and launch-offer invites as Complete. */
export const inviteLevel = (inv: Billable) => levelOf({ tier: inv.tier, premium: inv.premium, perks: fullPerks(inv) });

/** What this invite can use right now. */
export const inviteFeatures = (inv: Billable) => featuresFor(inviteLevel(inv), inv.occasion, paymentsEnabled());

/** Razorpay keys, or a message saying what's missing. */
export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';
  const missing = [!keyId && 'RAZORPAY_KEY_ID', !keySecret && 'RAZORPAY_KEY_SECRET'].filter(Boolean);
  return { keyId, keySecret, webhookSecret, problem: missing.length ? `Missing ${missing.join(' and ')}` : '' };
}

/** The guest list download: every package (it's part of guest replies). */
export const hasPerks = canShare;
