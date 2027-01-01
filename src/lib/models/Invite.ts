import { OCCASIONS } from '../occasions';
import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { DEFAULT_THEME, isTheme } from '@/lib/themes';

const eventSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    emoji: { type: String, default: '✨' },
    date: { type: String, required: true }, // YYYY-MM-DD (venue-local date)
    time: { type: String, default: '' },
    venue: { type: String, default: '' },
    mapUrl: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { _id: false },
);

const inviteSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true, unique: true },
    published: { type: Boolean, default: false },
    /** What the invite is for: a wedding (default) or an engagement (Roka, Sagai…). */
    occasion: { type: String, enum: OCCASIONS as unknown as string[], default: 'wedding' },
    theme: { type: String, default: DEFAULT_THEME, validate: { validator: isTheme, message: 'Unknown design' } },
    partner1: { type: String, required: true },
    // Empty for a birthday (one name); the API requires it for every other occasion.
    partner2: { type: String, default: '' },
    age: { type: Number, default: null },
    blessing: { type: String, default: '॥ शुभ विवाह ॥' },
    message: { type: String, default: '' },
    weddingDate: { type: String, required: true },
    weddingTime: { type: String, default: '18:00' },
    city: { type: String, default: '' },
    venue: { type: String, default: '' },
    events: { type: [eventSchema], default: [] },
    rsvpDeadline: { type: String, default: '' },
    upiId: { type: String, default: '' },
    upiName: { type: String, default: '' },
    rsvpEnabled: { type: Boolean, default: true },
    // Guests can record a voice or video blessing (Aashirwad) from the invite.
    blessingsEnabled: { type: Boolean, default: true },
    // Language of guest-facing words and the wedding's tradition; '' = automatic.
    guestLang: { type: String, default: '' },
    tradition: { type: String, default: '' },
    // Premium animated invite page.
    animated: { type: Boolean, default: true },
    // The couple's song: a ~40s clip they chose from their phone, for the video and the animated page.
    song: { url: String, access: String, at: Date, name: String, seconds: Number },
    // Photos: the couple's for the video invite (only the family's own route serves them), and the photo on
    // the invite (cover: also served to guests once the invite is published).
    photos: {
      bride: { url: String, access: String, at: Date, crop: { x: Number, y: Number, w: Number, h: Number } },
      groom: { url: String, access: String, at: Date, crop: { x: Number, y: Number, w: Number, h: Number } },
      cover: { url: String, access: String, at: Date, crop: { x: Number, y: Number, w: Number, h: Number } },
    },
    // Premium (paid once per invite, see lib/payments). The custom link is the
    // short name chosen after paying; `slug` never changes, so links already
    // shared keep working.
    premium: { type: Boolean, default: false }, // any package paid for (or the old single Premium)
    gifted: { type: Boolean, default: false }, // Complete given free through FREE_EMAILS (see lib/payments/free-list)
    tier: { type: Number, default: 0 }, // the package paid for: 1 Basic, 2 Plus, 3 Complete; 0 with premium = the old Premium
    premiumAt: { type: Date, default: null },
    customSlug: { type: String, unique: true, sparse: true },
    // Wedding Gifts Diary: secret part of the link family members use to add gifts
    // at the wedding (/gifts/<key>). Changing it switches old links off.
    giftsHelperKey: { type: String, unique: true, sparse: true, select: false },
  },
  { timestamps: true },
);

export type InviteDoc = InferSchemaType<typeof inviteSchema>;
export const Invite: Model<InviteDoc> = models.Invite ?? model<InviteDoc>('Invite', inviteSchema);
