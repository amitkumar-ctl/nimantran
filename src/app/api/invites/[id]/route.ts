import { pastDateErrors } from '@/lib/format';
import { revalidateTag } from 'next/cache';
import { Invite } from '@/lib/models/Invite';
import { Rsvp } from '@/lib/models/Rsvp';
import { Shagun } from '@/lib/models/Shagun';
import { PersonalInvite } from '@/lib/models/PersonalInvite';
import { Blessing } from '@/lib/models/Blessing';
import { removeBlessing } from '@/lib/blessings';
import { removeFile } from '@/lib/stored-file';
import { occasionOf, singleName } from '@/lib/occasions';
import { error, json, parseBody, requireUser, sentKeysOnly, validId } from '@/lib/api-helpers';
import { syncFreeList } from '@/lib/payments/free-list';
import { inviteTag, toInviteData } from '@/lib/invites';
import { updateInviteSchema } from '@/lib/validation';
import { canShare } from '@/lib/payments/config';

type Ctx = RouteContext<'/api/invites/[id]'>;

async function findOwned(id: string, userId: string) {
  if (!validId(id)) return null;
  return Invite.findOne({ _id: id, owner: userId });
}

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  await syncFreeList(auth.userId); // chosen people (FREE_EMAILS) get Complete free
  const invite = await findOwned((await ctx.params).id, auth.userId);
  if (!invite) return error('Invite not found', 404);
  return json({ invite: toInviteData(invite.toObject()) });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, updateInviteSchema);
  if ('response' in body) return body.response;

  const invite = await findOwned((await ctx.params).id, auth.userId);
  if (!invite) return error('Invite not found', 404);

  const changes = sentKeysOnly(body.data, body.raw);
  // Dates changed to a day in the past are rejected; unchanged old dates are fine.
  const past = pastDateErrors(changes, invite.toObject());
  if (Object.keys(past).length) return error('Please pick today or a later date', 422, past);
  // The second name can't be cleared, except on a birthday invite (one name).
  if ('partner2' in changes && !changes.partner2 && !singleName(occasionOf(invite))) return error('Please fix the highlighted fields', 422, { partner2: 'Name is required' });
  // While payments are on, publishing (making the link work for guests) needs Premium.
  if (changes.published === true && !canShare(invite)) {
    return error('Choose a package to publish your invite and share it with guests.', 402);
  }
  invite.set(changes);
  await invite.save();
  // Guests see the change on their next visit (no stale copy).
  revalidateTag(inviteTag(invite.slug), { expire: 0 });
  return json({ invite: toInviteData(invite.toObject()) });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const invite = await findOwned((await ctx.params).id, auth.userId);
  if (!invite) return error('Invite not found', 404);

  await Rsvp.deleteMany({ invite: invite._id });
  await Shagun.deleteMany({ invite: invite._id });
  await PersonalInvite.deleteMany({ invite: invite._id });
  // Voice and video blessings, with their recordings in storage.
  const blessings = await Blessing.find({ invite: invite._id }, { url: 1 }).lean();
  await Promise.all(blessings.map((b) => removeBlessing(b)));
  await Promise.all([removeFile(invite.photos?.bride?.url), removeFile(invite.photos?.groom?.url), removeFile(invite.song?.url)]);
  await invite.deleteOne();
  revalidateTag(inviteTag(invite.slug), { expire: 0 });
  return json({ ok: true });
}
