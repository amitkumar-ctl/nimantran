import 'server-only';
import { del, head } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import type { Types } from 'mongoose';
import { Blessing, type BlessingDoc } from './models/Blessing';
import { Invite } from './models/Invite';
import { connectDB } from './db';
import { canShare } from './payments/config';
import { hashKey } from './guest-keys';
import { BLESSING_MAX_BYTES, BLESSING_TYPES, baseType, isBlessingPath, type BlessingData, type BlessingKind } from './blessings-shared';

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
 * Hands the browser a short-lived token to upload one recording straight to
 * Blob storage (the file never passes through our server). Only paths under
 * blessings/<this invite>/ and only audio/video types and sizes are allowed.
 */
export function uploadToken(req: Request, body: HandleUploadBody, inviteId: string, allowed: () => Promise<string | null>) {
  return handleUpload({
    request: req,
    body,
    onBeforeGenerateToken: async (pathname) => {
      const problem = await allowed();
      if (problem) throw new Error(problem);
      const kind: BlessingKind | null = isBlessingPath(pathname, inviteId, 'audio') ? 'audio' : isBlessingPath(pathname, inviteId, 'video') ? 'video' : null;
      if (!kind) throw new Error('Not a blessing upload');
      return {
        allowedContentTypes: BLESSING_TYPES[kind],
        maximumSizeInBytes: BLESSING_MAX_BYTES[kind],
        addRandomSuffix: true,
        allowOverwrite: false,
        validUntil: Date.now() + 15 * 60_000,
      };
    },
  });
}

/**
 * Record an uploaded blessing, after checking with Blob storage that the file
 * really is this invite's, of the right type and size.
 */
export async function saveBlessing(input: { inviteId: Types.ObjectId | string; name: string; kind: BlessingKind; url: string; duration: number; fromCouple: boolean; ip?: string; featured?: boolean }) {
  let meta;
  try {
    meta = await head(input.url);
  } catch {
    return { error: 'We couldn’t find your recording. Please send it again.', status: 400 } as const;
  }
  const inviteId = input.inviteId.toString();
  const type = baseType(meta.contentType ?? '');
  if (!isBlessingPath(meta.pathname, inviteId, input.kind) || !BLESSING_TYPES[input.kind].includes(type) || meta.size > BLESSING_MAX_BYTES[input.kind]) {
    await del(input.url).catch(() => {});
    return { error: 'That file can’t be used as a blessing.', status: 400 } as const;
  }
  if ((await Blessing.countDocuments({ invite: inviteId })) >= MAX_BLESSINGS) {
    await del(input.url).catch(() => {});
    return { error: 'This invite has received the most blessings it can hold. Thank you!', status: 409 } as const;
  }
  try {
    const doc = await Blessing.create({
      invite: inviteId, name: input.name, kind: input.kind, url: input.url, pathname: meta.pathname, contentType: type, size: meta.size,
      duration: Math.round(input.duration), fromCouple: input.fromCouple, featured: !!input.featured, ipHash: input.ip ? hashKey(input.ip).slice(0, 16) : '',
    });
    return { blessing: toBlessingData(doc.toObject()) } as const;
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return { error: 'This blessing was already sent.', status: 409 } as const;
    throw e;
  }
}

/** Remove a blessing and its file. */
export async function removeBlessing(b: { _id: Types.ObjectId; url: string }) {
  await del(b.url).catch((e) => console.error('[blessings] delete file failed', e));
  await Blessing.deleteOne({ _id: b._id });
}
