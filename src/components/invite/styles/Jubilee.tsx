import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Jubilee (for milestone anniversaries: silver 25, ruby 40, golden 50,
 * diamond 60): the years together in tall metallic numerals, framed by two
 * laurel branches, with two interlinked rings below and a glint sweeping
 * across the metal (CSS .sm-glint). The palette is the metal: silver, ruby,
 * gold or platinum. Each function is a card with a metallic rule.
 */

const W = 390, H = 844, MID = W / 2, CY = 250;

function Laurel({ flip, c }: { flip?: boolean; c: FullColors }) {
  return (
    <g transform={`translate(${MID} ${CY}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-30 110C-120 80 -130 -40 -80 -110" fill="none" stroke={c.accent} strokeWidth="2.5" />
      {Array.from({ length: 11 }, (_, i) => {
        const t = i / 10, a = Math.PI * (0.55 + t * 0.75), x = Math.cos(a) * 110 - 2, y = Math.sin(a) * -110 + 8;
        return <ellipse key={i} cx={r2(x)} cy={r2(y)} rx="6" ry="15" fill={c.accent} opacity=".85" transform={`rotate(${(a * 180) / Math.PI + 30} ${r2(x)} ${r2(y)})`} />;
      })}
    </g>
  );
}

function Art({ c, id, years }: { c: FullColors; id: string; years: number | null }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="28%" r="85%"><stop offset="0" stopColor={c.heroTo} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroFrom} /></radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".45" stopColor={c.accent} /><stop offset=".55" stopColor={c.alt} /><stop offset="1" stopColor="#ffffff" /></linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}-num`}><rect x={MID - 120} y={CY - 100} width="240" height="200" /></clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect x="18" y="18" width={W - 36} height={H - 36} fill="none" stroke={c.accent} strokeWidth="1.2" />
      <rect x="24" y="24" width={W - 48} height={H - 48} fill="none" stroke={c.accent} strokeOpacity=".4" strokeWidth="1" />
      <Laurel c={c} /><Laurel flip c={c} />
      {years !== null ? (
        <g>
          <text x={MID} y={CY + 44} textAnchor="middle" fontSize={String(years).length > 1 ? 120 : 140} style={{ fontFamily: SVG_FONT.bodoni }} fontWeight="700" fill={`url(#${id}-metal)`} stroke={c.alt} strokeOpacity=".5" strokeWidth="1">{years}</text>
          <g clipPath={`url(#${id}-num)`}><rect className="sm-glint" x="-260" y={CY - 120} width="140" height="260" fill={`url(#${id}-sheen)`} transform="rotate(18)" opacity=".6" /></g>
        </g>
      ) : null}
      {/* Two interlinked rings */}
      <g fill="none" strokeWidth="4" stroke={`url(#${id}-metal)`}>
        <circle cx={MID - 14} cy={CY + 104} r="20" /><circle cx={MID + 14} cy={CY + 104} r="20" />
      </g>
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`jb-${design.id}`} years={invite.age ?? null} /></svg>
      <div className="absolute inset-x-[11%] top-[48%] bottom-[8%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.6cqw] leading-tight text-inv-accent" latinClass="font-bodoni uppercase tracking-[0.2em] text-[4.2cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-2 text-[3.6cqw] leading-snug opacity-85" latinClass="font-bodoni italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-pinyon text-inv-hero-text" amp="font-bodoni italic text-inv-accent"
          sizes={['text-[13cqw]', 'text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]']} />
        <p className="mt-[3cqw] font-bodoni text-[4.5cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-bodoni text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-bodoni text-[30px] uppercase leading-tight tracking-[0.12em] text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="px-6 py-6 text-center" style={{ background: on ? c.accent : c.heroFrom, color: on ? c.heroFrom : undefined, borderTop: `3px solid ${c.accent}`, borderBottom: `3px solid ${c.accent}` }}>
                <H3 className={`${scriptClass(ev.name, 'font-pinyon')} text-[34px] leading-tight ${on ? '' : 'text-inv-accent'}`}>{ev.name}</H3>
                <p className="mt-1 font-bodoni text-[15px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-bodoni text-[15px] opacity-85">{ev.venue}</p>}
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
  const name = b ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={120}>
      <g transform="translate(44 -6) scale(.78 .6)"><Art c={c} id={`jb-s-${design.id}`} years={25} /></g>
      <SvgScript text={blessing} y={284} size={15} fill={c.accent} latinFont={SVG_FONT.bodoni} lang={design.lang} width={240} />
      <text x="200" y="328" textAnchor="middle" fontSize={fit(name, 36, 290, 0.45)} style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText}>{name}</text>
    </SwatchSvg>
  );
}

export const jubilee: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-bodoni text-[30px] text-inv-heading', subClass: 'font-bodoni italic text-muted' },
};
