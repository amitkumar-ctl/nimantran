import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Jyoti (for a Shradhanjali / prayer meeting): a calm, dark card with a
 * single brass diya whose small flame burns steadily inside a soft halo,
 * resting on a few white flowers. Nothing falls, bursts or counts down; the
 * flame only breathes very slowly (CSS .sj-breathe). The name sits below in
 * a quiet serif.
 */

const W = 390, H = 844, MID = W / 2, DY = 250;

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="30%" r="80%"><stop offset="0" stopColor={c.heroTo} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroFrom} /></radialGradient>
        <radialGradient id={`${id}-halo`}><stop offset="0" stopColor="#ffe9b0" stopOpacity=".45" /><stop offset=".5" stopColor="#ffd37a" stopOpacity=".12" /><stop offset="1" stopColor="#ffd37a" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-brass`} x1="0" x2="1"><stop offset="0" stopColor="#8a5a12" /><stop offset=".5" stopColor="#f2cf7a" /><stop offset="1" stopColor="#8a5a12" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <circle className="sj-breathe" style={{ transformOrigin: `${MID}px ${DY - 20}px` }} cx={MID} cy={DY - 20} r="150" fill={`url(#${id}-halo)`} />
      {/* White flowers (jasmine / rajnigandha) beneath the diya */}
      {[-70, -46, -22, 22, 46, 70].map((dx, i) => (
        <g key={dx} transform={`translate(${MID + dx} ${DY + 42 + (i % 2) * 6})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-5" rx="3.6" ry="7" fill="#fbfaf4" transform={`rotate(${a})`} />)}
          <circle r="2.4" fill="#e9d79a" />
        </g>
      ))}
      {/* The diya and its flame */}
      <path d={`M${MID - 54} ${DY + 6}Q${MID} ${DY + 58} ${MID + 54} ${DY + 6}L${MID + 40} ${DY - 6}H${MID - 40}Z`} fill={`url(#${id}-brass)`} stroke="#6a4208" strokeWidth="1.2" />
      <path d={`M${MID + 40} ${DY - 6}q16 -2 22 -12`} stroke={`url(#${id}-brass)`} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path className="sj-breathe" style={{ transformOrigin: `${MID}px ${DY - 10}px` }} d={`M${MID} ${DY - 70}C${MID - 14} ${DY - 40} ${MID - 11} ${DY - 18} ${MID} ${DY - 10}C${MID + 11} ${DY - 18} ${MID + 14} ${DY - 40} ${MID} ${DY - 70}Z`} fill="#ffe39a" />
      <path d={`M${MID} ${DY - 48}C${MID - 6} ${DY - 32} ${MID - 4} ${DY - 20} ${MID} ${DY - 14}C${MID + 4} ${DY - 20} ${MID + 6} ${DY - 32} ${MID} ${DY - 48}Z`} fill="#fff8e0" />
      <rect x="22" y="22" width={W - 44} height={H - 44} fill="none" stroke={c.accent} strokeOpacity=".4" strokeWidth="1" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`jy-${design.id}`} /></svg>
      <div className="absolute inset-x-[11%] top-[45%] bottom-[9%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.4cqw] leading-tight text-inv-accent" latinClass="font-marcellus uppercase tracking-[0.2em] text-[3.8cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[4cqw] font-marcellus text-inv-hero-text" amp="text-inv-accent"
          sizes={['text-[10cqw]', 'text-[8.6cqw]', 'text-[7.4cqw]', 'text-[6.2cqw]']} />
        {invite.message && <ScriptText text={invite.message} className="mt-[4cqw] line-clamp-4 text-[3.7cqw] leading-relaxed opacity-85" latinClass="font-lora italic" />}
        <p className="mt-[5cqw] font-marcellus text-[4.4cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time>{invite.weddingTime && <> · {invite.weddingTime}</>}</p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] max-w-full truncate font-marcellus text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-marcellus text-[28px] leading-tight text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => (
            <li key={ev.id} className="border px-6 py-6 text-center" style={{ borderColor: `${c.accent}66`, background: ev.id === main ? `${c.accent}14` : 'transparent' }}>
              <H3 className={`${scriptClass(ev.name, 'font-marcellus')} text-[24px] leading-tight text-inv-accent`}>{ev.name}</H3>
              <p className="mt-1 font-marcellus text-[15px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
              {ev.venue && <p className="font-marcellus text-[15px] opacity-85">{ev.venue}</p>}
              {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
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
    <SwatchSvg size={size} band={130}>
      <g transform="translate(36 -10) scale(.82 .6)"><Art c={c} id={`jy-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={286} size={16} fill={c.accent} latinFont={SVG_FONT.marcellus} lang={design.lang} width={240} />
      <text x="200" y="324" textAnchor="middle" fontSize={fit(a, 30, 280, 0.55)} style={{ fontFamily: SVG_FONT.marcellus }} fill={c.heroText}>{a}</text>
    </SwatchSvg>
  );
}

export const jyoti: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-marcellus text-[28px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
