import type { HandleUploadBody } from '@vercel/blob/client';
import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { Invite } from '@/lib/models/Invite';
import { blobConfigured, uploadToken } from '@/lib/blessings';

// POST /api/invites/:id/blessings/upload ← the couple recording a family blessing (e.g. Dadi ji's)
export async function POST(req: Request, ctx: RouteContext<'/api/invites/[id]/blessings/upload'>) {
  if (!blobConfigured()) return error('Blessings are not set up yet.', 503);
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const { id } = await ctx.params;
  if (!validId(id) || !(await Invite.exists({ _id: id, owner: auth.userId }))) return error('Invite not found', 404);
  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return error('Bad request', 400);
  }
  try {
    return json(await uploadToken(req, body, id, async () => null));
  } catch (e) {
    return error(e instanceof Error ? e.message : 'Upload refused', 400);
  }
}
