import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Kid, KidHands } from './critters';
import { DateRow, GlossyNumber, Hearts, MID, PartyDefs, PartyEvents, WashBalloon, H, W } from './party';

/*
 * Khilone (a child's birthday): a watercolour sky with soft balloons and bead
 * garlands, and below, a child on a playmat hugging the age as a big toy
 * number between its neighbours (0, 1, 2 for a first birthday). Hearts float.
 */
function Art({ c, id, age }: { c: FullColors; id: string; age: number | null }) {
  const one = age !== null && age < 10 && age > 0;
  const toy = ['#f28c9a', '#f6c94a', '#6cc070', '#7ac4e8'];
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs><linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroVia} /><stop offset=".45" stopColor={c.surface} /><stop offset="1" stopColor={c.heroTo} stopOpacity=".7" /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {[[40, 70, 34, '#f6b6c8'], [100, 150, 40, '#f6e08a'], [40, 200, 30, '#a8c8f0'], [340, 60, 36, '#f6b6c8'], [300, 140, 34, '#f4c0a0'], [360, 220, 30, '#c8b6f0']].map(([x, y, r, col], i) => <WashBalloon key={i} x={x as number} y={y as number} r={r as number} col={col as string} id={id} string={120} />)}
      {[70, 130, 250, 310].map((x, i) => <g key={x}>{Array.from({ length: 9 }, (_, k) => <circle key={k} cx={x} cy={14 + k * 26} r={k % 3 === 2 ? 5 : 3.4} fill={toy[(i + k) % 4]} opacity=".7" />)}</g>)}
      <Hearts pts={[[60, 620, 1.2], [340, 600, 1.3], [300, 700, 1], [36, 470, 0.9]]} col={['#f6c94a', '#7ac4e8', '#e8607a']} />
      {/* the playmat, in perspective */}
      <path d="M40 760L350 760L410 844L-20 844Z" fill="#fff6e0" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${40 + i * 38.75} 760L${40 + (i + 1) * 38.75} 760L${-20 + (i + 1) * 53.75} 844L${-20 + i * 53.75} 844Z`} fill={toy[i % 4]} opacity=".35" />)}
      {one ? <>
        <GlossyNumber n={String(age - 1)} x={92} y={830} size={170} id={id} face={toy[0]} edge="#3a2a3a40" />
        <Kid x={MID} y={820} s={0.78} />
        <GlossyNumber n={String(age)} x={MID} y={836} size={210} id={id} face={toy[1]} edge="#3a2a3a40" />
        <KidHands x={MID} y={820} s={0.78} />
        <GlossyNumber n={String(age + 1)} x={300} y={830} size={170} id={id} face={toy[2]} edge="#3a2a3a40" />
      </> : <>
        <Kid x={MID} y={820} s={0.78} />
        <GlossyNumber n={age === null ? '★' : String(age)} x={MID} y={836} size={age !== null && age > 99 ? 130 : 180} id={id} face={toy[1]} edge="#3a2a3a40" />
        <KidHands x={MID} y={820} s={0.78} />
      </>}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `kh-${design.id}`;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} age={invite.age ?? null} /></svg>
      <div className="absolute inset-x-[14%] top-[13%] bottom-[44%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 font-lora text-[3.4cqw] leading-snug tracking-[.06em] text-ink uppercase" latinClass="" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-baloo')} mt-[3cqw] text-inv-accent ${invite.partner1.length > 11 ? 'text-[8.5cqw]' : 'text-[10.5cqw]'} leading-none font-extrabold`}>{invite.partner1}</H1>
        {invite.blessing && <ScriptText text={invite.blessing} className="mt-[2cqw] text-[8cqw] text-ink" latinClass="font-pinyon text-[12cqw] leading-none" />}
        <DateRow invite={invite} t={t} className="mt-[4cqw]" dayClass="font-bodoni text-[14cqw] font-bold italic text-inv-accent" sideClass="text-[3.3cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[3cqw] font-lora text-[3.3cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design), id = `khe-${props.design.id}`;
  return <PartyEvents {...props} c={c} title="font-pinyon text-[46px] font-normal"
    emblem={(i) => <svg viewBox="-30 -60 60 66" className="h-full w-full"><PartyDefs id={id} c={c} /><GlossyNumber n={String(i + 1)} x={0} y={0} size={60} id={id} face={['#f28c9a', '#f6c94a', '#6cc070'][i % 3]} /></svg>} />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `khs-${design.id}`;
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(5 -40) scale(1 .78)"><Art c={c} id={id} age={1} /></g>
      <text x="200" y="230" textAnchor="middle" fontSize={fit(a, 40, 220, 0.58)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.accent}>{a}</text>
    </SwatchSvg>
  );
}

export const khilone: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[46px] text-inv-heading', subClass: 'text-muted' },
};
