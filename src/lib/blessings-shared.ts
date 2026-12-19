// Aashirwad (voice and video blessings): limits and helpers shared by browser and server.

export type BlessingKind = 'audio' | 'video';

/** Longest recording, in seconds. */
export const BLESSING_MAX_SECONDS = 60;
/** Upload size caps (a minute of phone video at the bitrate we record is ~10 MB). */
export const BLESSING_MAX_BYTES: Record<BlessingKind, number> = { audio: 8 * 1024 * 1024, video: 40 * 1024 * 1024 };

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
