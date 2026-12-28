import { Countdown } from '../Countdown';
import { ArtHero, colorsOf, fit, Say, ScriptText, scriptClass, SVG_FONT, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { Balloon, dateParts, PartyDefs, PartyEvents, H, W } from './party';
import { picOf, SvgPic, SvgPicPlaceholder, wantsPlaceholder, type Pic } from './photo';

/*
 * Polaroid (a birthday, with a photo): the photo as a polaroid print, tilted
 * a touch and clipped to the page with a paperclip, the words handwritten on
 * its white border. Shiny balloons on both sides and fine flowing lines in
 * the corners. The "Monochrome" palette prints the photo in black and white.
 */
function Lines({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} fill="none" stroke="#c9c9c9" strokeWidth=".8" opacity=".9">{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M0 ${i * 4}C80 ${i * 4 - 40} 160 ${i * 6 + 30} 260 ${i * 3}`} />)}</g>;
}

function Art({ c, id, pic, placeholder, gray }: { c: FullColors; id: string; pic: Pic | null; placeholder: boolean; gray: boolean }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <rect width={W} height={H} fill={c.surface} />
      <Lines x={200} y={10} /><Lines x={0} y={770} />
      <g transform="rotate(-2.5 195 330)" filter={`url(#${id}-lift)`}>
        <rect x="80" y="104" width="232" height="300" fill="#f6f6f4" />
        {pic ? <SvgPic pic={pic} x={92} y={116} w={208} h={226} fill={0.55} faceY={0.42} gray={gray} />
          : placeholder ? <SvgPicPlaceholder id={id} x={92} y={116} w={208} h={226} label="" tint="#e8e2da" ink="#8a8278" kind="grown" />
          : <g><rect x="92" y="116" width="208" height="226" fill={c.heroVia} />{[[140, 200, 24], [196, 180, 28], [250, 210, 22]].map(([x, y, r], i) => <Balloon key={i} x={x} y={y} r={r} fill={`url(#${id}-ball)`} string={60} bob={null} />)}</g>}
      </g>
      {/* the paperclip */}
      <path d="M262 74v64c0 10 16 10 16 0V68c0-16-26-16-26 0v72c0 22 34 22 34 0V90" fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round" transform="rotate(14 270 100)" />
      {[[352, 120, 26, 4], [376, 190, 22, -2], [340, 220, 24, 6], [372, 280, 20, 2], [26, 420, 22, -6], [48, 470, 18, 4], [20, 500, 20, -2]].map(([x, y, r, tilt], i) => <Balloon key={i} x={x} y={y} r={r} fill={`url(#${id}-ball)`} tilt={tilt} string={140} bob={(i * 0.6) % 2.4} />)}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `pl-${design.id}`, p = dateParts(invite.weddingDate, t);
  const gray = /-safed$/.test(design.id);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} pic={picOf(invite)} placeholder={wantsPlaceholder(invite, framed)} gray={gray} /></svg>
      {invite.message && <ScriptText text={invite.message} className="absolute inset-x-[10%] top-[4.5%] line-clamp-1 text-center font-josefin text-[3.8cqw] font-semibold tracking-[.4em] text-ink uppercase" latinClass="" />}
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[24%] top-[41%] -rotate-[2.5deg] text-center text-[6cqw] text-inv-accent" latinClass="font-script text-[9.5cqw] leading-none" />}
      <div className="absolute inset-x-[8%] top-[55%] bottom-[5%] flex flex-col items-center text-center [&>*]:shrink-0">
        <H1 className={`${scriptClass(invite.partner1, 'font-josefin uppercase')} text-[9.5cqw] leading-tight font-semibold tracking-[.18em] text-ink`}>{invite.partner1}</H1>
        <div className="mt-[6cqw] grid w-full grid-cols-[1fr_auto_1fr] items-center gap-[3cqw] text-ink">
          <p className="text-right font-lora text-[3.6cqw] leading-snug"><Say text={p.weekday} lang={t.lang} /><br /><Say text={p.month} lang={t.lang} /> {p.year}<br />{invite.events[0]?.time}</p>
          <time dateTime={invite.weddingDate} className="border-x border-ink/50 px-[3cqw] font-bodoni text-[14cqw] leading-none font-bold">{p.day}</time>
          <p className="text-left font-lora text-[3.4cqw] leading-snug">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>
        </div>
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[5cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  return <PartyEvents {...props} c={colorsOf(props.design)} title="font-script text-[48px] font-normal" />;
}

function Swatch({ design, names: [a], size }: SwatchProps) {
  const c = colorsOf(design), id = `pls-${design.id}`;
  return (
    <SwatchSvg size={size} band={110}>
      <g transform="translate(5 -10) scale(1 .74)"><Art c={c} id={id} pic={null} placeholder gray={false} /></g>
      <text x="200" y="400" textAnchor="middle" fontSize={fit(a.toUpperCase(), 34, 240, 0.7)} fontWeight="600" letterSpacing="5" style={{ fontFamily: SVG_FONT.josefin }} fill="#2a2a2a">{a.toUpperCase()}</text>
    </SwatchSvg>
  );
}

export const polaroid: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] text-inv-heading', subClass: 'text-muted' },
};
