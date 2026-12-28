import 'server-only';
import { del, put } from '@vercel/blob';
import { explainBlobError } from './blessings';

/*
 * Files families upload: the couple's photos for the video invite, the photo
 * on the invite, and their song. Whatever the Blob store's setting, only our own
 * routes serve them (/api/invites/:id/photos/:which: bride and groom to the
 * family only, cover also to guests once published; /api/invites/:id/song to
 * the family, and to guests once the invite is published).
 */
export const PHOTO_SLOTS = ['bride', 'groom', 'cover'] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export const isPhotoSlot = (s: string): s is PhotoSlot => (PHOTO_SLOTS as readonly string[]).includes(s);
/** Photos guests may see once the invite is published (the others are the family's own). */
export const GUEST_PHOTOS: readonly PhotoSlot[] = ['cover'];

export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/webp', 'image/png'];

export type StoredFile = { url: string; access: 'public' | 'private'; at: Date };

export const SONG_MAX_SECONDS = 30;
export const SONG_MAX_BYTES = 1.5 * 1024 * 1024; // a 28s AAC clip made on the phone is ~0.45 MB
export const SONG_TYPES = ['audio/mp4', 'audio/x-m4a', 'audio/aac'];

/** Private if the store allows it; public stores refuse private files, so fall back (the URL is never shown). */
export async function storeFile(path: string, file: Blob, type: string, what = 'photo'): Promise<StoredFile | { error: string }> {
  for (const access of ['private', 'public'] as const) {
    try {
      const r = await put(path, file, { access, addRandomSuffix: true, contentType: type });
      return { url: r.url, access, at: new Date() };
    } catch (e) {
      const reason = explainBlobError(e);
      if (access === 'private' && /public|private/i.test(e instanceof Error ? e.message : '')) continue;
      console.error(`[stored-file] storing the ${what} failed:`, reason);
      return { error: `We couldn’t save the ${what} just now. Please try again in a minute.` };
    }
  }
  return { error: `We couldn’t save the ${what} just now. Please try again in a minute.` };
}

export const removeFile = (url?: string | null) =>
  url ? del(url).catch((e) => console.error('[stored-file] delete failed', e)) : Promise.resolve();

/** Stream a stored file (private files need the store token). `shared`: guests may cache it too. */
export async function readFile(p: { url: string; access?: string | null }, shared = false) {
  const upstream = await fetch(p.url, p.access === 'private' ? { headers: { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ''}` } } : undefined);
  if (!upstream.ok) return null;
  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
      // Versioned URLs (?v=), so browsers may keep them.
      'Cache-Control': `${shared ? 'public' : 'private'}, max-age=31536000, immutable`,
      ...(upstream.headers.get('content-length') ? { 'Content-Length': upstream.headers.get('content-length')! } : {}),
      'Accept-Ranges': 'none',
    },
  });
}
