import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Swarna (for milestone birthdays: 50th, 60th Shashtipoorthi, 75th Amrit
 * Mahotsav, 80th): an elegant card. The age in tall gold numerals sits inside
 * a garland of marigolds and jasmine, gold sparkles twinkle around it
 * (CSS .sm-twinkle), and a fine double border with corner flourishes frames
 * everything. Without an age, a gold diya takes its place.
 */

const W = 390, H = 844, MID = W / 2, CY = 250;

function Garland({ c }: { c: FullColors }) {
  const n = 44, r = 118;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, x = MID + Math.cos(a) * r, y = CY + Math.sin(a) * r;
        return i % 2
          ? <g key={i}><circle cx={r2(x)} cy={r2(y)} r="9" fill="#ff9a1a" /><circle cx={r2(x)} cy={r2(y)} r="9" fill="none" stroke="#d9600a" strokeDasharray="2 2" strokeWidth="2" /></g>
          : <g key={i}>{[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={r2(x)} cy={r2(y - 4)} rx="2.4" ry="4.6" fill="#fffdf2" transform={`rotate(${d} ${r2(x)} ${r2(y)})`} />)}<circle cx={r2(x)} cy={r2(y)} r="1.8" fill="#f2c94a" /></g>;
      })}
      {/* Leaves tucked into the garland */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.13, x = MID + Math.cos(a) * (r + 12), y = CY + Math.sin(a) * (r + 12);
        return <ellipse key={i} cx={r2(x)} cy={r2(y)} rx="4" ry="10" fill="#3f8a3a" transform={`rotate(${(a * 180) / Math.PI + 90} ${r2(x)} ${r2(y)})`} />;
      })}
    </g>
  );
}

function Corner({ x, y, sx, sy, c }: { x: number; y: number; sx: number; sy: number; c: FullColors }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`} fill="none" stroke={c.accent} strokeWidth="1.6">
      <path d="M0 46C0 18 18 0 46 0" /><path d="M8 46C8 24 24 8 46 8" strokeOpacity=".6" />
      <path d="M14 30c6 -2 10 -8 10 -16c-8 0 -14 4 -16 10" /><circle cx="22" cy="22" r="3" fill={c.accent} />
    </g>
  );
}

function Art({ c, id, age }: { c: FullColors; id: string; age: number | null }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="28%" r="80%"><stop offset="0" stopColor={c.heroTo} /><stop offset=".55" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroFrom} /></radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor={c.accent} /><stop offset=".55" stopColor="#c9962e" /><stop offset="1" stopColor="#fff0b8" /></linearGradient>
        <radialGradient id={`${id}-halo`}><stop offset="0" stopColor={c.accent} stopOpacity=".35" /><stop offset="1" stopColor={c.accent} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect x="18" y="18" width={W - 36} height={H - 36} fill="none" stroke={c.accent} strokeWidth="1.5" />
      <rect x="26" y="26" width={W - 52} height={H - 52} fill="none" stroke={c.accent} strokeOpacity=".45" strokeWidth="1" />
      <Corner x={26} y={26} sx={1} sy={1} c={c} /><Corner x={W - 26} y={26} sx={-1} sy={1} c={c} />
      <Corner x={26} y={H - 26} sx={1} sy={-1} c={c} /><Corner x={W - 26} y={H - 26} sx={-1} sy={-1} c={c} />
      <circle cx={MID} cy={CY} r="160" fill={`url(#${id}-halo)`} />
      <Garland c={c} />
      {age !== null ? (
        <text x={MID} y={CY + (String(age).length > 2 ? 34 : 42)} textAnchor="middle" fontSize={String(age).length > 2 ? 96 : 124} style={{ fontFamily: SVG_FONT.cinzel }} fontWeight="600" fill={`url(#${id}-gold)`} stroke={c.deep} strokeOpacity=".3" strokeWidth="1">{age}</text>
      ) : (
        <g transform={`translate(${MID} ${CY + 30})`}>
          <path d="M-40 -6Q0 30 40 -6L30 -16H-30Z" fill={`url(#${id}-gold)`} />
          <path className="gp-flame" style={{ transformOrigin: `${MID}px ${CY + 14}px` }} d="M0 -70C-16 -40 -12 -22 0 -16C12 -22 16 -40 0 -70Z" fill="#ffd36a" stroke="#ff9a2a" strokeWidth="1.5" />
        </g>
      )}
      {/* Gold sparkles */}
      {[[86, 110], [306, 96], [60, 330], [330, 360], [110, 420], [286, 160], [196, 86]].map(([x, y], i) => (
        <path key={i} className="sm-twinkle" style={{ animationDelay: `${(i * 0.8) % 5}s` }} d={`M${x} ${y - 8}L${x + 2} ${y - 2}L${x + 8} ${y}L${x + 2} ${y + 2}L${x} ${y + 8}L${x - 2} ${y + 2}L${x - 8} ${y}L${x - 2} ${y - 2}Z`} fill={c.accent} />
      ))}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`sw-${design.id}`} age={invite.age ?? null} /></svg>
      <div className="absolute inset-x-[12%] top-[50%] bottom-[8%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.6cqw] leading-tight text-inv-accent" latinClass="font-cinzel tracking-[0.16em] text-[4.4cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-2 text-[3.6cqw] leading-snug opacity-85" latinClass="font-marcellus" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-pinyon text-inv-hero-text [text-shadow:0_0_16px_rgba(255,220,150,.3)]" amp="font-cinzel text-inv-accent"
          sizes={['text-[14cqw]', 'text-[12cqw]', 'text-[10cqw]', 'text-[8cqw]']} />
        <p className="mt-[3cqw] font-marcellus text-[4.5cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-marcellus text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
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
        <H2 className="text-center font-cinzel text-[28px] leading-tight text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-6">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative p-[1px] text-center" style={{ background: `linear-gradient(135deg, ${c.accent}, transparent 40%, transparent 60%, ${c.accent})` }}>
                <div className="relative px-6 py-6" style={{ background: on ? c.accent : c.heroFrom, color: on ? c.heroFrom : undefined, outline: `1px solid ${c.accent}`, outlineOffset: '-7px' }}>
                  <span aria-hidden="true" className="mx-auto mb-2 block h-3 w-3 rounded-full" style={{ background: '#ff9a1a', boxShadow: '-10px 0 0 #fffdf2, 10px 0 0 #fffdf2' }} />
                  <H3 className={`${scriptClass(ev.name, 'font-pinyon')} text-[34px] leading-tight ${on ? '' : 'text-inv-accent'}`}>{ev.name}</H3>
                  <p className="mt-1 font-marcellus text-[15px] tracking-wide"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-marcellus text-[15px] opacity-85">{ev.venue}</p>}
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
  const name = b?.trim() ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={120}>
      <g transform="translate(44 -6) scale(.8 .6)"><Art c={c} id={`sw-s-${design.id}`} age={60} /></g>
      <SvgScript text={blessing} y={292} size={16} fill={c.accent} latinFont={SVG_FONT.cinzel} lang={design.lang} width={240} />
      <text x="200" y="336" textAnchor="middle" fontSize={fit(name, 40, 260, 0.5)} style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText}>{name}</text>
    </SwatchSvg>
  );
}

export const swarna: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-cinzel text-[28px] text-inv-heading', subClass: 'font-marcellus text-muted' },
};
