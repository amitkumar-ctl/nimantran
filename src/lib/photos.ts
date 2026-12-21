import 'server-only';
import { del, put } from '@vercel/blob';
import { explainBlobError } from './blessings';

/*
 * The couple's photos for their video invite. They're private: whatever the
 * Blob store's setting, only the couple's own route (/api/invites/:id/photos/:which)
 * serves them. Phones resize them to about 1080px before upload.
 */
export const PHOTO_SLOTS = ['bride', 'groom'] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export const isPhotoSlot = (s: string): s is PhotoSlot => (PHOTO_SLOTS as readonly string[]).includes(s);

export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/webp', 'image/png'];

export type StoredPhoto = { url: string; access: 'public' | 'private'; at: Date };

/** Private if the store allows it; public stores refuse private files, so fall back (the URL is never shown). */
export async function storePhoto(path: string, file: Blob, type: string): Promise<StoredPhoto | { error: string }> {
  for (const access of ['private', 'public'] as const) {
    try {
      const r = await put(path, file, { access, addRandomSuffix: true, contentType: type });
      return { url: r.url, access, at: new Date() };
    } catch (e) {
      const reason = explainBlobError(e);
      if (access === 'private' && /public|private/i.test(e instanceof Error ? e.message : '')) continue;
      console.error('[photos] storing failed:', reason);
      return { error: 'We couldn’t save the photo just now. Please try again in a minute.' };
    }
  }
  return { error: 'We couldn’t save the photo just now. Please try again in a minute.' };
}

export const removePhoto = (url?: string | null) =>
  url ? del(url).catch((e) => console.error('[photos] delete failed', e)) : Promise.resolve();

/** Stream a stored photo (private files need the store token). */
export async function readPhoto(p: { url: string; access?: string | null }) {
  const upstream = await fetch(p.url, p.access === 'private' ? { headers: { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ''}` } } : undefined);
  if (!upstream.ok) return null;
  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
      // Versioned URL (?v=), so the browser may keep it; never shared caches.
      'Cache-Control': 'private, max-age=31536000, immutable',
    },
  });
}
