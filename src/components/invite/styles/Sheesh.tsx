import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Sheesh Mahal: a palace hall of mirror work. Walls of little diamond
 * mirrors catch the light: a sheen sweeps across them and single mirrors
 * twinkle (CSS only, see .sm-glint and .sm-twinkle in globals.css; reduced
 * motion and the video's snapshot keep them still). The names sit inside a
 * tall Mughal arch outlined in gold and studded with mirrors.
 */

const W = 390, H = 844;
const L = 52, R = W - 52, TOP = 150, BOT = 760, MID = W / 2;
const ARCH = `M${L} ${BOT}V318C${L} 236 ${MID - 90} 214 ${MID} ${TOP}C${MID + 90} 214 ${R} 236 ${R} 318V${BOT}Z`;
const archInset = (d: number) => `M${L + d} ${BOT - d}V${318 + d * 0.4}C${L + d} ${236 + d} ${MID - 90 + d * 0.4} ${214 + d} ${MID} ${TOP + d * 1.3}C${MID + 90 - d * 0.4} ${214 + d} ${R - d} ${236 + d} ${R - d} ${318 + d * 0.4}V${BOT - d}Z`;

/** Four-point mirror stars that twinkle in turn. */
const STARS = [[30, 60], [120, 96], [300, 54], [362, 130], [24, 300], [366, 420], [20, 560], [370, 700], [96, 800], [292, 812], [196, 70], [44, 460]];

function Mirrors({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-tiles`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect x="3" y="3" width="20" height="20" fill={c.alt} fillOpacity=".22" stroke={c.accent} strokeOpacity=".35" strokeWidth=".8" />
          <rect x="8" y="8" width="10" height="10" fill={c.heroText} fillOpacity=".12" />
        </pattern>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-in`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.heroFrom} stopOpacity=".94" /><stop offset="1" stopColor={c.heroTo} stopOpacity=".96" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`} cx="50%" cy="22%" r="50%">
          <stop offset="0" stopColor={c.accent} stopOpacity=".28" /><stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-wall`}><path d={`M0 0H${W}V${H}H0Z${ARCH}`} clipRule="evenodd" /></clipPath>
      </defs>
      <rect width={W} height={H} fill={c.heroVia} />
      <g clipPath={`url(#${id}-wall)`}>
        <rect width={W} height={H} fill={`url(#${id}-tiles)`} />
        {/* Light sweeping across the mirrors */}
        <rect className="sm-glint" x="-260" y="-200" width="220" height={H + 400} fill={`url(#${id}-sheen)`} transform="rotate(18)" />
        {STARS.map(([x, y], i) => (
          <path key={i} className="sm-twinkle" style={{ animationDelay: `${(i * 0.7) % 5}s` }}
            d={`M${x} ${y - 9}L${x + 2.2} ${y - 2.2}L${x + 9} ${y}L${x + 2.2} ${y + 2.2}L${x} ${y + 9}L${x - 2.2} ${y + 2.2}L${x - 9} ${y}L${x - 2.2} ${y - 2.2}Z`} fill="#fff" />
        ))}
      </g>
      {/* The arch: dark inside, a lamp's glow, double gold outline studded with mirrors */}
      <path d={ARCH} fill={`url(#${id}-in)`} />
      <path d={ARCH} fill={`url(#${id}-lamp)`} />
      <path d={ARCH} fill="none" stroke={c.accent} strokeWidth="3.5" />
      <path d={archInset(11)} fill="none" stroke={c.accent} strokeWidth="1.2" strokeOpacity=".8" />
      {Array.from({ length: 13 }, (_, i) => {
        const y = BOT - 20 - i * ((BOT - 340) / 12);
        return [L, R].map((x) => <rect key={`${i}-${x}`} x={x - 4} y={r2(y - 4)} width="8" height="8" transform={`rotate(45 ${x} ${r2(y)})`} fill={c.heroText} stroke={c.accent} strokeWidth=".8" />);
      })}
      <circle cx={MID} cy={TOP - 16} r="9" fill={c.heroText} stroke={c.accent} strokeWidth="1.5" />
      <path d={`M${MID} ${TOP - 40}V${TOP - 26}`} stroke={c.accent} strokeWidth="2" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Mirrors c={c} id={`sm-${design.id}`} /></svg>
      <div className="absolute inset-x-[17%] top-[25%] bottom-[12%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5cqw] leading-tight text-inv-accent" latinClass="font-cinzel tracking-[0.18em] text-[3.4cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[3cqw] font-pinyon text-inv-hero-text [text-shadow:0_0_18px_rgba(255,230,170,.35)]" amp="font-cinzel text-inv-accent"
          sizes={['text-[14cqw]', 'text-[11.5cqw]', 'text-[9.4cqw]', 'text-[7.6cqw]']} />
        {invite.message && <p className="mt-[2cqw] line-clamp-2 font-marcellus text-[3.8cqw] leading-snug opacity-80">{invite.message}</p>}
        <p className="mt-[4cqw] font-marcellus text-[4.6cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[0.5cqw] max-w-full truncate font-marcellus text-[3.9cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[4cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="relative overflow-hidden bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div aria-hidden="true" className="absolute inset-0 opacity-25" style={{ backgroundImage: `linear-gradient(45deg, ${c.alt} 25%, transparent 25%, transparent 75%, ${c.alt} 75%), linear-gradient(45deg, ${c.alt} 25%, transparent 25%, transparent 75%, ${c.alt} 75%)`, backgroundSize: '18px 18px', backgroundPosition: '0 0, 9px 9px' }} />
      <div className="relative mx-auto max-w-md">
        <H2 className="text-center font-cinzel text-[30px] leading-tight text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-6">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              // Each function in its own little mirrored arch.
              <li key={ev.id} className="rounded-t-[120px] p-[3px] text-center" style={{ background: `linear-gradient(${c.accent}, ${c.alt})` }}>
                <div className="rounded-t-[117px] px-6 pt-10 pb-6" style={{ background: on ? c.accent : c.heroFrom, color: on ? c.heroFrom : undefined }}>
                  <H3 className={`font-pinyon text-[34px] leading-tight ${on ? '' : 'text-inv-accent'}`}>{ev.name}</H3>
                  <p className="mt-1 font-marcellus text-[15px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-marcellus text-[15px] opacity-85">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-85">{ev.note}</p>}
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
    <SwatchSvg size={size} band={130}>
      <rect width="400" height="500" fill={c.heroVia} />
      {/* Mirror work behind, edge to edge (the pattern is defined with the hall below) */}
      <rect width="400" height="500" fill={`url(#sm-s-${design.id}-tiles)`} />
      {/* The hall and arch, from art rows 110…780 → 0…500 */}
      <g transform="translate(64 -82) scale(.745)"><Mirrors c={c} id={`sm-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={176} size={15} fill={c.accent} latinFont={SVG_FONT.cinzel} lang={design.lang} width={180} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText} textAnchor="middle">
        <text x="200" y="244" fontSize={fit(a, 46, 190, 0.5)}>{a}</text>
        <text x="200" y="272" fontSize="18" fill={c.accent} style={{ fontFamily: SVG_FONT.cinzel }}>&amp;</text>
        <text x="200" y="316" fontSize={fit(b, 46, 190, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const sheesh: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-cinzel text-[30px] text-inv-heading', subClass: 'font-marcellus text-muted' },
};
