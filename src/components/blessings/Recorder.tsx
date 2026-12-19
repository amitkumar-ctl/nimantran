'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Mic, RotateCcw, Send, Square, Upload, Video } from 'lucide-react';
import { AUDIO_BITRATE, BLESSING_MAX_BYTES, BLESSING_MAX_SECONDS, BLESSING_TYPES, VIDEO_BITRATE, baseType, type BlessingKind } from '@/lib/blessings-shared';

/*
 * Records a voice or video blessing in the browser (no app), or takes one from
 * the phone (a WhatsApp voice note, a gallery video), then sends it with the
 * sender's name to our own server, which stores it. (Uploading straight to the
 * storage service failed on some networks; our own site always loads.)
 *
 * Formats: MP4/AAC where the browser can record it (plays everywhere, incl.
 * iPhone), otherwise WebM/Opus.
 */

const PREFER: Record<BlessingKind, string[]> = {
  audio: ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'],
  video: ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'],
};
const pickType = (kind: BlessingKind) => (typeof MediaRecorder === 'undefined' ? '' : PREFER[kind].find((t) => MediaRecorder.isTypeSupported(t)) ?? '');
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Stage = 'pick' | 'recording' | 'review' | 'sending' | 'sent';
type Take = { blob: Blob; url: string; kind: BlessingKind; seconds: number };

function mediaDuration(url: string, kind: BlessingKind) {
  return new Promise<number>((resolve) => {
    const el = document.createElement(kind);
    el.preload = 'metadata';
    el.onloadedmetadata = () => resolve(Number.isFinite(el.duration) ? el.duration : 0);
    el.onerror = () => resolve(0);
    el.src = url;
  });
}

/** POST the recording with progress (fetch can't report upload progress). */
function sendForm(url: string, form: FormData, onProgress: (pct: number) => void) {
  return new Promise<{ status: number; body: { message?: string } }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let body = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* e.g. the host's own "too large" page */ }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => reject(new Error('network'));
    xhr.ontimeout = () => reject(new Error('network'));
    xhr.timeout = 5 * 60_000;
    xhr.send(form);
  });
}

export function Recorder({ saveUrl, defaultName = '', nameLabel = 'Your name', onSent, sentText }: {
  /** Route that stores the recording with the sender's name. */
  saveUrl: string;
  defaultName?: string;
  nameLabel?: string;
  onSent?: () => void;
  sentText?: string;
}) {
  const [kind, setKind] = useState<BlessingKind>('audio');
  const [stage, setStage] = useState<Stage>('pick');
  const [take, setTake] = useState<Take | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [name, setName] = useState(defaultName);
  const [err, setErr] = useState('');
  const [progress, setProgress] = useState(0);
  const live = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopTracks = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  useEffect(() => () => { stopTracks(); if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => () => { if (take) URL.revokeObjectURL(take.url); }, [take]);

  async function start() {
    setErr('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErr('This browser can’t record. Choose a recording from your phone instead.');
      return;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia(kind === 'video'
        ? { audio: { echoCancellation: true, noiseSuppression: true }, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } }
        : { audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setErr(`Please allow the ${kind === 'video' ? 'camera and microphone' : 'microphone'} for this page (in your browser’s settings), or choose a recording from your phone.`);
      return;
    }
    const type = pickType(kind);
    const r = new MediaRecorder(stream.current, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: AUDIO_BITRATE, ...(kind === 'video' ? { videoBitsPerSecond: VIDEO_BITRATE } : {}) });
    const chunks: Blob[] = [];
    const began = Date.now();
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    r.onstop = () => {
      if (timer.current) clearInterval(timer.current);
      stopTracks();
      const blob = new Blob(chunks, { type: baseType(r.mimeType || type || (kind === 'video' ? 'video/webm' : 'audio/webm')) });
      setTake({ blob, url: URL.createObjectURL(blob), kind, seconds: Math.round((Date.now() - began) / 1000) });
      setStage('review');
    };
    rec.current = r;
    r.start(1000);
    setSeconds(0);
    setStage('recording');
    if (kind === 'video' && live.current) { live.current.srcObject = stream.current; void live.current.play().catch(() => {}); }
    timer.current = setInterval(() => {
      const s = Math.round((Date.now() - began) / 1000);
      setSeconds(s);
      if (s >= BLESSING_MAX_SECONDS && r.state === 'recording') r.stop();
    }, 250);
  }

  const stop = () => { if (rec.current?.state === 'recording') rec.current.stop(); };

  async function chooseFile(file: File | undefined) {
    if (!file) return;
    setErr('');
    const type = baseType(file.type);
    const k: BlessingKind | null = BLESSING_TYPES.audio.includes(type) ? 'audio' : BLESSING_TYPES.video.includes(type) ? 'video' : null;
    if (!k) return setErr('Please choose a voice note or a video.');
    if (file.size > BLESSING_MAX_BYTES[k]) return setErr(`That file is too large. Please keep it under ${BLESSING_MAX_BYTES[k] / 1024 / 1024} MB (about a minute).`);
    const url = URL.createObjectURL(file);
    const secs = await mediaDuration(url, k);
    if (secs > BLESSING_MAX_SECONDS + 2) { URL.revokeObjectURL(url); return setErr(`Please choose something up to ${BLESSING_MAX_SECONDS} seconds long.`); }
    setKind(k);
    setTake({ blob: file, url, kind: k, seconds: Math.round(secs) });
    setStage('review');
  }

  async function send() {
    if (!take) return;
    if (name.trim().length < 2) return setErr('Please write your name, so the couple knows who blessed them.');
    setErr('');
    setStage('sending');
    setProgress(0);
    try {
      const type = baseType(take.blob.type) || (take.kind === 'video' ? 'video/webm' : 'audio/webm');
      const form = new FormData();
      form.append('name', name.trim());
      form.append('kind', take.kind);
      form.append('duration', String(take.seconds));
      form.append('file', new Blob([take.blob], { type }), `${take.kind}.${type.split('/')[1] ?? 'bin'}`);
      const res = await sendForm(saveUrl, form, setProgress);
      if (res.status === 413) throw new Error('That recording is too large. Please record a shorter one, or choose a smaller file.');
      if (res.status < 200 || res.status >= 300) throw new Error(res.body.message ?? 'Could not send. Please try again.');
      setStage('sent');
      onSent?.();
    } catch (e) {
      setStage('review');
      const msg = e instanceof Error ? e.message : '';
      setErr(msg && msg !== 'network' ? msg : 'Could not send. Check your internet and try again.');
    }
  }

  function again() {
    setTake(null);
    setErr('');
    setStage('pick');
  }

  if (stage === 'sent') {
    return (
      <div className="rounded-2xl bg-white/80 p-5 text-center text-ink" role="status">
        <Check className="mx-auto h-8 w-8 text-green-700" />
        <p className="mt-2 font-display text-2xl font-semibold text-maroon-900">{sentText ?? 'Thank you for your blessing!'}</p>
        <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={again}>Send another</button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/90 p-4 text-left text-ink shadow-sm sm:p-5">
      {stage === 'pick' && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-line bg-cream p-1" role="radiogroup" aria-label="Voice or video">
            {(['audio', 'video'] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold ${kind === k ? 'bg-maroon text-white' : 'text-muted'}`}>
                {k === 'audio' ? <Mic className="h-4 w-4" /> : <Video className="h-4 w-4" />} {k === 'audio' ? 'Voice' : 'Video'}
              </button>
            ))}
          </div>
          <button type="button" onClick={start} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#c0262d] text-white shadow-[0_0_0_10px_rgba(192,38,45,0.12)] transition hover:brightness-110" aria-label={`Start recording ${kind === 'video' ? 'a video' : 'your voice'}`}>
            {kind === 'audio' ? <Mic className="h-8 w-8" /> : <Video className="h-8 w-8" />}
          </button>
          <p className="mt-3 text-center text-sm text-muted">Tap to record, up to {BLESSING_MAX_SECONDS} seconds</p>
          <div className="mt-3 text-center">
            <button type="button" className="text-sm font-semibold text-maroon underline underline-offset-2" onClick={() => fileRef.current?.click()}>
              <Upload className="mr-1 inline h-4 w-4" />Or choose a voice note or video from your phone
            </button>
            <input ref={fileRef} type="file" accept="audio/*,video/*" className="sr-only" onChange={(e) => { void chooseFile(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
        </>
      )}

      {/* The live camera view; kept mounted while recording a video. */}
      <video ref={live} muted playsInline className={stage === 'recording' && kind === 'video' ? 'mb-3 aspect-[4/3] w-full rounded-xl bg-black object-cover [transform:scaleX(-1)]' : 'hidden'} />

      {stage === 'recording' && (
        <div className="text-center">
          <p className="font-semibold text-[#c0262d]" aria-live="polite"><span className="mr-1 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c0262d]" /> Recording {mmss(seconds)} / {mmss(BLESSING_MAX_SECONDS)}</p>
          <div className="mx-auto mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-line"><div className="h-full bg-[#c0262d] transition-[width]" style={{ width: `${Math.min(100, (seconds / BLESSING_MAX_SECONDS) * 100)}%` }} /></div>
          <button type="button" onClick={stop} className="btn btn-primary mt-4"><Square className="h-4 w-4" /> Stop</button>
        </div>
      )}

      {(stage === 'review' || stage === 'sending') && take && (
        <>
          {take.kind === 'video'
            ? <video src={take.url} controls playsInline className="aspect-[4/3] w-full rounded-xl bg-black object-contain" />
            : <audio src={take.url} controls className="w-full" />}
          <label htmlFor="bl-name" className="label mt-4">{nameLabel}</label>
          <input id="bl-name" className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Sharma Parivar, Kota" autoComplete="name" disabled={stage === 'sending'} />
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn btn-outline flex-1" onClick={again} disabled={stage === 'sending'}><RotateCcw className="h-4 w-4" /> Record again</button>
            <button type="button" className="btn btn-primary flex-1" onClick={send} disabled={stage === 'sending'}>
              {stage === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending {progress}%</> : <><Send className="h-4 w-4" /> Send blessing</>}
            </button>
          </div>
        </>
      )}
      {err && <p className="mt-3 text-sm text-red-700" role="alert">{err}</p>}
    </div>
  );
}
