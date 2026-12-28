import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, Say, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { dateParts, PartyDefs, PartyEvents, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Shaam (a grown-up's birthday, with a photo): the portrait down the left,
 * fading softly into the page, and on the right the words in gold script and
 * fine serif type, aligned right like a printed card. Gold sparkles. With no
 * photo, a tall gold line drawing of blooms and the age in outlined gold.
 */
function Art({ c, id, pic, placeholder, age }: { c: FullColors; id: string; pic: Pic | null; placeholder: boolean; age: number | null }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <defs>
        <linearGradient id={`${id}-fadeR`} x1="0" y1="0" x2="1" y2="0"><stop offset=".7" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id={`${id}-m`}><rect width="190" height={H} fill={`url(#${id}-fadeR)`} /></mask>
      </defs>
      <rect width={W} height={H} fill={c.surface} />
      <g mask={`url(#${id}-m)`}>
        {pic ? <SvgPic pic={pic} x={0} y={0} w={190} h={H} fill={0.9} faceY={0.3} />
          : placeholder ? <SvgPicPlaceholder id={id} x={0} y={0} w={190} h={H} label="" tint={c.heroVia} kind="grown" />
          : <g>
              <rect width="190" height={H} fill={c.heroVia} />
              {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${70 + (i % 2) * 50} ${110 + i * 110})`} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.4">{Array.from({ length: 6 }, (_, k) => <path key={k} transform={`rotate(${k * 60})`} d="M0 0C10 -16 10 -32 0 -42C-10 -32 -10 -16 0 0Z" />)}<circle r="5" /></g>)}
              {age !== null && <text x="95" y="540" textAnchor="middle" style={{ fontFamily: SVG_FONT.bodoni, fontWeight: 700, fontSize: String(age).length > 2 ? 110 : 170 }} fill="none" stroke={`url(#${id}-gold)`} strokeWidth="2">{age}</text>}
            </g>}
      </g>
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6Z" transform={`translate(${210 + ((i * 53) % 170)} ${60 + ((i * 97) % 740)}) scale(${0.6 + (i % 3) * 0.3})`} fill={`url(#${id}-gold)`} opacity=".8" />)}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `sh-${design.id}`, p = dateParts(invite.weddingDate, t);
  const time = invite.events[0]?.time || invite.weddingTime;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} age={invite.age ?? null} /></svg>
      <div className="absolute top-[8%] right-[6%] bottom-[6%] left-[44%] flex flex-col items-end text-right [&>*]:shrink-0">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[8cqw] leading-tight text-inv-accent" latinClass="font-script text-[15cqw] leading-[.95] bg-gradient-to-b from-[#e2b955] via-[#b8862b] to-[#8a6416] bg-clip-text text-transparent pb-[1cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[6cqw] font-lora text-[3.2cqw] leading-snug tracking-[.08em] text-ink uppercase" latinClass="" />}
        <H1 className={`${scriptClass(invite.partner1, 'font-script')} mt-[5cqw] bg-gradient-to-b from-[#e2b955] via-[#b8862b] to-[#8a6416] bg-clip-text pb-[1cqw] text-transparent ${invite.partner1.length > 10 ? 'text-[10cqw]' : 'text-[13cqw]'} leading-[1.05]`}>{invite.partner1}</H1>
        <p className="mt-[5cqw] font-bodoni text-[4.6cqw] font-bold tracking-wide text-ink uppercase"><time dateTime={invite.weddingDate}><Say text={p.weekday} lang={t.lang} />, {p.day} <Say text={p.month} lang={t.lang} /></time></p>
        {time && <p className="mt-[1.5cqw] font-josefin text-[4cqw] tracking-[.12em] text-ink/80 uppercase">{time}</p>}
        {(invite.venue || invite.city) && <p className="mt-[7cqw] max-w-full font-lora text-[3.3cqw] leading-relaxed tracking-[.08em] text-ink uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-auto max-w-[50cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  return <PartyEvents {...props} c={colorsOf(props.design)} title="font-script text-[48px] font-normal" />;
}

function Swatch({ design, names: [a], blessing, size }: SwatchProps) {
  const c = colorsOf(design), id = `shs-${design.id}`;
  return (
    <SwatchSvg size={size} band={130}>
      <g transform="translate(0 -20) scale(1.03 .75)"><Art c={c} id={id} pic={null} placeholder age={30} /></g>
      <text x="380" y="230" textAnchor="end" style={{ fontFamily: SVG_FONT.vibes, fontSize: fit(blessing, 40, 200, 0.5) }} fill="#b8862b">{blessing}</text>
      <text x="380" y="320" textAnchor="end" style={{ fontFamily: SVG_FONT.vibes, fontSize: fit(a, 46, 190, 0.5) }} fill="#b8862b">{a}</text>
    </SwatchSvg>
  );
}

export const shaam: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] text-inv-heading', subClass: 'text-muted' },
};
