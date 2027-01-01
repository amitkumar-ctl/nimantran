'use client';
import { calmOccasion, namesOf, occasionOf } from '@/lib/occasions';

/*
 * Video invite: the couple adds their photos, picks music, watches the
 * preview, and makes an MP4 to send on WhatsApp or post as their Status.
 * The video is made in their browser (lib/video/export.ts). Without a package
 * they watch the preview here; any package lets them make the MP4 (Plus and
 * Complete without our mark).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Clapperboard, Compass, Crop, Download, ImagePlus, Loader2, Pause, Play, RotateCcw, Share2, Trash2, X } from 'lucide-react';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { VIDEO_TOUR } from '@/components/tour/tours';
import { api, queryKeys } from '@/lib/api-client';
import { SongPicker } from '@/components/video/SongPicker';
import { useSearchParams } from 'next/navigation';
import { PageLink } from '@/components/ui/PageLink';
import { Copy, Link2, Palette, Sparkles } from 'lucide-react';
import { guestTextFor } from '@/lib/i18n/guest';
import { sharePath } from '@/lib/links';
import { getTemplate } from '@/lib/themes';
import { paintingOf } from '@/lib/templates/paintings';
import { useVideoInput } from '@/components/video/useVideoInput';
import { MAX_CLIP_SECONDS } from '@/lib/video/song';
import { drawVideoFrame, paintedReady, VIDEO_H, VIDEO_SECONDS, VIDEO_W, videoCoverAt, videoSeconds, type VideoInput } from '@/lib/video/scene';
import { shrinkPhoto } from '@/lib/video/photo';
import { loadVideo, saveVideo, videoKey } from '@/lib/video/saved';
import { startingPrice, UpgradeButton, useCanShare, useFeatures, usePlan } from '@/components/premium/Upgrade';
import { rupees } from '@/lib/payments/plan';
import { useEditorStore } from '@/stores/editor-store';
import type { InviteData, PhotoCrop } from '@/lib/types';
import { cropStyle, PhotoCropper } from '@/components/video/PhotoCropper';

type Which = 'groom' | 'bride';

export function VideoStudio({ id }: { id: string }) {
  const qc = useQueryClient();
  const plan = usePlan();
  const { data: inv, isPending, isError, error } = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const shareable = useCanShare(inv);
  const sample = shareable === false;
  // A painted design is the video's scene itself, so there are no photos to add.
  const painted = !!inv && !!paintingOf(getTemplate(inv.theme).layout);

  const has = useFeatures(inv);
  // The preview is never stamped; without a package there's just no MP4 to make.
  const { input, probes } = useVideoInput(inv, false, 720, !!has?.noBrand);
  // Back to where the couple came from.
  const from = useSearchParams().get('from');
  const back = from === 'share' ? { href: `/dashboard/invites/${id}/share`, label: 'Back to Share' }
    : from === 'edit' ? { href: `/dashboard/invites/${id}/edit`, label: 'Back to editing' }
    : { href: `/dashboard/invites/${id}`, label: 'Back to My invite' };
  const music = inv?.song?.url ?? null;

  if (isPending) return <div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-800" role="alert">{error.message}</p></div>;

  return (
    <div className="container-page py-8 sm:py-10">
      <GuidedTour id="video" steps={VIDEO_TOUR} />
      <div className="mb-3 flex items-center justify-between gap-2">
        <PageLink href={back.href} className="btn btn-ghost btn-sm -ml-2"><ArrowLeft className="h-4 w-4" /> {back.label}</PageLink>
        <TourButton id="video"><Compass className="h-4 w-4" /> Tour</TourButton>
      </div>
      <header className="relative overflow-hidden rounded-3xl border border-gold/40 bg-[radial-gradient(120%_120%_at_0%_0%,#5a1220_0%,#2c0710_55%,#1a050b_100%)] px-5 py-6 text-cream sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-10 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gold-200">
          <Sparkles className="h-3.5 w-3.5" /> Nimantran special
        </p>
        <h1 className="relative mt-2 flex items-center gap-2.5 font-display text-4xl font-semibold text-gold-200 sm:text-5xl"><Clapperboard className="h-8 w-8" /> Video invite</h1>
        <p className="relative mt-2 max-w-2xl text-cream/80">
          Your invite as a short film: it opens with the design you chose, then your photos, your song and every function in its own decorated scene with its date, time and place, ready for WhatsApp Status and chats. Changes you make to your invite show up here.
        </p>
      </header>
      {sample && plan && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-gold bg-[#fff8e8] p-4">
          <p className="min-w-0 flex-1 text-sm text-ink/85">Watch your video right here. To make the video file to send on WhatsApp, choose a package: every package includes it, and Plus and Complete also remove the getnimantran.com mark.</p>
          <UpgradeButton inviteId={id} className="btn btn-primary btn-sm">Publish · from {rupees(startingPrice(plan, inv.occasion))}</UpgradeButton>
        </div>
      )}

      {/* minmax(0,…) columns: long text inside (like the invite link) can never widen the page. */}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* A new song starts a fresh preview (and stops the old one). */}
        {/* The preview and its design row stay in view together while the steps scroll (computers). */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Preview key={music ?? 'none'} input={input} music={music} />
          {/* The video is made from the invite itself, so its look comes from the invite's design. */}
          <p data-tour="vs-design" className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm">
            <span className="min-w-0 text-ink/80">Design: <b className="text-ink">{getTemplate(inv.theme).name}</b></span>
            <PageLink href={`/dashboard/invites/${id}/edit?from=video#design`} className="inline-flex items-center gap-1.5 font-semibold text-maroon underline underline-offset-2">
              <Palette className="h-4 w-4" /> Change design
            </PageLink>
          </p>
        </div>
        <div className="space-y-5">
          {/* A painted design is its own picture: the couple's photos aren't part of its video. */}
          {!painted && <PhotosStep inv={inv} onSaved={(updated) => { qc.setQueryData(queryKeys.invite(id), updated); useEditorStore.getState().patchSaved({ photos: updated.photos }); }} />}
          {!calmOccasion(occasionOf(inv)) && <Step n={painted ? 1 : 2} tour={2} title="Music" hint={`Optional. A song from your phone; you choose the part to use (up to ${MAX_CLIP_SECONDS} seconds), and it plays in a loop through the video. It also plays when guests open your animated invite.`}>
            <SongPicker inv={inv} onSaved={(updated) => { qc.setQueryData(queryKeys.invite(id), updated); useEditorStore.getState().patchSaved({ song: updated.song }); }} />
          </Step>}
          <ExportStep inv={inv} input={input} music={music} sample={sample} n={1 + (painted ? 0 : 1) + (calmOccasion(occasionOf(inv)) ? 0 : 1)} />
        </div>
      </div>

      {probes}
    </div>
  );
}

/** The canvas preview, with music, play/pause and a scrubber. */
/** Where in the looping song part the video's moment `at` falls. */
const partAt = (a: HTMLAudioElement, at: number) => (a.duration > 0 ? at % a.duration : at);

/** The frame the preview shows before it's played: the couple's photos and names. */
const COVER_AT = 6.5;

function Preview({ input, music }: { input: VideoInput | null; music: string | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [time, setTime] = useState(0);
  // Until it's played or moved, the preview shows the couple as its cover (the most telling frame); it plays from the start.
  const [cover, setCover] = useState(true);
  const [playing, setPlaying] = useState(false);
  const clock = useRef<{ start: number; from: number } | null>(null);
  // Longer with more functions: each gets its own moment.
  const SECONDS = input ? videoSeconds(input) : VIDEO_SECONDS;

  const draw = useCallback((at: number) => {
    const g = canvas.current?.getContext('2d');
    if (g && input) drawVideoFrame(g, input, at);
  }, [input]);
  useEffect(() => {
    if (playing) return;
    const at = cover ? (input ? videoCoverAt(input, COVER_AT) : COVER_AT) : time;
    draw(at);
    // A painted design's picture may still be on its way: draw again once it's here.
    let alive = true;
    if (input?.painted) paintedReady(input).then(() => { if (alive) draw(at); });
    return () => { alive = false; };
  }, [draw, time, playing, cover, input]);

  // The song, held in memory so the preview can start it from any point.
  useEffect(() => {
    if (!music) return;
    let alive = true, url = '';
    fetch(music).then((r) => (r.ok ? r.blob() : null)).then((blob) => {
      if (!alive || !blob) return;
      url = URL.createObjectURL(blob);
      const a = new Audio(url);
      a.preload = 'auto'; a.loop = true;
      audio.current = a;
    }).catch(() => {});
    return () => { alive = false; audio.current?.pause(); audio.current = null; if (url) URL.revokeObjectURL(url); };
  }, [music]);

  // The clock decides where the video is; the song follows it.
  const startAt = (from: number) => {
    clock.current = { start: performance.now(), from };
    const a = audio.current;
    if (a) { a.currentTime = partAt(a, from); a.volume = Math.max(0, Math.min(1, from / 0.6, (SECONDS - from) / 2)); a.play().catch(() => {}); }
  };
  const stop = () => { audio.current?.pause(); setPlaying(false); };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const c = clock.current!;
      const at = c.from + (performance.now() - c.start) / 1000;
      const a = audio.current;
      // The end: the picture and the song stop together.
      if (at >= SECONDS) { a?.pause(); setPlaying(false); setTime(SECONDS); return; }
      if (a) {
        a.volume = Math.max(0, Math.min(1, at / 0.6, (SECONDS - at) / 2));
        // The part loops: keep it where the video is, allowing for the wrap-around.
        const want = partAt(a, at), d = Math.abs(a.currentTime - want);
        if (!a.paused && Math.min(d, (a.duration || Infinity) - d) > 0.3) a.currentTime = want;
      }
      draw(at); setTime(at);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, draw, SECONDS]);

  const play = () => {
    setCover(false);
    startAt(time >= SECONDS - 0.05 ? 0 : time);
    setPlaying(true);
  };
  // Picking a point on the bar: show that moment, and keep playing from there if it was playing.
  const seek = (at: number) => {
    setCover(false);
    setTime(at);
    if (playing) startAt(at);
  };

  return (
    <section aria-label="Video preview" data-tour="vs-preview">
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
        <button type="button" className="btn btn-outline btn-sm px-2.5" disabled={!input} onClick={playing ? stop : play} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <input type="range" min={0} max={SECONDS} step={0.1} value={time} aria-label="Position in the video" className="min-w-0 flex-1 accent-maroon"
          onChange={(e) => seek(Number(e.target.value))} />
        <span className="w-10 text-right text-xs text-muted tabular-nums">{Math.floor(time / 60)}:{String(Math.floor(time % 60)).padStart(2, '0')}</span>
      </div>
      {input && !input.painted && !input.photos.groom && !input.photos.bride && (
        <a href="#vs-1" className="mx-auto mt-3 flex max-w-[340px] items-center gap-3 rounded-2xl border border-dashed border-gold/60 bg-cream/60 px-4 py-3 text-sm text-ink hover:bg-cream">
          <ImagePlus className="h-5 w-5 shrink-0 text-maroon" aria-hidden="true" />
          <span><b className="font-semibold text-maroon">Add your photos</b> to see them in the video, in gold rings as your names are written. Without photos, your names are shown larger instead.</span>
        </a>
      )}
    </section>
  );
}

/** A numbered step. `tour`: its place in the guided tour, which stays the same when a step before it isn't shown. */
function Step({ n, title, children, hint, tour = n }: { n: number; title: string; hint?: string; tour?: number; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6" aria-labelledby={`vs-${n}`} data-tour={`vs-step-${tour}`}>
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
        {/* One name (a birthday): one photo. */}
        {inv.partner2.trim() && <PhotoSlot inv={inv} which="bride" name={inv.partner2} onSaved={onSaved} />}
      </div>
    </Step>
  );
}

function PhotoSlot({ inv, which, name, onSaved }: { inv: InviteData; which: Which; name: string; onSaved: (inv: InviteData) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const photo = inv.photos[which];
  // Choosing a photo opens the cropper; the photo is saved with its crop. "Adjust" re-crops the saved one.
  const [cropping, setCropping] = useState<{ src: string; file?: Blob; initial?: PhotoCrop } | null>(null);
  const [prepErr, setPrepErr] = useState('');
  const close = () => { if (cropping?.file) URL.revokeObjectURL(cropping.src); setCropping(null); };
  const save = useMutation({
    mutationFn: (crop: PhotoCrop) => api.uploadPhoto(inv.id, which, crop, cropping?.file),
    onSuccess: (updated) => { onSaved(updated); close(); },
  });
  const remove = useMutation({ mutationFn: () => api.deletePhoto(inv.id, which), onSuccess: onSaved });
  const choose = async (file: File) => {
    setPrepErr('');
    try {
      const blob = await shrinkPhoto(file, 1600); // enough detail to zoom in on a face
      setCropping({ src: URL.createObjectURL(blob), file: blob });
    } catch (e) {
      setPrepErr((e as Error).message);
    }
  };
  const busy = save.isPending || remove.isPending;
  return (
    <div className="flex flex-col items-center text-center">
      <button type="button" onClick={() => (photo ? setCropping({ src: photo.url, initial: photo.crop }) : input.current?.click())} disabled={busy}
        aria-label={photo ? `Adjust ${name}’s photo` : `Add ${name}’s photo`}
        className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-dashed border-gold bg-cream bg-no-repeat text-maroon transition hover:border-maroon sm:h-32 sm:w-32"
        style={photo ? cropStyle(photo.url, photo.crop) : undefined}>
        {!photo && <ImagePlus className="h-8 w-8" />}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin" /></span>}
      </button>
      <p className="mt-2 font-semibold">{name}</p>
      <div className="mt-1 flex flex-wrap justify-center gap-1">
        {photo ? (
          <>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setCropping({ src: photo.url, initial: photo.crop })}><Crop className="h-3.5 w-3.5" /> Adjust</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => input.current?.click()}>Change</button>
            <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" disabled={busy} onClick={() => remove.mutate()} aria-label={`Remove ${name}’s photo`}><Trash2 className="h-4 w-4" /></button>
          </>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => input.current?.click()}>Add photo</button>
        )}
      </div>
      {(prepErr || remove.isError) && <p className="mt-1 text-xs text-red-700" role="alert">{prepErr || remove.error?.message}</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) choose(f); e.target.value = ''; }} />
      {cropping && (
        <PhotoCropper src={cropping.src} name={name} initial={cropping.initial} busy={save.isPending} error={save.isError ? save.error.message : undefined}
          onCancel={() => { if (!save.isPending) close(); }} onDone={(crop) => save.mutate(crop)} />
      )}
    </div>
  );
}

type Made = { url: string; blob: Blob; key: string; at: number };

const noSubscribe = () => () => {};

function ExportStep({ inv, input, music, sample, n }: { inv: InviteData; input: VideoInput | null; music: string | null; sample: boolean; n: number }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [made, setMade] = useState<Made | null>(null);
  const [err, setErr] = useState('');
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => { if (made) URL.revokeObjectURL(made.url); }, [made]);
  // The last video made on this device, back after a refresh.
  const key = videoKey(inv, false);
  useEffect(() => {
    if (sample) return;
    let alive = true;
    loadVideo(inv.id).then((v) => { if (alive && v) setMade((cur) => cur ?? { ...v, url: URL.createObjectURL(v.blob) }); });
    return () => { alive = false; };
  }, [inv.id, sample]);
  const outdated = !!made && made.key !== key;
  const fileName = `${`${inv.partner1}-${inv.partner2}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'our'}-wedding-invite.mp4`;

  const create = async () => {
    if (!input) return;
    setErr(''); setMade(null); setProgress(0);
    abort.current = new AbortController();
    try {
      const { exportVideo } = await import('@/lib/video/export');
      const blob = await exportVideo(input, music, setProgress, abort.current.signal);
      const video = { blob, key, at: Date.now() };
      setMade({ ...video, url: URL.createObjectURL(blob) });
      saveVideo(inv.id, video);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setErr((e as Error).message || 'Could not make the video. Please try again.');
    } finally {
      setProgress(null);
    }
  };
  const file = made ? new File([made.blob], fileName, { type: 'video/mp4' }) : null;
  const canShareFile = !!file && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file] });

  // A video can't hold a link, so the invite link goes with it as a message in the guests' language.
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => '');
  const t = guestTextFor(inv, getTemplate(inv.theme));
  const link = `${origin}${sharePath(inv)}`;
  const message = `${t.shareMessage(namesOf(inv.partner1, inv.partner2), '').trim()}\n${t.videoLinkLine(inv.rsvpEnabled !== false)}:\n${link}`;
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(message).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1800); };

  return (
    <Step n={n} tour={3} title="Make your video" hint="It’s made on this device in about half a minute. Keep this page open while it’s being made.">
      {sample ? (
        <div className="rounded-xl border border-gold/60 bg-[#fff8e8] p-4">
          <p className="text-sm text-ink/85">The preview shows your whole video. Choose a package for this invite to make the video file and send it.</p>
          <UpgradeButton inviteId={inv.id} className="btn btn-primary mt-3">Choose a package to make your video</UpgradeButton>
        </div>
      ) : progress !== null ? (
        <div role="status" aria-live="polite">
          <div className="flex items-center justify-between text-sm"><span className="font-semibold">Making your video…</span><span className="tabular-nums text-muted">{Math.round(progress * 100)}%</span></div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-maroon transition-[width]" style={{ width: `${Math.max(3, progress * 100)}%` }} /></div>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => abort.current?.abort()}><X className="h-4 w-4" /> Cancel</button>
        </div>
      ) : made ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-start">
          <video src={made.url} controls playsInline className="mx-auto w-full max-w-[220px] rounded-xl border border-line bg-ink sm:max-w-none" style={{ aspectRatio: `${VIDEO_W} / ${VIDEO_H}` }} />
          <div className="flex min-w-0 flex-col gap-2">
            <p className="font-semibold text-green-800"><Check className="mr-1 inline h-4 w-4" />Your video is ready.</p>
            <p className="-mt-1 text-xs text-muted">Made {new Date(made.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, kept on this device.</p>
            {outdated && (
              <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
                Your invite has changed since this video was made. <button type="button" className="font-semibold underline" onClick={create}>Make it again</button> to include the changes.
              </p>
            )}
            {canShareFile && (
              <button type="button" className="btn bg-[#25D366] text-white" onClick={() => navigator.share({ files: [file!], text: message, title: namesOf(inv.partner1, inv.partner2) }).catch(() => {})}>
                <Share2 className="h-4 w-4" /> Share on WhatsApp
              </button>
            )}
            <a href={made.url} download={fileName} className="btn btn-outline"><Download className="h-4 w-4" /> Download video</a>
            {/* Guests reply and send blessings on the invite page: make sure the link reaches them too. */}
            {inv.published ? (
              <div className="rounded-xl border border-gold/60 bg-[#fff8e8] p-3" data-tour="vs-share">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Link2 className="h-4 w-4 text-maroon" /> Send your invite link with it</p>
                <p className="mt-1 text-xs text-ink/75">
                  Guests {inv.rsvpEnabled !== false ? 'reply and send blessings' : 'see every function and send blessings'} from your invite link.
                  It goes with the video as its message, but WhatsApp sometimes leaves the message out, so send the link straight after the video too.
                </p>
                <p className="mt-2 min-w-0 truncate rounded-lg bg-white px-2.5 py-1.5 text-xs text-ink/80" title={link}>{link}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-[#25D366] text-white">
                    <Share2 className="h-4 w-4" /> Send the link on WhatsApp
                  </a>
                  <button type="button" className="btn btn-outline btn-sm" onClick={copy}>
                    {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy message</>}
                  </button>
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-gold/60 bg-[#fff8e8] p-3 text-xs text-ink/80">
                Your invite isn’t published yet, so guests can’t open its link to reply or send blessings.{' '}
                <PageLink href={`/dashboard/invites/${inv.id}/share`} className="font-semibold text-maroon underline">Publish it on Share</PageLink>, then send the video with the link.
              </p>
            )}
            <button type="button" className="btn btn-ghost btn-sm self-start" onClick={create}><RotateCcw className="h-4 w-4" /> Make it again</button>
            <p className="text-xs text-muted">Changed something? Make it again to include it.</p>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-primary" disabled={!input} onClick={create}>
          <Clapperboard className="h-4 w-4" /> Make my video
        </button>
      )}
      {err && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{err}</p>}
    </Step>
  );
}
