import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Dwaar (for a Griha Pravesh): the front door of the new home, dressed for the
 * first welcome. A mango-leaf and marigold toran sways across a carved wooden
 * frame, the doors stand open on a warm lit room, brass kalash and diyas wait
 * at the threshold beside a rangoli. The hosts' names sit in the doorway's
 * light; each function is a brass name plate.
 */

const W = 390, H = 844, MID = W / 2;
const DL = 70, DR = W - 70, DT = 196, DB = 724;
const DOOR = `M${DL} ${DB}V${DT + 70}Q${DL} ${DT} ${MID} ${DT - 18}Q${DR} ${DT} ${DR} ${DT + 70}V${DB}Z`;

/** Mango leaves and marigolds on a string; it sways gently (CSS .gp-sway). */
function Toran({ y, c }: { y: number; c: FullColors }) {
  const n = 17;
  return (
    <g className="gp-sway" style={{ transformOrigin: `${MID}px ${y}px` }}>
      <path d={`M${DL - 26} ${y}Q${MID} ${y + 14} ${DR + 26} ${y}`} stroke={c.deep} strokeWidth="2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1), x = DL - 20 + (DR - DL + 40) * t, yy = y + Math.sin(t * Math.PI) * 7;
        return i % 2 ? (
          <g key={i}>
            {[0, 1, 2].map((k) => <circle key={k} cx={r2(x)} cy={r2(yy + 6 + k * 9)} r={k === 2 ? 5 : 4.4} fill={k % 2 ? c.accent : c.alt} stroke={c.deep} strokeOpacity=".3" strokeWidth=".7" />)}
          </g>
        ) : (
          <path key={i} d={`M${r2(x)} ${r2(yy)}c-7 9 -6 25 0 33c6 -8 7 -24 0 -33z`} fill={i % 4 ? '#3f8a3a' : '#5ca54a'} stroke="#24521f" strokeWidth=".7" />
        );
      })}
    </g>
  );
}

/** A brass kalash with mango leaves and a coconut. */
function Kalash({ x, y, s, c }: { x: number; y: number; s: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="2" rx="22" ry="4" fill="#000" opacity=".25" />
      <path d="M-18 0C-24 -16 -14 -32 -8 -34H8C14 -32 24 -16 18 0Z" fill={c.accent} stroke={c.deep} strokeWidth="1.2" />
      <path d="M-16 -14H16" stroke={c.deep} strokeOpacity=".5" strokeWidth="1.5" />
      <rect x="-9" y="-40" width="18" height="6" rx="2" fill={c.alt} stroke={c.deep} strokeWidth="1" />
      {[-1, 1].flatMap((d) => [8, 20].map((a) => <path key={`${d}${a}`} d={`M0 -40c${d * a * 0.6} -6 ${d * a} -14 ${d * (a + 6)} -22c${-d * 8} 2 ${-d * 16} 10 ${-d * (a + 6)} 22z`} fill="#3f8a3a" stroke="#24521f" strokeWidth=".6" />))}
      <ellipse cy="-50" rx="9" ry="11" fill="#8a5a2a" stroke={c.deep} strokeWidth="1" />
      <path d="M-3 -60q3 -6 6 0" stroke="#5a3a1a" strokeWidth="1.5" fill="none" />
    </g>
  );
}

/** A little clay diya; its flame flickers (CSS .gp-flame). */
function Diya({ x, y, c, d = 0 }: { x: number; y: number; c: FullColors; d?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-12" r="14" fill={c.accent} opacity=".18" />
      <path d="M-11 -2Q0 8 11 -2L8 -5H-8Z" fill="#b5562a" stroke="#6a2a12" strokeWidth=".8" />
      <path className="gp-flame" style={{ animationDelay: `${d}s`, transformOrigin: '0px -5px' }} d="M0 -18C-4 -11 -3 -6 0 -5C3 -6 4 -11 0 -18Z" fill="#ffd36a" stroke="#ff9a2a" strokeWidth=".8" />
    </g>
  );
}

/** Half a rangoli at the threshold. */
function Threshold({ c }: { c: FullColors }) {
  const cy = DB + 4;
  return (
    <g>
      {[78, 60, 42, 24].map((r, i) => <path key={r} d={`M${MID - r} ${cy}A${r} ${r * 0.42} 0 0 0 ${MID + r} ${cy}`} fill={[c.alt, c.accent, c.primary, c.heroText][i]} fillOpacity={i === 3 ? 0.9 : 0.85} />)}
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (i + 0.5) / 9, x = MID + Math.cos(a) * 66, y = cy + Math.sin(a) * 66 * 0.42;
        return <circle key={i} cx={r2(x)} cy={r2(y)} r="3.2" fill={c.heroText} />;
      })}
    </g>
  );
}

function Door({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <radialGradient id={`${id}-light`} cx="50%" cy="62%" r="62%"><stop offset="0" stopColor={c.accent} stopOpacity=".5" /><stop offset=".55" stopColor={c.deep} stopOpacity=".9" /><stop offset="1" stopColor={c.deep} /></radialGradient>
        <pattern id={`${id}-wood`} width="12" height="40" patternUnits="userSpaceOnUse"><rect width="12" height="40" fill="#5a3218" /><path d="M3 0V40M9 0C10 14 8 26 9 40" stroke="#3e2010" strokeWidth="1" opacity=".6" /></pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-wall)`} />
      {/* Lime-washed wall with a faint dado line */}
      <path d={`M0 ${DB + 20}H${W}`} stroke={c.accent} strokeOpacity=".25" strokeWidth="2" />
      <rect y={DB + 20} width={W} height={H - DB - 20} fill={c.deep} opacity=".35" />
      {/* Carved frame */}
      <path d={DOOR} transform={`translate(${MID} ${(DT + DB) / 2}) scale(1.13 1.06) translate(${-MID} ${-(DT + DB) / 2})`} fill={`url(#${id}-wood)`} stroke={c.accent} strokeWidth="2" />
      <path d={DOOR} transform={`translate(${MID} ${(DT + DB) / 2}) scale(1.065 1.03) translate(${-MID} ${-(DT + DB) / 2})`} fill="none" stroke={c.accent} strokeOpacity=".7" strokeWidth="1" strokeDasharray="2 5" />
      {/* The open doorway, lit from inside */}
      <path d={DOOR} fill={`url(#${id}-light)`} />
      {/* Door leaves swung open, seen edge-on */}
      {[[DL, 1], [DR, -1]].map(([x, d]) => (
        <g key={x}>
          <path d={`M${x} ${DB}V${DT + 70}L${x + d * 26} ${DT + 92}V${DB - 14}Z`} fill={`url(#${id}-wood)`} stroke={c.accent} strokeOpacity=".7" />
          {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + d * 13} cy={DT + 120 + k * 92} r="2.6" fill={c.accent} />)}
        </g>
      ))}
      <Toran y={DT - 26} c={c} />
      <Threshold c={c} />
      <Kalash x={DL - 30} y={DB + 2} s={1.05} c={c} />
      <Kalash x={DR + 30} y={DB + 2} s={1.05} c={c} />
      <Diya x={MID - 104} y={DB + 30} c={c} />
      <Diya x={MID + 104} y={DB + 30} c={c} d={0.6} />
      <Diya x={MID - 40} y={DB + 52} c={c} d={1.1} />
      <Diya x={MID + 40} y={DB + 52} c={c} d={0.3} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Door c={c} id={`dw-${design.id}`} /></svg>
      <div className="absolute inset-x-[22%] top-[27%] bottom-[16%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.2cqw] leading-tight text-inv-accent" latinClass="font-marcellus tracking-[0.12em] text-[4cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2.5cqw] line-clamp-3 text-[3.6cqw] leading-snug opacity-85" latinClass="font-marcellus" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[3cqw] font-pinyon text-inv-hero-text [text-shadow:0_2px_14px_rgba(0,0,0,.45)]" amp="font-marcellus text-inv-accent"
          sizes={['text-[13cqw]', 'text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]']} />
        <p className="mt-[3.5cqw] font-marcellus text-[4.6cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[0.5cqw] max-w-full truncate font-marcellus text-[3.8cqw] opacity-90">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3.5cqw] max-w-[54cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative overflow-hidden bg-inv-surface px-6 py-16 sm:py-20">
      <div className="relative mx-auto max-w-md">
        <H2 className="text-center font-marcellus text-[30px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              // A brass name plate on a wooden board, screwed at the corners.
              <li key={ev.id} className="relative rounded-xl p-[6px] shadow-md" style={{ background: 'linear-gradient(135deg,#6a3a1c,#4a2410)' }}>
                <div className="relative rounded-lg px-6 py-5 text-center" style={{ background: on ? `linear-gradient(135deg, ${c.accent}, ${c.alt})` : `linear-gradient(135deg, ${c.surface}, #fff)`, color: c.deep }}>
                  {[['left-2 top-2'], ['right-2 top-2'], ['left-2 bottom-2'], ['right-2 bottom-2']].map(([p]) => <span key={p} aria-hidden="true" className={`absolute ${p} h-2 w-2 rounded-full`} style={{ background: c.deep, opacity: 0.45 }} />)}
                  <H3 className={`${scriptClass(ev.name, 'font-marcellus')} text-[24px] leading-tight`}>{ev.name}</H3>
                  <p className="mt-1 font-marcellus text-[15px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="text-[15px] opacity-85">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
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
    <SwatchSvg size={size} band={150}>
      <g transform="translate(-13 -40) scale(1.06 .66)"><Door c={c} id={`dw-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={192} size={15} fill={c.accent} latinFont={SVG_FONT.marcellus} lang={design.lang} width={170} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText} textAnchor="middle">
        <text x="200" y="250" fontSize={fit(a, 42, 180, 0.5)}>{a}</text>
        <text x="200" y="276" fontSize="17" fill={c.accent} style={{ fontFamily: SVG_FONT.marcellus }}>&amp;</text>
        <text x="200" y="316" fontSize={fit(b, 42, 180, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const dwaar: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-marcellus text-[30px] text-inv-accent', subClass: 'font-marcellus opacity-80' },
};
