import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Mandap: the wedding canopy itself. A tiered roof with kalash finials, a
 * mango-leaf toran and marigold garlands swagged between carved pillars, the
 * havan fire and diyas on the steps. The names sit under the canopy; each
 * function hangs from a little bell.
 */

function Kalash({ x, y, s, c }: { x: number; y: number; s: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c.deep} strokeWidth="1.2">
      <path d="M-11 0C-14 -10 -8 -18 0 -18C8 -18 14 -10 11 0Z" fill={c.accent} />
      <rect x="-6" y="-22" width="12" height="4" fill={c.alt} />
      <path d="M-8 -22C-10 -30 -4 -32 0 -40C4 -32 10 -30 8 -22Z" fill="#3f8a3a" />
      <circle cy="-40" r="4" fill={c.alt} />
    </g>
  );
}

/** A swag of marigold flowers between two points, sagging by `sag`. */
function Garland({ x1, y1, x2, y2, sag, c, n = 16 }: { x1: number; y1: number; x2: number; y2: number; sag: number; c: FullColors; n?: number }) {
  return (
    <g>
      {Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
        return <circle key={i} cx={r2(x)} cy={r2(y)} r={i % 3 === 1 ? 4.6 : 5.4} fill={i % 3 === 1 ? c.accent : c.alt} stroke={c.deep} strokeOpacity=".35" strokeWidth=".8" />;
      })}
    </g>
  );
}

/** A hanging strand of marigolds ending in a tassel. */
function Strand({ x, y, len, c }: { x: number; y: number; len: number; c: FullColors }) {
  const n = Math.floor(len / 10);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={x} cy={y + i * 10} r={i % 2 ? 4 : 4.8} fill={i % 2 ? c.accent : c.alt} />)}
      <path d={`M${x - 4} ${y + n * 10}L${x} ${y + n * 10 + 12}L${x + 4} ${y + n * 10}Z`} fill={c.accent} />
    </g>
  );
}

function Toran({ x1, x2, y, c }: { x1: number; x2: number; y: number; c: FullColors }) {
  const n = Math.floor((x2 - x1) / 14);
  return (
    <g>
      <path d={`M${x1} ${y}H${x2}`} stroke={c.deep} strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => {
        const x = x1 + 7 + i * ((x2 - x1 - 14) / (n - 1));
        return <path key={i} d={`M${r2(x)} ${y}c-6 8 -5 20 0 26c5 -6 6 -18 0 -26z`} fill={i % 2 ? '#3f8a3a' : '#5ca54a'} stroke="#24521f" strokeWidth=".6" />;
      })}
    </g>
  );
}

function Pillar({ x, y1, y2, c }: { x: number; y1: number; y2: number; c: FullColors }) {
  const bands = Array.from({ length: Math.floor((y2 - y1 - 40) / 46) }, (_, i) => y1 + 30 + i * 46);
  return (
    <g stroke={c.deep} strokeWidth="1.4">
      <rect x={x - 14} y={y2 - 20} width="28" height="20" fill={c.accent} />
      <rect x={x - 9} y={y1} width="18" height={y2 - y1 - 20} fill={c.heroTo} />
      <rect x={x - 9} y={y1} width="18" height={y2 - y1 - 20} fill={c.alt} opacity=".25" />
      {bands.map((by) => (
        <g key={by}>
          <rect x={x - 12} y={by} width="24" height="8" fill={c.accent} />
          <path d={`M${x - 9} ${by + 8}l9 14l9 -14`} fill="none" strokeWidth="1" />
        </g>
      ))}
      <rect x={x - 15} y={y1 - 10} width="30" height="12" fill={c.accent} />
    </g>
  );
}

function Diya({ x, y, c }: { x: number; y: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-10 0C-10 6 10 6 10 0Z" fill={c.accent} stroke={c.deep} strokeWidth="1" />
      <path d="M0 -2C-4 -7 -2 -13 0 -16C2 -13 4 -7 0 -2Z" fill="#ffb627" />
      <path d="M0 -4C-1.6 -7 -1 -10 0 -12C1 -10 1.6 -7 0 -4Z" fill="#fff3c4" />
    </g>
  );
}

/** The drawing, in a 390×844 space. */
function MandapArt({ c, id }: { c: FullColors; id: string }) {
  const W = 390, H = 844, L = 62, R = W - 62;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.heroFrom} /><stop offset=".55" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="78%" r="45%">
          <stop offset="0" stopColor="#ffcf6b" stopOpacity=".45" /><stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {/* The tiered roof */}
      <g stroke={c.deep} strokeWidth="1.6" strokeLinejoin="round">
        <path d={`M${L - 16} 246L${W / 2} 196L${R + 16} 246Z`} fill={c.alt} />
        <path d={`M${L + 18} 204L${W / 2} 150L${R - 18} 204Z`} fill={c.accent} />
        <path d={`M${L + 56} 162L${W / 2} 110L${R - 56} 162Z`} fill={c.alt} />
        <path d={`M${L - 16} 246H${R + 16}V258H${L - 16}Z`} fill={c.accent} />
        {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={L - 6 + i * ((R - L + 12) / 12)} cy="252" r="2.6" fill={c.deep} stroke="none" />)}
      </g>
      <Kalash x={W / 2} y={112} s={1.3} c={c} />
      <Kalash x={L - 2} y={244} s={0.8} c={c} />
      <Kalash x={R + 2} y={244} s={0.8} c={c} />
      {/* Scalloped valance */}
      <path d={`M${L - 10} 258${Array.from({ length: 10 }, () => `q${(R - L + 20) / 20} 22 ${(R - L + 20) / 10} 0`).join('')}`} fill={c.alt} stroke={c.deep} strokeWidth="1.2" />
      <Toran x1={L + 10} x2={R - 10} y={276} c={c} />
      <Pillar x={L} y1={262} y2={704} c={c} />
      <Pillar x={R} y1={262} y2={704} c={c} />
      <Garland x1={L + 10} y1={300} x2={W / 2} y2={300} sag={34} c={c} n={14} />
      <Garland x1={W / 2} y1={300} x2={R - 10} y2={300} sag={34} c={c} n={14} />
      <Strand x={L + 16} y={302} len={150} c={c} />
      <Strand x={R - 16} y={302} len={150} c={c} />
      <Strand x={W / 2} y={302} len={30} c={c} />
      {/* Steps, havan kund and diyas */}
      <g stroke={c.deep} strokeWidth="1.4">
        <rect x={L - 30} y="704" width={R - L + 60} height="16" fill={c.accent} />
        <rect x={L - 44} y="720" width={R - L + 88} height="18" fill={c.alt} />
        <rect x={L - 58} y="738" width={R - L + 116} height="20" fill={c.accent} opacity=".9" />
        <path d={`M${W / 2 - 30} 704L${W / 2 - 24} 678H${W / 2 + 24}L${W / 2 + 30} 704Z`} fill={c.deep} />
      </g>
      <path d={`M${W / 2} 678C${W / 2 - 18} 664 ${W / 2 - 10} 646 ${W / 2} 630C${W / 2 + 4} 648 ${W / 2 + 18} 656 ${W / 2} 678Z`} fill="#ff8a1c" />
      <path d={`M${W / 2} 676C${W / 2 - 8} 666 ${W / 2 - 4} 656 ${W / 2} 648C${W / 2 + 4} 658 ${W / 2 + 8} 666 ${W / 2} 676Z`} fill="#ffd25a" />
      {[L - 18, L + 26, R - 26, R + 18].map((x) => <Diya key={x} x={x} y={718} c={c} />)}
      {[L - 40, W / 2 - 60, W / 2 + 60, R + 40].map((x) => <Diya key={x} x={x} y={736} c={c} />)}
    </>
  );
}

function Mandap({ c, id }: { c: FullColors; id: string }) {
  return <svg viewBox="0 0 390 844" className="absolute inset-0 h-full w-full" aria-hidden="true"><MandapArt c={c} id={id} /></svg>;
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Mandap c={c} id={`md-${framed ? 'p' : 'm'}`} />
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[16%] top-[1.6%] text-center text-[4.6cqw] leading-tight" latinClass="font-display italic text-[5.4cqw]" />}
      <div className="absolute inset-x-[23%] top-[43%] flex h-[20%] flex-col items-center justify-center text-center">
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="font-display font-bold text-inv-accent" amp="font-script font-normal text-[0.6em]"
          sizes={['text-[12cqw]', 'text-[10cqw]', 'text-[8cqw]', 'text-[6.4cqw]']} />
      </div>
      <div className="absolute inset-x-[24%] top-[63.5%] text-center">
        <p className="font-display text-[4.8cqw] font-bold"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="truncate font-display text-[4cqw] italic opacity-85">{invite.venue || invite.city}</p>}
        {invite.message && <p className="mx-auto mt-[1.5cqw] line-clamp-2 font-display text-[3.5cqw] leading-snug italic opacity-80">{invite.message}</p>}
      </div>
      <div className="absolute inset-x-[8%] bottom-[2.5%] text-center">
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mx-auto max-w-[64cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Bell({ c }: { c: FullColors }) {
  return (
    <svg viewBox="0 0 24 34" className="mx-auto -mb-1 block h-[34px] w-6" aria-hidden="true">
      <path d="M12 0V10" stroke={c.deep} strokeWidth="1.4" />
      <path d="M4 26C4 16 6 10 12 10C18 10 20 16 20 26Z" fill={c.accent} stroke={c.deep} strokeWidth="1.2" />
      <rect x="2" y="25" width="20" height="3" rx="1.5" fill={c.alt} stroke={c.deep} strokeWidth="1" />
      <circle cx="12" cy="31" r="2.6" fill={c.alt} />
    </svg>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <svg viewBox="0 0 300 30" className="mx-auto h-7 w-[300px] max-w-full" aria-hidden="true"><Toran x1={0} x2={300} y={2} c={c} /></svg>
        <H2 className="mt-3 text-center font-display text-[38px] leading-tight font-bold text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-6 space-y-3">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="text-center">
                <Bell c={c} />
                <div className="rounded-2xl border-2 px-5 py-5" style={{ borderColor: c.alt, background: on ? c.primary : '#fff', color: on ? '#fff' : undefined }}>
                  <H3 className={`font-display text-[28px] leading-tight font-bold ${on ? '' : 'text-inv-heading'}`}>{ev.name}</H3>
                  <p className="mt-1 font-display text-[17px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-display text-[16px] italic opacity-80">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-85">{ev.note}</p>}
                  <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Swatch({ design, names: [a, b], blessing, size }: SwatchProps) {
  const c = colorsOf(design);
  const id = `md-s-${design.id}`;
  return (
    <SwatchSvg size={size} band={150}>
      <rect width="400" height="500" fill={c.heroTo} />
      {/* The roof down to the fire: art rows 100…640 */}
      <g transform="translate(20.6 -92) scale(.92)"><MandapArt c={c} id={id} /></g>
      <SvgScript text={blessing} y={206} size={16} fill={c.heroText} latinFont={SVG_FONT.cinzel} lang={design.lang} width={200} />
      <g style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 700 }} fill={c.accent} textAnchor="middle">
        <text x="200" y="250" fontSize={fit(a, 44, 200, 0.5)}>{a}</text>
        <text x="200" y="276" fontSize="22" style={{ fontFamily: SVG_FONT.vibes, fontWeight: 400 }}>&amp;</text>
        <text x="200" y="314" fontSize={fit(b, 44, 200, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const mandap: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-display text-[36px] font-bold text-inv-heading', subClass: 'font-display italic text-muted' },
};
