import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Lori (a lullaby; for a Godh Bharai or a baby's naming): a soft night sky.
 * A crescent moon rests on a cloud with a little star hanging from it, more
 * stars twinkle (CSS .sm-twinkle) and soft clouds drift (.lr-drift). The
 * names sit below in a gentle script. Each function is a cloud-edged card.
 */

const W = 390, H = 844, MID = W / 2;

function Cloud({ x, y, s, fill, className }: { x: number; y: number; s: number; fill: string; className?: string }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-60 10c-18 0 -24 -22 -8 -30c-2 -22 26 -32 40 -16c8 -22 44 -22 50 2c18 -6 34 8 28 24c14 4 12 20 -4 20z" fill={fill} />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <radialGradient id={`${id}-moon`} cx="40%" cy="40%"><stop offset="0" stopColor="#fffbea" /><stop offset="1" stopColor={c.accent} /></radialGradient>
        <radialGradient id={`${id}-halo`}><stop offset="0" stopColor={c.accent} stopOpacity=".35" /><stop offset="1" stopColor={c.accent} stopOpacity="0" /></radialGradient>
        <mask id={`${id}-cres`}><rect width={W} height={H} fill="#fff" /><circle cx={MID + 34} cy="190" r="74" fill="#000" /></mask>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {/* Stars */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = (i * 83) % W, y = 30 + ((i * 137) % 480), r = 1 + (i % 3);
        return <circle key={i} className={i % 4 ? undefined : 'sm-twinkle'} style={i % 4 ? undefined : { animationDelay: `${(i * 0.6) % 5}s` }} cx={x} cy={y} r={r} fill="#fff" opacity={0.5 + (i % 3) * 0.2} />;
      })}
      <circle cx={MID} cy="200" r="160" fill={`url(#${id}-halo)`} />
      {/* Crescent moon resting on a cloud, a star hanging from its tip */}
      <circle cx={MID} cy="200" r="86" fill={`url(#${id}-moon)`} mask={`url(#${id}-cres)`} />
      <path d={`M${MID + 40} 122V168`} stroke={c.accent} strokeWidth="1.5" />
      <path className="sm-twinkle" style={{ animationDuration: '4s' }} d={`M${MID + 40} 166l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z`} fill="#fffbea" />
      <Cloud x={MID - 10} y={286} s={1.7} fill="#fff" />
      <Cloud x={70} y={120} s={0.8} fill="#fff" className="lr-drift" />
      <Cloud x={320} y={380} s={0.7} fill="#fff" className="lr-drift" />
      {/* A row of soft clouds along the bottom */}
      {Array.from({ length: 6 }, (_, i) => <Cloud key={i} x={i * 80} y={H - 10} s={1.3} fill={c.surface} />)}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`lr-${design.id}`} /></svg>
      <div className="absolute inset-x-[10%] top-[44%] bottom-[9%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-accent" latinClass="font-italiana tracking-[0.12em] text-[6cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.5cqw] leading-snug opacity-85" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-pinyon text-inv-hero-text [text-shadow:0_0_18px_rgba(255,255,255,.35)]" amp="font-italiana text-inv-accent"
          sizes={['text-[13cqw]', 'text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]']} />
        <p className="mt-[3cqw] font-lora text-[4.3cqw] font-semibold text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-lora text-[3.8cqw] opacity-90">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  // A scalloped, cloud-like top edge.
  const puff = `radial-gradient(circle at 14px 14px, #fff 13px, transparent 13.5px) 0 0 / 28px 16px repeat-x`;
  return (
    <section id="celebrations" className="relative bg-inv-hero-to px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-italiana text-[32px] leading-tight text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-6">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="text-center">
                <div className="mx-3 h-4" style={{ background: puff }} />
                <div className="rounded-3xl px-6 py-6 shadow-md" style={{ background: '#fff', color: c.deep, outline: on ? `2px solid ${c.accent}` : undefined }}>
                  <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight`} style={{ color: c.heading }}>{ev.name}</H3>
                  <p className="mt-1 font-lora text-[15px] font-semibold" style={{ color: c.primary }}><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-lora text-[15px] opacity-85">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
                  <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Swatch({ design, names: [a, b], blessing, size }: SwatchProps) {
  const c = colorsOf(design);
  return (
    <SwatchSvg size={size} band={120}>
      <g transform="translate(30 -10) scale(.85 .6)"><Art c={c} id={`lr-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={276} size={18} fill={c.accent} latinFont={SVG_FONT.italiana} lang={design.lang} width={240} />
      <text x="200" y="322" textAnchor="middle" fontSize={fit(`${a} & ${b}`, 38, 280, 0.45)} style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText}>{b ? `${a} & ${b}` : a}</text>
    </SwatchSvg>
  );
}

export const lori: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-italiana text-[32px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
