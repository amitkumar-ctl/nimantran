import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Smriti (remembrance; for a Shradhanjali, a memorial service or a Dua-e-
 * Maghfirat): the quietest card. A pale ground, a fine double border, and a
 * single sprig of leaves drawn in one line above the text: no religious
 * symbol, so it suits every family. No motion. Each function is a plain card.
 */

const W = 390, H = 844, MID = W / 2;

function Sprig({ c, y }: { c: FullColors; y: number }) {
  // A gently curving stem with pairs of narrow leaves, drawn in the accent colour.
  const leaves = [-56, -36, -16, 4, 24, 44];
  return (
    <g>
      <path d={`M${MID - 70} ${y + 14}Q${MID} ${y - 10} ${MID + 70} ${y + 14}`} fill="none" stroke={c.accent} strokeWidth="1.4" strokeLinecap="round" />
      {leaves.map((dx, i) => {
        const x = MID + dx, t = (dx + 70) / 140, yy = y + 14 - Math.sin(t * Math.PI) * 12;
        return (
          <g key={dx}>
            <ellipse cx={x} cy={yy - 9} rx="3.4" ry="9" fill={c.accent} fillOpacity=".35" stroke={c.accent} strokeWidth="1" transform={`rotate(${-35 + i * 4} ${x} ${yy})`} />
            <ellipse cx={x + 8} cy={yy + 8} rx="3.4" ry="9" fill={c.accent} fillOpacity=".25" stroke={c.accent} strokeWidth="1" transform={`rotate(${140 + i * 4} ${x + 8} ${yy})`} />
          </g>
        );
      })}
      <ellipse cx={MID + 74} cy={y + 8} rx="3.4" ry="9" fill={c.accent} fillOpacity=".35" stroke={c.accent} strokeWidth="1" transform={`rotate(60 ${MID + 74} ${y + 14})`} />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect x="24" y="24" width={W - 48} height={H - 48} fill="none" stroke={c.accent} strokeOpacity=".55" strokeWidth="1" />
      <rect x="32" y="32" width={W - 64} height={H - 64} fill="none" stroke={c.accent} strokeOpacity=".25" strokeWidth="1" />
      <Sprig c={c} y={190} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`sm-${design.id}`} /></svg>
      <div className="absolute inset-x-[13%] top-[30%] bottom-[12%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.2cqw] leading-tight text-inv-heading" latinClass="font-lora italic text-[5cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[5cqw] font-lora font-semibold text-inv-heading" amp="text-inv-accent"
          sizes={['text-[9.4cqw]', 'text-[8cqw]', 'text-[7cqw]', 'text-[6cqw]']} />
        <span aria-hidden="true" className="mt-[4cqw] block h-px w-[20cqw]" style={{ background: c.accent }} />
        {invite.message && <ScriptText text={invite.message} className="mt-[4cqw] line-clamp-4 text-[3.7cqw] leading-relaxed opacity-80" latinClass="font-lora italic" />}
        <p className="mt-[5cqw] font-lora text-[4.3cqw] text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time>{invite.weddingTime && <> · {invite.weddingTime}</>}</p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] max-w-full truncate font-lora text-[3.8cqw] opacity-80">{invite.venue || invite.city}</p>}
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
        <H2 className="text-center font-lora text-[26px] italic leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => (
            <li key={ev.id} className="border px-6 py-6 text-center" style={{ borderColor: `${c.accent}55`, background: ev.id === main ? c.heroFrom : '#fff' }}>
              <H3 className={`${scriptClass(ev.name, 'font-lora')} text-[22px] font-semibold leading-tight text-inv-heading`}>{ev.name}</H3>
              <p className="mt-1 font-lora text-[15px] text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
              {ev.venue && <p className="font-lora text-[15px] text-ink/80">{ev.venue}</p>}
              {ev.note && <p className="text-sm text-ink/70">{ev.note}</p>}
              <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Swatch({ design, names: [a], blessing, size }: SwatchProps) {
  const c = colorsOf(design);
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(40 -10) scale(.8 .6)"><Art c={c} id={`sm-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={250} size={18} fill={c.heading} latinFont={SVG_FONT.lora} lang={design.lang} width={240} />
      <text x="200" y="292" textAnchor="middle" fontSize={fit(a, 28, 270, 0.55)} fontWeight="600" style={{ fontFamily: SVG_FONT.lora }} fill={c.heading}>{a}</text>
    </SwatchSvg>
  );
}

export const smriti: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-lora text-[26px] italic text-inv-heading', subClass: 'font-lora italic text-muted' },
};
