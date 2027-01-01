import { randomBytes } from 'node:crypto';
import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { Invite } from '@/lib/models/Invite';
import { inviteFeatures } from '@/lib/payments/config';

/*
 * Helper link for the Wedding Gifts Diary: family members open /gifts/<key> on
 * their own phones at the wedding and add envelopes and gifts as they come in.
 * They can only add entries to this invite's shagun register, nothing else.
 */
type Ctx = RouteContext<'/api/invites/[id]/gift-helpers'>;

async function owned(ctx: Ctx, userId: string) {
  const { id } = await ctx.params;
  if (!validId(id)) return null;
  return Invite.findOne({ _id: id, owner: userId }).select('+giftsHelperKey');
}

// GET → { key } (null when no link is on)
export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const invite = await owned(ctx, auth.userId);
  if (!invite) return error('Invite not found', 404);
  return json({ key: invite.giftsHelperKey ?? null, allowed: inviteFeatures(invite).shagun });
}

// POST → turn the link on, or make a new one (the old one stops working)
export async function POST(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const invite = await owned(ctx, auth.userId);
  if (!invite) return error('Invite not found', 404);
  if (!inviteFeatures(invite).shagun) return error('Helper links come with the shagun register, in the Plus and Complete packages.', 402);
  invite.giftsHelperKey = randomBytes(12).toString('base64url');
  await invite.save();
  return json({ key: invite.giftsHelperKey, allowed: true });
}

// DELETE → switch the link off
export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const invite = await owned(ctx, auth.userId);
  if (!invite) return error('Invite not found', 404);
  invite.set('giftsHelperKey', undefined);
  await invite.save();
  return json({ key: null, allowed: inviteFeatures(invite).shagun });
}
