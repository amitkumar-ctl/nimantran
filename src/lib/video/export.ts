/*
 * Turn the video invite into an MP4 (H.264 + AAC) in the couple's own browser,
 * with WebCodecs via Mediabunny. Nothing is uploaded and no server renders it.
 * Browsers without a built-in AAC encoder (Firefox, Linux) use a WebAssembly one.
 */
import { drawVideoFrame, VIDEO_FPS, VIDEO_H, VIDEO_SECONDS, VIDEO_W, videoSeconds, type VideoInput, paintedReady } from './scene';

/** Decode a music track and shape it for the video: looped to length, faded in and out. */
export async function mixMusic(url: string, seconds = VIDEO_SECONDS): Promise<AudioBuffer> {
  const data = await (await fetch(url)).arrayBuffer();
  const rate = 44100;
  const decoded = await new OfflineAudioContext(2, rate, rate).decodeAudioData(data);
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  const src = ctx.createBufferSource();
  src.buffer = decoded; src.loop = true;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, 0);
  gain.gain.linearRampToValueAtTime(1, 0.6);
  gain.gain.setValueAtTime(1, seconds - 2);
  gain.gain.linearRampToValueAtTime(0, seconds - 0.05);
  src.connect(gain).connect(ctx.destination);
  src.start(0);
  return ctx.startRendering();
}

export class VideoUnsupportedError extends Error {}


export async function exportVideo(input: VideoInput, musicUrl: string | null, onProgress: (p: number) => void, signal?: AbortSignal): Promise<Blob> {
  const mb = await import('mediabunny');
  if (typeof VideoEncoder === 'undefined' || !(await mb.canEncodeVideo('avc', { width: VIDEO_W, height: VIDEO_H }))) {
    throw new VideoUnsupportedError('This browser can’t make videos. Please open this page in Chrome (on Android or a computer) or Safari on an iPhone.');
  }
  const seconds = videoSeconds(input);
  const music = musicUrl ? await mixMusic(musicUrl, seconds) : null;
  if (music && !(await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 44100 }))) {
    (await import('@mediabunny/aac-encoder')).registerAacEncoder();
  }

  const canvas = document.createElement('canvas');
  canvas.width = VIDEO_W; canvas.height = VIDEO_H;
  const g = canvas.getContext('2d')!;

  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() });
  const video = new mb.CanvasSource(canvas, { codec: 'avc', bitrate: 2_600_000, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: VIDEO_FPS });
  const audio = music ? new mb.AudioBufferSource({ codec: 'aac', bitrate: 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  await output.start();

  try {
    // A painted design: its picture must be here before the first frame.
    await paintedReady(input);
    const frames = Math.round(seconds * VIDEO_FPS);
    for (let i = 0; i < frames; i++) {
      if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
      g.clearRect(0, 0, VIDEO_W, VIDEO_H);
      drawVideoFrame(g, input, i / VIDEO_FPS);
      await video.add(i / VIDEO_FPS, 1 / VIDEO_FPS);
      if (i % 6 === 0) onProgress((i / frames) * (audio ? 0.92 : 0.98));
    }
    video.close();
    if (audio && music) { await audio.add(music); audio.close(); }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  }
  onProgress(1);
  return new Blob([output.target.buffer!], { type: 'video/mp4' });
}
