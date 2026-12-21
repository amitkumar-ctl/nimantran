import type { InviteContent } from './validation';

// Plain, serialisable shapes shared by server and client (no Mongoose types).

export type InviteData = InviteContent & {
  id: string;
  slug: string;
  published: boolean;
  updatedAt: string;
  createdAt: string;
  /** Paid for Premium (custom link, no footer, unlimited family cards, guest list download). */
  premium: boolean;
  /** Premium short name: getnimantran.com/<customSlug>. '' when not chosen. */
  customSlug: string;
  /** The couple's photos for the video invite: an owner-only URL, '' when none. */
  photos: { bride: string; groom: string };
};

export type InviteSummary = Pick<InviteData, 'id' | 'slug' | 'published' | 'partner1' | 'partner2' | 'weddingDate' | 'theme' | 'updatedAt' | 'rsvpEnabled' | 'premium' | 'customSlug' | 'createdAt'> & {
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

