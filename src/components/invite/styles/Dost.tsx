import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Butterfly, Elephant, Giraffe, Lion, Monkey, Tiger } from './critters';
import { ageWord, DateRow, Grass, Hearts, Leaves, PartyDefs, PartyEvents, H, W } from './party';

/*
 * Jungle Dost (a child's birthday): a monkey swings from a leafy branch while
 * four friends, a tiger cub, a giraffe, an elephant and a lion, sit together on
 * the grass below. Leafy corners, a faint rainbow, butterflies and hearts.
 */
function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <rect width={W} height={H} fill={c.surface} />
      <g opacity=".22" fill="none" strokeWidth="9" filter={`url(#${id}-wash)`}>{['#f28c8c', '#f6c94a', '#8cc63f', '#7ac4e8'].map((col, i) => <path key={col} d={`M-40 ${560 + i * 9}Q120 ${380 + i * 9} 230 ${560 + i * 9}`} stroke={col} />)}</g>
      <Leaves x={-6} y={14} a={20} s={1.1} /><Leaves x={-6} y={60} a={50} s={0.8} /><Leaves x={396} y={10} a={160} s={1.2} /><Leaves x={396} y={110} a={190} s={1} /><Leaves x={396} y={260} a={200} s={0.8} /><Leaves x={396} y={380} a={210} s={0.6} />
      <path d="M-10 74C40 58 90 72 120 88" stroke="#7a4a24" strokeWidth="7" fill="none" strokeLinecap="round" />
      <Monkey x={58} y={72} s={0.5} className="bd-bob" />
      <Butterfly x={70} y={480} s={0.9} /><Butterfly x={330} y={490} s={0.7} c1="#7ac4e8" a={-10} /><Butterfly x={240} y={600} s={0.6} c1="#f6b6c8" a={20} />
      <Hearts pts={[[30, 340, 1.1], [360, 330, 1], [330, 600, 0.9], [50, 700, 0.8]]} col={['#f6c0a8', '#9bd8d0', '#f6b6c8']} />
      <path d="M-20 844C40 790 350 790 410 844Z" fill="#9bcf6a" />
      <g transform="translate(212 676) scale(.9)"><Giraffe x={-36} y={-60} s={0.9} /></g>
      <Tiger x={110} y={706} s={0.92} /><Lion x={290} y={706} s={0.96} /><Elephant x={204} y={736} s={0.84} />
      <Grass x={195} y={836} w={330} h={22} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `do-${design.id}`, age = invite.age ?? null;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} /></svg>
      <div className="absolute inset-x-[16%] top-[21%] bottom-[30%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 font-lora text-[3.4cqw] leading-snug tracking-[.06em] text-ink uppercase" latinClass="" />}
        {age !== null && <p className="mt-[2cqw] font-baloo text-[6.6cqw] font-extrabold tracking-[.1em] text-inv-alt uppercase">{ageWord(age, t.lang)}</p>}
        <H1 className={`${scriptClass(invite.partner1, 'font-baloo uppercase')} mt-[1cqw] text-inv-primary ${invite.partner1.length > 11 ? 'text-[8cqw]' : 'text-[10cqw]'} leading-none font-extrabold tracking-wide`}>{invite.partner1}</H1>
        {invite.blessing && <ScriptText text={invite.blessing} className="mt-[2cqw] text-[7cqw] text-ink" latinClass="font-script text-[11cqw] leading-none" />}
        <DateRow invite={invite} t={t} className="mt-[3cqw]" dayClass="font-bodoni text-[13cqw] font-bold text-inv-primary" sideClass="text-[3.3cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[2.5cqw] font-lora text-[3.3cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design);
  return <PartyEvents {...props} c={c} title="font-baloo font-extrabold"
    emblem={(i) => <svg viewBox="-60 -50 120 100" className="h-full w-full">{[<Tiger key="t" x={0} y={4} s={0.85} />, <Lion key="l" x={0} y={4} s={0.9} body={false} />, <Elephant key="e" x={0} y={0} s={0.8} />][i % 3]}</svg>} />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `dos-${design.id}`;
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(5 -20) scale(1 .78)"><Art c={c} id={id} /></g>
      <text x="200" y="230" textAnchor="middle" fontSize={fit(a.toUpperCase(), 40, 220, 0.62)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.primary}>{a.toUpperCase()}</text>
    </SwatchSvg>
  );
}

export const dost: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[32px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};
