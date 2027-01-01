import type { InviteContent } from './validation';

// Plain, serialisable shapes shared by server and client (no Mongoose types).

export type InviteData = InviteContent & {
  id: string;
  slug: string;
  published: boolean;
  updatedAt: string;
  createdAt: string;
  /** Paid for a package (or the old single Premium): it can be published. */
  premium: boolean;
  /** The package paid for: 1 Basic, 2 Plus, 3 Complete (0 = none, or the old Premium). See levelOf. */
  tier?: number;
  /** Made before payments began: every feature, free, for good. */
  perks?: boolean;
  /** Premium short name: getnimantran.com/<customSlug>. '' when not chosen. */
  customSlug: string;
  /**
   * Photos, each with the square crop chosen around the face. bride, groom: the couple's, for the video
   * invite (the family only). cover: the photo on the invite itself (a birthday child, a couple, a new home…),
   * which guests see once the invite is published.
   */
  photos: { bride: InvitePhoto; groom: InvitePhoto; cover?: InvitePhoto };
  /** The couple's song clip, for the video and the animated page; null when none. */
  song: { url: string; name: string; /** Length of the part they chose; it loops in the video. */ seconds: number } | null;
};

export type InviteSummary = Pick<InviteData, 'id' | 'slug' | 'published' | 'partner1' | 'partner2' | 'weddingDate' | 'theme' | 'updatedAt' | 'rsvpEnabled' | 'premium' | 'tier' | 'customSlug' | 'createdAt' | 'occasion'> & {
  rsvpCount: number;
};

export type RsvpData = {
  id: string;
  name: string;
  phone: string;
  attending: boolean;
  guests: number;
  events: string[];
  dietary: string;
  message: string;
  createdAt: string;
};

/** A family invited personally (their link and card carry their name). */
export type PersonalInviteData = { id: string; name: string; phone: string; lang: string; sent: boolean; createdAt: string };

export type SessionUser = { id: string; name: string; email: string; avatarUrl?: string };

export type ShagunData = {
  id: string;
  name: string;
  amount: number;
  method: 'upi' | 'cash' | 'gift' | 'gold' | 'silver' | 'other';
  note: string;
  source: 'guest' | 'host' | 'helper';
  /** Helper entries: the family member who added it at the wedding. */
  addedBy: string;
  confirmed: boolean;
  rsvpId: string | null;
  createdAt: string;
};

/** A square crop of a photo, as fractions of its width (x, w) and height (y, h). */
export type PhotoCrop = { x: number; y: number; w: number; h: number };
export type InvitePhoto = { url: string; crop: PhotoCrop } | null;
