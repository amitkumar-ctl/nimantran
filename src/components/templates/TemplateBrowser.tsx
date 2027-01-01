'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PageLink } from '@/components/ui/PageLink';
import { Check, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES, COLOUR_FAMILIES, getTemplate, searchTemplates, templateCount,
  type TemplateFilters, type TemplateInfo, type Theme,
} from '@/lib/themes';
import { ORNAMENTS } from '@/lib/templates/parts';
import { getCulture, LANGUAGES, scriptProps } from '@/lib/templates/languages';
import { getStyle, LAYOUTS, NOT_FOR_ENGAGEMENT } from '@/lib/templates/styles';
import { LOOK_OCCASIONS, OCCASION_INFO, type Occasion } from '@/lib/occasions';
import { colourName, groupLooks, lookName, type CardInfo, type Look } from '@/lib/templates/looks';
import { PAINTINGS } from '@/lib/templates/paintings';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { heroGradient } from '@/lib/themes';

type BrowseProps = { mode?: 'browse'; initialQuery?: string; syncUrl?: boolean };
type PickProps = { mode: 'pick'; selected: Theme; onSelect: (id: Theme) => void; names?: [string, string]; initialFilters?: TemplateFilters; cultureLabel?: string };
type Props = (BrowseProps | PickProps) & { pageSize?: number; className?: string; occasion?: Occasion };

/** The occasions with designs of their own, for the catalogue's switch (engagements use the wedding designs). */
const DESIGN_OCCASIONS: { id: Occasion; name: string }[] = [{ id: 'wedding', name: 'Weddings & engagements' }, ...LOOK_OCCASIONS.map((id) => ({ id, name: OCCASION_INFO[id].title }))];
/** A look's occasion (none = weddings and engagements). */
const lookFor = (layout: string, occasion: Occasion) => !(occasion === 'engagement' && NOT_FOR_ENGAGEMENT.has(layout)) && (getStyle(layout)?.occasion ?? null) === (occasion === 'wedding' || occasion === 'engagement' ? null : occasion);

const SUGGESTIONS = ['envelope', 'bollywood', 'palace', 'tamil', 'bengali', 'nikah', 'punjabi', 'art deco', 'watercolour', 'red', 'pastel', 'haldi'];

/** Search + filter the whole catalogue (every design in every language and colour) instantly, in the browser. */
export function TemplateBrowser(props: Props) {
  const picking = props.mode === 'pick';
  const pageSize = props.pageSize ?? (picking ? 12 : 24);
  const [query, setQuery] = useState(props.mode !== 'pick' ? props.initialQuery ?? '' : '');
  const [filters, setFilters] = useState<TemplateFilters>(props.mode === 'pick' ? props.initialFilters ?? {} : {});
  const [showFilters, setShowFilters] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const selectedId = props.mode === 'pick' ? props.selected : null;
  // Which occasion's designs: fixed when picking for an invite, switchable in the catalogue.
  const [browseOccasion, setBrowseOccasion] = useState<Occasion>(props.occasion ?? 'wedding');
  const occasion = picking ? props.occasion ?? 'wedding' : browseOccasion;
  const results = useMemo(() => {
    const found = searchTemplates(deferredQuery, { ...filters, occasion });
    // When picking, keep the current design first while nothing is searched.
    if (!selectedId || deferredQuery || Object.values(filters).some(Boolean)) return found;
    const sel = getTemplate(selectedId);
    // (A painted design appears once: drop its other traditions.)
    return [sel, ...found.filter((t) => t.id !== sel.id && !(t.layout === sel.layout && t.layout in PAINTINGS))];
  }, [deferredQuery, filters, selectedId, occasion]);

  // Colourways of the same look share one card (with colour dots).
  const looks = useMemo(() => groupLooks(results), [results]);
  // A design counts once, however many languages and traditions it comes in.
  const [designCount, colourCount] = useMemo(() => [new Set(results.map((t) => t.layout)).size, new Set(results.map((t) => `${t.layout}:${t.id.split('-').pop()}`)).size], [results]);

  // "Show more" count resets whenever the search changes (no effect needed).
  const key = `${deferredQuery}|${occasion}|${JSON.stringify(filters)}`;
  const [shown, setShown] = useState({ key, n: pageSize });
  const visible = shown.key === key ? shown.n : pageSize;

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== 'lang').length;
  const anyFilter = activeFilters > 0 || !!filters.lang;
  const stale = query !== deferredQuery;

  function changeQuery(q: string) {
    setQuery(q);
    if (props.mode !== 'pick' && props.syncUrl) {
      const url = new URL(window.location.href);
      if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
      window.history.replaceState(null, '', url);
    }
  }
  const toggle = <K extends keyof TemplateFilters>(k: K, v: TemplateFilters[K]) =>
    setFilters((f) => ({ ...f, [k]: f[k] === v ? undefined : v }));

  return (
    <div className={`min-w-0 ${props.className ?? ''}`}>
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Search designs</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search" className="input pl-10" value={query} autoComplete="off"
            placeholder={`Search ${templateCount().toLocaleString('en-IN')} designs: “tamil”, “envelope”, “red lotus”…`}
            onChange={(e) => changeQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
          />
        </label>
        <button type="button" className={`btn btn-outline ${showFilters || activeFilters ? 'border-maroon' : ''}`} aria-expanded={showFilters} onClick={() => setShowFilters((s) => !s)}>
          <SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Filters</span>
          {activeFilters > 0 && <span className="rounded-full bg-maroon px-1.5 text-[11px] text-white">{activeFilters}</span>}
        </button>
      </div>

      {!picking && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm" role="group" aria-label="Designs for">
          <span className="text-muted">Designs for:</span>
          {DESIGN_OCCASIONS.map((o) => <Chip nowrap key={o.id} on={browseOccasion === o.id} onClick={() => { setBrowseOccasion(o.id); setFilters((f) => ({ lang: f.lang })); }}>{o.name}</Chip>)}
        </div>
      )}

      {/* Language is the first thing most families decide, so it's always on show. */}
      {/* w-0 + min-w-full: the row scrolls sideways instead of making the page wider. */}
      <div className="mt-3 flex w-0 min-w-full gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Language">
        <Chip nowrap on={!filters.lang} onClick={() => setFilters((f) => ({ ...f, lang: undefined }))}>All languages</Chip>
        {LANGUAGES.map((l) => {
          const sp = scriptProps(l.native);
          return (
            <Chip nowrap key={l.code} on={filters.lang === l.code} onClick={() => toggle('lang', l.code)}>
              {l.code === 'en' ? 'English' : <><span lang={sp.lang} dir={sp.dir} className={sp.className}>{l.native}</span><span className="text-xs text-muted">{l.name}</span></>}
            </Chip>
          );
        })}
      </div>

      {selectedId && (
        <p className="mt-3 text-sm">Selected: <strong className="text-maroon-900">{getTemplate(selectedId).name}</strong></p>
      )}

      {!query && !anyFilter && occasion === 'wedding' && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-muted">Try:</span>
          {SUGGESTIONS.map((s) => <button key={s} type="button" className="chip bg-white hover:border-gold" onClick={() => changeQuery(s)}>{s}</button>)}
        </div>
      )}

      {showFilters && (
        <div className="mt-3 space-y-3 rounded-2xl border border-line bg-white p-4">
          <FilterRow label="Look">
            {LAYOUTS.filter((l) => lookFor(l.id, occasion)).map((l) => <Chip key={l.id} on={filters.layout === l.id} onClick={() => toggle('layout', l.id)}>{l.name}</Chip>)}
          </FilterRow>
          <FilterRow label="Style">
            {CATEGORIES.map((c) => <Chip key={c} on={filters.category === c} onClick={() => toggle('category', c)}>{c}</Chip>)}
          </FilterRow>
          <FilterRow label="Colour">
            {COLOUR_FAMILIES.map((c) => <Chip key={c} on={filters.family === c} onClick={() => toggle('family', c)}>{c}</Chip>)}
            <Chip on={filters.tone === 'light'} onClick={() => toggle('tone', 'light')}>Light background</Chip>
            <Chip on={filters.tone === 'dark'} onClick={() => toggle('tone', 'dark')}>Rich / dark</Chip>
          </FilterRow>
          {/* Motifs describe the classic crest designs, which are for weddings. */}
          {occasion === 'wedding' && (
            <FilterRow label="Motif">
              {ORNAMENTS.map((o) => <Chip key={o.id} on={filters.ornament === o.id} onClick={() => toggle('ornament', o.id)}>{o.name}</Chip>)}
            </FilterRow>
          )}
          <FilterRow label="Names">
            <Chip on={filters.nameStyle === 'script'} onClick={() => toggle('nameStyle', 'script')}>Calligraphy</Chip>
            <Chip on={filters.nameStyle === 'serif'} onClick={() => toggle('nameStyle', 'serif')}>Engraved capitals</Chip>
          </FilterRow>
          {activeFilters > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters((f) => ({ lang: f.lang }))}><X className="h-3.5 w-3.5" /> Clear filters</button>}
        </div>
      )}

      <p className="mt-4 mb-3 text-sm text-muted" aria-live="polite">
        {results.length
          ? <>{designCount} design{designCount === 1 ? '' : 's'}{colourCount > designCount && <>, {colourCount} colour options</>}</>
          : 'No designs match.'}
        {filters.culture && <> for {(props.mode === 'pick' && props.cultureLabel) || getCulture(filters.culture)?.name} {occasion === 'wedding' || occasion === 'engagement' ? 'weddings' : 'families'}</>}
        {filters.lang && <> in {LANGUAGES.find((l) => l.code === filters.lang)?.name}</>}
        {(query || anyFilter) && results.length > 0 && <> · <button type="button" className="underline" onClick={() => { changeQuery(''); setFilters({}); }}>show all designs</button></>}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
          Try a colour (red, pastel, gold), a tradition (nikah, tamil, punjabi), a look (envelope, bollywood, palace) or another language.
        </div>
      ) : (
        <ul className={`grid gap-3 sm:gap-4 ${picking ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'} ${stale ? 'opacity-60' : ''}`}>
          {looks.slice(0, visible).map((look) => (
            <li key={look.key}>{picking ? <PickLook look={look} {...(props as PickProps)} /> : <BrowseLook look={look} />}</li>
          ))}
        </ul>
      )}

      {visible < looks.length && (
        <div className="mt-6 text-center">
          <button type="button" className="btn btn-outline" onClick={() => setShown({ key, n: visible + pageSize * 2 })}>
            Show more ({(looks.length - visible).toLocaleString('en-IN')} left)
          </button>
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-16 flex-none text-xs font-semibold tracking-wide text-muted uppercase">{label}</span>
      {children}
    </div>
  );
}

function Chip({ on, onClick, children, nowrap = false }: { on: boolean; onClick: () => void; children: React.ReactNode; nowrap?: boolean }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`chip ${nowrap ? 'flex-none whitespace-nowrap' : ''} ${on ? 'chip-on' : 'bg-white hover:border-gold'}`}>{children}</button>;
}

/**
 * A design's preview, drawn in the browser once its card comes near the screen. The page's
 * HTML then carries only a block of the design's colours for each card instead of its full
 * drawing (each is tens of kilobytes of SVG), which keeps the gallery pages small: they are
 * saved again with every deployment, and Vercel counts every 8 KB written.
 */
export function LazySwatch({ theme, size = 'md', names }: { theme: Theme; size?: 'sm' | 'md' | 'lg'; names?: [string, string] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  if (near) return <ThemeSwatch theme={theme} size={size} names={names} />;
  return <span ref={ref} aria-hidden="true" className={`block w-full ${size === 'lg' ? 'aspect-[4/5]' : 'aspect-[5/3]'}`} style={{ background: heroGradient(theme) }} />;
}

export function BrowseCard({ t }: { t: CardInfo }) {
  return (
    // Prebuilt (featured) designs navigate in-app; generated ones use a normal page load (see PageLink).
    <DesignLink featured={t.featured} href={`/templates/${t.id}`} className="card group block overflow-hidden transition hover:-translate-y-1">
      <LazySwatch theme={t.id} size="lg" />
      <span className="block p-3 sm:p-4">
        <span className="block font-display text-lg leading-snug font-semibold text-maroon-900 group-hover:underline">{t.name}</span>
        <span className="block text-xs text-muted sm:text-sm">{t.featured || t.layout !== 'classic' ? t.tagline : t.category}</span>
      </span>
    </DesignLink>
  );
}

export function DesignLink({ featured, ...props }: { featured: boolean; href: string; className?: string; children: React.ReactNode }) {
  return featured ? <Link {...props} /> : <PageLink {...props} />;
}

const DOTS = 9;

/**
 * One dot per colourway: the design's background and accent, split
 * diagonally. The active one is ringed. Long lists fold behind "+N".
 */
function ColourDots({ designs, active, onPick, size = 'md' }: { designs: TemplateInfo[]; active: string; onPick: (t: TemplateInfo) => void; size?: 'sm' | 'md' }) {
  const [all, setAll] = useState(false);
  if (designs.length < 2) return null;
  const shown = all ? designs : designs.slice(0, DOTS);
  const dim = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Colours">
      {shown.map((t) => {
        const on = t.id === active;
        return (
          <button key={t.id} type="button" onClick={() => onPick(t)} aria-pressed={on} title={colourName(t)} aria-label={colourName(t)}
            className={`${dim} flex-none rounded-full border border-black/10 transition ${on ? 'ring-2 ring-maroon ring-offset-2' : 'hover:scale-110'}`}
            style={{ background: `linear-gradient(135deg, ${t.colors.heroVia ?? t.colors.heroFrom} 0 52%, ${t.colors.accent} 52% 100%)` }} />
        );
      })}
      {!all && designs.length > DOTS && (
        <button type="button" onClick={() => setAll(true)} className="rounded-full px-1.5 text-xs font-semibold text-muted hover:text-ink">+{designs.length - DOTS}</button>
      )}
    </div>
  );
}

/** A look in the catalogue: its preview links to the chosen colourway's page. */
function BrowseLook({ look }: { look: Look }) {
  const [activeId, setActiveId] = useState(look.designs[0].id);
  const t = look.designs.find((d) => d.id === activeId) ?? look.designs[0];
  return (
    <div className="card group overflow-hidden transition hover:-translate-y-1">
      <DesignLink featured={t.featured} href={`/templates/${t.id}`} className="block">
        <LazySwatch theme={t.id} size="lg" />
        <span className="block px-3 pt-3 sm:px-4 sm:pt-4">
          <span className="block font-display text-lg leading-snug font-semibold text-maroon-900 group-hover:underline">{look.designs.length > 1 ? lookName(t) : t.name}</span>
          <span className="block text-xs text-muted sm:text-sm">{t.featured || t.layout !== 'classic' ? t.tagline : t.category}</span>
        </span>
      </DesignLink>
      <div className="px-3 pt-2 pb-3 sm:px-4 sm:pb-4">
        {look.designs.length > 1
          ? <><p className="mb-1.5 text-xs text-muted">{colourName(t)} · {look.designs.length} colours</p><ColourDots designs={look.designs} active={t.id} onPick={(d) => setActiveId(d.id)} /></>
          : null}
      </div>
    </div>
  );
}

/** A look in the editor's picker: the card picks the shown colour, a dot picks that colour. */
function PickLook({ look, selected, onSelect, names }: { look: Look } & PickProps) {
  const chosen = look.designs.find((d) => d.id === selected);
  const [activeId, setActiveId] = useState(look.designs[0].id);
  const t = chosen ?? look.designs.find((d) => d.id === activeId) ?? look.designs[0];
  const on = !!chosen;
  return (
    <div className={`overflow-hidden rounded-xl border-2 bg-white transition ${on ? 'border-maroon shadow-md' : 'border-line hover:border-gold'}`}>
      <button type="button" onClick={() => onSelect(t.id)} aria-pressed={on} className="relative block w-full text-left">
        <LazySwatch theme={t.id} size="sm" names={names} />
        {on && <span className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-maroon text-white"><Check className="h-3 w-3" /></span>}
        <span className="block px-2.5 pt-2">
          <span className="block truncate text-xs font-semibold">{look.designs.length > 1 ? lookName(t) : t.name}</span>
          <span className="block truncate text-[11px] text-muted">{look.designs.length > 1 ? `${colourName(t)} · ${look.designs.length} colours` : t.category}</span>
        </span>
      </button>
      <div className="px-2.5 pt-1.5 pb-2.5">
        <ColourDots size="sm" designs={look.designs} active={t.id} onPick={(d) => { setActiveId(d.id); onSelect(d.id); }} />
      </div>
    </div>
  );
}

