import { connection } from 'next/server';
import { designFileUrl } from '@/lib/designs';

/*
 * GET /api/designs/:group/:file → a painted design's clip or picture, from the Blob store.
 *  - Thumbnails (…-s.webp, small and marked with our name) go to anyone: the
 *    template gallery shows them.
 *  - Clips and full pictures go only to our own pages (the invite, the editor,
 *    the video studio and its export). Opened directly in a tab or embedded on
 *    another site, they're refused.
 * Range requests pass through, so the clip seeks (iPhone needs it).
 */
const FILE = /^[a-z]+(-s)?\.(mp4|webp)$/;
const TYPES: Record<string, string> = { mp4: 'video/mp4', webp: 'image/webp' };
const notFound = () => new Response('Not found', { status: 404 });

/** Asked for by one of our own pages, not opened on its own or by another site. */
function fromOurPages(req: Request) {
  const site = req.headers.get('sec-fetch-site'), dest = req.headers.get('sec-fetch-dest');
  if (site) return (site === 'same-origin' || site === 'same-site') && dest !== 'document' && dest !== 'iframe' && dest !== 'embed' && dest !== 'object';
  // Older browsers without Sec-Fetch headers: the page that asked must be ours.
  try {
    const ref = req.headers.get('referer');
    return !!ref && new URL(ref).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export async function GET(req: Request, ctx: RouteContext<'/api/designs/[group]/[file]'>) {
  await connection();
  const { group, file } = await ctx.params;
  if (!/^[a-z-]{2,30}$/.test(group) || !FILE.test(file)) return notFound();
  const thumb = file.endsWith('-s.webp');
  if (!thumb && !fromOurPages(req)) return new Response('Forbidden', { status: 403 });

  const url = await designFileUrl(`${group}/${file}`);
  if (!url) return notFound();
  const range = req.headers.get('range');
  const upstream = await fetch(url, {
    headers: { ...(url.includes('.private.') ? { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ''}` } : {}), ...(range ? { range } : {}) },
  });
  if (!upstream.ok && upstream.status !== 206) return notFound();
  const headers = new Headers({
    'Content-Type': TYPES[file.split('.').pop()!],
    'Cache-Control': thumb ? 'public, max-age=86400' : 'private, max-age=86400',
    'Content-Disposition': 'inline',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': thumb ? 'cross-origin' : 'same-site',
  });
  for (const h of ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (!headers.has('accept-ranges')) headers.set('accept-ranges', 'bytes');
  return new Response(upstream.body, { status: upstream.status, headers });
}
