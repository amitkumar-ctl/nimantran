import { Countdown } from '../Countdown';
import { ArtHero, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Monogram Luxe: a modern letterpress card. Fine gold rules on a matte
 * ground, the couple's initials enormous in Bodoni italic, overlapping
 * across a hairline, and everything else small, spaced and quiet.
 */

/** First letter of a name, whatever the script. */
const initial = (name: string) => (Array.from(name.trim())[0] ?? '').toUpperCase();

function Foil({ id, c }: { id: string; c: FullColors }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={c.alt} /><stop offset=".45" stopColor={c.accent} /><stop offset=".55" stopColor="#fff8e1" stopOpacity=".9" /><stop offset="1" stopColor={c.alt} />
    </linearGradient>
  );
}

/** The two initials, overlapping across a diagonal hairline. */
function Initials({ a, b, c, id, x, y, size }: { a: string; b: string; c: FullColors; id: string; x: number; y: number; size: number }) {
  const g = `url(#${id})`;
  return (
    <g style={{ fontFamily: SVG_FONT.bodoni, fontStyle: 'italic' }} textAnchor="middle">
      <path d={`M${x - size * 0.62} ${y + size * 0.42}L${x + size * 0.62} ${y - size * 0.62}`} stroke={c.accent} strokeWidth="1" opacity=".7" />
      <text x={x - size * 0.24} y={y} fontSize={size} fill={g}>{a}</text>
      <text x={x + size * 0.26} y={y + size * 0.36} fontSize={size} fill={g}>{b}</text>
    </g>
  );
}

function Card({ c, id, a, b }: { c: FullColors; id: string; a: string; b: string }) {
  return (
    <svg viewBox="0 0 390 844" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs><Foil id={id} c={c} /></defs>
      <rect width="390" height="844" fill={c.heroVia} />
      <rect x="22" y="22" width="346" height="800" fill="none" stroke={c.accent} strokeWidth="1" />
      <rect x="29" y="29" width="332" height="786" fill="none" stroke={c.accent} strokeWidth=".5" opacity=".6" />
      <Initials a={a} b={b} c={c} id={id} x={195} y={330} size={190} />
    </svg>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Card c={c} id={`mo-${framed ? 'p' : 'm'}`} a={initial(invite.partner1)} b={initial(invite.partner2)} />
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[14%] top-[10%] text-center text-[4.4cqw] leading-tight opacity-85" latinClass="font-italiana uppercase tracking-[0.32em] text-[3.4cqw]" />}
      <div className="absolute inset-x-[12%] top-[56%] text-center">
        <H1 className="font-italiana text-[7.6cqw] leading-tight tracking-[0.18em] uppercase">
          <span className="block break-words">{invite.partner1}</span>
          <span className="my-[1cqw] block font-bodoni text-[0.8em] tracking-normal normal-case italic text-inv-accent">&amp;</span>
          <span className="block break-words">{invite.partner2}</span>
        </H1>
        <span className="mx-auto my-[4cqw] block h-px w-[14cqw] bg-inv-accent" aria-hidden="true" />
        <p className="font-bodoni text-[4.4cqw] italic"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] truncate font-italiana text-[3.6cqw] tracking-[0.2em] uppercase opacity-80">{invite.venue || invite.city}</p>}
        {invite.message && <p className="mx-auto mt-[3cqw] line-clamp-2 max-w-[66cqw] font-bodoni text-[3.6cqw] leading-snug italic opacity-75">{invite.message}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mx-auto mt-[4cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-italiana text-[30px] leading-tight tracking-[0.2em] text-inv-heading uppercase"><Say text={t.celebrations} lang={t.lang} /></H2>
        <span className="mx-auto mt-4 block h-px w-12" style={{ background: c.accent }} aria-hidden="true" />
        <NativeLine t={t} design={design} kind="events" className="mt-3 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-5" />
        <ol className="mt-8 border-t" style={{ borderColor: `color-mix(in srgb, ${c.heading} 25%, transparent)` }}>
          {invite.events.map((ev) => {
            const on = ev.id === main;
            const day = /^\d{4}-\d{2}-(\d{2})/.exec(ev.date)?.[1];
            return (
              <li key={ev.id} className="grid grid-cols-[3.25rem_1fr] gap-4 border-b py-6" style={{ borderColor: `color-mix(in srgb, ${c.heading} 25%, transparent)` }}>
                <span className="font-bodoni text-[40px] leading-none italic" style={{ color: on ? c.accent : c.heading }} aria-hidden="true">{day ? String(Number(day)) : ''}</span>
                <div className="min-w-0">
                  <H3 className={`font-italiana text-[22px] leading-tight tracking-[0.14em] uppercase ${on ? '' : 'text-inv-heading'}`} style={on ? { color: c.accent } : undefined}>{ev.name}</H3>
                  <p className="mt-1 font-bodoni text-[15px] italic"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-bodoni text-[15px] italic opacity-75">{ev.venue}</p>}
                  {ev.note && <p className="text-sm opacity-75">{ev.note}</p>}
                  <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3" />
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
  const id = `mo-s-${design.id}`;
  return (
    <SwatchSvg size={size} band={120}>
      <defs><Foil id={id} c={c} /></defs>
      <rect width="400" height="500" fill={c.heroVia} />
      <rect x="16" y="16" width="368" height="468" fill="none" stroke={c.accent} strokeWidth="1" />
      <SvgScript text={blessing} y={64} size={13} fill={c.heroText} latinFont={SVG_FONT.italiana} lang={design.lang} width={240} />
      <Initials a={initial(a)} b={initial(b)} c={c} id={id} x={200} y={232} size={130} />
      <g style={{ fontFamily: SVG_FONT.italiana, letterSpacing: '0.18em', textTransform: 'uppercase' }} fill={c.heroText} textAnchor="middle">
        <text x="200" y="366" fontSize={fit(`${a} & ${b}`.toUpperCase(), 22, 300, 0.78)}>{`${a} & ${b}`.toUpperCase()}</text>
      </g>
      <rect x="182" y="386" width="36" height="1" fill={c.accent} />
    </SwatchSvg>
  );
}

export const monogram: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-italiana text-[28px] tracking-[0.16em] uppercase text-inv-heading', subClass: 'font-bodoni italic text-muted' },
};
