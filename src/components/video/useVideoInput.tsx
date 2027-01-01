'use client';

/*
 * Everything the video invite draws, from the saved invite: words in the
 * guest language, the invite's fonts (read from hidden probes the caller
 * renders) and the couple's cropped photos. Shared by the Video invite page
 * and the showcase card's live preview.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { getTemplate } from '@/lib/themes';
import { paintingOf } from '@/lib/templates/paintings';
import { guestTextFor, type GuestText } from '@/lib/i18n/guest';
import { fnKind } from '@/lib/video/backdrops';
import { getLanguage, scriptProps } from '@/lib/templates/languages';
import { formatTime } from '@/lib/format';
import type { VideoFonts, VideoInput, VideoPage } from '@/lib/video/scene';
import { loadPhoto } from '@/lib/video/photo';
import { capturePage, PAGE_CSS_WIDTH, prepareFrame } from '@/lib/video/page';
import { InviteView } from '@/components/invite/InviteView';
import type { InviteData, InvitePhoto } from '@/lib/types';

type Photos = VideoInput['photos'];

/**
 * The functions as the video shows them, each with its kind (for its painted
 * backdrop), long date, time and place (its own venue, else the invite's).
 * An invite without functions shows the wedding day itself.
 */
function videoEvents(inv: InviteData, t: GuestText): VideoInput['events'] {
  const where = (venue: string) => [venue || inv.venue, inv.city].filter(Boolean).join(', ');
  const list = inv.events.length
    ? inv.events.map((e) => ({ name: e.name, date: e.date, time: e.time, venue: e.venue }))
    : [{ name: t.weddingCelebrations, date: inv.weddingDate, time: inv.weddingTime ?? '', venue: '' }];
  return list.map((e) => ({
    name: e.name,
    // With no functions listed, the day itself: the wedding, or the engagement.
    kind: inv.events.length ? fnKind(e.name, t.tradition) : inv.occasion === 'engagement' ? 'engagement' : inv.occasion === 'griha-pravesh' ? 'home' : inv.occasion === 'birthday' ? 'party' : inv.occasion === 'godh-bharai' ? 'shower' : inv.occasion === 'naamkaran' ? 'baby' : inv.occasion === 'anniversary' ? 'love' : inv.occasion === 'shradhanjali' ? 'prayer' : fnKind('wedding', t.tradition),
    date: e.date ? t.longDate(e.date) : '',
    time: e.time ? formatTime(e.time) : '',
    place: where(e.venue),
  }));
}

/** Everything the scene draws, from the saved invite. */
export function videoInput(inv: InviteData, fonts: VideoFonts, photos: Photos, sample: boolean, page?: VideoPage): VideoInput {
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
    events: videoEvents(inv, t),
    colors: design.colors, look: { layout: design.layout, ornament: design.ornament, frame: design.frame }, photos, fonts, sample, page, calm: inv.occasion === 'shradhanjali', painted: paintingOf(design.layout),
  };
}

/**
 * The video's drawing input (null until fonts and the picture of the invite
 * are ready), and the hidden probes to render once on the page: font samples
 * and the invite itself, off screen, to take its picture. `pageWidth` is the
 * picture's width in pixels: full size for the video, smaller for previews.
 * `unbranded`: no getnimantran.com mark (the Plus and Complete packages).
 */
export function useVideoInput(inv: InviteData | undefined, sample: boolean, pageWidth = 720, unbranded = false): { input: VideoInput | null; probes: ReactNode } {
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

  // Photos as bitmaps for drawing: loaded once per photo, then drawn with the current crop.
  const [bitmaps, setBitmaps] = useState<Record<string, ImageBitmap | undefined>>({});
  const groomUrl = inv?.photos.groom?.url ?? '', brideUrl = inv?.photos.bride?.url ?? '';
  useEffect(() => {
    let alive = true;
    Promise.all([loadPhoto(groomUrl), loadPhoto(brideUrl)]).then(([g, b]) => alive && setBitmaps({ [groomUrl]: g, [brideUrl]: b }));
    return () => { alive = false; };
  }, [groomUrl, brideUrl]);
  const photos = useMemo<Photos>(() => {
    const pick = (p: InvitePhoto) => (p && bitmaps[p.url] ? { img: bitmaps[p.url]!, crop: p.crop } : undefined);
    return inv ? { groom: pick(inv.photos.groom), bride: pick(inv.photos.bride) } : {};
  }, [inv, bitmaps]);

  // The invite as guests see it, pictured once its fonts are in. If that fails, the video uses its own drawn style.
  const pageRef = useRef<HTMLDivElement>(null);
  const [frameDoc, setFrameDoc] = useState<Document | null>(null);
  const [page, setPage] = useState<{ of: InviteData; page: VideoPage | null } | null>(null);
  // The hidden copy is on the page only while its picture is taken (it repeats the preview's anchors).
  const picturing = !!inv && !!fonts && !!frameDoc && page?.of !== inv;
  useEffect(() => {
    const node = pageRef.current?.firstElementChild as HTMLElement | null | undefined;
    if (!picturing || !inv || !node) return;
    let alive = true;
    const wait = setTimeout(() => {
      capturePage(node, pageWidth)
        .then((p) => alive && setPage({ of: inv, page: p }))
        .catch((e) => { console.warn('Video invite: could not picture the invite', e); if (alive) setPage({ of: inv, page: null }); });
    }, 150);
    return () => { alive = false; clearTimeout(wait); };
  }, [picturing, inv, pageWidth]);
  // Until the current invite is pictured, keep showing the last picture (so edits don't flash).
  const ready = page !== null;
  const input = useMemo(() => (inv && fonts && ready ? { ...videoInput(inv, fonts, photos, sample, page.page ?? undefined), unbranded } : null), [inv, fonts, photos, sample, ready, page, unbranded]);
  const blessingFont = inv ? scriptProps(inv.blessing).className || 'font-display' : 'font-display';
  const langFont = scriptProps(langNative, t?.lang).className || 'font-display';
  const probes = (
    <>
      {/* Font probes: the video uses the same fonts as the invite. */}
      <div aria-hidden="true" className="pointer-events-none absolute h-0 overflow-hidden opacity-0">
        <span ref={(el) => { fontRefs.current.script = el; }} className="font-script">a</span>
        <span ref={(el) => { fontRefs.current.display = el; }} className="font-display">a</span>
        <span ref={(el) => { fontRefs.current.body = el; }} className="font-sans">a</span>
        <span ref={(el) => { fontRefs.current.blessing = el; }} className={blessingFont}>a</span>
        <span ref={(el) => { fontRefs.current.lang = el; }} className={langFont}>a</span>
      </div>
      {/* A phone-width frame off screen: the invite is laid out in it as on a phone, and the video is made from its picture. */}
      {inv && (
        <iframe title="Video invite workspace" aria-hidden="true" tabIndex={-1} srcDoc="<!doctype html><html><head></head><body></body></html>"
          className="pointer-events-none fixed top-0 left-[-10000px] h-[800px] border-0" style={{ width: PAGE_CSS_WIDTH }}
          onLoad={(e) => {
            // No frame to work in: the video uses its own drawn style.
            prepareFrame(e.currentTarget).then((doc) => (doc ? setFrameDoc(doc) : setPage({ of: inv, page: null })));
          }} />
      )}
      {picturing && frameDoc && createPortal(
        <div ref={pageRef} inert className="nm-capture"><InviteView framed invite={inv} /></div>,
        frameDoc.body,
      )}
    </>
  );
  return { input, probes };
}
