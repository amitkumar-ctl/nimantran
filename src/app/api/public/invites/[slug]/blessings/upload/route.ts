import type { HandleUploadBody } from '@vercel/blob/client';
import { error, json } from '@/lib/api-helpers';
import { blobConfigured, inviteOpenForBlessings, uploadToken } from '@/lib/blessings';
import { makeLimiter } from '@/lib/guest-keys';

const limited = makeLimiter(8, 60 * 60_000); // uploads per guest per hour

// POST /api/public/invites/:slug/blessings/upload ← @vercel/blob/client asking for an upload token
export async function POST(req: Request, ctx: RouteContext<'/api/public/invites/[slug]/blessings/upload'>) {
  if (!blobConfigured()) return error('Blessings are not set up yet.', 503);
  const { slug } = await ctx.params;
  const invite = await inviteOpenForBlessings(slug);
  if (!invite) return error('This invite isn’t taking blessings.', 404);
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return error('Bad request', 400);
  }
  try {
    const res = await uploadToken(req, body, invite._id.toString(), async () => (limited(`${ip}:${slug}`) ? 'You’ve sent a lot of blessings! Please try again in a while.' : null));
    return json(res);
  } catch (e) {
    return error(e instanceof Error ? e.message : 'Upload refused', 400);
  }
}
