import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { BLESSING_KINDS } from '@/lib/validation';

/*
 * Aashirwad: a voice or video blessing for the couple, recorded by a guest on
 * the invite (or by the family, e.g. Dadi ji's, from the dashboard). Private to
 * the couple unless they mark it "featured", which plays it on the invite.
 * The file itself lives in Vercel Blob; `url` has a random suffix.
 */
const blessingSchema = new Schema(
  {
    invite: { type: Schema.Types.ObjectId, ref: 'Invite', required: true, index: true },
    name: { type: String, required: true },
    kind: { type: String, enum: BLESSING_KINDS, required: true },
    url: { type: String, required: true, unique: true },
    // 'private' when the Blob store only allows private files: then the file is
    // served through /api/blessings/<id>/file, which checks who is asking.
    access: { type: String, enum: ['public', 'private'], default: 'public' },
    pathname: { type: String, required: true },
    contentType: { type: String, default: '' },
    size: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    favourite: { type: Boolean, default: false },
    fromCouple: { type: Boolean, default: false },
    ipHash: { type: String, default: '' },
  },
  { timestamps: true },
);

export type BlessingDoc = InferSchemaType<typeof blessingSchema>;
export const Blessing: Model<BlessingDoc> = models.Blessing ?? model<BlessingDoc>('Blessing', blessingSchema);
