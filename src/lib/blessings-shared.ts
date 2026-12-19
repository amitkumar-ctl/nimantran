// Aashirwad (voice and video blessings): limits and helpers shared by browser and server.

export type BlessingKind = 'audio' | 'video';

/** Longest recording, in seconds. */
export const BLESSING_MAX_SECONDS = 60;
/**
 * Upload size caps. Recordings go through our own server (some networks can't
 * reach the storage service directly), and a Vercel Function accepts 4.5 MB by
 * default, or 20 MB with VERCEL_SUPPORT_LARGE_REQUEST_BODY=1. A minute recorded
 * here is ~0.5 MB of voice or ~4 MB of video; phone gallery videos are bigger.
 */
export const BLESSING_MAX_BYTES: Record<BlessingKind, number> = { audio: 8 * 1024 * 1024, video: 19 * 1024 * 1024 };
/** What we record video at: small enough to fit 60 s under the default 4.5 MB. */
export const VIDEO_BITRATE = 420_000;
export const AUDIO_BITRATE = 48_000;

/** What phones record or share: browser recordings, WhatsApp voice notes, gallery videos. */
export const BLESSING_TYPES: Record<BlessingKind, string[]> = {
  audio: ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/3gpp', 'audio/amr'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/3gpp'],
};

const EXT: Record<string, string> = {
  'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3',
  'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/3gpp': '3gp', 'audio/amr': 'amr',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/3gpp': '3gp',
};

/** Base media type without codecs: "audio/webm;codecs=opus" → "audio/webm". */
export const baseType = (t: string) => t.split(';')[0].trim().toLowerCase();

/** Storage path for a new blessing (the store adds a random suffix, so URLs can't be guessed). */
export const blessingPath = (inviteId: string, kind: BlessingKind, type: string) => `blessings/${inviteId}/${kind}.${EXT[baseType(type)] ?? (kind === 'audio' ? 'webm' : 'mp4')}`;

/** Does this storage path belong to this invite and kind? */
export const isBlessingPath = (path: string, inviteId: string, kind?: BlessingKind) =>
  new RegExp(`^blessings/${inviteId}/${kind ?? '(audio|video)'}(-[A-Za-z0-9]+)?\\.(${[...new Set(Object.values(EXT))].join('|')})$`).test(path);

/** The data the couple (and, for featured ones, guests) see. */
export type BlessingData = {
  id: string;
  name: string;
  kind: BlessingKind;
  url: string;
  duration: number;
  featured: boolean;
  favourite: boolean;
  fromCouple: boolean;
  createdAt: string;
};
