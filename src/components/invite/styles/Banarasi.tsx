import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Banarasi: silk from a Banaras loom. A soft sheen moves across the silk,
 * and the gold brocade weaves itself row by row from the top, as on a loom,
 * between zari borders (CSS only, see .bn-row and .bn-sheen in globals.css;
 * reduced motion and the video's snapshot show it fully woven). The names
 * are in gold, like zari thread.
 */

const W = 390, H = 844;
const ROW = 56;
/** The plain field in the middle, kept clear for the names. */
const FIELD_TOP = 214, FIELD_BOT = 642;

/** A brocade buti: alternately a flower and a paisley. */
function Buti({ x, y, s, k, c }: { x: number; y: number; s: number; k: number; c: FullColors }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      {k % 2
        ? (
          <g fill={c.accent}>
            {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="0" cy={-s * 0.45} rx={s * 0.18} ry={s * 0.4} transform={`rotate(${i * 60})`} />)}
            <circle r={s * 0.16} fill={c.heroText} />
          </g>
        )
        : <path d={`M0 ${-s * 0.6}C${s * 0.6} ${-s * 0.4} ${s * 0.5} ${s * 0.5} 0 ${s * 0.45}C${-s * 0.5} ${s * 0.4} ${-s * 0.4} ${-s * 0.1} 0 ${-s * 0.6}Z`} fill={c.accent} stroke={c.heroText} strokeOpacity=".5" strokeWidth=".8" />}
    </g>
  );
}

/** A woven zari band of lozenges. */
function Zari({ y, c }: { y: number; c: FullColors }) {
  return (
    <g>
      <rect y={y} width={W} height="22" fill={c.accent} />
      {Array.from({ length: Math.ceil(W / 20) }, (_, i) => <path key={i} d={`M${i * 20} ${y + 11}L${i * 20 + 10} ${y + 4}L${i * 20 + 20} ${y + 11}L${i * 20 + 10} ${y + 18}Z`} fill={c.primary} />)}
      <rect y={y} width={W} height="2.5" fill={c.heroText} opacity=".7" />
      <rect y={y + 19.5} width={W} height="2.5" fill={c.heroText} opacity=".7" />
    </g>
  );
}

function Silk({ c, id }: { c: FullColors; id: string }) {
  const rows = Math.ceil(H / ROW);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-silk`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.heroFrom} /><stop offset=".5" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".14" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="55%"><stop offset="0" stopColor={c.accent} stopOpacity=".16" /><stop offset="1" stopColor={c.accent} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-silk)`} />
      <rect className="bn-sheen" x="-300" y="-100" width="260" height={H + 200} fill={`url(#${id}-sheen)`} transform="rotate(14)" />
      {/* Brocade, woven row by row; the middle stays plain for the names */}
      {Array.from({ length: rows }, (_, r) => {
        const y = r * ROW + ROW / 2;
        const inField = y > FIELD_TOP && y < FIELD_BOT;
        return (
          <g key={r} className="bn-row" style={{ animationDelay: `${r * 0.16}s` }}>
            {Array.from({ length: 7 }, (_, i) => {
              const x = (r % 2 ? 48 : 20) + i * 56;
              if (inField && x > 40 && x < W - 40) return null;
              return <Buti key={i} x={x} y={y} s={17} k={r + i} c={c} />;
            })}
          </g>
        );
      })}
      <rect x="0" y={FIELD_TOP - 6} width={W} height={FIELD_BOT - FIELD_TOP + 12} fill={`url(#${id}-glow)`} />
      <Zari y={FIELD_TOP - 30} c={c} />
      <Zari y={FIELD_BOT + 8} c={c} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Silk c={c} id={`bn-${design.id}`} /></svg>
      <div className="absolute inset-x-[12%] top-[23%] bottom-[22%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5cqw] leading-tight text-inv-accent" latinClass="font-cinzel tracking-[0.2em] text-[3.4cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="bn-zari mt-[2cqw] font-pinyon" amp="font-cinzel"
          sizes={['text-[14cqw]', 'text-[11.5cqw]', 'text-[9.4cqw]', 'text-[7.6cqw]']} />
        {invite.message && <p className="mt-[1.5cqw] line-clamp-2 font-marcellus text-[3.7cqw] leading-snug opacity-85">{invite.message}</p>}
        <p className="mt-[3cqw] font-marcellus text-[4.5cqw] tracking-wide"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-marcellus text-[3.9cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20" style={{ backgroundImage: `radial-gradient(${c.accent}33 1.5px, transparent 2px)`, backgroundSize: '22px 22px' }}>
      <div className="mx-auto max-w-md">
        <H2 className="bn-zari text-center font-pinyon text-[44px] leading-tight"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              // Each function on a panel with zari borders top and bottom.
              <li key={ev.id} className="text-center" style={{ background: on ? c.accent : c.heroFrom, color: on ? c.heroFrom : undefined, borderTop: `6px double ${on ? c.heroFrom : c.accent}`, borderBottom: `6px double ${on ? c.heroFrom : c.accent}` }}>
                <div className="px-6 py-6">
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
      {/* Rows 120…790 → 0…500 */}
      <g transform="translate(55 -90) scale(.746)"><rect x="-80" width={W + 160} height={H} fill={c.heroVia} /><Silk c={c} id={`bn-s-${design.id}`} /></g>
      <rect width="56" height="500" fill={c.heroVia} /><rect x="344" width="56" height="500" fill={c.heroVia} />
      <SvgScript text={blessing} y={180} size={15} fill={c.accent} latinFont={SVG_FONT.cinzel} lang={design.lang} width={190} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.accent} textAnchor="middle">
        <text x="200" y="244" fontSize={fit(a, 46, 200, 0.5)}>{a}</text>
        <text x="200" y="272" fontSize="18" style={{ fontFamily: SVG_FONT.cinzel }}>&amp;</text>
        <text x="200" y="316" fontSize={fit(b, 46, 200, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const banarasi: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[40px] text-inv-heading', subClass: 'font-marcellus text-muted' },
};
