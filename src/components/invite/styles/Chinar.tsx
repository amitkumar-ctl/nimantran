import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Chinar: an autumn morning on a Kashmiri lake. Misty mountains, a bank of
 * chinar trees in their autumn colours, a houseboat and a shikara on still
 * water. Chinar leaves drift down, the water ripples and the boats bob
 * (CSS only, see .ch-leaf, .ch-ripple and .ch-bob in globals.css; reduced
 * motion and the video's snapshot keep them still). The names sit on an
 * arched panel like a papier-mâché box lid.
 */

const W = 390, H = 844;
const LAKE = 470;

/** A five-lobed chinar leaf, centred on 0,0. */
export function ChinarLeaf({ s, fill }: { s: number; fill: string }) {
  const pts: string[] = [];
  for (let i = 0; i <= 5; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.62, r = i === 0 || i === 5 ? 0.55 : i === 2 || i === 3 ? 1 : 0.8;
    pts.push(`${r2(Math.cos(a) * r * s)} ${r2(Math.sin(a) * r * s)}`, `${r2(Math.cos(a + 0.31) * 0.35 * s)} ${r2(Math.sin(a + 0.31) * 0.35 * s)}`);
  }
  return (
    <g>
      <path d={`M${pts.join('L')}L0 ${r2(s * 0.3)}Z`} fill={fill} />
      <path d={`M0 ${r2(s * 0.3)}V${r2(s * 0.75)}`} stroke={fill} strokeWidth="1.4" />
    </g>
  );
}

const LEAVES = [
  [40, 0, 14, 0], [110, 0, 10, 2.5], [180, 0, 16, 5], [260, 0, 12, 1.2], [330, 0, 15, 3.6], [70, 0, 11, 6.4], [220, 0, 13, 7.6], [300, 0, 10, 8.8], [150, 0, 12, 4.2], [360, 0, 11, 9.6],
] as const;

function Lake({ c, id, still = false }: { c: FullColors; id: string; still?: boolean }) {
  const ridge = (base: number, amp: number, k: number) => {
    let d = `M0 ${LAKE}`;
    for (let x = 0; x <= W; x += 15) d += `L${x} ${r2(base - amp * Math.abs(Math.sin(x / (110 + k * 30) + k)) - 14 * Math.sin(x / 41 + k))}`;
    return `${d}L${W} ${LAKE}Z`;
  };
  const leafCols = [c.accent, c.alt, c.primary, c.deep];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.heroFrom} /><stop offset="1" stopColor={c.heroVia} />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}><stop offset="0" stopColor="#fff7e0" /><stop offset=".35" stopColor="#fff2d0" stopOpacity=".7" /><stop offset="1" stopColor="#fff2d0" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={LAKE} fill={`url(#${id}-sky)`} />
      <circle cx="270" cy="150" r="150" fill={`url(#${id}-sun)`} />
      {/* Mountains in layers of mist */}
      <path d={ridge(300, 80, 0)} fill={c.deep} opacity=".25" />
      <path d={ridge(345, 64, 1)} fill={c.deep} opacity=".38" />
      <path d={ridge(395, 46, 2)} fill={c.deep} opacity=".55" />
      {/* The far bank of chinar trees */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 22 + i * 44 + (i % 2) * 8;
        return (
          <g key={i}>
            <rect x={x - 2.5} y={LAKE - 18} width="5" height="16" fill={c.deep} />
            <ellipse cx={x} cy={LAKE - 40} rx="26" ry="30" fill={i % 3 ? c.accent : c.alt} />
            <ellipse cx={x - 8} cy={LAKE - 48} rx="12" ry="12" fill={c.alt} opacity=".5" />
          </g>
        );
      })}
      <rect y={LAKE} width={W} height={H - LAKE} fill={`url(#${id}-water)`} />
      {/* Ripples */}
      <g className={still ? '' : 'ch-ripple'} stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round">
        {Array.from({ length: 16 }, (_, i) => {
          const y = LAKE + 18 + i * 22, x = (i * 97) % 340, w = 40 + ((i * 37) % 90);
          return <path key={i} d={`M${x} ${y}h${w}M${x - 300} ${y}h${w}`} />;
        })}
      </g>
      {/* Houseboat with a carved roof, and its reflection */}
      <g className={still ? '' : 'ch-bob'}>
        <g transform={`translate(40 ${LAKE + 30})`}>
          <path d="M-14 40H190L172 62H4Z" fill={c.deep} />
          <rect x="14" y="0" width="150" height="40" fill={c.primary} />
          <path d="M4 0L89 -26L174 0Z" fill={c.deep} />
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={26 + i * 28} y="9" width="16" height="20" fill="#f6d891" />)}
          <path d="M14 66H164V100H14Z" fill={c.deep} opacity=".18" />
        </g>
      </g>
      {/* A shikara with its canopy */}
      <g className={still ? '' : 'ch-bob'} style={{ animationDelay: '-1.4s' }}>
        <g transform={`translate(300 ${LAKE + 96})`}>
          <path d="M-54 0Q0 22 54 0Q0 10 -54 0Z" fill={c.deep} />
          <rect x="-16" y="-24" width="32" height="20" fill={c.alt} />
          <path d="M-20 -24H20L14 -30H-14Z" fill={c.accent} />
        </g>
      </g>
      {/* Leaves drifting down */}
      {LEAVES.map(([x, , s, delay], i) => (
        <g key={i} className={still ? '' : 'ch-leaf'} style={{ animationDelay: `-${delay}s`, animationDuration: `${9 + (i % 4) * 2}s` }}>
          <g transform={`translate(${x} ${still ? 60 + ((i * 131) % 700) : -30}) rotate(${i * 37})`}><ChinarLeaf s={s} fill={leafCols[i % leafCols.length]} /></g>
        </g>
      ))}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Lake c={c} id={`ch-${design.id}`} /></svg>
      {/* The arched panel, like a papier-mâché box lid */}
      <div className="absolute inset-x-[8%] bottom-[5%] top-[34%] flex flex-col items-center justify-center rounded-t-[50cqw] rounded-b-[4cqw] bg-inv-surface/90 px-[6cqw] pt-[12cqw] pb-[5cqw] text-center shadow-[0_10px_30px_rgba(40,10,0,.25)]"
        style={{ outline: `1.5px solid ${c.accent}`, outlineOffset: '-2.4cqw' }}>
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[4.6cqw] leading-tight text-inv-primary" latinClass="font-cinzel tracking-[0.2em] text-[3cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2cqw] font-pinyon text-inv-heading" amp="font-italiana text-inv-accent"
          sizes={['text-[12.5cqw]', 'text-[10.5cqw]', 'text-[8.6cqw]', 'text-[7cqw]']} />
        {invite.message && <p className="mt-[1.5cqw] line-clamp-2 font-italiana text-[3.7cqw] leading-snug text-ink/80">{invite.message}</p>}
        <p className="mt-[3cqw] font-italiana text-[4.4cqw] tracking-wide text-inv-heading"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-italiana text-[3.8cqw] text-ink/75">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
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
        <svg viewBox="-24 -26 48 48" className="mx-auto h-11 w-11" aria-hidden="true"><ChinarLeaf s={20} fill={c.accent} /></svg>
        <H2 className="mt-1 text-center font-pinyon text-[42px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev, i) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative overflow-hidden rounded-2xl px-6 py-6 text-center" style={{ background: on ? c.primary : '#fffaf2', color: on ? '#fff7ea' : undefined, boxShadow: `inset 0 0 0 1.5px ${c.accent}` }}>
                <svg viewBox="-24 -26 48 48" className="absolute -right-2 -top-2 h-14 w-14 opacity-25" style={{ transform: `rotate(${i * 50}deg)` }} aria-hidden="true"><ChinarLeaf s={20} fill={on ? '#fff' : c.accent} /></svg>
                <H3 className={`font-pinyon text-[32px] leading-tight ${on ? '' : 'text-inv-heading'}`}>{ev.name}</H3>
                <p className="mt-1 font-italiana text-[16px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-italiana text-[16px] opacity-80">{ev.venue}</p>}
                {ev.note && <p className="text-sm opacity-85">{ev.note}</p>}
                <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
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
  return (
    <SwatchSvg size={size} band={150}>
      {/* The lake, edge to edge: rows 194…680 → 0…500, leaves held still */}
      <g transform="translate(-1 -200) scale(1.03)"><Lake c={c} id={`ch-s-${design.id}`} still /></g>
      <path d="M90 470V260A110 110 0 0 1 310 260V470Z" fill={c.surface} fillOpacity=".92" stroke={c.accent} strokeWidth="1.5" />
      <SvgScript text={blessing} y={262} size={14} fill={c.primary} latinFont={SVG_FONT.cinzel} lang={design.lang} width={170} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heading} textAnchor="middle">
        <text x="200" y="318" fontSize={fit(a, 40, 190, 0.5)}>{a}</text>
        <text x="200" y="344" fontSize="18" fill={c.accent} style={{ fontFamily: SVG_FONT.italiana }}>&amp;</text>
        <text x="200" y="384" fontSize={fit(b, 40, 190, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const chinar: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[40px] text-inv-heading', subClass: 'font-italiana text-muted' },
};
