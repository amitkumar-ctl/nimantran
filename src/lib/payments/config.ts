import 'server-only';
import { canShareWith, FREE_FAMILY_CARDS, MAX_INVITES, type PlanInfo } from './plan';

/*
 * Payments are off until PAYMENTS_ENABLED=true. While off, nothing about
 * Premium is shown and every invite works exactly as before (no limits).
 * While on, an invite must be paid for (Premium) before it can be published
 * and opened by guests. Invites that already paid keep their perks either way.
 *
 * Launch offer: until LAUNCH_FREE_UNTIL (default the end of 31 March 2027,
 * India time) everything is free, with every Premium feature, and nothing
 * asks for payment. Invites created before then keep every feature for good;
 * new invites after it pay as usual. Nothing needs switching on the day.
 */

// Forgiving about how it's typed in the hosting dashboard: true, TRUE, "true", 1, yes, on.
const truthy = (v: string | undefined) => ['true', '1', 'yes', 'on'].includes((v ?? '').trim().replace(/^["']|["']$/g, '').toLowerCase());
/** Payments switched on in the hosting dashboard (they still wait for the launch offer to end). */
const paymentsSwitchedOn = () => truthy(process.env.PAYMENTS_ENABLED);

const DEFAULT_FREE_UNTIL = '2027-03-31T23:59:59+05:30';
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

const paise = (v: string | undefined, fallback: number) => {
  const n = Number((v ?? '').trim().replace(/^["']|["']$/g, ''));
  return Number.isInteger(n) && n >= 100 ? n : fallback;
};

/** Price of Premium in paise. Change PREMIUM_PRICE_PAISE (29900 → 49900) to reprice; no code change. */
export const premiumPrice = () => paise(process.env.PREMIUM_PRICE_PAISE, 29900);
/** Optional "was" price shown struck through during the launch offer (e.g. 49900). 0 = none. */
export const premiumMrp = () => {
  const mrp = paise(process.env.PREMIUM_MRP_PAISE, 0);
  return mrp > premiumPrice() ? mrp : 0;
};

/**
 * When "pay to publish" began. Invites created before it keep working for free.
 * PAYWALL_START can move it (ISO date, e.g. 2026-11-01T00:00:00+05:30).
 */
export function paywallStart() {
  const raw = (process.env.PAYWALL_START ?? '').trim().replace(/^["']|["']$/g, '');
  let d = new Date(raw || '2026-11-01T00:00:00+05:30');
  if (Number.isNaN(d.getTime())) d = new Date('2026-11-01T00:00:00+05:30');
  // Invites made during the launch offer stay free: the paywall begins when it ends.
  const end = launchFreeUntil();
  if (end && end > d) d = end;
  return d.toISOString();
}

export const planInfo = (): PlanInfo => ({
  enabled: paymentsEnabled(), price: premiumPrice(), mrp: premiumMrp(),
  freeFamilyCards: FREE_FAMILY_CARDS, maxInvites: MAX_INVITES, paywallStart: paywallStart(),
  freeUntil: inLaunchOffer() ? launchFreeUntil()!.toISOString() : '',
});

/** Can guests open this invite (and can it be published)? See canShareWith. */
export const canShare = (inv: { premium?: boolean | null; createdAt?: string | Date | null }) =>
  canShareWith(inv, { enabled: paymentsEnabled(), paywallStart: paywallStart() });

/**
 * Has every Premium feature: paid for, or made before the paywall began
 * (which includes the whole launch offer).
 */
export const fullPerks = (inv: { premium?: boolean | null; createdAt?: string | Date | null }) =>
  inv.premium === true || (!!inv.createdAt && new Date(inv.createdAt).getTime() < new Date(paywallStart()).getTime());

/** Razorpay keys, or a message saying what's missing. */
export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';
  const missing = [!keyId && 'RAZORPAY_KEY_ID', !keySecret && 'RAZORPAY_KEY_SECRET'].filter(Boolean);
  return { keyId, keySecret, webhookSecret, problem: missing.length ? `Missing ${missing.join(' and ')}` : '' };
}

/**
 * Unlimited family cards and the guest list download. Limits only apply while
 * payments are on, and not to invites from before the paywall (they had these free).
 */
export const hasPerks = canShare;
