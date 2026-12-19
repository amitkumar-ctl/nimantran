import { error, json, parseBody } from '@/lib/api-helpers';
import { Blessing } from '@/lib/models/Blessing';
import { inviteOpenForBlessings, saveBlessing, toBlessingData } from '@/lib/blessings';
import { makeLimiter } from '@/lib/guest-keys';
import { blessingSaveSchema } from '@/lib/validation';

type Ctx = RouteContext<'/api/public/invites/[slug]/blessings'>;
const limited = makeLimiter(8, 60 * 60_000);

// GET /api/public/invites/:slug/blessings → blessings the couple chose to show on the invite
export async function GET(_req: Request, ctx: Ctx) {
  const invite = await inviteOpenForBlessings((await ctx.params).slug);
  if (!invite) return json({ blessings: [] });
  const list = await Blessing.find({ invite: invite._id, featured: true }).sort({ fromCouple: -1, createdAt: 1 }).limit(12).lean();
  return json({ blessings: list.map(toBlessingData) }, { headers: { 'Cache-Control': 'no-store' } });
}

// POST /api/public/invites/:slug/blessings { name, kind, url, duration } ← after the upload finished
export async function POST(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(`${ip}:${slug}`)) return error('You’ve sent a lot of blessings! Please try again in a while.', 429);
  const body = await parseBody(req, blessingSaveSchema);
  if ('response' in body) return body.response;
  const invite = await inviteOpenForBlessings(slug);
  if (!invite) return error('This invite isn’t taking blessings.', 404);
  const res = await saveBlessing({ inviteId: invite._id, ...body.data, fromCouple: false, ip });
  if ('error' in res) return error(res.error ?? 'Could not save', res.status);
  // Guests get a thank-you, not the stored file's address.
  return json({ ok: true }, 201);
}
