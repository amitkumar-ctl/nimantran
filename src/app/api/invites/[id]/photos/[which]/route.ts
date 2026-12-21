import { connection } from 'next/server';
import { Invite } from '@/lib/models/Invite';
import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { toInviteData } from '@/lib/invites';
import { blobConfigured } from '@/lib/blessings';
import { isPhotoSlot, PHOTO_MAX_BYTES, PHOTO_TYPES, readPhoto, removePhoto, storePhoto } from '@/lib/photos';

/*
 * The couple's photos (bride, groom) for their video invite. Only the couple
 * can upload, see or remove them.
 *   GET    → the photo
 *   POST   → multipart "file" (JPEG/WebP/PNG, resized on the phone first) → { invite }
 *   DELETE → { invite }
 */
type Ctx = RouteContext<'/api/invites/[id]/photos/[which]'>;

async function owned(ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return { response: auth.response! } as const;
  const { id, which } = await ctx.params;
  if (!validId(id) || !isPhotoSlot(which)) return { response: error('Not found', 404) } as const;
  const invite = await Invite.findOne({ _id: id, owner: auth.userId });
  if (!invite) return { response: error('Invite not found', 404) } as const;
  return { invite, which } as const;
}

export async function GET(_req: Request, ctx: Ctx) {
  await connection();
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const p = o.invite.photos?.[o.which];
  if (!p?.url) return error('No photo', 404);
  return (await readPhoto({ url: p.url, access: p.access })) ?? error('Photo not found', 404);
}

export async function POST(req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  if (!blobConfigured()) return error('Photo storage isn’t set up on this site yet (BLOB_READ_WRITE_TOKEN).', 503);
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof Blob) || !file.size) return error('Please choose a photo.', 422);
  if (!PHOTO_TYPES.includes(file.type)) return error('Please choose a JPEG, PNG or WebP photo.', 422);
  if (file.size > PHOTO_MAX_BYTES) return error('That photo is too large. Please choose a smaller one.', 413);

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const stored = await storePhoto(`photos/${o.invite._id}/${o.which}.${ext}`, file, file.type);
  if ('error' in stored) return error(stored.error, 502);
  const old = o.invite.photos?.[o.which]?.url;
  o.invite.set(`photos.${o.which}`, stored);
  await o.invite.save();
  await removePhoto(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const old = o.invite.photos?.[o.which]?.url;
  o.invite.set(`photos.${o.which}`, undefined);
  await o.invite.save();
  await removePhoto(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}
