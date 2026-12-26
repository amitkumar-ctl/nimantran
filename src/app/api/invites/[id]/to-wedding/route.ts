import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { error, json, parseBody, requireUser, validId } from '@/lib/api-helpers';
import { Invite } from '@/lib/models/Invite';
import { Rsvp } from '@/lib/models/Rsvp';
import { inviteTag, toInviteData } from '@/lib/invites';
import { sampleInvite } from '@/lib/sample';
import { pastDateErrors, todayIST } from '@/lib/format';

const schema = z.object({ weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick the wedding date') });

// POST /api/invites/:id/to-wedding { weddingDate } → an engagement invite becomes the wedding invite.
// Same invite, so the link, family cards, guest list, shagun and blessings stay; replies start fresh. The top line and
// functions become the wedding ones for its design's tradition, leading up to the wedding date.
export async function POST(req: Request, ctx: RouteContext<'/api/invites/[id]/to-wedding'>) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, schema);
  if ('response' in body) return body.response;
  const { id } = await ctx.params;
  if (!validId(id)) return error('Invite not found', 404);
  const invite = await Invite.findOne({ _id: id, owner: auth.userId });
  if (!invite) return error('Invite not found', 404);
  if (invite.occasion !== 'engagement') return error('This invite is already for the wedding.', 409);
  const { weddingDate } = body.data;
  const past = pastDateErrors({ weddingDate });
  if (past.weddingDate) return error('Please pick today or a later date', 422, past);

  // The design's usual wedding functions, moved to lead up to the wedding date (never before today).
  const sample = sampleInvite(invite.theme);
  const base = Date.parse(`${sample.weddingDate}T00:00:00Z`), target = Date.parse(`${weddingDate}T00:00:00Z`), today = todayIST();
  const shift = (d: string) => { const day = new Date(Date.parse(`${d}T00:00:00Z`) - base + target).toISOString().slice(0, 10); return day < today ? today : day; };

  invite.set({
    occasion: 'wedding', weddingDate, blessing: sample.blessing, message: sample.message,
    events: sample.events.map((e) => ({ ...e, date: shift(e.date), venue: '', note: '' })),
  });
  await invite.save();
  // Engagement replies are kept, but the wedding's replies start fresh.
  await Rsvp.updateMany({ invite: invite._id }, { $set: { engagement: true } });
  for (const s of [invite.slug, invite.customSlug]) if (s) revalidateTag(inviteTag(s), { expire: 0 });
  return json({ invite: toInviteData(invite.toObject()) });
}
