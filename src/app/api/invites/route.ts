import { pastDateErrors, todayIST } from '@/lib/format';
import { MAX_INVITES } from '@/lib/payments/plan';
import { Types } from 'mongoose';
import { Invite } from '@/lib/models/Invite';
import { Rsvp } from '@/lib/models/Rsvp';
import { error, json, parseBody, requireUser } from '@/lib/api-helpers';
import { syncFreeList } from '@/lib/payments/free-list';
import { makeSlug, toInviteData } from '@/lib/invites';
import { createInviteSchema } from '@/lib/validation';
import { aOccasion, occasionEvents, occasionLang, occasionMessage, occasionOf, onePerAccount, singleName } from '@/lib/occasions';
import { sampleInvite } from '@/lib/sample';
import { DEFAULT_THEME, firstDesign, forOccasion, getTemplate } from '@/lib/themes';
import { guestLangOf, traditionOf } from '@/lib/i18n/guest';
import type { InviteSummary } from '@/lib/types';

// GET /api/invites: the logged-in couple's invites with RSVP counts
export async function GET() {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;

  await syncFreeList(auth.userId); // chosen people (FREE_EMAILS) get Complete free
  const invites = await Invite.find({ owner: auth.userId }).sort({ updatedAt: -1 }).lean();
  const ids = invites.map((i) => i._id);
  const counts = new Map<string, number>();
  for (const r of await Rsvp.find({ invite: { $in: ids }, engagement: { $ne: true } }, { invite: 1 }).lean()) {
    const k = r.invite.toString();
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }

  const data: InviteSummary[] = invites.map((i) => ({
    id: i._id.toString(), slug: i.slug, published: i.published, partner1: i.partner1, partner2: i.partner2,
    weddingDate: i.weddingDate, theme: i.theme as InviteSummary['theme'], updatedAt: (i.updatedAt as Date).toISOString(),
    rsvpCount: counts.get(i._id.toString()) ?? 0,
    rsvpEnabled: i.rsvpEnabled !== false,
    premium: i.premium === true,
    tier: typeof i.tier === 'number' ? i.tier : 0,
    customSlug: i.customSlug ?? '',
    createdAt: ((i.createdAt as Date | undefined) ?? new Date(0)).toISOString(),
    occasion: occasionOf(i),
  }));
  return json({ invites: data });
}

// POST /api/invites: create a draft pre-filled with sample functions
export async function POST(req: Request) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, createInviteSchema);
  if ('response' in body) return body.response;

  // As many invites as you like, of any occasion: each buys its own package to be shared.
  // (ONE_PER_ACCOUNT can bring back a one-per-account rule; it's empty now.)
  // Invites from before occasions existed have none saved: they are weddings.
  const occasion = body.data.occasion;
  if (onePerAccount(occasion)) {
    const same = occasion === 'wedding' ? { $or: [{ occasion: 'wedding' }, { occasion: { $exists: false } }, { occasion: null }] } : { occasion };
    if (await Invite.exists({ owner: auth.userId, ...same })) {
      return error(`Your account already has ${aOccasion(occasion)} invite. You can change its names, dates and design anytime. To start a new one, delete that invite first.`, 403);
    }
  }
  // Drafts (no package yet) are capped, to stop runaway use; invites with a package don't count.
  if ((await Invite.countDocuments({ owner: auth.userId, premium: { $ne: true }, published: { $ne: true } })) >= MAX_INVITES) {
    return error(`You have ${MAX_INVITES} invites without a package. Choose a package for one, or delete one you no longer need, to make another.`, 403);
  }
  const { partner1, partner2, weddingDate } = body.data;
  // A design made for another occasion (or a wedding design for a griha pravesh) is swapped for the occasion's first design in that language.
  const asked = getTemplate(body.data.theme);
  const theme = forOccasion(asked, body.data.occasion) ? body.data.theme
    : firstDesign(body.data.occasion, { lang: asked.lang }) ?? firstDesign(body.data.occasion) ?? DEFAULT_THEME;
  const past = pastDateErrors({ weddingDate });
  if (past.weddingDate) return error('Please fix the highlighted fields', 422, past);
  // Two names, except for an occasion that celebrates one person (a birthday).
  if (!singleName(body.data.occasion) && !partner2) return error('Please fix the highlighted fields', 422, { partner2: 'Name is required' });
  const sample = sampleInvite(theme);
  // Shift the sample functions so they lead up to the chosen wedding date.
  const base = Date.parse(`${sample.weddingDate}T00:00:00Z`);
  const target = Date.parse(`${weddingDate}T00:00:00Z`);
  // Never before today: a wedding soon would otherwise pre-fill haldi/mehndi in the past.
  const today = todayIST();
  const shift = (d: string) => {
    const day = new Date(Date.parse(`${d}T00:00:00Z`) - base + target).toISOString().slice(0, 10);
    return day < today ? today : day;
  };

  // Keep the start answers only where they differ from what the design implies,
  // so a later design change still updates the guest language and tradition.
  const design = getTemplate(theme);
  // Another occasion's language (engagement, griha pravesh…): the one chosen, else the design's.
  const lang = guestLangOf({ blessing: body.data.blessing || sample.blessing, guestLang: body.data.guestLang ?? '' }, design);
  const named = occasion !== 'wedding' ? occasionLang(occasion, lang).names[0] : null;
  const blessing = body.data.blessing || (named ? named.top : sample.blessing);
  const auto = { blessing, guestLang: '', tradition: '' };
  const guestLang = body.data.guestLang && body.data.guestLang !== guestLangOf(auto, design) ? body.data.guestLang : '';
  const tradition = body.data.tradition && body.data.tradition !== traditionOf(auto, design) ? body.data.tradition : '';

  const invite = await Invite.create({
    owner: new Types.ObjectId(auth.userId),
    slug: makeSlug(partner1, singleName(body.data.occasion) ? '' : partner2, body.data.occasion),
    theme, partner1, weddingDate,
    partner2: singleName(body.data.occasion) ? '' : partner2,
    age: body.data.occasion === 'birthday' || body.data.occasion === 'anniversary' ? body.data.age : null,
    blessing, // the community's or design's default (e.g. "Nikah Mubarak"), or the occasion's name the family chose
    guestLang, tradition, occasion,
    message: occasion !== 'wedding' ? occasionMessage(occasion, lang) : sample.message,
    // A wedding: ceremonies typical for the design's tradition (Nikah/Walima, Muhurtham…).
    // Another occasion: the ceremony the family named, then a meal, on the day.
    events: named && occasion !== 'wedding'
      ? occasionEvents(occasion, lang, body.data.eventName || named.event, weddingDate)
      : sample.events.map((e) => ({ ...e, date: shift(e.date), venue: '', note: '' })),
  });
  await syncFreeList(auth.userId);
  const fresh = await Invite.findById(invite._id).lean();
  return json({ invite: toInviteData(fresh ?? invite.toObject()) }, 201);
}
