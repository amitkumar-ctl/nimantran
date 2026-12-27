import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Nanhe Kadam (tiny footsteps; for a baby's naming, Annaprashan or Mundan):
 * a trail of little kumkum footprints walks up the page between scattered
 * rangoli flowers, each print appearing in turn (CSS .gp-draw), towards a
 * small round rangoli at the top. The baby's name sits below in round,
 * gentle letters; each function is a card with a pair of footprints.
 */

const W = 390, H = 844, MID = W / 2;

function Foot({ x, y, rot, flip, col, d }: { x: number; y: number; rot: number; flip?: boolean; col: string; d?: number }) {
  return (
    <g className={d !== undefined ? 'gp-draw' : undefined} style={d !== undefined ? { animationDelay: `${d}s` } : undefined} transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 -14c7 0 9 8 8 16c-1 9 -4 14 -9 14c-6 0 -7 -6 -6 -12c1 -8 1 -18 7 -18z" fill={col} />
      {[[-5, -20, 2.6], [0, -22, 2.4], [4, -21, 2.2], [7, -18, 2], [9, -14, 1.8]].map(([tx, ty, r], i) => <circle key={i} cx={tx} cy={ty} r={r} fill={col} />)}
    </g>
  );
}

function Flower({ x, y, r, c }: { x: number; y: number; r: number; c: FullColors }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={x} cy={r2(y - r)} rx={r * 0.45} ry={r * 0.8} fill={c.alt} opacity=".7" transform={`rotate(${a} ${x} ${y})`} />)}
      <circle cx={x} cy={y} r={r * 0.4} fill={c.accent} />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  // The footsteps' path: a gentle S from the bottom left up to the rangoli.
  const steps = Array.from({ length: 8 }, (_, i) => {
    const t = i / 7, y = 400 - t * 280, x = MID + Math.sin(t * Math.PI * 1.4) * 60 + (i % 2 ? 16 : -16);
    return { x: r2(x), y: r2(y), flip: i % 2 === 1, rot: Math.cos(t * Math.PI * 1.4) * -20 };
  });
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="30%" r="85%"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {[[50, 90, 14], [340, 150, 12], [60, 330, 10], [330, 360, 15], [100, 470, 9], [300, 60, 9]].map(([x, y, r], i) => <Flower key={i} x={x} y={y} r={r} c={c} />)}
      {/* A small round rangoli where the footsteps lead */}
      <g transform={`translate(${MID} 82)`}>
        {[34, 24, 14].map((r, i) => <circle key={r} r={r} fill={[c.alt, c.accent, '#fff'][i]} opacity=".85" />)}
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={r2(Math.cos((i / 12) * Math.PI * 2) * 42)} cy={r2(Math.sin((i / 12) * Math.PI * 2) * 42)} r="3" fill={c.primary} />)}
      </g>
      {steps.map((s, i) => <Foot key={i} x={s.x} y={s.y} rot={s.rot} flip={s.flip} col={c.primary} d={0.3 + i * 0.35} />)}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`kd-${design.id}`} /></svg>
      <div className="absolute inset-x-[10%] top-[52%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-baloo font-extrabold text-[6.4cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[1.5cqw] line-clamp-2 text-[3.6cqw] leading-snug opacity-80" latinClass="" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2cqw] font-baloo font-extrabold text-inv-heading" amp="text-inv-accent"
          sizes={['text-[15cqw]', 'text-[12.5cqw]', 'text-[10cqw]', 'text-[8cqw]']} />
        <p className="mt-[2.5cqw] font-baloo text-[4.5cqw] font-bold text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[56cqw] gap-1" />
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
        <H2 className="text-center font-baloo text-[30px] font-extrabold leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative overflow-hidden rounded-3xl px-6 py-6 text-center shadow-sm" style={{ background: on ? c.heroVia : '#fff', border: `2px solid ${c.alt}` }}>
                <svg viewBox="-20 -30 40 50" className="absolute right-3 top-3 h-10 w-8 opacity-60" aria-hidden="true"><Foot x={-6} y={0} rot={-10} col={c.primary} /><Foot x={8} y={-6} rot={10} flip col={c.primary} /></svg>
                <H3 className={`${scriptClass(ev.name, 'font-baloo')} text-[26px] font-extrabold leading-tight text-inv-heading`}>{ev.name}</H3>
                <p className="mt-1 text-[15px] font-semibold text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="text-[15px] text-ink/80">{ev.venue}</p>}
                {ev.note && <p className="text-sm text-ink/70">{ev.note}</p>}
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
  const name = b ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={150}>
      <g transform="translate(30 -20) scale(.85 .62)"><Art c={c} id={`kd-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={282} size={20} fill={c.primary} latinFont={SVG_FONT.baloo} lang={design.lang} width={240} />
      <text x="200" y="330" textAnchor="middle" fontSize={fit(name, 44, 280, 0.58)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const kadam: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[30px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};
