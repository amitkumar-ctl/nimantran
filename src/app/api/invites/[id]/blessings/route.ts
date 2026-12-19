import { error, json, parseBody, requireUser, validId } from '@/lib/api-helpers';
import { Blessing } from '@/lib/models/Blessing';
import { Invite } from '@/lib/models/Invite';
import { saveBlessing, toBlessingData } from '@/lib/blessings';
import { blessingSaveSchema } from '@/lib/validation';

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

// POST /api/invites/:id/blessings ← a family blessing the couple recorded; shown on the invite by default
export async function POST(req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const id = await ownedId(ctx, auth.userId);
  if (!id) return error('Invite not found', 404);
  const body = await parseBody(req, blessingSaveSchema);
  if ('response' in body) return body.response;
  const res = await saveBlessing({ inviteId: id, ...body.data, fromCouple: true, featured: true });
  if ('error' in res) return error(res.error ?? 'Could not save', res.status);
  return json({ blessing: res.blessing }, 201);
}
