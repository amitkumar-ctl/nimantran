import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Jhoola (for a Godh Bharai / Seemantham): the flower swing the mother-to-be
 * sits on. Ropes wound with marigolds and jasmine hang from a garlanded beam,
 * the seat is cushioned and trimmed with flowers, and the whole swing sways
 * gently (CSS .jh-swing). Petals drift down. Each function is a card hung
 * from two flower ropes.
 */

const W = 390, H = 844, MID = W / 2, BEAM = 70, SEAT = 330;

function FlowerRope({ x1, y1, x2, y2, c }: { x1: number; y1: number; x2: number; y2: number; c: FullColors }) {
  const n = 18;
  return (
    <g>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#3f8a3a" strokeWidth="3" />
      {Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
        return i % 2 ? <circle key={i} cx={r2(x)} cy={r2(y)} r="5.5" fill={c.alt} />
          : <g key={i}>{[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={r2(x)} cy={r2(y - 3)} rx="2" ry="4" fill="#fffdf2" transform={`rotate(${d} ${r2(x)} ${r2(y)})`} />)}</g>;
      })}
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <circle cx={MID} cy={SEAT - 80} r="190" fill={`url(#${id}-glow)`} />
      {/* The garlanded beam */}
      <rect x="40" y={BEAM - 10} width={W - 80} height="20" rx="10" fill="#8a5a2a" />
      {Array.from({ length: 17 }, (_, i) => {
        const x = 48 + i * ((W - 96) / 16);
        return <g key={i}><path d={`M${r2(x)} ${BEAM + 8}c-6 8 -5 22 0 28c5 -6 6 -20 0 -28z`} fill={i % 2 ? '#3f8a3a' : '#5ca54a'} /><circle cx={r2(x + 11)} cy={BEAM + 4} r="6" fill={i % 2 ? c.alt : c.accent} /></g>;
      })}
      {/* The swing, swaying from the beam */}
      <g className="jh-swing" style={{ transformOrigin: `${MID}px ${BEAM}px` }}>
        <FlowerRope x1={MID - 110} y1={BEAM + 10} x2={MID - 110} y2={SEAT} c={c} />
        <FlowerRope x1={MID + 110} y1={BEAM + 10} x2={MID + 110} y2={SEAT} c={c} />
        <rect x={MID - 128} y={SEAT - 4} width="256" height="22" rx="8" fill="#8a5a2a" />
        <path d={`M${MID - 118} ${SEAT - 2}q118 -36 236 0z`} fill={c.accent} />
        <path d={`M${MID - 118} ${SEAT - 2}q118 -36 236 0`} fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="3 5" />
        {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={MID - 120 + i * 20} cy={SEAT + 22} r="6" fill={i % 2 ? c.alt : '#fffdf2'} />)}
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${MID - 96 + i * 32} ${SEAT + 28}v22`} stroke={c.alt} strokeWidth="2" />)}
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={MID - 96 + i * 32} cy={SEAT + 54} r="4" fill={c.accent} />)}
      </g>
      {/* Petals drifting down */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = 20 + ((i * 113) % (W - 40));
        return <ellipse key={i} className="bd-fall" style={{ animationDelay: `${(i * 0.7) % 8}s`, animationDuration: `${9 + (i % 3)}s` }} cx={x} cy={-20} rx="4" ry="7" fill={i % 3 ? c.alt : c.accent} opacity=".7" />;
      })}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`jh-${design.id}`} /></svg>
      <div className="absolute inset-x-[10%] top-[48%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-pinyon text-[9cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.5cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-italiana text-inv-heading" amp="font-pinyon text-inv-accent"
          sizes={['text-[12cqw]', 'text-[10cqw]', 'text-[8.4cqw]', 'text-[7cqw]']} />
        <p className="mt-[3cqw] font-lora text-[4.3cqw] font-semibold text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-lora text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-pinyon text-[42px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-4 space-y-2">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative pt-10 text-center">
                {/* Hung from two flower ropes */}
                {['left-[18%]', 'right-[18%]'].map((p) => <span key={p} aria-hidden="true" className={`absolute top-0 ${p} h-10 w-[5px] rounded-full`} style={{ background: `repeating-linear-gradient(${c.alt} 0 6px, #fffdf2 6px 12px)` }} />)}
                <div className="rounded-2xl border-2 px-6 py-6 shadow-sm" style={{ borderColor: c.accent, background: on ? c.heroVia : '#fff' }}>
                  <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight text-inv-heading`}>{ev.name}</H3>
                  <p className="mt-1 font-lora text-[15px] font-semibold text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-lora text-[15px] text-ink/80">{ev.venue}</p>}
                  {ev.note && <p className="text-sm text-ink/70">{ev.note}</p>}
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
    <SwatchSvg size={size} band={110}>
      <g transform="translate(20 -10) scale(.9 .6)"><Art c={c} id={`jh-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={278} size={28} fill={c.primary} latinFont={SVG_FONT.pinyon} lang={design.lang} width={240} />
      <text x="200" y="318" textAnchor="middle" fontSize={fit(`${a} & ${b}`, 32, 290, 0.5)} style={{ fontFamily: SVG_FONT.italiana }} fill={c.heading}>{b ? `${a} & ${b}` : a}</text>
    </SwatchSvg>
  );
}

export const jhoola: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[42px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
