import { error, json } from '@/lib/api-helpers';
import { Blessing } from '@/lib/models/Blessing';
import { blobConfigured, inviteOpenForBlessings, saveBlessingUpload, toBlessingData } from '@/lib/blessings';
import { makeLimiter } from '@/lib/guest-keys';

type Ctx = RouteContext<'/api/public/invites/[slug]/blessings'>;
const limited = makeLimiter(8, 60 * 60_000); // blessings per guest per hour

// GET /api/public/invites/:slug/blessings → blessings the couple chose to show on the invite
export async function GET(_req: Request, ctx: Ctx) {
  try {
    const invite = await inviteOpenForBlessings((await ctx.params).slug);
    if (!invite) return json({ blessings: [] });
    const list = await Blessing.find({ invite: invite._id, featured: true }).sort({ fromCouple: -1, createdAt: 1 }).limit(12).lean();
    return json({ blessings: list.map(toBlessingData) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[blessings] listing failed:', e);
    return json({ blessings: [] }); // the invite still works without them
  }
}

// POST /api/public/invites/:slug/blessings (multipart: file, name, kind, duration) ← a guest's blessing
export async function POST(req: Request, ctx: Ctx) {
  if (!blobConfigured()) return error('Blessings are not set up yet.', 503);
  const { slug } = await ctx.params;
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(`${ip}:${slug}`)) return error('You’ve sent a lot of blessings! Please try again in a while.', 429);
  const invite = await inviteOpenForBlessings(slug);
  if (!invite) return error('This invite isn’t taking blessings.', 404);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return error('The recording didn’t arrive. Please send it again.', 400);
  }
  let res: Awaited<ReturnType<typeof saveBlessingUpload>>;
  try {
    res = await saveBlessingUpload(form, { inviteId: invite._id, fromCouple: false, ip });
  } catch (e) {
    console.error('[blessings] saving failed:', e);
    return error('We couldn’t save your blessing just now. Please try again in a minute.', 500);
  }
  if ('error' in res) return error(res.error ?? 'Could not save', res.status);
  // Guests get a thank-you, not the stored file's address.
  return json({ ok: true }, 201);
}
