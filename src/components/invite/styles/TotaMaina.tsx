import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Tota-Maina (for an anniversary; the lovebirds of Indian folk tales): two
 * parrots sit facing each other on a curving mango branch, their heads
 * leaning in to make a heart, among mango leaves, ripe mangoes and blossoms.
 * A little heart floats up between them (CSS .bd-bob). The years together
 * hang in a gold ring below the branch. Each function is a card with a leaf.
 */

const W = 390, H = 844, MID = W / 2;

function Parrot({ x, y, flip, c }: { x: number; y: number; flip?: boolean; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-6 30C-30 20 -34 -14 -10 -30C6 -38 22 -30 22 -14C22 4 12 26 -6 30Z" fill="#3aa86a" />
      <path d="M-8 26C-22 18 -26 0 -14 -12" fill="none" stroke="#2a7a4a" strokeWidth="3" />
      <path d="M-14 28L-30 64L-20 62L-8 30Z" fill="#2a7a4a" />
      <circle cx="14" cy="-24" r="16" fill="#4cc27a" />
      <path d="M26 -28c10 2 12 12 4 16c-2 -6 -6 -10 -4 -16z" fill="#e8431a" />
      <circle cx="16" cy="-28" r="3.2" fill="#1a1a1a" /><circle cx="17" cy="-29" r="1" fill="#fff" />
      <path d="M4 -14c6 4 14 4 18 0" fill="none" stroke={c.accent} strokeWidth="2.5" />
    </g>
  );
}

function Art({ c, id, years }: { c: FullColors; id: string; years: number | null }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="28%" r="85%"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".5" stopColor={c.accent} /><stop offset="1" stopColor="#c9962e" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {/* The mango branch with leaves, blossoms and mangoes */}
      <path d={`M-10 250C80 200 140 236 ${MID} 228C250 220 300 190 400 214`} fill="none" stroke="#6a3a1a" strokeWidth="8" strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 10 + i * 28, y = 240 - Math.sin((i / 13) * Math.PI) * 18 + (i % 2 ? 6 : -10);
        return <path key={i} d={`M${x} ${r2(y)}c-10 -8 -6 -34 10 -40c6 14 4 32 -10 40z`} fill={i % 3 ? '#2f7d32' : '#4f9a44'} transform={`rotate(${i % 2 ? 160 : 20} ${x} ${r2(y)})`} />;
      })}
      {[[70, 270], [318, 244]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="11" ry="15" fill="#f2b51a" /><ellipse cx={x - 3} cy={y - 4} rx="3" ry="5" fill="#fff" opacity=".4" /></g>)}
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={30 + ((i * 41) % 340)} cy={200 + ((i * 17) % 40)} r="3" fill="#fff6d0" />)}
      {/* The lovebirds, leaning in */}
      <Parrot x={MID - 44} y={188} c={c} />
      <Parrot x={MID + 44} y={188} flip c={c} />
      <path className="bd-bob" d={`M${MID} 140c-8 -10 -22 -2 -14 10l14 12l14 -12c8 -12 -6 -20 -14 -10z`} fill={c.primary} />
      {/* The years together, in a gold ring */}
      {years !== null && (
        <g>
          <circle cx={MID} cy="330" r="46" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="4" />
          <circle cx={MID} cy="330" r="38" fill="none" stroke={c.accent} strokeOpacity=".5" strokeWidth="1" />
          <text x={MID} y={String(years).length > 1 ? 346 : 348} textAnchor="middle" fontSize="46" style={{ fontFamily: SVG_FONT.cinzel }} fontWeight="600" fill={`url(#${id}-gold)`}>{years}</text>
        </g>
      )}
      <rect x="16" y="16" width={W - 32} height={H - 32} rx="20" fill="none" stroke={c.accent} strokeOpacity=".5" strokeWidth="1.5" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  const years = invite.age ?? null;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`tm-${design.id}`} years={years} /></svg>
      <div className={`absolute inset-x-[10%] ${years !== null ? 'top-[47%]' : 'top-[36%]'} bottom-[7%] flex flex-col items-center justify-center text-center`}>
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-pinyon text-[9cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.5cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-italiana text-inv-heading" amp="font-pinyon text-inv-accent"
          sizes={['text-[12cqw]', 'text-[10cqw]', 'text-[8.4cqw]', 'text-[7cqw]']} />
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
        <H2 className="text-center font-pinyon text-[42px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative rounded-[24px] border px-6 py-6 text-center shadow-sm" style={{ borderColor: c.accent, background: on ? c.heroVia : '#fff' }}>
                <svg viewBox="0 0 40 20" className="mx-auto mb-1 h-5 w-10" aria-hidden="true"><path d="M2 14C10 2 30 2 38 14" fill="none" stroke="#6a3a1a" strokeWidth="2" /><path d="M14 10c-4 -4 -2 -10 4 -10c0 6 -2 8 -4 10zM26 10c4 -4 2 -10 -4 -10c0 6 2 8 4 10z" fill="#3f8a3a" /></svg>
                <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight text-inv-heading`}>{ev.name}</H3>
                <p className="mt-1 font-lora text-[15px] font-semibold text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-lora text-[15px] text-ink/80">{ev.venue}</p>}
                {ev.note && <p className="text-sm text-ink/70">{ev.note}</p>}
                <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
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
    <SwatchSvg size={size} band={120}>
      <g transform="translate(30 -10) scale(.85 .62)"><Art c={c} id={`tm-s-${design.id}`} years={25} /></g>
      <SvgScript text={blessing} y={282} size={26} fill={c.primary} latinFont={SVG_FONT.pinyon} lang={design.lang} width={240} />
      <text x="200" y="324" textAnchor="middle" fontSize={fit(name, 32, 290, 0.5)} style={{ fontFamily: SVG_FONT.italiana }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const totaMaina: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[42px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
