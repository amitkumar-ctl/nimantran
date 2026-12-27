import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Palna (for a Naamkaran / Barasala / cradle ceremony): a carved wooden
 * cradle hung with flowers rocks gently (CSS .jh-swing), with a toy moon,
 * star and parrot dangling above it on ribbons (.bd-bob) against a pastel
 * nursery wall. The baby's name sits below in a soft script; each function
 * is a rounded card with a little star.
 */

const W = 390, H = 844, MID = W / 2, CY = 300;

function Toy({ x, len, kind, c, d }: { x: number; len: number; kind: 'moon' | 'star' | 'parrot' | 'ball'; c: FullColors; d: number }) {
  const y = 40 + len;
  return (
    <g className="bd-bob" style={{ animationDelay: `${d}s` }}>
      <path d={`M${x} 40V${y - 12}`} stroke={c.accent} strokeWidth="1.5" />
      {kind === 'moon' && <path d={`M${x + 6} ${y - 14}a16 16 0 1 0 0 30a12 12 0 1 1 0 -30z`} fill={c.alt} />}
      {kind === 'star' && <path d={`M${x} ${y - 14}l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z`} fill={c.alt} />}
      {kind === 'ball' && <g><circle cx={x} cy={y} r="13" fill={c.accent} /><path d={`M${x - 13} ${y}h26M${x} ${y - 13}v26`} stroke="#fff" strokeWidth="2" /></g>}
      {kind === 'parrot' && <g><ellipse cx={x} cy={y} rx="10" ry="15" fill="#3aa86a" /><circle cx={x} cy={y - 12} r="7" fill="#3aa86a" /><path d={`M${x + 6} ${y - 13}l7 3 -7 3z`} fill="#e8431a" /><circle cx={x + 2} cy={y - 14} r="1.6" fill="#1a1a1a" /></g>}
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".7" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <pattern id={`${id}-dots`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 14l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" fill={c.accent} opacity=".12" /></pattern>
        <linearGradient id={`${id}-wood`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b07a3a" /><stop offset="1" stopColor="#7a4a1a" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-wall)`} />
      <rect width={W} height={H} fill={`url(#${id}-dots)`} />
      {/* A ribbon line with toys dangling */}
      <path d={`M40 40Q${MID} 60 ${W - 40} 40`} stroke={c.accent} strokeWidth="2" fill="none" />
      <Toy x={90} len={70} kind="moon" c={c} d={0} />
      <Toy x={150} len={100} kind="parrot" c={c} d={0.7} />
      <Toy x={240} len={90} kind="star" c={c} d={1.3} />
      <Toy x={300} len={64} kind="ball" c={c} d={0.4} />
      {/* The cradle, rocking from its ropes */}
      <g className="jh-swing" style={{ transformOrigin: `${MID}px 150px` }}>
        <path d={`M${MID - 96} ${CY - 20}L${MID} 150L${MID + 96} ${CY - 20}`} stroke="#7a4a1a" strokeWidth="3" fill="none" />
        {Array.from({ length: 9 }, (_, i) => {
          const t = (i + 1) / 10;
          return [[MID - 96 * t, 150 + (CY - 170) * t], [MID + 96 * t, 150 + (CY - 170) * t]].map(([x, y], k) => <circle key={`${i}${k}`} cx={r2(x)} cy={r2(y)} r="4.5" fill={i % 2 ? c.alt : '#fffdf2'} />);
        })}
        <path d={`M${MID - 120} ${CY - 20}Q${MID} ${CY + 70} ${MID + 120} ${CY - 20}`} fill={`url(#${id}-wood)`} stroke="#5a3210" strokeWidth="2" />
        <path d={`M${MID - 112} ${CY - 14}Q${MID} ${CY + 56} ${MID + 112} ${CY - 14}`} fill="none" stroke={c.alt} strokeWidth="2" strokeDasharray="4 4" />
        {/* A soft blanket peeping out */}
        <path d={`M${MID - 106} ${CY - 22}q106 -26 212 0`} fill={c.accent} opacity=".85" />
        <path d={`M${MID - 120} ${CY - 20}h240`} stroke="#5a3210" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={MID - 110 + i * 22} cy={CY + 4 + Math.sin((i / 10) * Math.PI) * 30} r="5" fill={i % 2 ? c.alt : '#fffdf2'} />)}
      </g>
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`pl-${design.id}`} /></svg>
      <div className="absolute inset-x-[10%] top-[46%] bottom-[8%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-italiana tracking-[0.1em] text-[6.4cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.6cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-pinyon text-inv-heading" amp="font-italiana text-inv-accent"
          sizes={['text-[17cqw]', 'text-[14cqw]', 'text-[11cqw]', 'text-[9cqw]']} />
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
        <H2 className="text-center font-italiana text-[32px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-6">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative rounded-[28px] border-2 border-dashed px-6 pb-6 pt-7 text-center" style={{ borderColor: c.accent, background: on ? c.heroVia : '#fff' }}>
                <svg viewBox="0 0 24 24" className="absolute left-1/2 top-0 h-7 w-7 -translate-x-1/2 -translate-y-1/2" aria-hidden="true"><path d="M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z" fill={c.alt} /></svg>
                <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight text-inv-heading`}>{ev.name}</H3>
                <p className="mt-1 font-lora text-[15px] font-semibold text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-lora text-[15px] text-ink/80">{ev.venue}</p>}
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
    <SwatchSvg size={size} band={130}>
      <g transform="translate(30 -20) scale(.85 .62)"><Art c={c} id={`pl-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={272} size={18} fill={c.primary} latinFont={SVG_FONT.italiana} lang={design.lang} width={240} />
      <text x="200" y="322" textAnchor="middle" fontSize={fit(name, 48, 280, 0.45)} style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const palna: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-italiana text-[32px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
