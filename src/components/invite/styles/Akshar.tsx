import { ArtHero, colorsOf, ScriptText, scriptClass, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { ageWord, DateRow, FoilWord, MID, PartyDefs, PartyEvents, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Foil Balloons (a birthday, with a photo): the photo in a soft brush stroke
 * at the top, the age below it as puffy foil balloon letters ("ONE" in
 * English, the number otherwise) in two pastel colours, and watercolour
 * blooms down the sides. With no photo, a watercolour sky with clouds.
 */
function Art({ c, id, pic, placeholder, word }: { c: FullColors; id: string; pic: Pic | null; placeholder: boolean; word: string }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs>
        <filter id={`${id}-brush`} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="2" seed="9" /><feDisplacementMap in="SourceGraphic" scale="26" /></filter>
        <mask id={`${id}-stroke`}><path d="M60 70Q120 30 200 44T340 60Q370 160 350 300T320 470Q200 500 80 462T44 300Q30 160 60 70Z" fill="#fff" filter={`url(#${id}-brush)`} /></mask>
      </defs>
      <rect width={W} height={H} fill={c.surface} />
      <g filter={`url(#${id}-wash)`} opacity=".45">
        <ellipse cx="10" cy="560" rx="70" ry="150" fill={c.heroTo} /><ellipse cx="30" cy="760" rx="60" ry="100" fill={c.alt} />
        <ellipse cx="390" cy="640" rx="70" ry="160" fill={c.heroVia} /><ellipse cx="370" cy="800" rx="60" ry="90" fill={c.heroTo} />
      </g>
      <g mask={`url(#${id}-stroke)`}>
        <rect x="0" y="0" width={W} height="520" fill={c.heroVia} />
        {pic ? <SvgPic pic={pic} x={30} y={20} w={330} h={480} fill={0.6} faceY={0.38} />
          : placeholder ? <SvgPicPlaceholder id={id} x={30} y={20} w={330} h={480} label="" tint={c.heroVia} />
          : <g>{[[110, 160, 50], [160, 140, 40], [250, 220, 56], [300, 200, 40], [140, 340, 46], [200, 330, 36]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".85" filter={`url(#${id}-soft)`} />)}</g>}
      </g>
      {word && <FoilWord word={word} x={MID} y={word.length > 3 ? 560 : 575} size={word.length > 4 ? 92 : word.length > 2 ? 118 : 150} cols={[c.accent, c.primary]} id={id} />}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `ak-${design.id}`, age = invite.age ?? null;
  const word = age === null ? '' : ageWord(age, t.lang);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} word={word} /></svg>
      <div className={`absolute inset-x-[10%] ${word ? 'top-[71%]' : 'top-[62%]'} bottom-[4%] flex flex-col items-center text-center [&>*]:shrink-0`}>
        {invite.message && <ScriptText text={invite.message} className="line-clamp-2 font-lora text-[3.3cqw] leading-snug tracking-[.06em] text-ink uppercase" latinClass="" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-pinyon')} mt-[1.5cqw] text-[11cqw] leading-none text-inv-accent`}>{invite.partner1}{t.lang === 'en' ? '’s' : ''}</H1>
        {invite.blessing && <ScriptText text={invite.blessing} className="mt-[1cqw] text-[7cqw] font-extrabold text-inv-primary" latinClass="font-baloo text-[9.5cqw] tracking-[.1em] uppercase text-white [-webkit-text-stroke:1.5px_var(--color-inv-primary)] [text-shadow:2px_3px_0_var(--color-inv-primary)]" />}
        <DateRow invite={invite} t={t} className="mt-[2cqw]" dayClass="font-baloo text-[12cqw] font-extrabold text-inv-primary" sideClass="text-[3.3cqw] font-semibold text-ink uppercase" rule="border-ink/50" />
        {(invite.venue || invite.city) && <p className="mt-[2cqw] font-lora text-[3.3cqw] tracking-wide text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design), id = `ake2-${props.design.id}`;
  return <PartyEvents {...props} c={c} title="font-pinyon text-[44px] font-normal"
    emblem={(i) => <svg viewBox="-40 -60 80 80" className="h-full w-full"><PartyDefs id={id} c={c} /><FoilWord word={String(i + 1)} x={0} y={10} size={70} cols={[c.accent, c.primary]} id={id} /></svg>} />;
}

function Swatch({ design, size }: SwatchProps) {
  const c = colorsOf(design), id = `aks2-${design.id}`;
  return (
    <SwatchSvg size={size} band={120}>
      <g transform="translate(5 -10) scale(1 .76)"><Art c={c} id={id} pic={null} placeholder word="ONE" /></g>
    </SwatchSvg>
  );
}

export const akshar: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[44px] text-inv-heading', subClass: 'text-muted' },
};
