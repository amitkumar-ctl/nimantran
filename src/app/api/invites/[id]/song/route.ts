import { connection } from 'next/server';
import { Invite } from '@/lib/models/Invite';
import { error, json, requireUser, validId } from '@/lib/api-helpers';
import { connectDB } from '@/lib/db';
import { toInviteData } from '@/lib/invites';
import { blobConfigured } from '@/lib/blessings';
import { readFile, removeFile, SONG_MAX_BYTES, SONG_MAX_SECONDS, SONG_TYPES, storeFile } from '@/lib/stored-file';
import { ALL_FORMATS, BufferSource, Input } from 'mediabunny';

/*
 * The couple's song: the part they chose (5 to 24 seconds) from a song on
 * their phone, which the phone turned into a small AAC file. Loops in the
 * video invite and on the animated invite page.
 *   GET    → the clip: to the couple always; to anyone once the invite is published
 *   POST   → multipart "file" (audio/mp4) and "name" (the song's title) → { invite }
 *   DELETE → { invite }
 */
type Ctx = RouteContext<'/api/invites/[id]/song'>;

export async function GET(_req: Request, ctx: Ctx) {
  await connection();
  const { id } = await ctx.params;
  if (!validId(id)) return error('Not found', 404);
  await connectDB();
  const invite = await Invite.findById(id, { song: 1, published: 1, owner: 1 }).lean();
  if (!invite?.song?.url) return error('No song', 404);
  if (!invite.published) {
    const auth = await requireUser();
    if ('response' in auth || auth.userId !== String(invite.owner)) return error('Not found', 404);
  }
  return (await readFile({ url: invite.song.url, access: invite.song.access }, !!invite.published)) ?? error('Song not found', 404);
}

/** The clip's length in seconds, or null if it isn't a readable audio file. */
async function clipSeconds(file: Blob) {
  try {
    const input = new Input({ formats: ALL_FORMATS, source: new BufferSource(await file.arrayBuffer()) });
    if (!(await input.getPrimaryAudioTrack())) return null;
    return await input.computeDuration();
  } catch {
    return null;
  }
}

async function owned(ctx: Ctx) {
  const auth = await requireUser();
  if ('response' in auth) return { response: auth.response! } as const;
  const { id } = await ctx.params;
  if (!validId(id)) return { response: error('Not found', 404) } as const;
  const invite = await Invite.findOne({ _id: id, owner: auth.userId });
  if (!invite) return { response: error('Invite not found', 404) } as const;
  return { invite } as const;
}

export async function POST(req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  if (!blobConfigured()) return error('Song storage isn’t set up on this site yet (BLOB_READ_WRITE_TOKEN).', 503);
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof Blob) || !file.size) return error('Please choose a song.', 422);
  if (!SONG_TYPES.includes(file.type)) return error('Please choose the song again.', 422);
  if (file.size > SONG_MAX_BYTES) return error('That clip is too large. Please choose the song again.', 413);
  const name = String(form?.get('name') ?? '').trim().slice(0, 80) || 'Our song';
  // A real audio clip, under 30 seconds (the phone makes clips of up to 24s).
  const seconds = await clipSeconds(file);
  if (seconds === null) return error('That song couldn’t be read. Please choose it again.', 422);
  if (seconds > SONG_MAX_SECONDS) return error(`Please choose a part under ${SONG_MAX_SECONDS} seconds.`, 422);

  const stored = await storeFile(`songs/${o.invite._id}.m4a`, file, 'audio/mp4', 'song');
  if ('error' in stored) return error(stored.error, 502);
  const old = o.invite.song?.url;
  o.invite.set('song', { ...stored, name, seconds: Math.round(seconds * 10) / 10 });
  await o.invite.save();
  await removeFile(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const o = await owned(ctx);
  if ('response' in o) return o.response;
  const old = o.invite.song?.url;
  o.invite.set('song', undefined);
  await o.invite.save();
  await removeFile(old);
  return json({ invite: toInviteData(o.invite.toObject()) });
}
