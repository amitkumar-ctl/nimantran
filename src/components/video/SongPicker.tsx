'use client';

/*
 * The couple's song, from their phone: choose a file, pick the part to use
 * (where it starts and ends), hear it loop, and save just that part. It loops
 * in the video invite and plays on the animated invite page.
 */
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, Music, Pause, Play, Trash2, Upload } from 'lucide-react';
import { api } from '@/lib/api-client';
import { decodeSong, makeClip, MAX_CLIP_SECONDS, MIN_CLIP_SECONDS, mmss, songTitle } from '@/lib/video/song';
import type { InviteData } from '@/lib/types';

type Picked = { file: File; url: string; song: AudioBuffer; name: string; start: number; end: number };

export function SongPicker({ inv, onSaved }: { inv: InviteData; onSaved: (inv: InviteData) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState('');
  const close = () => { if (picked) URL.revokeObjectURL(picked.url); setPicked(null); };

  const choose = async (file: File) => {
    setErr(''); setReading(true);
    try {
      const song = await decodeSong(file);
      // Start a little in by default: past the quiet opening of most songs.
      const len = Math.min(MAX_CLIP_SECONDS, song.duration);
      const start = song.duration > len + 20 ? 20 : 0;
      setPicked({ file, url: URL.createObjectURL(file), song, name: songTitle(file.name), start, end: Math.round((start + len) * 10) / 10 });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setReading(false);
    }
  };
  const save = useMutation({
    mutationFn: async (p: Picked) => api.uploadSong(inv.id, await makeClip(p.song, p.start, p.end), p.name),
    onSuccess: (updated) => { onSaved(updated); close(); },
  });
  const remove = useMutation({ mutationFn: () => api.deleteSong(inv.id), onSuccess: onSaved });

  return (
    <div>
      {picked ? (
        <ClipChooser picked={picked} saving={save.isPending} error={save.isError ? save.error.message : ''}
          onChange={(p) => setPicked(p)} onSave={() => save.mutate(picked)} onCancel={close} />
      ) : inv.song ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-3">
          <SongPlayer url={inv.song.url} label={inv.song.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{inv.song.name}</p>
            <p className="text-xs text-muted">{Math.round(inv.song.seconds)}-second part, plays in a loop</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" disabled={reading || remove.isPending} onClick={() => input.current?.click()}>
            {reading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Change
          </button>
          <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" disabled={remove.isPending} onClick={() => remove.mutate()} aria-label="Remove the song">
            {remove.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-outline" disabled={reading} onClick={() => input.current?.click()}>
          {reading ? <><Loader2 className="h-4 w-4 animate-spin" /> Opening the song…</> : <><Upload className="h-4 w-4" /> Choose a song from your phone</>}
        </button>
      )}
      {(err || remove.isError) && <p className="mt-2 text-sm text-red-700" role="alert">{err || remove.error?.message}</p>}
      {!picked && (
        <p className="mt-3 text-xs text-muted">
          MP3 or M4A. On iPhone, choose a song saved in the Files app (songs from Apple Music can’t be used).
          Please use a song you have the right to share; popular film songs may be muted if you post the video on Instagram.
        </p>
      )}
      <input ref={input} type="file" accept="audio/*,.mp3,.m4a,.aac,.wav" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) choose(f); e.target.value = ''; }} />
    </div>
  );
}

/** Pick the part of the song (its start and end), hear it loop, and save it. */
function ClipChooser({ picked, saving, error, onChange, onSave, onCancel }: {
  picked: Picked; saving: boolean; error: string;
  onChange: (p: Picked) => void; onSave: () => void; onCancel: () => void;
}) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const { start, end } = picked;

  useEffect(() => () => audio.current?.pause(), []);
  // Listening loops the chosen part, as it will in the video.
  useEffect(() => {
    if (!playing) return;
    const a = audio.current!;
    const id = setInterval(() => {
      if (a.currentTime >= end || a.currentTime < start - 0.5) a.currentTime = start;
      setPos(a.currentTime);
    }, 50);
    return () => clearInterval(id);
  }, [playing, start, end]);

  const stop = () => { audio.current?.pause(); setPlaying(false); };
  const listen = () => {
    if (playing) { stop(); return; }
    audio.current ??= new Audio(picked.url);
    audio.current.currentTime = start;
    audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  // Moving an end restarts the loop from the new start, so they hear the change.
  const set = (s: number, e: number) => {
    onChange({ ...picked, start: s, end: e });
    if (playing && audio.current) audio.current.currentTime = s;
  };

  return (
    <div className="rounded-xl border-2 border-gold bg-white p-4">
      <label htmlFor="song-name" className="label">Song</label>
      <input id="song-name" className="input" value={picked.name} maxLength={80} onChange={(e) => onChange({ ...picked, name: e.target.value })} />

      <p className="mt-4 text-sm font-semibold text-ink">Choose the part to use</p>
      <p className="text-xs text-muted">
        Drag the two handles to where the part starts and ends ({MIN_CLIP_SECONDS} to {MAX_CLIP_SECONDS} seconds), or drag the middle to move it.
        Only this part is used, and it plays in a loop through your video.
      </p>
      <PartBar duration={picked.song.duration} start={start} end={end} playhead={playing ? pos : null} disabled={saving} onChange={set} />
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm text-ink tabular-nums">
        <span>{mmss(start)} – {mmss(end)} <span className="text-muted">of {mmss(picked.song.duration)}</span></span>
        <span className="font-semibold">{Math.round(end - start)} seconds</span>
      </p>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline" disabled={saving} onClick={listen}>
          {playing ? <><Pause className="h-4 w-4" /> Stop</> : <><Play className="h-4 w-4" /> Listen</>}
        </button>
        <button type="button" className="btn btn-primary" disabled={saving || !picked.name.trim()} onClick={() => { stop(); onSave(); }}>
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Music className="h-4 w-4" /> Use this part</>}
        </button>
        <button type="button" className="btn btn-ghost" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/**
 * The whole song as a bar with the chosen part on it: a handle at each end,
 * and the part itself can be dragged along. Handles work with arrow keys too
 * (half a second; Page Up/Down for five).
 */
function PartBar({ duration, start, end, playhead, disabled, onChange }: {
  duration: number; start: number; end: number; playhead: number | null; disabled: boolean;
  onChange: (start: number, end: number) => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ what: 'start' | 'end' | 'part'; grab: number; start: number; end: number } | null>(null);
  const minLen = Math.min(MIN_CLIP_SECONDS, duration), maxLen = Math.min(MAX_CLIP_SECONDS, duration);
  const round = (x: number) => Math.round(x * 10) / 10;
  const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

  const moveStart = (s: number, e = end) => onChange(round(clamp(s, Math.max(0, e - maxLen), e - minLen)), e);
  const moveEnd = (e: number, s = start) => onChange(s, round(clamp(e, s + minLen, Math.min(duration, s + maxLen))));
  const movePart = (s: number, len: number) => { const ns = round(clamp(s, 0, duration - len)); onChange(ns, round(ns + len)); };

  const timeAt = (clientX: number) => {
    const r = bar.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / r.width) * duration, 0, duration);
  };
  // Which piece was grabbed comes from its data-part.
  const down = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;
    e.preventDefault(); e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { what: e.currentTarget.dataset.part as 'start' | 'end' | 'part', grab: timeAt(e.clientX), start, end };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const t = timeAt(e.clientX);
    if (d.what === 'start') moveStart(t, d.end);
    else if (d.what === 'end') moveEnd(t, d.start);
    else movePart(d.start + (t - d.grab), d.end - d.start);
  };
  const up = () => { drag.current = null; };
  const keys = (which: 'start' | 'end') => (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -0.5, ArrowDown: -0.5, ArrowRight: 0.5, ArrowUp: 0.5, PageDown: -5, PageUp: 5 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    if (which === 'start') moveStart(start + step); else moveEnd(end + step);
  };
  const pct = (x: number) => `${(x / duration) * 100}%`;
  const handle = (which: 'start' | 'end', at: number) => (
    <div role="slider" tabIndex={disabled ? -1 : 0} aria-label={which === 'start' ? 'Start of the part' : 'End of the part'}
      aria-valuemin={0} aria-valuemax={Math.floor(duration)} aria-valuenow={Math.round(at)} aria-valuetext={mmss(at)} aria-disabled={disabled}
      data-part={which} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys(which)}
      className="absolute top-1/2 z-10 grid h-11 w-8 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-maroon"
      style={{ left: pct(at) }}>
      <span className="h-9 w-3 rounded-full border-2 border-white bg-maroon shadow" />
    </div>
  );

  return (
    <div className="relative mt-4 mb-1 px-4">
      <div ref={bar} className="relative h-11">
        {/* The whole song */}
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-cream" />
        {/* The chosen part: drag it to move it */}
        <div data-part="part" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true"
          className={`absolute top-1/2 h-7 -translate-y-1/2 touch-none rounded-md border-2 border-gold bg-gold/40 ${disabled ? '' : 'cursor-grab active:cursor-grabbing'}`}
          style={{ left: pct(start), width: pct(end - start) }} />
        {playhead !== null && <div className="pointer-events-none absolute top-1 bottom-1 w-0.5 bg-maroon" style={{ left: pct(playhead) }} aria-hidden="true" />}
        {handle('start', start)}
        {handle('end', end)}
      </div>
    </div>
  );
}

/** A round play/pause button for the saved clip. */
function SongPlayer({ url, label }: { url: string; label: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => audio.current?.pause(), [url]);
  const toggle = () => {
    if (playing) { audio.current?.pause(); setPlaying(false); return; }
    if (!audio.current || audio.current.dataset.src !== url) {
      audio.current?.pause();
      audio.current = Object.assign(new Audio(url), { onended: () => setPlaying(false) });
      audio.current.dataset.src = url;
    }
    audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  return (
    <button type="button" onClick={toggle} aria-label={playing ? `Pause ${label}` : `Play ${label}`}
      className="grid h-11 w-11 flex-none place-items-center rounded-full bg-maroon text-white transition hover:bg-maroon-600">
      {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
    </button>
  );
}
