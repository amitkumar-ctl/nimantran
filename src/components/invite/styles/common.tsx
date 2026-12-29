import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { MapPin } from 'lucide-react';
import type { InviteData } from '@/lib/types';
import type { TemplateInfo } from '@/lib/themes';
import type { Colors } from '@/lib/templates/types';
import { getLanguage, scriptProps } from '@/lib/templates/languages';
import { mapsSearchUrl } from '@/lib/format';
import { AddToCalendar } from '../AddToCalendar';
import type { GuestText } from '@/lib/i18n/guest';
import { Say } from '../Say';

export { Say };

export type Tag = 'h1' | 'h2' | 'h3' | 'p';
export type InviteEventData = InviteData['events'][number];

export type StyleProps = {
  invite: InviteData;
  design: TemplateInfo;
  /** Phone-frame preview (editor, marketing): fixed phone sizes, no page-level headings. */
  framed: boolean;
  /** Public link of the invite (for calendar entries). */
  link: string;
  H1: Tag; H2: Tag; H3: Tag;
  /** Guest-facing words in the invite's language and tradition. */
  t: GuestText;
};

export type SwatchProps = { design: TemplateInfo; names: [string, string]; blessing: string; city: string; size: 'sm' | 'md' | 'lg' };

export type StyleView = {
  Hero: ComponentType<StyleProps>;
  Events: ComponentType<StyleProps>;
  /** Looks for the RSVP + shagun section. */
  rsvp: { section: string; style?: CSSProperties; title: (t: GuestText) => string; titleClass: string; subClass: string };
  Swatch: ComponentType<SwatchProps>;
};

/** A design's colours with the optional extras filled in. */
export type FullColors = Required<Colors>;
export const colorsOf = (d: TemplateInfo): FullColors => ({ alt: d.colors.accent, deep: d.colors.heroTo, ...d.colors } as FullColors);

/** Text in any script (Tamil, Urdu, Bengali…) with the right font, lang and direction. */
export function ScriptText({ text, as: As = 'p', className = '', latinClass = '', lang: hint, style }: { text: string; as?: 'p' | 'span' | 'div'; className?: string; latinClass?: string; lang?: string; style?: React.CSSProperties }) {
  const s = scriptProps(text, hint);
  return (
    <As lang={s.lang} dir={s.dir} style={style} className={`${className} ${s.script === 'latin' ? latinClass : `${s.className} ${s.script === 'urdu' ? 'leading-[2.1]' : 'leading-snug'}`}`}>
      {text}
    </As>
  );
}

/** A Latin font class for Latin text; otherwise the script's own font (so "షష్టిపూర్తి" isn't set in a Latin script face). */
export function scriptClass(text: string, latinClass: string) {
  const s = scriptProps(text);
  return s.script === 'latin' ? latinClass : s.className;
}

/**
 * The design's language line under a heading ("நிகழ்ச்சிகள்", "অনুষ্ঠান"…);
 * nothing for English designs, or when the guest words are already in an
 * Indian language (the heading itself is then in that language).
 */
export function NativeLine({ design, kind, className = '', t }: { design: TemplateInfo; kind: 'events' | 'welcome'; className?: string; t?: GuestText }) {
  const text = getLanguage(design.lang)[kind];
  if (!text || (t && t.lang !== 'en')) return null;
  return <ScriptText text={text} lang={design.lang} className={className} />;
}

/** 0 (short names) … 3 (very long): pick one of four sizes so names stay inside the art. */
export function nameTier(a: string, b: string) {
  const longest = Math.max(a.length, b.length);
  return longest > 14 ? 3 : longest > 11 ? 2 : longest > 7 ? 1 : 0;
}

/** The ceremony itself (wedding, nikah, muhurtham, anand karaj…) gets highlighted in some looks. */
const MAIN = /\b(wedding|vivah|shaadi|shadi|nikah|muhurt\w*|anand karaj|biye|biya|lagna|lagan|pelli|holy matrimony|pheras?|kalyanam|marriage)\b/i;
export function mainEventId(events: InviteEventData[]) {
  return (events.find((e) => MAIN.test(e.name)) ?? null)?.id ?? null;
}

/** "9:15 AM" → { big: '9:15', small: 'am' }, "7:00 PM" → { big: '7', small: 'pm' } */
export function splitTime(t: string) {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*([AaPp][Mm])?/.exec(t.trim());
  if (!m) return { big: t, small: '' };
  return { big: m[2] && m[2] !== '00' ? `${m[1]}:${m[2]}` : m[1], small: (m[3] ?? '').toLowerCase() };
}

/** Map + calendar buttons for one function (map falls back to the main venue). */
export function EventActions({ ev, invite, link, framed, t, className = '', vertical = false }: { ev: InviteEventData; invite: InviteData; link: string; framed: boolean; t: GuestText; className?: string; vertical?: boolean }) {
  const place = ev.venue || invite.venue;
  const map = ev.mapUrl || (place ? mapsSearchUrl([place, invite.city].filter(Boolean).join(', ')) : '');
  return (
    <div className={`flex flex-none gap-1.5 ${vertical ? 'flex-col items-stretch' : 'flex-wrap items-center'} ${className}`}>
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm rounded-full text-inv-primary" aria-label={t.openMap(ev.name)}>
          <MapPin className="h-3.5 w-3.5" /> <Say text={t.map} lang={t.lang} />
        </a>
      )}
      <AddToCalendar invite={invite} event={ev} link={link} disabled={framed} t={t} />
    </div>
  );
}

/** Small "Save all dates" + heading row used under most event headings. */
export function SaveAll({ invite, link, framed, t, className = '', align = 'center' }: { invite: InviteData; link: string; framed: boolean; t: GuestText; className?: string; align?: 'center' | 'start' }) {
  return (
    <div className={`flex ${align === 'center' ? 'justify-center' : 'justify-start'} ${className}`}>
      <AddToCalendar invite={invite} link={link} disabled={framed} t={t} label={t.saveAllDates} />
    </div>
  );
}

/** Font size (SVG units) that fits `text` into `width`, given the font's average glyph width. */
export function fit(text: string, base: number, width: number, em = 0.55) {
  return Math.min(base, width / Math.max(1, text.length * em));
}

/** Swatch viewBox: the whole card when large, a band around the names when small. */
/**
 * Large cards show the whole 400×500 drawing. Small ones (pickers, lists) are
 * 5:3 and show a 400×240 band of it starting at `band`: each look sets where
 * its names sit, so nothing important is cut off at any card width.
 */
export const swatchBox = (size: SwatchProps['size'], band = 130) => (size === 'lg' ? '0 0 400 500' : `0 ${band} 400 240`);

export function SwatchSvg({ size, children, label, band }: { size: SwatchProps['size']; children: ReactNode; label?: string; band?: number }) {
  const dims = size === 'lg' ? 'aspect-[4/5]' : 'aspect-[5/3]';
  return (
    <svg viewBox={swatchBox(size, band)} preserveAspectRatio="xMidYMid meet" className={`block w-full ${dims}`} aria-hidden="true" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

const SVG_SCRIPT_FONT: Record<string, string> = {
  deva: 'var(--font-tiro), serif', beng: 'var(--nf-bn), serif', guru: 'var(--nf-pa), serif', gujr: 'var(--nf-gu), serif', orya: 'var(--nf-or), serif',
  taml: 'var(--nf-ta), serif', telu: 'var(--nf-te), serif', knda: 'var(--nf-kn), serif', mlym: 'var(--nf-ml), serif', arab: 'var(--nf-arabic), serif', urdu: 'var(--nf-urdu), serif',
};

/** Latin font stacks for swatch SVG text. */
export const SVG_FONT = {
  cinzel: 'var(--nf-cinzel), Georgia, serif', pinyon: 'var(--nf-pinyon), cursive', lora: 'var(--nf-lora), Georgia, serif',
  bodoni: 'var(--nf-bodoni), Georgia, serif', josefin: 'var(--nf-josefin), sans-serif', limelight: 'var(--nf-limelight), Georgia, serif',
  poiret: 'var(--nf-poiret), sans-serif', baloo: 'var(--nf-baloo), sans-serif', yatra: 'var(--nf-yatra), serif', italiana: 'var(--nf-italiana), serif',
  marcellus: 'var(--nf-marcellus), Georgia, serif', amiri: 'var(--nf-amiri), Georgia, serif', vibes: 'var(--font-vibes), cursive',
};

/** A line of script text inside a swatch SVG (with the right font and direction). */
export function SvgScript({ text, x = 200, y, size, fill, latinFont, lang, width = 300, anchor = 'middle' }: { text: string; x?: number; y: number; size: number; fill: string; latinFont: string; lang?: string; width?: number; anchor?: 'start' | 'middle' }) {
  const s = scriptProps(text, lang);
  // Raw next/font variables (Tailwind's @theme tokens aren't guaranteed to exist as CSS variables).
  const font = s.script === 'latin' ? latinFont : SVG_SCRIPT_FONT[s.script];
  return (
    // No `direction`: the bidi algorithm already orders Arabic/Urdu, and anchoring stays left-to-right.
    <text x={x} y={y} textAnchor={anchor} fill={fill} style={{ fontFamily: font, fontSize: fit(text, size, width, s.script === 'latin' ? 0.6 : 0.75) }}>
      {text}
    </text>
  );
}

/** Seeded pseudo-random numbers, identical on server and browser (no hydration drift). */
export function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}
export const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * A full-height hero drawn at phone proportions (390×844): the art fills it
 * and type is sized in container units, so names always sit inside the art.
 */
export function ArtHero({ framed, className = '', children }: { framed: boolean; className?: string; children: ReactNode }) {
  return (
    <header className={`relative flex items-center justify-center overflow-hidden bg-inv-hero-via text-inv-hero-text ${framed ? '' : 'min-h-dvh py-6'} ${className}`}>
      <div className={`@container relative aspect-[390/844] w-full ${framed ? '' : 'max-w-[min(460px,calc((100dvh-48px)*0.462))] min-w-[300px]'}`}>
        {children}
      </div>
    </header>
  );
}

/** Names on two lines with a small "&", sized by length (container units). */
export function HeroNames({ a, b, H1, className, amp, sizes = ['text-[12.5cqw]', 'text-[10.5cqw]', 'text-[8.6cqw]', 'text-[7cqw]'] }: { a: string; b: string; H1: Tag; className: string; amp?: string; sizes?: string[] }) {
  return (
    <H1 className={`leading-[1.06] ${sizes[nameTier(a, b)]} ${className}`}>
      <span className="block break-words">{a}</span>
      {/* One name (a birthday): no "&" and no second line. */}
      {b.trim() && <><span className={`block text-[0.45em] ${amp ?? ''}`}>&amp;</span><span className="block break-words">{b}</span></>}
    </H1>
  );
}
