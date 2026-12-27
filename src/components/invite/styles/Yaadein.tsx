import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Yaadein (memories; for an anniversary): two oval portrait frames hang side
 * by side from a marigold garland under a string of fairy lights, each with
 * the initial of one partner, like the framed photos in every family home.
 * The lights twinkle (CSS .sm-twinkle) and a little heart sits between the
 * frames. The years together are written on a small brass plaque.
 */

const W = 390, H = 844, MID = W / 2, FY = 230;

function Frame({ x, letter, c, id }: { x: number; letter: string; c: FullColors; id: string }) {
  return (
    <g>
      <path d={`M${x} ${FY - 92}L${x} 74`} stroke={c.deep} strokeOpacity=".5" strokeWidth="1.5" />
      <ellipse cx={x} cy={FY} rx="66" ry="84" fill={`url(#${id}-gilt)`} />
      <ellipse cx={x} cy={FY} rx="56" ry="74" fill={c.heroFrom} stroke={c.alt} strokeWidth="1.5" />
      <ellipse cx={x} cy={FY} rx="50" ry="68" fill={`url(#${id}-photo)`} />
      <text x={x} y={FY + 24} textAnchor="middle" fontSize="70" style={{ fontFamily: SVG_FONT.pinyon }} fill={c.accent}>{letter}</text>
      {/* A small marigold garland draped over the frame */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (1.15 + (i / 8) * 0.7), gx = x + Math.cos(a) * 64, gy = FY + Math.sin(a) * 82;
        return <circle key={i} cx={r2(gx)} cy={r2(gy)} r="6" fill={i % 2 ? c.alt : '#ff9a1a'} />;
      })}
    </g>
  );
}

function Art({ c, id, a, b, years }: { c: FullColors; id: string; a: string; b: string; years: number | null }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".65" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <linearGradient id={`${id}-gilt`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset=".5" stopColor="#c9962e" /><stop offset="1" stopColor="#8a5a12" /></linearGradient>
        <radialGradient id={`${id}-photo`} cx="50%" cy="40%"><stop offset="0" stopColor={c.surface} /><stop offset="1" stopColor={c.heroVia} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-wall)`} />
      {/* Fairy lights in a gentle swag */}
      <path d={`M0 60Q${MID} 110 ${W} 60`} stroke={c.deep} strokeOpacity=".4" strokeWidth="1" fill="none" />
      {Array.from({ length: 16 }, (_, i) => {
        const t = (i + 0.5) / 16, x = t * W, y = 60 + Math.sin(t * Math.PI) * 25;
        return <g key={i}><circle cx={r2(x)} cy={r2(y + 4)} r="7" fill="#ffd76a" opacity=".25" /><circle className="sm-twinkle" style={{ animationDelay: `${(i * 0.37) % 4}s`, animationDuration: '3s' }} cx={r2(x)} cy={r2(y + 4)} r="3.5" fill="#fff3c4" /></g>;
      })}
      <Frame x={MID - 76} letter={[...a.trim()][0]?.toUpperCase() ?? ''} c={c} id={id} />
      <Frame x={MID + 76} letter={[...b.trim()][0]?.toUpperCase() ?? ''} c={c} id={id} />
      <path d={`M${MID} ${FY + 4}c-8 -10 -22 -2 -14 10l14 12l14 -12c8 -12 -6 -20 -14 -10z`} fill={c.primary} />
      {years !== null && (
        <g>
          <rect x={MID - 46} y={FY + 108} width="92" height="34" rx="4" fill={`url(#${id}-gilt)`} />
          <text x={MID} y={FY + 132} textAnchor="middle" fontSize="18" style={{ fontFamily: SVG_FONT.cinzel }} fontWeight="600" fill="#3a2408">{years} ♥</text>
        </g>
      )}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`yd-${design.id}`} a={invite.partner1} b={invite.partner2} years={invite.age ?? null} /></svg>
      <div className="absolute inset-x-[10%] top-[47%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-pinyon text-[9cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.5cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-marcellus text-inv-heading" amp="font-pinyon text-inv-accent"
          sizes={['text-[11cqw]', 'text-[9.4cqw]', 'text-[8cqw]', 'text-[6.6cqw]']} />
        <p className="mt-[3cqw] font-lora text-[4.3cqw] font-semibold text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-lora text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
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
        <H2 className="text-center font-marcellus text-[30px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev, i) => {
            const on = ev.id === main;
            return (
              // A photo print, slightly tilted, with a white border.
              <li key={ev.id} className="bg-white p-3 pb-6 text-center shadow-lg" style={{ rotate: `${i % 2 ? 1.2 : -1.2}deg` }}>
                <div className="px-5 py-5" style={{ background: on ? c.heroVia : c.surface }}>
                  <H3 className={`${scriptClass(ev.name, 'font-marcellus')} text-[26px] leading-tight text-inv-heading`}>{ev.name}</H3>
                  <p className="mt-1 font-lora text-[15px] font-semibold text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-lora text-[15px] text-ink/80">{ev.venue}</p>}
                  {ev.note && <p className="text-sm text-ink/70">{ev.note}</p>}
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
  const name = b ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={130}>
      <g transform="translate(30 -10) scale(.85 .62)"><Art c={c} id={`yd-s-${design.id}`} a={a} b={b} years={25} /></g>
      <SvgScript text={blessing} y={286} size={26} fill={c.primary} latinFont={SVG_FONT.pinyon} lang={design.lang} width={240} />
      <text x="200" y="326" textAnchor="middle" fontSize={fit(name, 30, 290, 0.55)} style={{ fontFamily: SVG_FONT.marcellus }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const yaadein: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-marcellus text-[30px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
