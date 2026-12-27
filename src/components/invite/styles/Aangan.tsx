import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Aangan (for a Griha Pravesh): the courtyard of the new home seen from
 * above, where a rangoli draws itself ring by ring in bright powder colours
 * (CSS .gp-draw) and a ring of diyas flickers around it (.gp-flame). The
 * hosts' names sit below in round, festive letters; each function is a card
 * with rangoli corners.
 */

const W = 390, H = 844, MID = W / 2, CY = 226;

/** The rangoli: petal rings, dots and a lotus centre. Ring `i` draws in after `i` × 0.5 s. */
function Rangoli({ c, cx, cy, s = 1, anim = true }: { c: FullColors; cx: number; cy: number; s?: number; anim?: boolean }) {
  const cols = [c.alt, c.accent, c.primary, c.heroText, '#2f9a6a'];
  const ring = (i: number, n: number, r: number, len: number, wide: number) => (
    <g key={i} className={anim ? 'gp-draw' : undefined} style={anim ? { animationDelay: `${i * 0.5}s` } : undefined}>
      {Array.from({ length: n }, (_, k) => (
        <path key={k} transform={`rotate(${(k / n) * 360 + (i % 2 ? 180 / n : 0)} ${cx} ${cy})`}
          d={`M${cx} ${cy - r}c-${wide} -${len * 0.3} -${wide} -${len * 0.8} 0 -${len}c${wide} ${len * 0.2} ${wide} ${len * 0.7} 0 ${len}z`}
          fill={cols[i % cols.length]} stroke={c.deep} strokeOpacity=".35" strokeWidth=".8" />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <circle cx={cx} cy={cy} r="168" fill={c.deep} opacity=".25" />
      {ring(4, 32, 128, 30, 7)}
      {ring(3, 24, 98, 30, 9)}
      {ring(2, 16, 66, 34, 12)}
      {ring(1, 12, 34, 32, 11)}
      <g className={anim ? 'gp-draw' : undefined} style={anim ? { animationDelay: '2.5s' } : undefined}>
        {Array.from({ length: 40 }, (_, k) => {
          const a = (k / 40) * Math.PI * 2;
          return <circle key={k} cx={r2(cx + Math.cos(a) * 162)} cy={r2(cy + Math.sin(a) * 162)} r="3.4" fill={k % 2 ? c.heroText : c.accent} />;
        })}
        <circle cx={cx} cy={cy} r="150" fill="none" stroke={c.heroText} strokeOpacity=".7" strokeWidth="2" strokeDasharray="6 5" />
      </g>
      <circle cx={cx} cy={cy} r="22" fill={c.accent} stroke={c.deep} strokeWidth="1" />
      <circle cx={cx} cy={cy} r="11" fill={c.primary} />
      <circle cx={cx} cy={cy} r="4" fill={c.heroText} />
    </g>
  );
}

function Diya({ x, y, d = 0 }: { x: number; y: number; d?: number }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      <circle cy="-10" r="13" fill="#ffcf6a" opacity=".22" />
      <path d="M-10 -2Q0 7 10 -2L7 -5H-7Z" fill="#b5562a" stroke="#6a2a12" strokeWidth=".8" />
      <path className="gp-flame" style={{ animationDelay: `${d}s`, transformOrigin: '0px -5px' }} d="M0 -17C-4 -10 -3 -6 0 -5C3 -6 4 -10 0 -17Z" fill="#ffd36a" stroke="#ff9a2a" strokeWidth=".8" />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-floor`} cx="50%" cy="32%" r="80%"><stop offset="0" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroFrom} /></radialGradient>
        <pattern id={`${id}-tiles`} width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 0H48V48" fill="none" stroke={c.heroText} strokeOpacity=".06" strokeWidth="1.5" /></pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-floor)`} />
      <rect width={W} height={H} fill={`url(#${id}-tiles)`} />
      <Rangoli c={c} cx={MID} cy={CY} s={0.9} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        return <Diya key={k} x={MID + Math.cos(a) * 166} y={CY + Math.sin(a) * 166 + 8} d={(k * 0.37) % 1.5} />;
      })}
      {/* A rangoli border along the bottom */}
      {Array.from({ length: 13 }, (_, k) => {
        const x = 15 + k * 30;
        return (
          <g key={k}>
            <path d={`M${x} ${H - 26}l15 -13l15 13l-15 13z`} fill={k % 2 ? c.accent : c.alt} opacity=".85" />
            <circle cx={x + 15} cy={H - 26} r="3" fill={c.heroText} />
          </g>
        );
      })}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`ag-${design.id}`} /></svg>
      <div className="absolute inset-x-[8%] top-[50.5%] bottom-[7.5%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.6cqw] leading-tight text-inv-accent" latinClass="font-baloo font-extrabold tracking-[0.08em] text-[4.6cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[1.5cqw] line-clamp-2 text-[3.4cqw] leading-snug opacity-85" latinClass="" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2cqw] font-baloo font-extrabold text-inv-hero-text" amp="text-inv-accent"
          sizes={['text-[10cqw]', 'text-[8.8cqw]', 'text-[7.6cqw]', 'text-[6.4cqw]']} />
        <p className="mt-[2.5cqw] font-baloo text-[4.6cqw] font-bold text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate text-[3.8cqw] opacity-90">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Corner({ className, c }: { className: string; c: FullColors }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute h-9 w-9 ${className}`} aria-hidden="true">
      {[0, 1, 2].map((i) => <path key={i} d={`M${4 + i * 8} 4Q${4 + i * 8} ${4 + i * 8} 4 ${4 + i * 8}`} fill="none" stroke={[c.alt, c.accent, c.primary][i]} strokeWidth="3" strokeLinecap="round" />)}
      <circle cx="6" cy="6" r="3" fill={c.accent} />
    </svg>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-baloo text-[30px] font-extrabold leading-tight text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative rounded-2xl px-6 py-6 text-center" style={{ background: on ? c.accent : 'rgba(255,255,255,.07)', color: on ? c.heroFrom : undefined, border: `2px solid ${c.accent}` }}>
                <Corner c={c} className="left-1 top-1" /><Corner c={c} className="right-1 top-1 -scale-x-100" />
                <Corner c={c} className="bottom-1 left-1 -scale-y-100" /><Corner c={c} className="bottom-1 right-1 -scale-100" />
                <H3 className={`${scriptClass(ev.name, 'font-baloo')} text-[26px] font-extrabold leading-tight ${on ? '' : 'text-inv-accent'}`}>{ev.name}</H3>
                <p className="mt-1 text-[15px] font-semibold"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="text-[15px] opacity-85">{ev.venue}</p>}
                {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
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
    <SwatchSvg size={size} band={130}>
      <rect width="400" height="500" fill={c.heroVia} />
      <g transform="translate(40 -20) scale(.82 .6)"><Art c={c} id={`ag-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={318} size={15} fill={c.accent} latinFont={SVG_FONT.baloo} lang={design.lang} width={240} />
      <g style={{ fontFamily: SVG_FONT.baloo, fontWeight: 800 }} fill={c.heroText} textAnchor="middle">
        <text x="200" y="350" fontSize={fit(`${a} & ${b}`, 28, 300, 0.55)}>{a} &amp; {b}</text>
      </g>
    </SwatchSvg>
  );
}

export const aangan: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[30px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};
