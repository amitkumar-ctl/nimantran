import 'server-only';
import { del, put } from '@vercel/blob';
import type { Types } from 'mongoose';
import { Blessing, type BlessingDoc } from './models/Blessing';
import { Invite } from './models/Invite';
import { connectDB } from './db';
import { canShare } from './payments/config';
import { hashKey } from './guest-keys';
import { BLESSING_MAX_BYTES, BLESSING_TYPES, baseType, blessingPath, type BlessingData, type BlessingKind } from './blessings-shared';
import { blessingFormSchema } from './validation';

/** Blessings one invite can hold (storage stays bounded). */
export const MAX_BLESSINGS = 600;

export const blobConfigured = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export const toBlessingData = (b: BlessingDoc & { _id: Types.ObjectId; createdAt?: Date }): BlessingData => ({
  id: b._id.toString(),
  name: b.name,
  kind: b.kind as BlessingKind,
  url: b.url,
  duration: b.duration ?? 0,
  featured: !!b.featured,
  favourite: !!b.favourite,
  fromCouple: !!b.fromCouple,
  createdAt: (b.createdAt ?? new Date()).toISOString(),
});

/** A live invite that accepts guests' blessings, by its public link name. */
export async function inviteOpenForBlessings(slug: string) {
  await connectDB();
  const inv = await Invite.findOne({ $or: [{ slug }, { customSlug: slug }], published: true }, { _id: 1, premium: 1, createdAt: 1, blessingsEnabled: 1 }).lean();
  return inv && canShare(inv) && inv.blessingsEnabled !== false ? inv : null;
}

/**
 * Store a recording the browser sent us (multipart form: file, name, kind,
 * duration) and record it. The file goes from our server to Blob storage, so
 * guests only ever talk to getnimantran.com.
 */
export async function saveBlessingUpload(form: FormData, input: { inviteId: Types.ObjectId | string; fromCouple: boolean; ip?: string; featured?: boolean }) {
  const parsed = blessingFormSchema.safeParse({ name: form.get('name'), kind: form.get('kind'), duration: form.get('duration') ?? 0 });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Please write your name', status: 422 } as const;
  const { name, kind, duration } = parsed.data;
  const file = form.get('file');
  if (!(file instanceof Blob) || !file.size) return { error: 'The recording didn’t arrive. Please send it again.', status: 400 } as const;
  const type = baseType(file.type);
  if (!BLESSING_TYPES[kind].includes(type)) return { error: 'Please send a voice note or a video.', status: 415 } as const;
  if (file.size > BLESSING_MAX_BYTES[kind]) return { error: 'That recording is too large. Please keep it to about a minute.', status: 413 } as const;
  const inviteId = input.inviteId.toString();
  if ((await Blessing.countDocuments({ invite: inviteId })) >= MAX_BLESSINGS) {
    return { error: 'This invite has received the most blessings it can hold. Thank you!', status: 409 } as const;
  }
  const stored = await put(blessingPath(inviteId, kind, type), file, { access: 'public', addRandomSuffix: true, contentType: type });
  const doc = await Blessing.create({
    invite: inviteId, name, kind, url: stored.url, pathname: stored.pathname, contentType: type, size: file.size,
    duration: Math.round(duration), fromCouple: input.fromCouple, featured: !!input.featured, ipHash: input.ip ? hashKey(input.ip).slice(0, 16) : '',
  });
  return { blessing: toBlessingData(doc.toObject()) } as const;
}

/** Remove a blessing and its file. */
export async function removeBlessing(b: { _id: Types.ObjectId; url: string }) {
  await del(b.url).catch((e) => console.error('[blessings] delete file failed', e));
  await Blessing.deleteOne({ _id: b._id });
}
