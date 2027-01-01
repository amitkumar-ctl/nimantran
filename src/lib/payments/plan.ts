// What the packages cost and include. Shared by server and browser (no secrets here).

/** Free (unpaid) invites can preview this many family cards; packages without family cards can send this many. */
export const FREE_FAMILY_CARDS = 1;
/** Invites without a package an account can keep at once (drafts to try designs on). Invites with a package don't count: as many as you buy. */
export const MAX_INVITES = 25;

/*
 * Three packages, bought once per invite. Each includes the invite and its
 * video invite; a higher one adds features:
 *   1 Basic    publish and share (link, QR, guest replies, maps, every language), the video invite. Nimantran's name stays.
 *   2 Plus     + no Nimantran name on the invite or the video, your own short link, the shagun register
 *   3 Complete + voice & video blessings and a family card for every family
 * A prayer meeting (shradhanjali) is free: we don't ask for money in a time of grief.
 */
export type Tier = 1 | 2 | 3;
export const TIERS: readonly Tier[] = [1, 2, 3];

/** What each package unlocks. */
export type Features = {
  /** Publish the invite and share its link, with guest replies, maps and the full video invite. */
  publish: boolean;
  /** No "Made with Nimantran" on the invite, no getnimantran.com on the video. */
  noBrand: boolean;
  /** getnimantran.com/amit-nikita. */
  customLink: boolean;
  /** UPI shagun from guests, envelopes and gifts in one register, and helper links. */
  shagun: boolean;
  /** Guests record voice and video blessings. */
  blessings: boolean;
  /** A family card and personal link for every family. */
  cards: boolean;
};

export type PackageItem = { key: string; title: string; /** What it does, in a line. */ detail: string };

export const PACKAGES: Record<Tier, { name: string; tagline: string; adds: PackageItem[] }> = {
  1: {
    name: 'Basic', tagline: 'Share your invite and its video with everyone',
    adds: [
      { key: 'publish', title: 'Your invite, live', detail: 'One link and a QR code for WhatsApp. Guests open it on any phone, no app needed.' },
      { key: 'video', title: 'Video invite', detail: 'Your invite as a short film with your song and every function, ready for WhatsApp Status. Carries a small getnimantran.com mark.' },
      { key: 'rsvp', title: 'Guest replies', detail: 'Guests tell you who’s coming and to which functions. See the list as it fills and download it for Excel.' },
      { key: 'functions', title: 'Every function, with maps', detail: 'Date, time and venue for each function, with a button that opens the map.' },
      { key: 'langs', title: '14 languages', detail: 'Hindi, Marathi, Tamil, Urdu, English and more, with wording that follows your tradition.' },
      { key: 'card', title: 'One family card', detail: 'A card with one family’s name and their own link, to send on WhatsApp.' },
    ],
  },
  2: {
    name: 'Plus', tagline: 'Your own link, no Nimantran name, and a shagun register',
    adds: [
      { key: 'noBrand', title: 'No Nimantran name', detail: 'No Nimantran footer at the end of the invite and no getnimantran.com mark on the video.' },
      { key: 'customLink', title: 'Your own short link', detail: 'Like getnimantran.com/amit-nikita, easy to say on a call and to remember.' },
      { key: 'shagun', title: 'Shagun register', detail: 'Guests send shagun by UPI from the invite. Family at the gift table add envelopes and gifts from their phones. All in one list you can print or download.' },
    ],
  },
  3: {
    name: 'Complete', tagline: 'Plus blessings from guests and a card for every family',
    adds: [
      { key: 'blessings', title: 'Voice and video blessings', detail: 'Guests record a blessing from the invite. Keep and save every one, and choose which play on the invite. Record Dadi ji’s yourself too.' },
      { key: 'cards', title: 'A card for every family', detail: 'Each family gets a card with their name and a link that greets them by name, in the language they read. Send each on WhatsApp and tick off who’s been sent.' },
    ],
  },
};

/** The package a feature first comes with. */
export const TIER_FOR: Record<keyof Features, Tier> = { publish: 1, noBrand: 2, customLink: 2, shagun: 2, blessings: 3, cards: 3 };

/** Price group: weddings, other occasions, or free (a prayer meeting). */
export type PriceGroup = 'wedding' | 'other' | 'free';
export const priceGroup = (occasion: string | null | undefined): PriceGroup =>
  occasion === 'shradhanjali' ? 'free' : !occasion || occasion === 'wedding' ? 'wedding' : 'other';

/** Prices in paise, by group and package. */
export const PRICES: Record<Exclude<PriceGroup, 'free'>, Record<Tier, number>> = {
  wedding: { 1: 50000, 2: 100000, 3: 130000 },
  other: { 1: 30000, 2: 70000, 3: 100000 },
};
/** Off every invite after your first paid one, in percent. */
export const REPEAT_DISCOUNT = 10;

/** List price of a package for this occasion (0 when it's free). */
export const tierPrice = (occasion: string | null | undefined, tier: Tier) => {
  const g = priceGroup(occasion);
  return g === 'free' ? 0 : PRICES[g][tier];
};

/**
 * What moving from the package already paid for (0 = none) to `to` costs: the
 * difference in list price, 10% off when it isn't the buyer's first paid invite,
 * rounded to whole rupees.
 */
export function upgradeCost(occasion: string | null | undefined, from: number, to: Tier, repeat: boolean) {
  const base = tierPrice(occasion, to) - (from >= 1 ? tierPrice(occasion, from as Tier) : 0);
  if (base <= 0) return 0;
  const cost = repeat ? (base * (100 - REPEAT_DISCOUNT)) / 100 : base;
  return Math.round(cost / 100) * 100;
}

/**
 * The package an invite has: what was paid for (`tier`), or Complete for
 * invites that paid the old single Premium or were made before payments began
 * (`perks`). 0 = none.
 */
export const levelOf = (inv: { tier?: number | null; premium?: boolean | null; perks?: boolean | null }) =>
  inv.perks ? 3 : typeof inv.tier === 'number' && inv.tier >= 1 ? Math.min(3, inv.tier) : inv.premium ? 3 : 0;

const ALL: Features = { publish: true, noBrand: true, customLink: true, shagun: true, blessings: true, cards: true };

/**
 * What this invite can use. While payments are off, everything. A prayer
 * meeting gets everything it uses free, except removing our name.
 */
export function featuresFor(level: number, occasion: string | null | undefined, paymentsOn: boolean): Features {
  if (!paymentsOn) return ALL;
  if (priceGroup(occasion) === 'free') return { ...ALL, noBrand: level >= 2, customLink: level >= 2 };
  return { publish: level >= 1, noBrand: level >= 2, customLink: level >= 2, shagun: level >= 2, blessings: level >= 3, cards: level >= 3 };
}

/** What the browser needs to know (from GET /api/payments/plan). */
/** `freeUntil`: when the launch offer ends (ISO), or '' when there is none. */
export type PlanInfo = {
  enabled: boolean; prices: typeof PRICES; repeatDiscount: number;
  freeFamilyCards: number; maxInvites: number; paywallStart: string; freeUntil: string;
};

/** A quote for one invite (GET /api/invites/:id/upgrade): what each higher package costs it now. */
export type UpgradeQuote = {
  level: number; free: boolean; repeat: boolean;
  options: { tier: Tier; amount: number; list: number }[];
};

type Shareable = { premium?: boolean | null; tier?: number | null; createdAt?: string | Date | null; occasion?: string | null };
/**
 * Can this invite be published and opened by guests? Always while payments are
 * off, and for a prayer meeting; otherwise only after buying a package, except
 * invites created before the paywall started (they keep working).
 */
export function canShareWith(inv: Shareable, plan: { enabled: boolean; paywallStart: string }) {
  if (!plan.enabled || inv.premium === true || (inv.tier ?? 0) >= 1 || priceGroup(inv.occasion) === 'free') return true;
  return !!inv.createdAt && new Date(inv.createdAt).getTime() < new Date(plan.paywallStart).getTime();
}

/** ₹ from paise, without decimals when whole: 29900 → "₹299". */
export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
