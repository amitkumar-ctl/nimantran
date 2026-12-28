import { revalidateTag } from 'next/cache';
import { connection } from 'next/server';
import { Invite } from '@/lib/models/Invite';
import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { inviteTag, toInviteData } from '@/lib/invites';
import { blobConfigured } from '@/lib/blessings';
import { connectDB } from '@/lib/db';
import { GUEST_PHOTOS, isPhotoSlot, PHOTO_MAX_BYTES, PHOTO_TYPES, readFile, removeFile, storeFile } from '@/lib/stored-file';

/*
 * Photos: the couple's (bride, groom) for their video invite, and the photo on
 * the invite (cover). Only the family can upload or remove them; bride and
 * groom only they can see, the cover guests too once the invite is published.
 *   GET    → the photo
 *   POST   → multipart "file" (JPEG/WebP/PNG, resized on the phone first) and "crop"
 *            (JSON {x,y,w,h}, fractions of the photo) → { invite }. With "crop" alone,
 *            re-crops the stored photo.
 *   DELETE → { invite }
 */
type Ctx = RouteContext<'/api/invites/[id]/photos/[which]'>;

/** A square crop, as fractions of the photo; null if missing or out of range. */
function parseCrop(raw: FormDataEntryValue | null | undefined) {
  if (typeof raw !== 'string') return null;
  try {
    const c = JSON.parse(raw) as Record<string, unknown>;
    const [x, y, w, h] = [c.x, c.y, c.w, c.h].map(Number);
    const ok = [x, y, w, h].every(Number.isFinite) && w > 0.02 && h > 0.02 && x >= -0.001 && y >= -0.001 && x + w <= 1.001 && y + h <= 1.001;
    return ok ? { x, y, w, h } : null;
  } catch {
    return null;
  }
}

async function owned(ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return { response: auth.response! } as const;
  const { id, which } = await ctx.params;
  if (!validId(id) || !isPhotoSlot(which)) return { response: error('Not found', 404) } as const;
  const invite = await Invite.findOne({ _id: id, owner: auth.userId });
  if (!invite) return { response: error('Invite not found', 404) } as const;
  return { invite, which } as const;
}

/** The invite's own photo shows on its page: refresh the page guests see. */
const refreshPage = (o: { invite: { slug: string }; which: string }) => { if (GUEST_PHOTOS.includes(o.which as 'cover')) revalidateTag(inviteTag(o.invite.slug), { expire: 0 }); };

export async function GET(_req: Request, ctx: Ctx) {
  await connection();
  // The invite's own photo, once published, is for every guest with the link.
  const { id, which } = await ctx.params;
  if (validId(id) && isPhotoSlot(which) && GUEST_PHOTOS.includes(which)) {
    await connectDB();
    const inv = await Invite.findById(id, { photos: 1, published: 1 }).lean();
    const p = inv?.published ? inv.photos?.[which] : null;
    if (p?.url) return (await readFile({ url: p.url, access: p.access }, true)) ?? error('Photo not found', 404);
  }
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const p = o.invite.photos?.[o.which];
  if (!p?.url) return error('No photo', 404);
  return (await readFile({ url: p.url, access: p.access })) ?? error('Photo not found', 404);
}

export async function POST(req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const form = await req.formData().catch(() => null);
  const crop = parseCrop(form?.get('crop'));
  if (!crop) return error('Please position the photo in the frame again.', 422);
  const file = form?.get('file');

  // Re-cropping the photo already stored.
  if (!(file instanceof Blob)) {
    if (!o.invite.photos?.[o.which]?.url) return error('Please choose a photo.', 422);
    o.invite.set(`photos.${o.which}.crop`, crop);
    await o.invite.save();
    refreshPage(o);
    return json({ invite: toInviteData(o.invite.toObject()) });
  }

  if (!blobConfigured()) return error('Photo storage isn’t set up on this site yet (BLOB_READ_WRITE_TOKEN).', 503);
  if (!file.size) return error('Please choose a photo.', 422);
  if (!PHOTO_TYPES.includes(file.type)) return error('Please choose a JPEG, PNG or WebP photo.', 422);
  if (file.size > PHOTO_MAX_BYTES) return error('That photo is too large. Please choose a smaller one.', 413);

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const stored = await storeFile(`photos/${o.invite._id}/${o.which}.${ext}`, file, file.type);
  if ('error' in stored) return error(stored.error, 502);
  const old = o.invite.photos?.[o.which]?.url;
  o.invite.set(`photos.${o.which}`, { ...stored, crop });
  await o.invite.save();
  refreshPage(o);
  await removeFile(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const old = o.invite.photos?.[o.which]?.url;
  o.invite.set(`photos.${o.which}`, undefined);
  await o.invite.save();
  refreshPage(o);
  await removeFile(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}
