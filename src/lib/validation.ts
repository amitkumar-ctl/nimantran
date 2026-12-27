import { OCCASIONS } from '@/lib/occasions';
import { z } from 'zod';
import { DEFAULT_THEME, isTheme, type Theme } from './themes';
import { isLangCode, isTradition } from './templates/languages';

// Shared by the API (server-side validation) and the forms (client-side).

export type { Theme };

const trimmed = (max: number) => z.string().trim().max(max);

export const eventSchema = z.object({
  id: z.string().min(1).max(40),
  name: trimmed(40).min(1, 'Event name is required'),
  emoji: trimmed(8).default('✨'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date'),
  time: trimmed(20).default(''),
  venue: trimmed(120).default(''),
  mapUrl: z.union([z.literal(''), z.url().max(500)]).default(''),
  note: trimmed(160).default(''),
});

export const inviteContentSchema = z.object({
  theme: z.string().max(60).refine(isTheme, 'Pick a design').default(DEFAULT_THEME),
  partner1: trimmed(40).min(1, 'Name is required'),
  /** Empty only for an occasion with one name (a birthday); the routes check this against the occasion. */
  partner2: trimmed(40).default(''),
  /** A birthday: the age they're turning (drawn big on the birthday looks). */
  age: z.number().int().min(0, 'Enter an age').max(125, 'Enter an age').nullable().default(null),
  blessing: trimmed(60).default('॥ शुभ विवाह ॥'),
  message: trimmed(300).default(''),
  weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick the wedding date'),
  weddingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default('18:00'),
  city: trimmed(60).default(''),
  venue: trimmed(120).default(''),
  events: z.array(eventSchema).max(10).default([]),
  rsvpDeadline: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default(''),
  upiId: z.union([z.literal(''), z.string().trim().regex(/^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/, 'Enter a valid UPI ID (name@bank)')]).default(''),
  upiName: trimmed(60).default(''),
  /** Show the reply (RSVP) form. Off = an invitation card only. */
  rsvpEnabled: z.boolean().default(true),
  blessingsEnabled: z.boolean().default(true),
  /** Language of the words guests see around the invite (buttons, forms, dates). '' = the invite's own language. */
  /** What the invite is for: a wedding, an engagement, a griha pravesh, a birthday (see lib/occasions). */
  occasion: z.enum(OCCASIONS).default('wedding'),
  guestLang: z.union([z.literal(''), z.string().refine(isLangCode, 'Pick a language')]).default(''),
  /** The wedding's tradition, for words like Shagun / Salami / Gifts. '' = what the design implies. */
  tradition: z.union([z.literal(''), z.string().refine(isTradition, 'Pick a tradition')]).default(''),
  /** Premium: the invite opens with an animation and petals, and the couple's song if they added one. */
  animated: z.boolean().default(true),
});

/** Names, date and design, plus what the start questions chose (language, tradition, top line); the rest is pre-filled. */
export const createInviteSchema = inviteContentSchema
  .pick({ partner1: true, partner2: true, age: true, weddingDate: true, theme: true, guestLang: true, tradition: true, occasion: true })
  // No default top line: the design's own is used unless one is sent. An engagement also sends what the family calls it (its first function).
  .extend({ blessing: trimmed(60).optional(), eventName: trimmed(40).optional() }); // no default: the design's own top line is used unless one is sent
export const updateInviteSchema = inviteContentSchema.partial().extend({ published: z.boolean().optional() });

export type InviteEvent = z.infer<typeof eventSchema>;
export type InviteContent = z.infer<typeof inviteContentSchema>;

export const rsvpSchema = z.object({
  name: trimmed(80).min(2, 'Please enter your name'),
  phone: z.union([z.literal(''), z.string().trim().regex(/^[+\d][\d\s-]{6,18}$/, 'Enter a valid phone number')]).default(''),
  attending: z.boolean(),
  guests: z.number().int().min(1).max(20).default(1),
  events: z.array(z.string().max(40)).max(10).default([]),
  dietary: trimmed(200).default(''),
  message: trimmed(500).default(''),
  // Honeypot: real users never fill this hidden field.
  website: z.string().max(500).optional().default(''),
});
export type RsvpInput = z.infer<typeof rsvpSchema>;

// ── Shagun ──
const rupees = z.coerce.number({ error: 'Enter the amount in ₹' }).int('Whole rupees only').min(1, 'Enter the amount in ₹').max(10_00_000, 'That seems too large');
export const SHAGUN_METHODS = ['upi', 'cash', 'gift', 'gold', 'silver', 'other'] as const;
export type ShagunMethod = (typeof SHAGUN_METHODS)[number];
/** Gifts in kind (a silver glass set) can be recorded without a ₹ value. */
export const isItem = (m: ShagunMethod) => m === 'gift' || m === 'gold' || m === 'silver';
const rupeesOrItem = z.coerce.number({ error: 'Enter the amount in ₹' }).int('Whole rupees only').min(0).max(10_00_000, 'That seems too large');
/** Cash and UPI need an amount; items may leave it at 0 and describe it in the note. */
const needsAmount = <T extends { method?: ShagunMethod; amount?: number }>(v: T) => !v.method || isItem(v.method) || (v.amount ?? 1) >= 1;
const amountMsg = { message: 'Enter the amount in ₹', path: ['amount'] };

/** A guest telling the couple "I've sent shagun" (from the invite page). */
export const shagunReportSchema = z.object({
  name: trimmed(80).min(2, 'Please enter your name'),
  amount: rupees,
  message: trimmed(200).default(''),
  website: z.string().max(500).optional().default(''), // honeypot
});
export type ShagunReport = z.infer<typeof shagunReportSchema>;

/** The couple recording or correcting an entry in their shagun register. */
const shagunEntryShape = z.object({
  name: trimmed(80).min(1, 'Enter a name'),
  amount: rupeesOrItem,
  method: z.enum(SHAGUN_METHODS).default('upi'),
  note: trimmed(200).default(''),
  rsvpId: z.string().max(40).nullable().optional(),
  confirmed: z.boolean().optional(),
});
export const shagunEntrySchema = shagunEntryShape.refine(needsAmount, amountMsg);
export const shagunUpdateSchema = shagunEntryShape.partial().refine(needsAmount, amountMsg);

// ── Shagun register: helper links ──
/** A family member adding gifts at the wedding from a helper link (possibly queued offline). */
const helperGift = z.object({
  clientId: z.string().regex(/^[A-Za-z0-9_-]{8,40}$/, 'Bad entry id'),
  name: trimmed(80).min(1, 'Enter a name'),
  amount: rupeesOrItem,
  method: z.enum(SHAGUN_METHODS).default('cash'),
  note: trimmed(200).default(''),
  helper: trimmed(40).default(''),
}).refine(needsAmount, amountMsg);
export const helperGiftsSchema = z.object({ entries: z.array(helperGift).min(1).max(50) });
export type HelperGift = z.infer<typeof helperGift>;



export const signupSchema = z.object({
  name: trimmed(60).min(2, 'Enter your name'),
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(8, 'At least 8 characters').max(100),
});
export const forgotSchema = z.object({ email: z.email('Enter a valid email').trim().toLowerCase() });
export const resetSchema = z.object({
  token: z.string().min(20, 'This reset link is incomplete').max(200),
  password: z.string().min(8, 'At least 8 characters').max(100),
});
export const loginSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(1, 'Enter your password').max(100),
});

/** First error message per field, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/* ------------------------------ contact ------------------------------ */

import { CONTACT_TOPICS } from './contact';
export { CONTACT_TOPICS, CONTACT_TOPIC_LABELS } from './contact';
export const contactSchema = z.object({
  name: trimmed(80).min(2, 'Enter your name'),
  email: z.email('Enter a valid email').trim().toLowerCase().max(120),
  topic: z.enum(CONTACT_TOPICS).default('help'),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters)').max(3000, 'Please keep it under 3,000 characters'),
  inviteLink: trimmed(200).default(''),
  /** Honeypot: hidden from people, filled in by bots. */
  website: z.string().max(200).default(''),
  /** When the form was shown (ms since epoch), to catch instant bot submits. */
  startedAt: z.number().int().nonnegative().default(0),
});
export type ContactInput = z.infer<typeof contactSchema>;

/** A couple's review of Nimantran, from their dashboard. */
export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10, 'Tell us a little more (10+ characters)').max(800, 'Please keep it under 800 characters'),
  names: trimmed(80).min(2, 'Add your names'),
  city: trimmed(60).default(''),
  /** May we show it on the website, with their names and city? */
  mayShow: z.boolean().default(false),
  inviteId: trimmed(40).default(''),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

/* --------------------------- personal invites --------------------------- */

const familyPhone = z.union([z.literal(''), z.string().trim().regex(/^[+\d][\d\s-]{6,18}$/, 'Enter a valid phone number')]).default('');
/** Language this family reads, for their link, card and message ('' = the invite's own). */
const familyLang = z.union([z.literal(''), z.string().refine(isLangCode, 'Pick a language')]);
export const personalEntrySchema = z.object({ name: trimmed(40).min(2, 'Enter a name'), phone: familyPhone, lang: familyLang.default('') });
export const personalAddSchema = z.object({ entries: z.array(personalEntrySchema).min(1).max(200) });
export const personalUpdateSchema = z.object({ name: trimmed(40).min(2, 'Enter a name').optional(), phone: familyPhone.optional(), lang: familyLang.optional(), sent: z.boolean().optional() });
export type PersonalEntry = z.input<typeof personalEntrySchema>;

// ---- Payments (Premium) ----
const rzpId = (prefix: string) => z.string().trim().regex(new RegExp(`^${prefix}_[A-Za-z0-9]{6,40}$`), 'Invalid payment reference');
export const paymentVerifySchema = z.object({
  razorpay_order_id: rzpId('order'),
  razorpay_payment_id: rzpId('pay'),
  razorpay_signature: z.string().trim().regex(/^[0-9a-f]{64}$/i, 'Invalid payment signature'),
});
export const customLinkSchema = z.object({ customSlug: z.string().trim().toLowerCase().max(60) });

// ── Aashirwad: voice and video blessings ──
export const BLESSING_KINDS = ['audio', 'video'] as const;
/** The text fields sent with a recording (multipart form). */
export const blessingFormSchema = z.object({
  name: z.string({ error: 'Please write your name' }).trim().min(2, 'Please write your name').max(60),
  kind: z.enum(BLESSING_KINDS, { error: 'Voice or video?' }),
  duration: z.coerce.number().min(0).max(120).default(0),
});
export const blessingUpdateSchema = z.object({
  featured: z.boolean().optional(),
  favourite: z.boolean().optional(),
  name: trimmed(60).min(2).optional(),
});
