import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Madhubani: Mithila folk painting. Everything is drawn in double black
 * outlines with flat bright fills and fine hatching: a full lotus at the top,
 * a border band of petals, and the matsya-yugal (pair of fish, the Mithila
 * wedding symbol) curving round a lotus at the bottom.
 */

function Defs({ id, c }: { id: string; c: FullColors }) {
  return (
    <defs>
      <pattern id={`${id}-h`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V5" stroke={c.deep} strokeWidth="1" />
      </pattern>
      <pattern id={`${id}-x`} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 0L6 6M6 0L0 6" stroke={c.deep} strokeWidth=".7" />
      </pattern>
    </defs>
  );
}

/** An open lotus: rings of outlined petals, the outer ones hatched. */
function Lotus({ x, y, r, c, id }: { x: number; y: number; r: number; c: FullColors; id: string }) {
  const petal = (len: number, w: number) => `M0 0C${r2(w)} ${r2(-len * 0.35)} ${r2(w * 0.6)} ${r2(-len * 0.85)} 0 ${r2(-len)}C${r2(-w * 0.6)} ${r2(-len * 0.85)} ${r2(-w)} ${r2(-len * 0.35)} 0 0Z`;
  const ring = (n: number, len: number, w: number, fill: string, offset = 0) =>
    Array.from({ length: n }, (_, i) => (
      <path key={`${len}-${i}`} d={petal(len, w)} transform={`rotate(${r2((i / n) * 360 + offset)})`} fill={fill} stroke={c.deep} strokeWidth="1.6" />
    ));
  return (
    <g transform={`translate(${x} ${y})`}>
      {ring(16, r, r * 0.26, `url(#${id}-h)`, 11.25)}
      {ring(16, r * 0.86, r * 0.24, c.accent)}
      {ring(10, r * 0.58, r * 0.25, c.alt, 18)}
      <circle r={r * 0.22} fill={c.primary} stroke={c.deep} strokeWidth="1.6" />
      <circle r={r * 0.14} fill="none" stroke={c.deep} strokeWidth="1" strokeDasharray="2 2" />
    </g>
  );
}

/** One fish, nose at +x: an almond body with scales, an eye, fins and a forked tail. */
function Fish({ c, id }: { c: FullColors; id: string }) {
  return (
    <g stroke={c.deep} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-4 0L-26 -16L-20 0L-26 16Z" fill={c.alt} />
      <path d="M-4 0C14 -26 60 -30 86 0C60 30 14 26 -4 0Z" fill={c.accent} />
      <path d="M8 0C22 -12 44 -15 62 -10" fill="none" />
      <path d="M8 0C22 12 44 15 62 10" fill="none" />
      <path d="M20 -4C24 -10 30 -10 34 -4M34 -4C38 -10 44 -10 48 -4M20 4C24 10 30 10 34 4M34 4C38 10 44 10 48 4" fill="none" strokeWidth="1.2" />
      <path d="M62 -10C66 -6 66 6 62 10" fill={`url(#${id}-h)`} />
      <circle cx="72" cy="-4" r="4.5" fill="#fff" />
      <circle cx="73" cy="-4" r="2" fill={c.deep} />
      <path d="M34 -21L42 -34L50 -22Z M34 21L42 34L50 22Z" fill={c.primary} />
    </g>
  );
}

/** Matsya-yugal: two fish arching towards each other around a lotus. */
function FishPair({ x, y, s, c, id }: { x: number; y: number; s: number; c: FullColors; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="translate(-72 34) rotate(-38)"><Fish c={c} id={id} /></g>
      <g transform="translate(72 34) scale(-1 1) rotate(-38)"><Fish c={c} id={id} /></g>
      <Lotus x={0} y={6} r={22} c={c} id={id} />
    </g>
  );
}

/** The border band: petals between two double lines. */
function Border({ w, h, inset, band, c }: { w: number; h: number; inset: number; band: number; c: FullColors }) {
  const o = inset, i = inset + band;
  const petalRow = (x1: number, y1: number, x2: number, y2: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.floor(len / 18);
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return (
      <g transform={`translate(${x1} ${y1}) rotate(${r2(ang)})`}>
        {Array.from({ length: n }, (_, k) => (
          <path key={k} d={`M${r2(k * (len / n))} ${r2(band / 2)}c4 -9 10 -9 14 0c-4 9 -10 9 -14 0z`} fill={k % 2 ? c.accent : c.alt} stroke={c.deep} strokeWidth="1.1" />
        ))}
      </g>
    );
  };
  return (
    <g>
      <rect x={o} y={o} width={w - 2 * o} height={h - 2 * o} fill="none" stroke={c.deep} strokeWidth="2.2" />
      <rect x={o + 3.5} y={o + 3.5} width={w - 2 * o - 7} height={h - 2 * o - 7} fill="none" stroke={c.deep} strokeWidth="1" />
      <rect x={i} y={i} width={w - 2 * i} height={h - 2 * i} fill="none" stroke={c.deep} strokeWidth="2.2" />
      <rect x={i - 3.5} y={i - 3.5} width={w - 2 * i + 7} height={h - 2 * i + 7} fill="none" stroke={c.deep} strokeWidth="1" />
      {petalRow(o + 4, o + 4, w - o - 4, o + 4)}
      {petalRow(o + 4, h - i + 3, w - o - 4, h - i + 3)}
      <g transform={`translate(${o + 4} ${o + 4}) rotate(90) translate(0 ${-band + 1})`}>{petalRow(0, 0, h - 2 * o - 8, 0)}</g>
      <g transform={`translate(${w - o - 4} ${o + 4}) rotate(90) translate(0 ${-band - 1})`}>{petalRow(0, band - 2, h - 2 * o - 8, band - 2)}</g>
      {[[o, o], [w - i, o], [o, h - i], [w - i, h - i]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={band} height={band} fill={c.primary} stroke={c.deep} strokeWidth="1.8" />
          <circle cx={x + band / 2} cy={y + band / 2} r={band * 0.28} fill={c.alt} stroke={c.deep} strokeWidth="1.4" />
        </g>
      ))}
    </g>
  );
}

function Painting({ c, id }: { c: FullColors; id: string }) {
  const W = 390, H = 844;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <Defs id={id} c={c} />
      <rect width={W} height={H} fill={c.heroVia} />
      <Border w={W} h={H} inset={14} band={24} c={c} />
      <Lotus x={195} y={128} r={58} c={c} id={id} />
      {/* Little vines either side of the names */}
      {[62, 328].map((x) => (
        <g key={x} stroke={c.deep} strokeWidth="1.4" fill={c.primary}>
          <path d="M0 0C-10 30 10 60 0 90C-10 120 10 150 0 180" transform={`translate(${x} 300)`} fill="none" />
          {[20, 70, 120, 170].map((y, k) => <path key={y} d={`M0 ${y}c${k % 2 ? 14 : -14} -4 ${k % 2 ? 20 : -20} -14 ${k % 2 ? 18 : -18} -22c${k % 2 ? -10 : 10} 2 ${k % 2 ? -18 : 18} 10 ${k % 2 ? -18 : 18} 22z`} transform={`translate(${x} 300)`} />)}
        </g>
      ))}
      <FishPair x={195} y={745} s={0.95} c={c} id={id} />
    </svg>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Painting c={c} id={`mb-${framed ? 'p' : 'm'}`} />
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[18%] top-[25.5%] text-center text-[5.2cqw] leading-tight font-semibold" latinClass="font-cinzel" />}
      <div className="absolute inset-x-[19%] top-[31%] flex h-[25%] flex-col items-center justify-center text-center">
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="font-cinzel font-semibold text-inv-accent" amp="font-normal text-inv-hero-text"
          sizes={['text-[11.5cqw]', 'text-[9.4cqw]', 'text-[7.6cqw]', 'text-[6.2cqw]']} />
      </div>
      <div className="absolute inset-x-[14%] top-[57%] text-center">
        {invite.message && <p className="mx-auto mb-[2cqw] line-clamp-2 max-w-[70cqw] font-lora text-[3.8cqw] leading-snug italic">{invite.message}</p>}
        <p className="font-cinzel text-[4.8cqw] font-semibold"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] truncate font-lora text-[3.9cqw] italic">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mx-auto mt-[2.5cqw] max-w-[62cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <svg viewBox="-60 -60 120 120" className="mx-auto h-16 w-16" aria-hidden="true"><Defs id="mb-e" c={c} /><Lotus x={0} y={0} r={56} c={c} id="mb-e" /></svg>
        <H2 className="mt-2 text-center font-cinzel text-[32px] leading-tight font-semibold text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev, i) => {
            const on = ev.id === main;
            const band = [c.accent, c.alt, c.primary][i % 3];
            return (
              <li key={ev.id} className="overflow-hidden text-center" style={{ background: on ? c.accent : '#fff', color: on ? '#fff' : c.deep, boxShadow: `0 0 0 2px ${c.deep}, 0 0 0 5px ${on ? c.accent : '#fff'}, 0 0 0 6px ${c.deep}` }}>
                <div className="h-3" style={{ background: band, borderBottom: `2px solid ${c.deep}`, backgroundImage: `repeating-linear-gradient(45deg, transparent 0 4px, ${c.deep} 4px 5px)` }} aria-hidden="true" />
                <div className="px-5 py-5">
                  <H3 className="font-cinzel text-[25px] leading-tight font-semibold">{ev.name}</H3>
                  <p className="mt-1 font-lora text-[15px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-lora text-[15px] italic opacity-85">{ev.venue}</p>}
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
  const id = `mb-s-${design.id}`;
  return (
    <SwatchSvg size={size} band={140}>
      <Defs id={id} c={c} />
      <rect width="400" height="500" fill={c.heroVia} />
      <Border w={400} h={500} inset={10} band={20} c={c} />
      <Lotus x={200} y={96} r={44} c={c} id={id} />
      <SvgScript text={blessing} y={176} size={18} fill={c.deep} latinFont={SVG_FONT.cinzel} lang={design.lang} width={240} />
      <g style={{ fontFamily: SVG_FONT.cinzel, fontWeight: 600 }} fill={c.accent} textAnchor="middle">
        <text x="200" y="232" fontSize={fit(a, 40, 240, 0.62)}>{a}</text>
        <text x="200" y="258" fontSize="18" fill={c.deep}>&amp;</text>
        <text x="200" y="294" fontSize={fit(b, 40, 240, 0.62)}>{b}</text>
      </g>
      <FishPair x={200} y={400} s={0.78} c={c} id={id} />
    </SwatchSvg>
  );
}

export const madhubani: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-cinzel text-[30px] font-semibold text-inv-heading', subClass: 'font-lora italic text-muted' },
};
