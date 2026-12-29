import type { ReactNode } from 'react';
import { ArtHero, colorsOf, fit, ScriptText, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Butterfly } from './critters';
import { Hearts, Leaves, PartyDefs, PartyEvents, H, MID, W } from './party';
import { CoupleBack, CoupleEmbrace, CoupleHands, Father, MotherProfile, MotherSeated, ParentsToBe, RingExchange } from './people';
import { Banana, Ganesha } from './Phere';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';
import { CardText, Chair, Cottage, FairyLights, KalashCoconut, Lantern, MandapCarpet, Marigolds, PujaChowki, Rose, RoseCorner, Tricolour, Wisteria } from './scenery';

/*
 * Thirteen illustrated looks that share one shape: a scene drawn at the phone's
 * 390×844, the words in a box of their own (CardText), the functions as soft
 * cards, and a thumbnail made from the same scene.
 *   Weddings: Mandap Darshan, Saath, Ishq. Engagements: Save the Date (photo), Wisteria.
 *   Griha pravesh: Sweet Home, Genda, Vandana, Satyanarayan Katha.
 *   Godh bharai: Seemant, Mamta, Hamsafar. Shradhanjali: Tiranga (photo).
 */
type ArtProps = { c: FullColors; id: string; pic: Pic | null; placeholder: boolean };
type TextProps = Omit<Parameters<typeof CardText>[0], 'invite' | 't' | 'H1' | 'ink' | 'accent'> & { ink?: (c: FullColors) => string; accent?: (c: FullColors) => string };

function look(prefix: string, Art: (p: ArtProps) => ReactNode, text: TextProps, o: { title: string; emblem?: (c: FullColors) => ReactNode; band?: number; swatch?: (c: FullColors, a: string, b: string) => ReactNode; over?: (invite: StyleProps['invite'], c: FullColors) => ReactNode }): StyleView {
  function Hero({ invite, design, framed, H1, t }: StyleProps) {
    const c = colorsOf(design), id = `${prefix}-${design.id}`;
    const { ink = (k: FullColors) => k.heading, accent = (k: FullColors) => k.accent, ...rest } = text;
    return (
      <ArtHero framed={framed}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} /></svg>
        <CardText invite={invite} t={t} H1={H1} ink={ink(c)} accent={accent(c)} {...rest} />
        {o.over?.(invite, c)}
      </ArtHero>
    );
  }
  function Events(props: StyleProps) {
    const c = colorsOf(props.design);
    return <PartyEvents {...props} c={c} title={o.title} emblem={o.emblem ? () => <svg viewBox="-40 -40 80 80" className="h-full w-full">{o.emblem!(c)}</svg> : undefined} />;
  }
  function Swatch({ design, names: [a, b], size }: SwatchProps) {
    const c = colorsOf(design), id = `${prefix}s-${design.id}`;
    return (
      <SwatchSvg size={size} band={o.band ?? 130}>
        <g transform="translate(5 -20) scale(1 .76)"><Art c={c} id={id} pic={null} placeholder /></g>
        {o.swatch?.(c, a, b)}
      </SwatchSvg>
    );
  }
  return { Hero, Events, Swatch, rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: `${o.title} text-inv-heading`, subClass: 'text-muted' } };
}
const scriptNames = (y: number, fill: string) => function ScriptNames(c: FullColors, a: string, b: string) { const s = b ? `${a} & ${b}` : a; return <text x="200" y={y} textAnchor="middle" fontSize={fit(s, 40, 260, 0.48)} style={{ fontFamily: SVG_FONT.vibes }} fill={fill === 'accent' ? c.accent : fill}>{s}</text>; };
const Lotus = ({ x, y, s = 1, c = '#f3a3b8' }: { x: number; y: number; s?: number; c?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{[-50, -25, 0, 25, 50].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-9 -12 -8 -30 0 -38C8 -30 9 -12 0 0Z" fill={a === 0 ? c : '#f8c6d3'} />)}<ellipse cy="2" rx="26" ry="5" fill="#5aa44a" /></g>;
const Strands = ({ n, flowerC }: { n: number; flowerC?: string }) => <g>{Array.from({ length: n }, (_, i) => { const x = 8 + i * (374 / (n - 1)), len = 40 + Math.abs((n - 1) / 2 - i) * 10; return <g key={i}><path d={`M${x} 0V${len}`} stroke="#d9d2bf" strokeWidth="1" />{Array.from({ length: Math.floor(len / 9) }, (_, k) => <circle key={k} cx={x} cy={6 + k * 9} r="3.4" fill="#fffdf4" stroke="#e6dcc0" strokeWidth=".6" />)}<Lotus x={x} y={len + 12} s={0.42} c={flowerC} /></g>; })}</g>;

/* ─────────────── Weddings ─────────────── */

/** Mandap Darshan: the couple walk up a red carpet to a golden mandap, white roses in the corners, lanterns, banana leaves. */
export const darshan = look('dr', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <g filter={`url(#${id}-wash)`} opacity=".4"><ellipse cx="300" cy="300" rx="140" ry="120" fill={c.heroVia} /><ellipse cx="80" cy="500" rx="120" ry="140" fill={c.heroVia} /></g>
    <RoseCorner x={-6} y={-6} s={0.95} /><RoseCorner x={396} y={-6} s={0.95} dir={-1} />
    <Lantern x={52} y={60} len={50} s={0.8} /><Lantern x={84} y={40} len={110} s={0.95} /><Lantern x={338} y={60} len={50} s={0.8} /><Lantern x={306} y={40} len={110} s={0.95} />
    <Ganesha x={MID} y={58} s={0.9} col={c.accent} />
    <Banana x={-14} y={300} s={0.6} /><Banana x={404} y={300} s={0.6} flip />
    <MandapCarpet x={MID} y={844} s={0.95} carpet={c.primary} cloth={c.heroVia} />
    <RoseCorner x={-10} y={640} s={1.1} /><RoseCorner x={400} y={660} s={1.1} dir={-1} />
    <g opacity=".9"><Leaves x={-6} y={844} a={-40} s={1} cols={['#6a8a5a', '#4a6a3a', '#9ab88a']} /><Leaves x={396} y={844} a={-140} s={1} cols={['#6a8a5a', '#4a6a3a', '#9ab88a']} /></g>
    <CoupleBack x={MID} y={836} s={0.66} safa={c.primary} lehenga={c.heroTo} dupatta={c.alt} />
    <Butterfly x={70} y={470} s={0.7} c1="#d8cfc0" c2="#fff" /><Butterfly x={330} y={430} s={0.6} c1="#d8cfc0" c2="#fff" a={20} />
  </>
), { box: 'inset-x-[16%] top-[13%] bottom-[44%]', names: 'stack', namesClass: 'font-script text-[11cqw]', ink: (c) => c.heading, dayClass: 'font-bodoni text-[13cqw] font-bold' },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Ganesha x={0} y={0} s={1.1} col={c.accent} />, swatch: scriptNames(200, 'accent') });

/** Saath: a couple hand in hand under a soft sky, hearts rising, the words in script beside them. */
export const saath = look('sa', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroVia} /><stop offset=".6" stopColor={c.surface} /><stop offset="1" stopColor={c.heroTo} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#${id}-sky)`} />
    <g filter={`url(#${id}-wash)`} opacity=".5"><ellipse cx="300" cy="820" rx="160" ry="50" fill={c.heroTo} /><ellipse cx="120" cy="800" rx="120" ry="30" fill={c.alt} /></g>
    <path d="M40 844L140 780L230 844Z" fill="#000" opacity=".12" />
    <Hearts pts={[[120, 470, 1.4], [150, 440, 1.2], [96, 420, 1.1], [136, 400, 1], [110, 372, 0.9], [150, 350, 0.8]]} col={[c.accent]} />
    <CoupleHands x={130} y={836} s={1.05} suit={c.primary} skirt={c.alt} skirtLow={c.accent} />
  </>
), { box: 'left-[34%] right-[4%] top-[8%] bottom-[8%]', blessingClass: 'font-script text-[13cqw] leading-tight', names: 'stack', namesClass: 'font-script text-[10cqw]', ink: (c) => c.heading, accent: (c) => c.primary, date: 'line', countdown: true },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Hearts pts={[[-6, -6, 2.4]]} col={c.accent} />, swatch: scriptNames(180, 'accent') });

/** Ishq: a couple embracing, seen from behind, under fairy lights, with a great faint ampersand. */
export const ishq = look('is', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroTo} /><stop offset=".55" stopColor={c.surface} /><stop offset="1" stopColor={c.heroVia} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#${id}-sky)`} />
    <FairyLights n={22} y0={20} y1={260} />
    <circle cx="200" cy="520" r="170" fill="none" stroke="#fff" strokeWidth="14" opacity=".25" />
    <Hearts pts={[[300, 420, 1.4], [320, 390, 1.1], [286, 370, 0.9]]} col={[c.accent]} />
    <CoupleEmbrace x={296} y={844} s={1.25} jacket={c.alt} />
  </>
), { box: 'left-[7%] right-[38%] top-[13%] bottom-[8%]', align: 'left', blessingClass: 'font-lora text-[3.4cqw] tracking-[.12em] uppercase', names: 'stagger', namesClass: 'font-script text-[11cqw]', ink: (c) => c.heading, accent: (c) => c.primary, date: 'line', kickerClass: 'font-lora italic text-[4cqw]' },
{ title: 'font-script text-[48px] font-normal', swatch: scriptNames(150, 'accent') });

/* ─────────────── Engagements ─────────────── */

/** Save the Date: the couple's photo at the top melting into the page, the words below in black script. */
export const savedate = look('sd', ({ c, id, pic, placeholder }) => (
  <>
    <defs><linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient><mask id={`${id}-m`}><rect width={W} height="470" fill={`url(#${id}-f)`} /></mask></defs>
    <rect width={W} height={H} fill={c.surface} />
    <g mask={`url(#${id}-m)`}>
      {pic ? <SvgPic pic={pic} x={0} y={0} w={W} h={470} fill={0.34} faceY={0.32} />
        : placeholder ? <SvgPicPlaceholder id={id} x={0} y={0} w={W} h={470} label="" tint={c.heroVia} kind="grown" />
        : <g><rect width={W} height="470" fill={c.heroVia} />{[[80, 120, 60], [300, 90, 80], [200, 260, 90], [40, 330, 50], [340, 320, 60]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".5" />)}<RoseCorner x={-6} y={-6} s={1.2} /><RoseCorner x={396} y={-6} s={1.2} dir={-1} /></g>}
    </g>
    <g opacity=".35"><Leaves x={-6} y={844} a={-30} s={1.2} cols={['#a8c0a0', '#c8d8c0']} /><Leaves x={396} y={844} a={-150} s={1.2} cols={['#a8c0a0', '#c8d8c0']} /></g>
  </>
), { box: 'inset-x-[8%] top-[44%] bottom-[6%]', blessingClass: 'font-script text-[16cqw] leading-none text-ink', names: 'inline', namesClass: 'font-script text-[10cqw]', ink: (c) => c.heading, accent: (c) => c.heading, extra: undefined },
{ title: 'font-script text-[48px] font-normal', emblem: () => <Hearts pts={[[-10, -6, 2], [4, -4, 2]]} col={['#e8607a', '#c8384a']} />, band: 120, swatch: scriptNames(330, '#1a1a1a') });

/** Wisteria: purple wisteria and leaves spilling from a corner; the couple slip on rings, hearts rising. */
export const wisteria = look('wi', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <path d="M0 0C30 60 40 200 30 420" stroke="#7a4a2a" strokeWidth="6" fill="none" />
    <Leaves x={-10} y={10} a={20} s={1.3} cols={['#7a9a4a', '#5a7a3a', '#a8c07a']} /><Leaves x={180} y={-6} a={160} s={1} cols={['#7a9a4a', '#5a7a3a', '#a8c07a']} />
    {[[60, 20, 160, 1.2], [110, 30, 200, 1.3], [40, 80, 140, 1], [150, 10, 130, 1], [20, 190, 120, 0.9], [90, 140, 110, 0.8]].map(([x, y, l, s], i) => <Wisteria key={i} x={x} y={y} len={l} s={s} c1={c.accent} c2={c.heroVia} />)}
    <Leaves x={-10} y={420} a={40} s={1.1} cols={['#7a9a4a', '#5a7a3a', '#a8c07a']} /><Leaves x={-10} y={520} a={20} s={0.9} cols={['#7a9a4a', '#5a7a3a', '#a8c07a']} />
    <g filter={`url(#${id}-wash)`} opacity=".45"><ellipse cx="300" cy="820" rx="160" ry="50" fill={c.heroVia} /><ellipse cx="360" cy="640" rx="60" ry="120" fill={c.heroVia} /></g>
    <RingExchange x={272} y={844} s={1.0} suit={c.deep} tie={c.accent} />
  </>
), { box: 'left-[30%] right-[5%] top-[12%] bottom-[40%]', names: 'stack', namesClass: 'font-script text-[11cqw]', ink: (c) => c.heading, accent: (c) => c.primary, kickerClass: 'font-lora text-[3.2cqw] tracking-[.1em] uppercase' },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Wisteria x={0} y={-34} len={60} s={0.8} c1={c.accent} c2={c.heroVia} />, swatch: scriptNames(150, 'accent') });

/* ─────────────── Griha pravesh ─────────────── */

/** Sweet Home: a cottage in a cloud of watercolour, the function's name in script beneath. */
export const sweethome = look('sh2', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <g filter={`url(#${id}-wash)`} opacity=".55">
      <path d="M-40 100C60 40 120 160 80 300S-40 500 -40 420Z" fill={c.heroVia} /><path d="M430 80C330 60 300 200 340 320S430 420 430 380Z" fill={c.heroTo} />
      <path d="M-40 520C60 460 140 560 90 700S-40 760 -40 700Z" fill={c.alt} opacity=".7" /><path d="M430 520C330 480 280 600 330 700S430 740 430 700Z" fill={c.heroVia} />
    </g>
    <circle cx={MID} cy="250" r="160" fill="#fff" opacity=".75" filter={`url(#${id}-soft)`} />
    <Cottage x={MID + 10} y={330} s={0.78} roof={c.primary} />
    {[[110, 400, 6], [128, 420, 4], [300, 120, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c.accent} opacity=".4" />)}
  </>
), { box: 'inset-x-[10%] top-[42%] bottom-[5%]', names: 'inline', namesClass: 'font-script text-[9cqw]', title: true, titleClass: 'font-script text-[12cqw]', ink: (c) => c.heading, accent: (c) => c.heading, date: 'line' },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Cottage x={0} y={34} s={0.28} roof={c.primary} />, swatch: scriptNames(400, 'accent') });

/** Genda: marigold strands across the top, banana leaves, a kalash with a coconut, a faint Ganesha. */
export const genda = look('gd', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    {Array.from({ length: 14 }, (_, i) => { const x = 10 + i * 28.5, len = 60 + Math.abs(6.5 - i) ** 1.6 * 16; return <Marigolds key={i} x={x} y={0} len={len} r={6.5} />; })}
    <g opacity=".08"><Ganesha x={110} y={640} s={4.2} col={c.heading} /></g>
    <Banana x={-12} y={430} s={0.62} /><Banana x={402} y={430} s={0.62} flip />
    <KalashCoconut x={340} y={844} s={0.95} />
    <g transform="translate(372 844)">{[0, 1, 2].map((i) => <circle key={i} cx={-40 + i * 18} cy={-8} r="9" fill={i % 2 ? '#f9a825' : '#f28c0f'} />)}</g>
    <Ganesha x={MID} y={120} s={0.8} col={c.accent} />
  </>
), { box: 'inset-x-[16%] top-[19%] bottom-[5%]', names: 'inline', namesClass: 'font-lora text-[6cqw] font-semibold tracking-[.06em] uppercase', title: true, titleClass: 'font-script text-[14cqw]', ink: (c) => c.heading, accent: (c) => c.accent, date: 'line' },
{ title: 'font-script text-[48px] font-normal', emblem: () => <KalashCoconut x={0} y={36} s={0.42} />, swatch: scriptNames(260, 'accent') });

/** Vandana: a gold Ganesha in a soft glow, framed in marigold garlands, a faint home behind the words. */
export const vandana = look('vd', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <circle cx={MID} cy="250" r="140" fill={c.heroVia} filter={`url(#${id}-soft)`} />
    <g opacity=".14" transform="translate(195 790) scale(1.3)" fill="none" stroke={c.accent} strokeWidth="2.4" strokeLinejoin="round"><path d="M-110 0V-105L0 -190L110 -105V0" /><path d="M-130 -95L0 -205L130 -95" /><path d="M-28 0V-60Q0 -84 28 -60V0" /></g>
    {/* the garland frame: strands down both sides, swags across the top */}
    <Marigolds x={14} y={0} len={560} r={9} /><Marigolds x={376} y={0} len={560} r={9} />
    {Array.from({ length: 4 }, (_, i) => { const x1 = 14 + i * 90.5, x2 = x1 + 90.5; return <g key={i}>{Array.from({ length: 9 }, (_, k) => { const t = k / 8; return <circle key={k} cx={x1 + (x2 - x1) * t} cy={10 + Math.sin(Math.PI * t) * 34} r="9" fill={k % 2 ? '#f9a825' : '#f28c0f'} />; })}<path d={`M${(x1 + x2) / 2} 44q-6 12 0 24q6 -12 0 -24z`} fill="#4f9a42" /></g>; })}
    <g transform={`translate(${MID} 260)`}><circle r="96" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3" /><circle r="86" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1" /></g>
    <Ganesha x={MID} y={262} s={3.2} col={c.accent} />
  </>
), { box: 'inset-x-[12%] top-[46%] bottom-[5%]', names: 'inline', namesClass: 'font-baloo text-[7cqw] font-bold', title: true, titleClass: 'font-baloo text-[11cqw] font-extrabold', ink: (c) => c.heading, accent: (c) => c.heading, dayClass: 'font-script text-[14cqw]' },
{ title: 'font-baloo text-[36px] font-extrabold', emblem: (c) => <Ganesha x={0} y={0} s={1.2} col={c.accent} />, swatch: scriptNames(430, 'accent') });

/** Satyanarayan Katha: a cream arch hung with lotus strands, banana leaves, the puja chowki with its kalash, lotuses at the foot. */
export const katha = look('ka', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.heroFrom} />
    <path d="M40 844V260Q40 90 195 70Q350 90 350 260V844Z" fill={c.surface} />
    <path d="M40 844V260Q40 90 195 70Q350 90 350 260V844" fill="none" stroke={c.heroVia} strokeWidth="10" />
    <Strands n={15} />
    <Banana x={-10} y={600} s={0.7} /><Banana x={400} y={600} s={0.7} flip />
    <PujaChowki x={MID} y={830} s={0.95} />
    <Lotus x={34} y={820} s={1.3} /><Lotus x={64} y={836} s={0.9} /><Lotus x={356} y={820} s={1.3} /><Lotus x={326} y={836} s={0.9} />
    <Ganesha x={MID} y={150} s={0.9} col={c.accent} />
  </>
), { box: 'inset-x-[16%] top-[23%] bottom-[32%]', names: 'inline', namesClass: 'font-script text-[8.5cqw]', title: true, titleClass: 'font-script text-[11cqw]', ink: (c) => c.heading, accent: (c) => c.primary, date: 'line' },
{ title: 'font-script text-[48px] font-normal', emblem: () => <KalashCoconut x={0} y={36} s={0.42} />, swatch: scriptNames(270, 'accent') });

/* ─────────────── Godh bharai ─────────────── */

/** Seemant: big blooms in a corner; the mother-to-be on an ornate chair, her husband standing beside her. */
export const seemant = look('se', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <g filter={`url(#${id}-wash)`} opacity=".4"><ellipse cx="330" cy="140" rx="110" ry="90" fill={c.heroVia} /><ellipse cx="300" cy="760" rx="150" ry="110" fill={c.heroVia} /></g>
    <Leaves x={-6} y={0} a={40} s={1.3} /><Leaves x={-6} y={120} a={20} s={0.9} />
    <Rose x={60} y={70} r={44} c={c.alt} shade={c.accent} /><Rose x={150} y={40} r={30} c={c.heroTo} shade={c.accent} a={30} /><Rose x={34} y={160} r={26} c="#fff" shade="#e8e0cc" />
    <Father x={330} y={780} s={0.92} kurta={c.alt} />
    <Chair x={286} y={844} s={0.82} cushion={c.primary} />
    <MotherSeated x={288} y={834} s={0.86} saree={c.deep === '#14301f' ? '#2f8a4a' : c.accent} />
    <Leaves x={-6} y={844} a={-40} s={0.9} />
  </>
), { box: 'left-[10%] right-[30%] top-[16%] bottom-[8%]', names: 'inline', namesClass: 'font-baloo text-[7cqw] font-bold', title: true, titleFirst: true, titleClass: 'font-script text-[13cqw]', ink: (c) => c.heading, accent: (c) => c.primary },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Rose x={0} y={0} r={24} c={c.alt} shade={c.accent} />, swatch: scriptNames(260, 'accent') });

/** Mamta: eucalyptus along the top; the mother-to-be in profile, cradling her bump; hearts. */
export const mamta = look('ma', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    {Array.from({ length: 6 }, (_, i) => <g key={i}><Leaves x={-10 + i * 74} y={-6} a={60 + (i % 2) * 40} s={0.9} cols={['#8aa890', '#6a8a72', '#b8ccbc']} />{[0, 1, 2].map((k) => <circle key={k} cx={20 + i * 74 + k * 9} cy={70 + (k % 2) * 10} r="5" fill="#fff" stroke="#d8e0d8" />)}</g>)}
    <Hearts pts={[[230, 420, 2], [218, 470, 2.4]]} col={[c.accent]} />
    <MotherProfile x={300} y={844} s={1.55} gown={c.primary} />
  </>
), { box: 'left-[7%] right-[44%] top-[22%] bottom-[5%]', align: 'left', names: 'stack', namesClass: 'font-lora text-[6.5cqw] font-semibold tracking-[.14em] uppercase', title: true, titleFirst: true, titleClass: 'font-script text-[12cqw]', ink: (c) => c.heading, accent: (c) => c.heading, date: 'line' },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Hearts pts={[[-6, -6, 2.4]]} col={c.accent} />, swatch: scriptNames(240, 'accent') });

/** Hamsafar: a watercolour marble wash with gold veins; the parents-to-be, his arm round her, both hands on the bump, before a gold arch. */
export const hamsafar = look('hm', ({ c, id }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <g filter={`url(#${id}-wash)`} opacity=".7"><path d="M-20 -20H300C260 80 160 120 120 260C90 380 20 420 -20 460Z" fill={c.heroVia} /><ellipse cx="80" cy="120" rx="120" ry="90" fill={c.heroTo} opacity=".5" /></g>
    {[[10, 60, 160, 200], [60, 20, 220, 120], [0, 260, 120, 380]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1}C${x1 + 40} ${y1 + 40} ${x2 - 40} ${y2 - 60} ${x2} ${y2}`} stroke={`url(#${id}-gold)`} strokeWidth="1.6" fill="none" opacity=".8" />)}
    <path d="M60 844V640Q60 520 160 500Q260 520 260 640V844" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="10" opacity=".7" />
    <ParentsToBe x={150} y={844} s={1.08} shirt={c.alt} saree={c.heroTo} pallu={c.primary} />
    <Leaves x={-6} y={844} a={-50} s={0.8} cols={['#8aa890', '#6a8a72']} /><Leaves x={300} y={844} a={-140} s={0.7} cols={['#8aa890', '#6a8a72']} />
    <Butterfly x={340} y={760} s={1} c1={c.heroTo} c2="#fff" />
  </>
), { box: 'left-[40%] right-[6%] top-[6%] bottom-[30%]', align: 'right', names: 'inline', namesClass: 'font-baloo text-[6.5cqw] font-bold uppercase', title: true, titleFirst: true, titleClass: 'font-script text-[16cqw] bg-gradient-to-b from-[#e2b955] via-[#b8862b] to-[#8a6416] bg-clip-text text-transparent', ink: (c) => c.heading, accent: (c) => c.primary, date: 'line', blessingClass: 'hidden' },
{ title: 'font-script text-[48px] font-normal', emblem: (c) => <Hearts pts={[[-6, -6, 2.4]]} col={c.accent} />, swatch: scriptNames(150, '#b8862b') });

/* ─────────────── Shradhanjali ─────────────── */

/** Tiranga: for those who served: a portrait in a gold frame over a tricolour ribbon, roses below, a faint star badge. Calm: no motion. */
export const tiranga = look('tr', ({ c, id, pic, placeholder }) => (
  <>
    <PartyDefs id={id} c={c} />
    <rect width={W} height={H} fill={c.surface} />
    <g opacity=".07" fill={c.heading}><path d="M60 120l40 -20l40 20v60c0 30 -40 50 -40 50s-40 -20 -40 -50z" /><path d="M100 140l6 14h15l-12 9l5 15l-14 -9l-14 9l5 -15l-12 -9h15z" fill={c.surface} /></g>
    <Tricolour y={220} h={32} />
    <rect x="98" y="80" width="194" height="250" fill={`url(#${id}-gold)`} filter={`url(#${id}-lift)`} />
    {pic ? <SvgPic pic={pic} x={108} y={90} w={174} h={230} fill={0.6} faceY={0.38} />
      : placeholder ? <SvgPicPlaceholder id={id} x={108} y={90} w={174} h={230} label="" tint="#e8e2d6" ink="#8a8278" kind="grown" />
      : <g><rect x="108" y="90" width="174" height="230" fill="#efe9dc" /><path d="M195 150l12 26h28l-22 17l8 27l-26 -16l-26 16l8 -27l-22 -17h28z" fill={c.accent} opacity=".5" /></g>}
    <g>{Array.from({ length: 11 }, (_, i) => { const x = 90 + i * 21, y = 336 - Math.sin((i / 10) * Math.PI) * 8; return <Rose key={i} x={x} y={y} r={12 + (i % 2) * 3} c={['#c8384a', '#f2f0ea', '#e88aa0', '#a3232e'][i % 4]} shade="#00000022" leaf="#3f7a3a" a={i * 33} />; })}</g>
  </>
), { box: 'inset-x-[8%] top-[45%] bottom-[7%]', blessingClass: 'hidden', names: 'inline', namesClass: 'font-baloo text-[8cqw] font-bold', ink: (c) => c.heading, accent: (c) => c.primary, date: 'line', kickerClass: 'font-lora text-[3.8cqw] leading-relaxed' },
{ title: 'font-script text-[44px] font-normal', swatch: scriptNames(420, 'accent'),
  over: (invite, c) => invite.blessing ? <ScriptText text={invite.blessing} className="absolute inset-x-[8%] top-[2%] text-center text-[6cqw]" latinClass="font-script text-[10cqw] leading-tight" style={{ color: c.heading }} /> : null });
