import 'server-only';
import { list } from '@vercel/blob';

/*
 * The painted designs' clips and pictures live in the Blob store under
 * designs/ (uploaded with scripts/upload-designs.mjs), never in the code, and
 * reach browsers only through /api/designs/:group/:file.
 */
const PREFIX = 'designs/';
const FRESH_MS = 10 * 60_000;
let known: { at: number; urls: Map<string, string> } | null = null;

/** A stored name without the random suffix Blob adds (roop-Xy12….mp4 → roop.mp4; roop-s-Xy12….webp → roop-s.webp). */
const plainName = (pathname: string) => pathname.slice(PREFIX.length).replace(/-[A-Za-z0-9]{6,}(\.[a-z0-9]+)$/, '$1');

/** Every design file in the store, the newest copy of each, looked up at most every ten minutes. */
async function designFiles() {
  if (known && Date.now() - known.at < FRESH_MS) return known.urls;
  const newest = new Map<string, { url: string; at: number }>();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of page.blobs) {
      const name = plainName(b.pathname), at = new Date(b.uploadedAt).getTime();
      if ((newest.get(name)?.at ?? -1) < at) newest.set(name, { url: b.url, at });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  known = { at: Date.now(), urls: new Map([...newest].map(([name, f]) => [name, f.url])) };
  return known.urls;
}

/** The store's URL for a design file such as "godh-bharai/roop.mp4", or null when it hasn't been uploaded. */
export async function designFileUrl(name: string): Promise<string | null> {
  try {
    return (await designFiles()).get(name) ?? null;
  } catch (e) {
    console.error('[designs] listing the store failed:', e instanceof Error ? e.message : e);
    return null;
  }
}
