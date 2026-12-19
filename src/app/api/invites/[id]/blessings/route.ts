import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { Blessing } from '@/lib/models/Blessing';
import { Invite } from '@/lib/models/Invite';
import { blobConfigured, saveBlessingUpload, toBlessingData } from '@/lib/blessings';

type Ctx = RouteContext<'/api/invites/[id]/blessings'>;

async function ownedId(ctx: Ctx, userId: string) {
  const { id } = await ctx.params;
  return validId(id) && (await Invite.exists({ _id: id, owner: userId })) ? id : null;
}

// GET /api/invites/:id/blessings → every blessing, for the couple's blessings book
export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const id = await ownedId(ctx, auth.userId);
  if (!id) return error('Invite not found', 404);
  const list = await Blessing.find({ invite: id }).sort({ createdAt: -1 }).lean();
  return json({ blessings: list.map(toBlessingData) }, { headers: { 'Cache-Control': 'no-store' } });
}

// POST /api/invites/:id/blessings (multipart) ← a family blessing the couple recorded; shown on the invite by default
export async function POST(req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const id = await ownedId(ctx, auth.userId);
  if (!id) return error('Invite not found', 404);
  if (!blobConfigured()) return error('Blessings are not set up yet.', 503);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return error('The recording didn’t arrive. Please send it again.', 400);
  }
  const res = await saveBlessingUpload(form, { inviteId: id, fromCouple: true, featured: true });
  if ('error' in res) return error(res.error ?? 'Could not save', res.status);
  return json({ blessing: res.blessing }, 201);
}
