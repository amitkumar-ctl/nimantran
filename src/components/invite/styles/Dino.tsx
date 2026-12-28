import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Dino as DinoArt, Butterfly } from './critters';
import { DateRow, Grass, GlossyNumber, Hearts, Leaves, PartyDefs, PartyEvents, Pennants, H, W } from './party';

/*
 * Dino Party (a child's birthday): a little dinosaur in a party hat holds a
 * cupcake with a candle on a grassy mound, beside the age as a big glossy
 * number. A watercolour sky, bunting, leafy corners and little hearts.
 */
function Art({ c, id, age }: { c: FullColors; id: string; age: number | null }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <rect width={W} height={H} fill={c.surface} />
      <g filter={`url(#${id}-wash)`} opacity=".55">
        <ellipse cx="160" cy="40" rx="170" ry="80" fill={c.heroVia} /><ellipse cx="300" cy="70" rx="130" ry="70" fill={c.heroTo} opacity=".6" />
        <ellipse cx="330" cy="800" rx="150" ry="110" fill="#e8ef8a" /><ellipse cx="260" cy="830" rx="120" ry="60" fill="#cde88a" />
      </g>
      <Pennants x1={-10} y1={6} x2={200} y2={-4} sag={34} n={7} fills={['#f6d33c', '#8cc63f', '#f6d33c', '#b7dd5a']} size={1.4} str="#9ab848" />
      <Pennants x1={-10} y1={60} x2={140} y2={20} sag={18} n={5} fills={['#8cc63f', '#f6d33c']} size={1.2} str="#9ab848" />
      <Leaves x={392} y={20} a={150} s={1.1} /><Leaves x={392} y={110} a={185} s={0.9} /><Leaves x={392} y={240} a={200} s={0.7} />
      <Leaves x={-4} y={844} a={-50} s={0.8} />
      <Hearts pts={[[42, 270, 1.3], [320, 640, 1], [150, 360, 0.8], [360, 520, 1.1]]} col={['#f6c94a', '#8cc63f', c.accent]} />
      <Butterfly x={340} y={300} s={0.9} c1="#f4a259" />
      <Grass x={118} y={560} w={210} />
      <DinoArt x={118} y={560} s={0.86} hat={c.accent} body={c.alt === '#7cc576' ? undefined : c.alt} />
      {age !== null && <GlossyNumber n={String(age)} x={290} y={500} size={String(age).length > 1 ? 180 : 250} id={id} edge={c.deep + '55'} />}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `dn-${design.id}`, age = invite.age ?? null;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} age={age} /></svg>
      <div className="absolute top-[17%] right-[5%] left-[42%] text-center">
        <H1 className={`${scriptClass(invite.partner1, 'font-baloo uppercase')} text-inv-primary ${invite.partner1.length > 9 ? 'text-[8cqw]' : 'text-[11cqw]'} leading-none font-extrabold [text-shadow:0_2px_0_rgba(0,0,0,.12)]`}>{invite.partner1}</H1>
        {t.lang === 'en' && age !== null && <p className="mt-[1cqw] font-script text-[10cqw] leading-none text-ink">is turning</p>}
      </div>
      <div className="absolute inset-x-[6%] top-[68%] bottom-[5%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.message && t.lang === 'en' ? <p className="self-end pr-[4%] font-script text-[6cqw] leading-none text-ink">Join us to celebrate</p> : invite.message && <ScriptText text={invite.message} className="line-clamp-2 text-[3.8cqw] text-ink/80" latinClass="" />}
        {invite.blessing && <ScriptText text={invite.blessing} className="mt-[1.5cqw] text-[8cqw] font-extrabold text-inv-accent" latinClass="font-baloo text-[12cqw] tracking-wide uppercase [-webkit-text-stroke:1.5px_currentColor] text-transparent [text-shadow:2px_2px_0_var(--color-inv-accent)]" />}
        <DateRow invite={invite} t={t} className="mt-[2.5cqw]" dayClass="font-bodoni text-[14cqw] font-bold text-ink" sideClass="text-[3.6cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[3cqw] font-lora text-[3.6cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design);
  return <PartyEvents {...props} c={c} title="font-baloo font-extrabold"
    emblem={(i) => <svg viewBox="-20 -24 40 44" className="h-full w-full"><path d="M-14 20c0 -22 6 -34 14 -34s14 12 14 34z" fill={[c.accent, '#8cc63f', '#f6c94a'][i % 3]} /><path d="M-6 -12l6 -10l6 10z" fill="#f59a4a" /></svg>} />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `dns-${design.id}`;
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(5 -20) scale(1 .8)"><Art c={c} id={id} age={1} /></g>
      <text x="270" y="210" textAnchor="middle" fontSize={fit(a.toUpperCase(), 40, 170, 0.62)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.primary}>{a.toUpperCase()}</text>
    </SwatchSvg>
  );
}

export const dino: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[32px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};
