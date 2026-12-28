import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SvgScript, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Balloon, Crown, DateRow, Dots, MID, ordinal, PartyDefs, PartyEvents, Pennants, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Sunehra Ank (a birthday): the age as a big rounded number with the child's
 * photo inside it, edged in white and gold, under a glitter crown, with gold
 * bunting, shiny balloons and a soft sunburst. With no photo the number is
 * gold glitter; with no age the photo sits in a round gold frame. The name
 * in gold script, the date as MONTH ─ 28 ─ TIME.
 */

/** The number (or a circle when there's no age), as a shape to fill and to edge. */
function Shape({ age, id }: { age: number | null; id: string }) {
  if (age === null) return <circle id={`${id}-shape`} cx={MID} cy={330} r={150} />;
  const n = String(age);
  return <text id={`${id}-shape`} x={n.length > 1 ? MID - 4 : MID - 12} y={488} textAnchor="middle" style={{ fontFamily: SVG_FONT.baloo, fontWeight: 800, fontSize: n.length > 2 ? 250 : n.length > 1 ? 330 : 420 }}>{n}</text>;
}

function Art({ c, id, age, pic, placeholder, metal, en = true }: { c: FullColors; id: string; age: number | null; pic: Pic | null; placeholder: boolean; metal: string; en?: boolean }) {
  const n = age === null ? '' : String(age);
  const balls = (alt: string) => [metal, alt, metal];
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs>
        <clipPath id={`${id}-clip`}><Shape age={age} id={`${id}-c`} /></clipPath>
        <radialGradient id={`${id}-fade`}><stop offset="0" stopColor="#fff" /><stop offset=".6" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id={`${id}-burst`}><rect width={W} height={H} fill={`url(#${id}-fade)`} /></mask>
        <g id={`${id}-shapeDef`}><Shape age={age} id={id} /></g>
      </defs>
      <rect width={W} height={H} fill={c.heroFrom} />
      <g opacity=".6" mask={`url(#${id}-burst)`}>
        {Array.from({ length: 36 }, (_, i) => { const a = (i * Math.PI) / 18, b = ((i + 0.5) * Math.PI) / 18; return <path key={i} d={`M${MID} 330L${MID + Math.cos(a) * 560} ${330 + Math.sin(a) * 560}L${MID + Math.cos(b) * 560} ${330 + Math.sin(b) * 560}Z`} fill={c.heroVia} />; })}
      </g>
      <Pennants x1={-10} y1={18} x2={230} y2={40} sag={26} n={8} fills={[`url(#${id}-glit)`]} />
      <Pennants x1={160} y1={30} x2={400} y2={10} sag={22} n={8} fills={[`url(#${id}-glit)`]} />
      <Dots n={40} cols={['#d4a640', '#f1d27a', c.accent]} y0={80} y1={780} />
      {/* The number: a gold edge, a white edge, then the photo (or glitter) inside. */}
      <g filter={`url(#${id}-lift)`}>
        <use href={`#${id}-shape`} fill={`url(#${id}-gold)`} stroke={`url(#${id}-gold)`} strokeWidth="24" strokeLinejoin="round" />
        <use href={`#${id}-shape`} fill="#fff" stroke="#fff" strokeWidth="18" strokeLinejoin="round" />
      </g>
      <g clipPath={`url(#${id}-clip)`}>
        {pic ? <SvgPic pic={pic} x={age === null ? MID - 150 : 40} y={age === null ? 180 : 140} w={age === null ? 300 : 310} h={age === null ? 300 : 370} fill={age === null ? 0.7 : 0.55} faceY={0.36} />
          : placeholder ? <SvgPicPlaceholder id={id} x={40} y={140} w={310} h={370} label="" />
          : <><rect x="0" y="0" width={W} height={H} fill={`url(#${id}-glit)`} /><rect x="0" y="0" width={W} height={H} fill={`url(#${id}-sheen)`} /></>}
      </g>
      {age !== null && n.length === 1 && en && <text x={MID + 76} y={262} style={{ fontFamily: SVG_FONT.vibes, fontSize: 56 }} fill={`url(#${id}-goldText)`}>{ordinal(age)}</text>}
      <Crown x={MID - (n.length === 1 ? 12 : 0)} y={age === null ? 160 : 150} s={0.9} id={id} />
      {[[40, 360, 30, 0, -10], [14, 430, 24, 1, -4], [58, 440, 22, 0, 6], [356, 330, 28, 0, 10], [378, 400, 22, 1, 4], [338, 410, 20, 0, -6]].map(([x, y, r, k, tilt], i) => (
        <Balloon key={i} x={x} y={y} r={r} fill={balls(`url(#${id}-ballW)`)[k]} tilt={tilt} string={120} bob={(i * 0.5) % 2.4} />
      ))}
      {/* Gold line art at the foot: a tiered cake and gifts. */}
      <g fill="none" stroke="#c99a35" strokeWidth="1.6" strokeLinejoin="round">
        <g transform="translate(44 836) scale(.7)"><rect x="-40" y="-26" width="80" height="26" rx="3" /><rect x="-30" y="-48" width="60" height="22" rx="3" /><rect x="-20" y="-66" width="40" height="18" rx="3" /><path d="M-40 -18q10 8 20 0t20 0t20 0t20 0M-30 -40q7.5 6 15 0t15 0t15 0t15 0M0 -66v-12" /></g>
        {[[92, 0.6], [350, 0.6]].map(([x, s]) => <g key={x} transform={`translate(${x} 836) scale(${s})`}><rect x="-22" y="-30" width="44" height="30" /><rect x="-26" y="-40" width="52" height="10" /><path d="M0 -40V0M0 -40c-10 -14 -22 -10 -16 -2zM0 -40c10 -14 22 -10 16 -2z" /></g>)}
        <path d="M0 838H390" strokeWidth="1" />
      </g>
    </>
  );
}

const metalOf = (id: string, design: StyleProps['design']) => (/-(gulabi|chandi)$/.test(design.id) ? `url(#${id}-ballA)` : `url(#${id}-ball)`);

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `ak-${design.id}`, age = invite.age ?? null;
  const pic = picOf(invite);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <Art c={c} id={id} age={age} pic={pic} placeholder={wantsPlaceholder(invite, framed)} metal={metalOf(id, design)} en={t.lang === 'en'} />
      </svg>
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute top-[26%] left-[5%] -rotate-[16deg] text-[5.2cqw] text-inv-accent" latinClass="font-script text-[7.6cqw]" />}
      <div className="absolute inset-x-[8%] top-[63%] bottom-[9%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 text-[4cqw] leading-snug text-inv-heading opacity-85" latinClass="font-pinyon text-[7cqw] leading-tight text-inv-accent opacity-100" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-script')} mt-[1cqw] bg-gradient-to-b from-[#e2b955] via-[#b8862b] to-[#8a6416] bg-clip-text pb-[1cqw] text-transparent ${invite.partner1.length > 12 ? 'text-[12cqw]' : 'text-[17cqw]'} leading-[1.1]`}>{invite.partner1}</H1>
        <DateRow invite={invite} t={t} className="mt-[2cqw]" dayClass="font-bodoni text-[15cqw] font-bold text-inv-accent" sideClass="font-cinzel text-[3.4cqw] font-semibold tracking-[.12em] text-inv-heading" rule="border-inv-accent/60" />
        {(invite.venue || invite.city) && <p className="mt-[3cqw] max-w-full font-cinzel text-[3.2cqw] font-semibold tracking-[.08em] text-inv-heading uppercase">{invite.venue}{invite.venue && invite.city ? ', ' : ''}<span className="normal-case">{invite.city}</span></p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design), id = `ake-${props.design.id}`;
  return <PartyEvents {...props} c={c} title="font-script text-[44px] font-normal"
    emblem={() => <svg viewBox="-60 -40 120 80" className="h-full w-full"><PartyDefs id={id} c={c} /><Crown x={0} y={0} s={0.8} id={id} /></svg>} />;
}

function Swatch({ design, names: [a], blessing, size }: SwatchProps) {
  const c = colorsOf(design), id = `aks-${design.id}`;
  return (
    <SwatchSvg size={size} band={150}>
      <rect width="400" height="500" fill={c.heroFrom} />
      <g transform="translate(5 -40) scale(1.0 .74)"><Art c={c} id={id} age={1} pic={null} placeholder metal={`url(#${id}-ball)`} /></g>
      <SvgScript text={blessing} y={322} size={20} fill={c.accent} latinFont={SVG_FONT.pinyon} lang={design.lang} width={240} />
      <text x="200" y="370" textAnchor="middle" fontSize={fit(a, 52, 260, 0.5)} style={{ fontFamily: SVG_FONT.vibes }} fill={c.accent}>{a}</text>
    </SwatchSvg>
  );
}

export const ank: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[44px] text-inv-heading', subClass: 'text-muted' },
};
