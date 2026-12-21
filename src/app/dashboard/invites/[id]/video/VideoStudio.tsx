'use client';

/*
 * Video invite: the couple adds their photos, picks music, watches the
 * preview, and makes an MP4 to send on WhatsApp or post as their Status.
 * The video is made in their browser (lib/video/export.ts); free invites get
 * a watermarked sample, Premium the full video.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clapperboard, Download, ImagePlus, Loader2, Music, Pause, Play, RotateCcw, Share2, Trash2, X } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { getTemplate } from '@/lib/themes';
import { guestTextFor, traditionOf } from '@/lib/i18n/guest';
import { getLanguage, scriptProps } from '@/lib/templates/languages';
import { formatTime } from '@/lib/format';
import { sharePath } from '@/lib/links';
import { musicUrl, trackFor, TRACKS } from '@/lib/music';
import { drawVideoFrame, VIDEO_H, VIDEO_SECONDS, VIDEO_W, type VideoFonts, type VideoInput } from '@/lib/video/scene';
import { loadPhoto, shrinkPhoto } from '@/lib/video/photo';
import { UpgradeButton, useCanShare, usePlan } from '@/components/premium/Upgrade';
import { rupees } from '@/lib/payments/plan';
import { useEditorStore } from '@/stores/editor-store';
import type { InviteData } from '@/lib/types';

const noSubscribe = () => () => {};
const useOrigin = () => useSyncExternalStore(noSubscribe, () => window.location.origin, () => '');
type Photos = VideoInput['photos'];
type Which = 'groom' | 'bride';

/** Everything the scene draws, from the saved invite. */
function videoInput(inv: InviteData, origin: string, fonts: VideoFonts, photos: Photos, sample: boolean): VideoInput {
  const design = getTemplate(inv.theme);
  const t = guestTextFor(inv, design);
  const [y, m, d] = inv.weddingDate.split('-').map(Number);
  const weekday = t.days[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return {
    partner1: inv.partner1, partner2: inv.partner2, blessing: inv.blessing,
    invited: getLanguage(t.lang).invited,
    weekday, day: d, month: t.months[m - 1], year: y,
    time: inv.weddingTime ? formatTime(inv.weddingTime) : '',
    place: [inv.venue, inv.city].filter(Boolean).join(', '),
    celebrations: t.celebrations,
    closing: inv.rsvpEnabled !== false ? t.willYouJoin : t.f.withBlessings,
    and: t.weds,
    events: inv.events.map((e) => ({ name: e.name, when: [t.shortDate(e.date), e.time ? formatTime(e.time) : ''].filter(Boolean).join(' · ') })),
    link: `${origin}${sharePath(inv)}`.replace(/^https?:\/\//, ''),
    colors: design.colors, photos, fonts, sample,
  };
}

export function VideoStudio({ id }: { id: string }) {
  const qc = useQueryClient();
  const origin = useOrigin();
  const plan = usePlan();
  const { data: inv, isPending, isError, error } = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const shareable = useCanShare(inv);
  const sample = shareable === false;

  // Fonts: read the families the page uses, then make sure they're loaded.
  const fontRefs = useRef<Record<keyof VideoFonts, HTMLSpanElement | null>>({ script: null, display: null, body: null, blessing: null, lang: null });
  const [fonts, setFonts] = useState<VideoFonts | null>(null);
  const design = inv ? getTemplate(inv.theme) : null;
  const t = inv && design ? guestTextFor(inv, design) : null;
  const langNative = t ? getLanguage(t.lang).native : '';
  useEffect(() => {
    if (!inv || !t) return;
    let alive = true;
    const read = (k: keyof VideoFonts, fallback: string) => (fontRefs.current[k] ? getComputedStyle(fontRefs.current[k]!).fontFamily : fallback);
    const f: VideoFonts = { script: read('script', 'cursive'), display: read('display', 'serif'), body: read('body', 'sans-serif'), blessing: read('blessing', 'serif'), lang: read('lang', 'serif') };
    const sampleText = `${inv.partner1}${inv.partner2}${t.celebrations}${t.willYouJoin}${getLanguage(t.lang).invited}${t.months.join('')}${t.days.join('')}`;
    Promise.all([
      document.fonts.load(`96px ${f.script}`, sampleText), document.fonts.load(`600 60px ${f.display}`, sampleText),
      document.fonts.load(`italic 40px ${f.display}`, 'Aa'), document.fonts.load(`600 30px ${f.body}`, sampleText),
      document.fonts.load(`50px ${f.blessing}`, inv.blessing || 'Aa'), document.fonts.load(`40px ${f.lang}`, sampleText),
    ]).catch(() => {}).then(() => alive && setFonts(f));
    return () => { alive = false; };
  }, [inv, t]);

  // Photos as bitmaps for drawing (re-loaded when one changes).
  const [photos, setPhotos] = useState<Photos>({});
  const photoKey = `${inv?.photos.groom}|${inv?.photos.bride}`;
  useEffect(() => {
    if (!inv) return;
    let alive = true;
    Promise.all([loadPhoto(inv.photos.groom), loadPhoto(inv.photos.bride)]).then(([groom, bride]) => alive && setPhotos({ groom, bride }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when a photo URL changes
  }, [photoKey]);

  const input = useMemo(() => (inv && fonts ? videoInput(inv, origin, fonts, photos, sample) : null), [inv, fonts, photos, origin, sample]);
  const track = inv && design ? trackFor(inv.music, traditionOf(inv, design)) : null;

  if (isPending) return <div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-800" role="alert">{error.message}</p></div>;

  const blessingFont = scriptProps(inv.blessing).className || 'font-display';
  const langFont = scriptProps(langNative, t?.lang).className || 'font-display';

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><Clapperboard className="h-7 w-7 text-gold" /> Video invite</h1>
      <p className="mt-1 max-w-2xl text-muted">A {VIDEO_SECONDS}-second video of your invite, with your photos and music, to send on WhatsApp or post as your Status. Changes you make to your invite show up here.</p>
      {sample && plan && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-gold bg-[#fff8e8] p-4">
          <p className="min-w-0 flex-1 text-sm text-ink/85">Free invites get a <b>sample</b> with a watermark. Publish with Premium for the full video, without the watermark.</p>
          <UpgradeButton inviteId={id} className="btn btn-primary btn-sm">Publish · {rupees(plan.price)}</UpgradeButton>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* A new track starts a fresh preview (and stops the old music). */}
        <Preview key={track?.id ?? 'none'} input={input} music={track ? musicUrl(track.id) : null} />
        <div className="space-y-5">
          <PhotosStep inv={inv} onSaved={(updated) => { qc.setQueryData(queryKeys.invite(id), updated); useEditorStore.getState().patchSaved({ photos: updated.photos }); }} />
          <MusicStep inv={inv} current={track?.id ?? 'none'} onSaved={(updated) => { qc.setQueryData(queryKeys.invite(id), updated); useEditorStore.getState().patchSaved({ music: updated.music }); }} />
          <ExportStep inv={inv} input={input} music={track ? musicUrl(track.id) : null} sample={sample} />
        </div>
      </div>

      {/* Font probes: the video uses the same fonts as the invite. */}
      <div aria-hidden="true" className="pointer-events-none absolute h-0 overflow-hidden opacity-0">
        <span ref={(el) => { fontRefs.current.script = el; }} className="font-script">a</span>
        <span ref={(el) => { fontRefs.current.display = el; }} className="font-display">a</span>
        <span ref={(el) => { fontRefs.current.body = el; }} className="font-sans">a</span>
        <span ref={(el) => { fontRefs.current.blessing = el; }} className={blessingFont}>a</span>
        <span ref={(el) => { fontRefs.current.lang = el; }} className={langFont}>a</span>
      </div>
    </div>
  );
}

/** The canvas preview, with music, play/pause and a scrubber. */
function Preview({ input, music }: { input: VideoInput | null; music: string | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [time, setTime] = useState(6.5); // starts on the couple, the most telling frame
  const [playing, setPlaying] = useState(false);
  const clock = useRef<{ start: number; from: number } | null>(null);

  const draw = useCallback((at: number) => {
    const g = canvas.current?.getContext('2d');
    if (g && input) drawVideoFrame(g, input, at);
  }, [input]);
  useEffect(() => { if (!playing) draw(time); }, [draw, time, playing]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const a = audio.current;
    const tick = () => {
      const c = clock.current!;
      const at = a && music && !a.paused ? a.currentTime : c.from + (performance.now() - c.start) / 1000;
      if (at >= VIDEO_SECONDS) { setPlaying(false); setTime(VIDEO_SECONDS); return; }
      if (a) a.volume = Math.min(1, at / 0.6, (VIDEO_SECONDS - at) / 2);
      draw(at); setTime(at);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, draw, music]);

  const play = () => {
    const from = time >= VIDEO_SECONDS - 0.05 ? 0 : time;
    clock.current = { start: performance.now(), from };
    if (music) {
      if (!audio.current || audio.current.dataset.src !== music) {
        audio.current?.pause();
        audio.current = new Audio(music); audio.current.dataset.src = music; audio.current.loop = true;
      }
      audio.current.currentTime = from;
      audio.current.play().catch(() => {});
    }
    setPlaying(true);
  };
  const pause = () => { audio.current?.pause(); setPlaying(false); };
  useEffect(() => () => audio.current?.pause(), []);

  return (
    <section aria-label="Video preview" className="lg:sticky lg:top-24 lg:self-start">
      <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-3xl border border-line bg-ink shadow-2xl" style={{ aspectRatio: `${VIDEO_W} / ${VIDEO_H}` }}>
        <canvas ref={canvas} width={VIDEO_W} height={VIDEO_H} className="h-full w-full" />
        {!input && <div className="absolute inset-0 grid place-items-center text-sm text-cream/80"><Loader2 className="h-6 w-6 animate-spin" /></div>}
        {input && !playing && (
          <button type="button" onClick={play} aria-label="Play preview" className="absolute inset-0 grid place-items-center bg-black/10 transition hover:bg-black/20">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-maroon shadow-lg"><Play className="ml-1 h-7 w-7" /></span>
          </button>
        )}
      </div>
      <div className="mx-auto mt-3 flex max-w-[340px] items-center gap-3">
        <button type="button" className="btn btn-outline btn-sm px-2.5" disabled={!input} onClick={playing ? pause : play} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <input type="range" min={0} max={VIDEO_SECONDS} step={0.1} value={time} aria-label="Position in the video" className="min-w-0 flex-1 accent-maroon"
          onChange={(e) => { pause(); setTime(Number(e.target.value)); }} />
        <span className="w-10 text-right text-xs text-muted tabular-nums">0:{String(Math.floor(time)).padStart(2, '0')}</span>
      </div>
    </section>
  );
}

function Step({ n, title, children, hint }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6" aria-labelledby={`vs-${n}`}>
      <h2 id={`vs-${n}`} className="flex items-center gap-2.5 font-display text-2xl font-semibold text-maroon-900">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-maroon text-sm font-semibold text-white">{n}</span> {title}
      </h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function PhotosStep({ inv, onSaved }: { inv: InviteData; onSaved: (inv: InviteData) => void }) {
  return (
    <Step n={1} title="Your photos" hint="Optional. They appear in round frames as your names are revealed. Only you can see them here; they’re used only in your video.">
      <div className="grid grid-cols-2 gap-4">
        <PhotoSlot inv={inv} which="groom" name={inv.partner1} onSaved={onSaved} />
        <PhotoSlot inv={inv} which="bride" name={inv.partner2} onSaved={onSaved} />
      </div>
    </Step>
  );
}

function PhotoSlot({ inv, which, name, onSaved }: { inv: InviteData; which: Which; name: string; onSaved: (inv: InviteData) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const url = inv.photos[which];
  const upload = useMutation({
    mutationFn: async (file: File) => api.uploadPhoto(inv.id, which, await shrinkPhoto(file)),
    onSuccess: onSaved,
  });
  const remove = useMutation({ mutationFn: () => api.deletePhoto(inv.id, which), onSuccess: onSaved });
  const busy = upload.isPending || remove.isPending;
  return (
    <div className="flex flex-col items-center text-center">
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label={`${url ? 'Change' : 'Add'} ${name}’s photo`}
        className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-dashed border-gold bg-cream text-maroon transition hover:border-maroon sm:h-32 sm:w-32">
        {/* eslint-disable-next-line @next/next/no-img-element -- private, owner-only image */}
        {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-8 w-8" />}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin" /></span>}
      </button>
      <p className="mt-2 font-semibold">{name}</p>
      <div className="mt-1 flex gap-1">
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => input.current?.click()}>{url ? 'Change' : 'Add photo'}</button>
        {url && <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" disabled={busy} onClick={() => remove.mutate()} aria-label={`Remove ${name}’s photo`}><Trash2 className="h-4 w-4" /></button>}
      </div>
      {(upload.isError || remove.isError) && <p className="mt-1 text-xs text-red-700" role="alert">{(upload.error ?? remove.error)?.message}</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f); e.target.value = ''; }} />
    </div>
  );
}

function MusicStep({ inv, current, onSaved }: { inv: InviteData; current: string; onSaved: (inv: InviteData) => void }) {
  const save = useMutation({ mutationFn: (music: string) => api.updateInvite(inv.id, { music }), onSuccess: onSaved });
  const options = [...TRACKS.map((t) => ({ id: t.id, name: t.name, note: t.note })), { id: 'none', name: 'No music', note: 'A silent video' }];
  return (
    <Step n={2} title="Music" hint="Original music made for Nimantran, free to post anywhere. Your animated invite page plays the same track.">
      <div role="radiogroup" aria-label="Music" className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const on = current === o.id;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} disabled={save.isPending} onClick={() => !on && save.mutate(o.id)}
              className={`flex items-start gap-3 rounded-xl border-2 bg-white p-3 text-left transition hover:border-gold ${on ? 'border-maroon' : 'border-line'}`}>
              <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border-2 ${on ? 'border-maroon bg-maroon text-white' : 'border-line'}`}>{on && <Check className="h-3 w-3" />}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-semibold text-ink">{o.id !== 'none' && <Music className="h-3.5 w-3.5 text-gold" />}{o.name}</span>
                <span className="block text-xs text-muted">{o.note}</span>
              </span>
            </button>
          );
        })}
      </div>
      {save.isError && <p className="mt-2 text-sm text-red-700" role="alert">{save.error.message}</p>}
    </Step>
  );
}

type Made = { url: string; blob: Blob };

function ExportStep({ inv, input, music, sample }: { inv: InviteData; input: VideoInput | null; music: string | null; sample: boolean }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [made, setMade] = useState<Made | null>(null);
  const [err, setErr] = useState('');
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => { if (made) URL.revokeObjectURL(made.url); }, [made]);
  const fileName = `${`${inv.partner1}-${inv.partner2}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'our'}-wedding-invite.mp4`;

  const create = async () => {
    if (!input) return;
    setErr(''); setMade(null); setProgress(0);
    abort.current = new AbortController();
    try {
      const { exportVideo } = await import('@/lib/video/export');
      const blob = await exportVideo(input, music, setProgress, abort.current.signal);
      setMade({ url: URL.createObjectURL(blob), blob });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setErr((e as Error).message || 'Could not make the video. Please try again.');
    } finally {
      setProgress(null);
    }
  };
  const file = made ? new File([made.blob], fileName, { type: 'video/mp4' }) : null;
  const canShareFile = !!file && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file] });

  return (
    <Step n={3} title="Make your video" hint="It’s made on this device in about half a minute. Keep this page open while it’s being made.">
      {progress !== null ? (
        <div role="status" aria-live="polite">
          <div className="flex items-center justify-between text-sm"><span className="font-semibold">Making your video…</span><span className="tabular-nums text-muted">{Math.round(progress * 100)}%</span></div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-maroon transition-[width]" style={{ width: `${Math.max(3, progress * 100)}%` }} /></div>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => abort.current?.abort()}><X className="h-4 w-4" /> Cancel</button>
        </div>
      ) : made ? (
        <div className="grid gap-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-start">
          <video src={made.url} controls playsInline className="w-full rounded-xl border border-line bg-ink" style={{ aspectRatio: `${VIDEO_W} / ${VIDEO_H}` }} />
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-green-800"><Check className="mr-1 inline h-4 w-4" />Your video is ready{sample ? ' (sample)' : ''}.</p>
            {canShareFile && (
              <button type="button" className="btn bg-[#25D366] text-white" onClick={() => navigator.share({ files: [file!], title: `${inv.partner1} & ${inv.partner2}` }).catch(() => {})}>
                <Share2 className="h-4 w-4" /> Share on WhatsApp
              </button>
            )}
            <a href={made.url} download={fileName} className="btn btn-outline"><Download className="h-4 w-4" /> Download video</a>
            <button type="button" className="btn btn-ghost btn-sm self-start" onClick={create}><RotateCcw className="h-4 w-4" /> Make it again</button>
            <p className="text-xs text-muted">Changed something? Make it again to include it.</p>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-primary" disabled={!input} onClick={create}>
          <Clapperboard className="h-4 w-4" /> {sample ? 'Make a sample video' : 'Make my video'}
        </button>
      )}
      {err && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err}</p>}
    </Step>
  );
}
