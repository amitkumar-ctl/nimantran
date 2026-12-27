import { namesOf } from '@/lib/occasions';
import { error, json, parseBody } from '@/lib/api-helpers';
import { Shagun } from '@/lib/models/Shagun';
import { inviteForHelperKey } from '@/lib/gift-helpers';
import { makeLimiter } from '@/lib/guest-keys';
import { helperGiftsSchema } from '@/lib/validation';

type Ctx = RouteContext<'/api/gifts/[key]'>;

const limited = makeLimiter(120, 10 * 60_000); // per link: plenty for a busy wedding counter
const MAX_PER_INVITE = 3000;

// GET /api/gifts/:key → whose wedding this helper link is for
export async function GET(_req: Request, ctx: Ctx) {
  const invite = await inviteForHelperKey((await ctx.params).key);
  if (!invite) return error('This helper link is switched off. Ask the family for the new link.', 404);
  return json({ couple: namesOf(invite.partner1, invite.partner2), weddingDate: invite.weddingDate });
}

/*
 * POST /api/gifts/:key { entries: [...] } ← a helper's phone adding gifts.
 * Entries may have waited on the phone while it was offline, and may arrive
 * twice; each carries the phone's own id for it, so it is saved only once.
 */
export async function POST(req: Request, ctx: Ctx) {
  const { key } = await ctx.params;
  if (limited(key)) return error('Too many entries at once. Wait a minute and they’ll send.', 429);
  const body = await parseBody(req, helperGiftsSchema);
  if ('response' in body) return body.response;
  const invite = await inviteForHelperKey(key);
  if (!invite) return error('This helper link is switched off. Ask the family for the new link.', 404);
  if ((await Shagun.countDocuments({ invite: invite._id })) + body.data.entries.length > MAX_PER_INVITE) {
    return error('The register is full. Ask the family to contact Nimantran.', 409);
  }

  const saved: string[] = [];
  for (const e of body.data.entries) {
    await Shagun.updateOne(
      { invite: invite._id, clientId: e.clientId },
      { $setOnInsert: { invite: invite._id, clientId: e.clientId, name: e.name, amount: e.amount, method: e.method, note: e.note, addedBy: e.helper, source: 'helper', confirmed: true } },
      { upsert: true },
    ).catch((err: { code?: number }) => { if (err.code !== 11000) throw err; }); // two sends at once: already saved
    saved.push(e.clientId);
  }
  return json({ saved });
}
