import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Chikankari: Lucknowi white-on-white embroidery on pastel muslin. Running
 * stitches (dashed lines), shadow work (soft white fills) and french knots
 * (dots): an oval medallion of little flowers holds the names in script,
 * paisleys curl in the corners and a scalloped vine runs top and bottom.
 */

const STITCH = '3.2 2.6';

/** A five-petal floret with a knot in the middle. */
function Floret({ x, y, r, c, rot = 0 }: { x: number; y: number; r: number; c: FullColors; rot?: number }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx="0" cy={-r * 0.62} rx={r * 0.32} ry={r * 0.6} transform={`rotate(${i * 72})`} fill={c.accent} fillOpacity=".28" stroke={c.accent} strokeWidth=".9" />
      ))}
      <circle r={r * 0.22} fill={c.accent} />
    </g>
  );
}

/** A kairi (paisley) outlined in running stitch, with a shadow-work heart and veins. */
function Paisley({ x, y, s, rot, c }: { x: number; y: number; s: number; rot: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill="none" stroke={c.accent} strokeLinecap="round">
      {/* Teardrop body: a round bulb below, tapering to a tip that curls over */}
      <path d="M14 -84C34 -64 42 -34 24 -12C8 6 -26 6 -38 -16C-48 -36 -34 -58 -12 -62C0 -64 10 -72 14 -84Z" strokeWidth="1.4" strokeDasharray={STITCH} />
      <path d="M14 -84C6 -92 -6 -88 -4 -80C-2 -74 6 -76 6 -82" strokeWidth="1.2" />
      {/* Shadow-work heart and a vein of knots */}
      <path d="M8 -58C20 -44 22 -26 12 -16C2 -6 -18 -8 -24 -22C-30 -36 -18 -48 -4 -50C2 -51 6 -54 8 -58Z" fill={c.accent} fillOpacity=".22" strokeWidth="1" />
      {Array.from({ length: 7 }, (_, i) => { const a = -0.3 + i * 0.5; return <path key={i} d={`M${r2(-6 + Math.cos(a) * 44)} ${r2(-26 + Math.sin(a) * 34)}l${r2(Math.cos(a) * 7)} ${r2(Math.sin(a) * 6)}`} strokeWidth=".9" />; })}
    </g>
  );
}

/** A scalloped vine with leaves, along a straight line. */
function Vine({ x1, x2, y, c, flip = 1 }: { x1: number; x2: number; y: number; c: FullColors; flip?: number }) {
  const n = Math.floor((x2 - x1) / 30);
  const step = (x2 - x1) / n;
  const d = Array.from({ length: n }, (_, i) => `M${r2(x1 + i * step)} ${y}q${r2(step / 2)} ${r2(flip * 14)} ${r2(step)} 0`).join('');
  return (
    <g stroke={c.accent} fill="none">
      <path d={d} strokeWidth="1.3" strokeDasharray={STITCH} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <ellipse cx={r2(x1 + i * step + step / 2)} cy={r2(y + flip * 13)} rx="4" ry="2.2" fill={c.accent} fillOpacity=".3" strokeWidth=".8" />
          <circle cx={r2(x1 + i * step)} cy={y} r="1.8" fill={c.accent} stroke="none" />
        </g>
      ))}
    </g>
  );
}

/** The medallion: an oval of running stitch ringed with florets and knots. */
function Medallion({ cx, cy, rx, ry, c, n = 26 }: { cx: number; cy: number; rx: number; ry: number; c: FullColors; n?: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c.accent} fillOpacity=".08" stroke={c.accent} strokeWidth="1.5" strokeDasharray={STITCH} />
      <ellipse cx={cx} cy={cy} rx={rx - 14} ry={ry - 14} fill="none" stroke={c.accent} strokeWidth="1" strokeDasharray="1.4 3.2" />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * (rx + 13), y = cy + Math.sin(a) * (ry + 13);
        return i % 2
          ? <circle key={i} cx={r2(x)} cy={r2(y)} r="2.2" fill={c.accent} />
          : <Floret key={i} x={x} y={y} r={8} c={c} rot={(a * 180) / Math.PI} />;
      })}
    </g>
  );
}

function Muslin({ c }: { c: FullColors }) {
  const W = 390, H = 844;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width={W} height={H} fill={c.heroVia} />
      <rect width={W} height={H} fill={c.heroTo} opacity=".35" />
      <Vine x1={30} x2={W - 30} y={44} c={c} />
      <Vine x1={30} x2={W - 30} y={H - 44} c={c} flip={-1} />
      <Paisley x={70} y={150} s={0.8} rot={-30} c={c} />
      <Paisley x={320} y={150} s={0.8} rot={30} c={c} />
      <Paisley x={70} y={720} s={0.8} rot={-150} c={c} />
      <Paisley x={320} y={720} s={0.8} rot={150} c={c} />
      <Medallion cx={195} cy={410} rx={136} ry={226} c={c} />
      {/* A bouquet at the top of the medallion */}
      <Floret x={195} y={156} r={13} c={c} />
      <Floret x={172} y={168} r={9} c={c} rot={-30} />
      <Floret x={218} y={168} r={9} c={c} rot={30} />
    </svg>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Muslin c={c} />
      <div className="absolute inset-x-[19%] top-[25%] bottom-[25%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5cqw] leading-tight" latinClass="font-italiana tracking-[0.12em] text-[4.6cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2cqw] font-pinyon text-inv-hero-text" amp="font-italiana"
          sizes={['text-[14cqw]', 'text-[11.5cqw]', 'text-[9.4cqw]', 'text-[7.6cqw]']} />
        {invite.message && <p className="mt-[2cqw] line-clamp-2 font-italiana text-[3.9cqw] leading-snug opacity-80">{invite.message}</p>}
        <p className="mt-[3cqw] font-italiana text-[4.8cqw] tracking-wide"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[0.5cqw] max-w-full truncate font-italiana text-[4cqw] opacity-80">{invite.venue || invite.city}</p>}
        {/* The accent here is white thread: the countdown takes the text colour instead. */}
        <div className="flex w-full justify-center" style={{ '--color-inv-accent': c.heroText } as React.CSSProperties}>
          <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
        </div>
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <svg viewBox="-30 -30 60 60" className="mx-auto h-12 w-12" aria-hidden="true"><Floret x={0} y={0} r={22} c={c} /></svg>
        <H2 className="mt-2 text-center font-pinyon text-[44px] leading-tight"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="rounded-[40px] p-1.5 text-center" style={{ background: on ? c.heroText : `color-mix(in srgb, ${c.accent} 35%, transparent)`, color: on ? c.heroVia : undefined }}>
                <div className="rounded-[34px] px-5 py-6" style={{ border: `1.5px dashed ${on ? c.heroVia : c.accent}` }}>
                  <H3 className="font-pinyon text-[34px] leading-tight">{ev.name}</H3>
                  <p className="mt-1 font-italiana text-[16px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-italiana text-[16px] opacity-85">{ev.venue}</p>}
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
  return (
    <SwatchSvg size={size} band={130}>
      <rect width="400" height="500" fill={c.heroVia} />
      <rect width="400" height="500" fill={c.heroTo} opacity=".35" />
      <Paisley x={66} y={96} s={0.6} rot={-30} c={c} />
      <Paisley x={334} y={96} s={0.6} rot={30} c={c} />
      <Paisley x={66} y={430} s={0.6} rot={-150} c={c} />
      <Paisley x={334} y={430} s={0.6} rot={150} c={c} />
      <Medallion cx={200} cy={250} rx={118} ry={166} c={c} n={22} />
      <SvgScript text={blessing} y={168} size={17} fill={c.heroText} latinFont={SVG_FONT.italiana} lang={design.lang} width={190} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText} textAnchor="middle">
        <text x="200" y="236" fontSize={fit(a, 46, 200, 0.5)}>{a}</text>
        <text x="200" y="262" fontSize="20" style={{ fontFamily: SVG_FONT.italiana }}>&amp;</text>
        <text x="200" y="304" fontSize={fit(b, 46, 200, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const chikan: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[40px] text-inv-heading', subClass: 'font-italiana text-muted' },
};
