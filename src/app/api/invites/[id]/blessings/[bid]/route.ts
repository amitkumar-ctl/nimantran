import { error, json, parseBody, requireUser, sentKeysOnly, validId } from '@/lib/api-helpers';
import { Blessing } from '@/lib/models/Blessing';
import { Invite } from '@/lib/models/Invite';
import { removeBlessing, toBlessingData } from '@/lib/blessings';
import { blessingUpdateSchema } from '@/lib/validation';

type Ctx = RouteContext<'/api/invites/[id]/blessings/[bid]'>;

async function owned(ctx: Ctx, userId: string) {
  const { id, bid } = await ctx.params;
  if (!validId(id) || !validId(bid) || !(await Invite.exists({ _id: id, owner: userId }))) return null;
  return Blessing.findOne({ _id: bid, invite: id });
}

// PATCH { featured?, favourite?, name? } → show on the invite, star, or fix the name
export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, blessingUpdateSchema);
  if ('response' in body) return body.response;
  const b = await owned(ctx, auth.userId);
  if (!b) return error('Blessing not found', 404);
  b.set(sentKeysOnly(body.data, body.raw));
  await b.save();
  return json({ blessing: toBlessingData(b.toObject()) });
}

// DELETE → removes the blessing and its recording
export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const b = await owned(ctx, auth.userId);
  if (!b) return error('Blessing not found', 404);
  await removeBlessing(b);
  return json({ ok: true });
}
