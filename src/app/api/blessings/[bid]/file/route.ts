import { connection } from 'next/server';
import { requireUser, validId } from '@/lib/api-helpers';
import { connectDB } from '@/lib/db';
import { Blessing } from '@/lib/models/Blessing';
import { Invite } from '@/lib/models/Invite';
import { inviteOpenForBlessings } from '@/lib/blessings';

/*
 * GET /api/blessings/:id/file → a blessing stored in a private Blob store.
 * The couple can always play it; guests only if the couple shows it on the
 * invite. Range requests are passed through, so videos seek (iPhone needs it).
 */
const notFound = () => new Response('Not found', { status: 404 });

export async function GET(req: Request, ctx: RouteContext<'/api/blessings/[bid]/file'>) {
  await connection();
  const { bid } = await ctx.params;
  if (!validId(bid)) return notFound();
  await connectDB();
  const b = await Blessing.findById(bid, { invite: 1, url: 1, access: 1, featured: 1, contentType: 1 }).lean();
  if (!b || b.access !== 'private') return notFound();
  const invite = await Invite.findById(b.invite, { owner: 1, slug: 1 }).lean();
  if (!invite) return notFound();
  const auth = await requireUser();
  const isOwner = 'userId' in auth && invite.owner.toString() === auth.userId;
  if (!isOwner && !(b.featured && (await inviteOpenForBlessings(invite.slug)))) return notFound();

  const range = req.headers.get('range');
  const upstream = await fetch(b.url, { headers: { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ''}`, ...(range ? { range } : {}) } });
  if (!upstream.ok && upstream.status !== 206) return notFound();
  const headers = new Headers({ 'Cache-Control': 'private, max-age=3600', 'Content-Type': b.contentType || upstream.headers.get('content-type') || 'application/octet-stream' });
  for (const h of ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (!headers.has('accept-ranges')) headers.set('accept-ranges', 'bytes');
  return new Response(upstream.body, { status: upstream.status, headers });
}
