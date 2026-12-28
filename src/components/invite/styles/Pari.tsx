import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Butterfly } from './critters';
import { Crown, DateRow, MID, ordinal, PartyDefs, PartyEvents, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Nanhi Pari (a little girl's birthday, with a photo): the photo across the
 * top, petals drifting over it, then a satin ribbon with a big bow; below, a
 * soft gingham page with butterflies trailing dotted hearts, and blossoms
 * along the foot. With no photo, a rose-pink glow with a glitter crown.
 */
function Bow({ x, y, c }: { x: number; y: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y})`} filter="drop-shadow(0 6px 8px rgba(0,0,0,.15))">
      <path d="M0 0C-30 -40 -86 -40 -88 -6C-90 24 -40 26 0 6Z" fill={c.heroTo} /><path d="M0 0C30 -40 86 -40 88 -6C90 24 40 26 0 6Z" fill={c.heroTo} />
      <path d="M-8 4C-30 30 -40 70 -56 96L-34 92L-24 110C-14 76 -6 40 2 10Z" fill={c.heroTo} /><path d="M8 4C30 30 40 70 56 96L34 92L24 110C14 76 6 40 -2 10Z" fill={c.heroTo} />
      <path d="M-10 -4C-36 -30 -72 -28 -74 -6M10 -4C36 -30 72 -28 74 -6" stroke="#fff" strokeOpacity=".6" strokeWidth="3" fill="none" />
      <rect x="-14" y="-14" width="28" height="26" rx="10" fill={c.accent} /><rect x="-8" y="-10" width="8" height="18" rx="4" fill="#fff" opacity=".35" />
    </g>
  );
}

function Art({ c, id, pic, placeholder }: { c: FullColors; id: string; pic: Pic | null; placeholder: boolean }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs>
        <pattern id={`${id}-ging`} width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#fff" /><rect width="11" height="22" fill={c.heroVia} opacity=".35" /><rect width="22" height="11" fill={c.heroVia} opacity=".35" /></pattern>
        <linearGradient id={`${id}-satin`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroVia} /><stop offset=".45" stopColor="#fff" stopOpacity=".9" /><stop offset=".55" stopColor={c.heroTo} /><stop offset="1" stopColor={c.heroVia} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-ging)`} />
      {pic ? <SvgPic pic={pic} x={0} y={0} w={W} h={400} fill={0.5} faceY={0.38} />
        : placeholder ? <SvgPicPlaceholder id={id} x={0} y={0} w={W} h={400} label="" tint={c.heroVia} />
        : <g><rect width={W} height="400" fill={c.heroVia} /><circle cx={MID} cy="210" r="150" fill="#fff" opacity=".5" filter={`url(#${id}-soft)`} /><Crown x={MID} y={200} s={1.6} id={id} /></g>}
      {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={(i * 71) % W} cy={20 + ((i * 113) % 380)} rx="7" ry="4" fill={i % 2 ? '#fff' : c.heroTo} opacity=".85" transform={`rotate(${i * 41} ${(i * 71) % W} ${20 + ((i * 113) % 380)})`} />)}
      <rect y="392" width={W} height="40" fill={`url(#${id}-satin)`} />
      <Bow x={MID} y={410} c={c} />
      {[[60, 520, 1, -1], [330, 640, 1, 1]].map(([x, y, s, d], i) => (
        <g key={i}><path d={`M${x + d * -4} ${y + 6}C${x - d * 40} ${y + 30} ${x - d * 90} ${y - 10} ${x - d * 60} ${y - 40}C${x - d * 40} ${y - 60} ${x - d * 20} ${y - 30} ${x - d * 50} ${y - 10}C${x - d * 80} ${y + 10} ${x - d * 110} ${y + 40} ${x - d * 140} ${y + 30}`} stroke={c.accent} strokeOpacity=".6" strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
        <Butterfly x={x} y={y} s={1.3 * s} c1={c.heroTo} c2="#fff" a={d * 15} /></g>
      ))}
      {Array.from({ length: 16 }, (_, i) => { const x = 10 + i * 25, y = 830 - (i % 3) * 12; return <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-7" rx="5" ry="8" fill={i % 2 ? c.heroTo : '#fbd3e0'} transform={`rotate(${a})`} />)}<circle r="3" fill="#f6c94a" /></g>; })}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `pr-${design.id}`, age = invite.age ?? null;
  const title = t.lang === 'en' && age !== null && age > 0 ? `${age}${ordinal(age)} Birthday` : invite.blessing;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} /></svg>
      <div className="absolute inset-x-[12%] top-[62%] bottom-[7%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 font-lora text-[3.3cqw] leading-snug tracking-[.06em] text-ink uppercase" latinClass="" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-script')} mt-[1.5cqw] text-[11cqw] leading-none text-ink`}>{invite.partner1}{t.lang === 'en' ? '’s' : ''}</H1>
        {title && <ScriptText text={title} className="mt-[1cqw] text-[8cqw] text-inv-accent" latinClass="font-script text-[13cqw] leading-none" />}
        <DateRow invite={invite} t={t} className="mt-[2.5cqw]" dayClass="font-baloo text-[12cqw] font-extrabold text-inv-accent" sideClass="text-[3.3cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[2cqw] font-lora text-[3.3cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[1.5cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design);
  return <PartyEvents {...props} c={c} title="font-script text-[48px] font-normal" emblem={() => <svg viewBox="-24 -20 48 36" className="h-full w-full"><Butterfly x={0} y={0} s={1.2} c1={c.heroTo} c2="#fff" /></svg>} />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `prs-${design.id}`;
  return (
    <SwatchSvg size={size} band={130}>
      <g transform="translate(5 -10) scale(1 .76)"><Art c={c} id={id} pic={null} placeholder /></g>
      <text x="200" y="420" textAnchor="middle" fontSize={fit(a, 44, 220, 0.5)} style={{ fontFamily: SVG_FONT.vibes }} fill="#2a1a14">{a}</text>
    </SwatchSvg>
  );
}

export const pari: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] text-inv-heading', subClass: 'text-muted' },
};
