/*
 * The couple's song, prepared on their phone: decode the file they chose, cut
 * the part they picked (CLIP_SECONDS from `start`), fade it in and out, and
 * encode it as a small AAC file (~0.7 MB) to upload. Only this clip is stored.
 */
/** Under 30 seconds: long enough for the video (24s) and to loop on the animated page. */
export const CLIP_SECONDS = 28;
const RATE = 44100;

export async function decodeSong(file: File): Promise<AudioBuffer> {
  const data = await file.arrayBuffer();
  try {
    return await new OfflineAudioContext(2, RATE, RATE).decodeAudioData(data);
  } catch {
    throw new Error('This song can’t be opened here. Please choose an MP3 or M4A file.');
  }
}

export async function makeClip(song: AudioBuffer, start: number): Promise<Blob> {
  const length = Math.max(1, Math.min(CLIP_SECONDS, song.duration - start));
  const ctx = new OfflineAudioContext(2, Math.ceil(length * RATE), RATE);
  const src = ctx.createBufferSource();
  src.buffer = song;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, 0);
  gain.gain.linearRampToValueAtTime(1, Math.min(0.5, length / 4));
  gain.gain.setValueAtTime(1, Math.max(0.5, length - 2.5));
  gain.gain.linearRampToValueAtTime(0, length);
  src.connect(gain).connect(ctx.destination);
  src.start(0, start, length);
  const clip = await ctx.startRendering();

  const mb = await import('mediabunny');
  if (!(await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: RATE }))) {
    (await import('@mediabunny/aac-encoder')).registerAacEncoder();
  }
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
  const audio = new mb.AudioBufferSource({ codec: 'aac', bitrate: 128_000 });
  output.addAudioTrack(audio);
  await output.start();
  await audio.add(clip);
  audio.close();
  await output.finalize();
  return new Blob([output.target.buffer!], { type: 'audio/mp4' });
}

/** "1:05" */
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** A title from the file name: "Din Shagna Da (Lyrics) - 128kbps.mp3" → "Din Shagna Da". */
export const songTitle = (fileName: string) =>
  fileName.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_]+/g, ' ').replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').replace(/\s*-\s*\d+\s*kbps.*$/i, '').trim().slice(0, 80) || 'Our song';
