import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Pushpanjali (a floral tribute; for a Shradhanjali): on a soft ivory or grey
 * card, a garland of white flowers (jasmine and rajnigandha with a few green
 * leaves) frames an oval like a memorial portrait, holding the first letter
 * of the name. No motion at all. The name and message sit below in a quiet
 * serif; each function is a plain card with a thin rule.
 */

const W = 390, H = 844, MID = W / 2, OY = 220;

function Garland({ c }: { c: FullColors }) {
  const n = 40;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, x = MID + Math.cos(a) * 108, y = OY + Math.sin(a) * 136;
        return i % 5 === 2
          ? <ellipse key={i} cx={r2(x)} cy={r2(y)} rx="4" ry="10" fill="#7a9a6a" opacity=".8" transform={`rotate(${(a * 180) / Math.PI} ${r2(x)} ${r2(y)})`} />
          : <g key={i}>{[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={r2(x)} cy={r2(y - 4)} rx="3" ry="6" fill="#ffffff" stroke={c.accent} strokeOpacity=".15" transform={`rotate(${d} ${r2(x)} ${r2(y)})`} />)}<circle cx={r2(x)} cy={r2(y)} r="2" fill="#e9dca0" /></g>;
      })}
    </g>
  );
}

function Art({ c, id, letter }: { c: FullColors; id: string; letter: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <radialGradient id={`${id}-oval`} cx="50%" cy="40%"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor={c.heroVia} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <ellipse cx={MID} cy={OY} rx="92" ry="120" fill={`url(#${id}-oval)`} stroke={c.accent} strokeOpacity=".5" strokeWidth="1.5" />
      <text x={MID} y={OY + 26} textAnchor="middle" fontSize="80" style={{ fontFamily: SVG_FONT.marcellus }} fill={c.accent} opacity=".55">{letter}</text>
      <Garland c={c} />
      <rect x="20" y="20" width={W - 40} height={H - 40} fill="none" stroke={c.accent} strokeOpacity=".35" strokeWidth="1" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`pj-${design.id}`} letter={[...invite.partner1.trim()][0]?.toUpperCase() ?? ''} /></svg>
      <div className="absolute inset-x-[11%] top-[46%] bottom-[9%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.4cqw] leading-tight text-inv-heading" latinClass="font-marcellus uppercase tracking-[0.2em] text-[3.8cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[4cqw] font-marcellus text-inv-heading" amp="text-inv-accent"
          sizes={['text-[10cqw]', 'text-[8.6cqw]', 'text-[7.4cqw]', 'text-[6.2cqw]']} />
        {invite.message && <ScriptText text={invite.message} className="mt-[4cqw] line-clamp-4 text-[3.7cqw] leading-relaxed opacity-80" latinClass="font-lora italic" />}
        <p className="mt-[5cqw] font-marcellus text-[4.4cqw] tracking-wide text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time>{invite.weddingTime && <> · {invite.weddingTime}</>}</p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] max-w-full truncate font-marcellus text-[3.8cqw] opacity-80">{invite.venue || invite.city}</p>}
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
        <H2 className="text-center font-marcellus text-[28px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => (
            <li key={ev.id} className="bg-white px-6 py-6 text-center" style={{ borderTop: `1px solid ${c.accent}`, borderBottom: `1px solid ${c.accent}`, background: ev.id === main ? c.heroFrom : '#fff' }}>
              <H3 className={`${scriptClass(ev.name, 'font-marcellus')} text-[24px] leading-tight text-inv-heading`}>{ev.name}</H3>
              <p className="mt-1 font-marcellus text-[15px] tracking-wide text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
              {ev.venue && <p className="font-marcellus text-[15px] text-ink/80">{ev.venue}</p>}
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
    <SwatchSvg size={size} band={120}>
      <g transform="translate(40 -10) scale(.8 .6)"><Art c={c} id={`pj-s-${design.id}`} letter={[...a.trim()][0]?.toUpperCase() ?? ''} /></g>
      <SvgScript text={blessing} y={292} size={16} fill={c.heading} latinFont={SVG_FONT.marcellus} lang={design.lang} width={240} />
      <text x="200" y="330" textAnchor="middle" fontSize={fit(a, 30, 280, 0.55)} style={{ fontFamily: SVG_FONT.marcellus }} fill={c.heading}>{a}</text>
    </SwatchSvg>
  );
}

export const pushpanjali: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-marcellus text-[28px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
