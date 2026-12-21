'use client';

/*
 * The couple's song, from their phone: choose a file, pick where it starts
 * (most songs open slowly), listen, and save a 28-second clip. The same clip
 * plays in the video invite and on the animated invite page.
 */
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, Music, Pause, Play, Trash2, Upload } from 'lucide-react';
import { api } from '@/lib/api-client';
import { CLIP_SECONDS, decodeSong, makeClip, mmss, songTitle } from '@/lib/video/song';
import type { InviteData } from '@/lib/types';

type Picked = { file: File; url: string; song: AudioBuffer; name: string; start: number };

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
      const start = song.duration > CLIP_SECONDS + 20 ? Math.min(20, song.duration - CLIP_SECONDS) : 0;
      setPicked({ file, url: URL.createObjectURL(file), song, name: songTitle(file.name), start });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setReading(false);
    }
  };
  const save = useMutation({
    mutationFn: async (p: Picked) => api.uploadSong(inv.id, await makeClip(p.song, p.start), p.name),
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
            <p className="text-xs text-muted">{CLIP_SECONDS}-second clip</p>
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

/** Pick where the clip starts, listen to it, and save it. */
function ClipChooser({ picked, saving, error, onChange, onSave, onCancel }: {
  picked: Picked; saving: boolean; error: string;
  onChange: (p: Picked) => void; onSave: () => void; onCancel: () => void;
}) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const max = Math.max(0, picked.song.duration - CLIP_SECONDS);
  const end = Math.min(picked.song.duration, picked.start + CLIP_SECONDS);

  useEffect(() => () => audio.current?.pause(), []);
  useEffect(() => {
    if (!playing) return;
    const a = audio.current!;
    const tick = () => {
      setPos(a.currentTime);
      if (a.currentTime >= end) { a.pause(); setPlaying(false); }
    };
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [playing, end]);

  const listen = () => {
    if (playing) { audio.current?.pause(); setPlaying(false); return; }
    audio.current ??= new Audio(picked.url);
    audio.current.currentTime = picked.start;
    audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const move = (start: number) => {
    audio.current?.pause(); setPlaying(false);
    onChange({ ...picked, start });
  };

  return (
    <div className="rounded-xl border-2 border-gold bg-white p-4">
      <label htmlFor="song-name" className="label">Song</label>
      <input id="song-name" className="input" value={picked.name} maxLength={80} onChange={(e) => onChange({ ...picked, name: e.target.value })} />

      <p className="mt-4 text-sm font-semibold text-ink">Choose the part to use</p>
      <p className="text-xs text-muted">Slide to where you’d like it to start. {CLIP_SECONDS} seconds play from there, fading in and out.</p>
      {/* The whole song as a bar, with the chosen part highlighted. */}
      <div className="relative mt-3 h-3 rounded-full bg-cream" aria-hidden="true">
        <div className="absolute inset-y-0 rounded-full bg-gold/70" style={{ left: `${(picked.start / picked.song.duration) * 100}%`, width: `${((end - picked.start) / picked.song.duration) * 100}%` }} />
        {playing && <div className="absolute inset-y-[-3px] w-0.5 bg-maroon" style={{ left: `${(pos / picked.song.duration) * 100}%` }} />}
      </div>
      {/* Same scale as the bar above (the whole song), so the knob sits where the clip starts; it stops a clip-length before the end. */}
      <input type="range" min={0} max={Math.floor(picked.song.duration)} step={1} value={picked.start} disabled={max === 0 || saving} aria-label="Where the song starts"
        aria-valuetext={`Starts at ${mmss(picked.start)}`}
        onChange={(e) => move(Math.min(max, Number(e.target.value)))} className="mt-2 w-full accent-maroon" />
      <p className="text-sm text-ink tabular-nums">{mmss(picked.start)} – {mmss(end)} <span className="text-muted">of {mmss(picked.song.duration)}</span></p>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-outline" disabled={saving} onClick={listen}>
          {playing ? <><Pause className="h-4 w-4" /> Stop</> : <><Play className="h-4 w-4" /> Listen</>}
        </button>
        <button type="button" className="btn btn-primary" disabled={saving || !picked.name.trim()} onClick={() => { audio.current?.pause(); setPlaying(false); onSave(); }}>
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Music className="h-4 w-4" /> Use this part</>}
        </button>
        <button type="button" className="btn btn-ghost" disabled={saving} onClick={onCancel}>Cancel</button>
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
