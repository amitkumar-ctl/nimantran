import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Choodiyan (for a Godh Bharai / Valaikaapu, the bangle ceremony): stacks
 * of glass bangles in every colour, each with a glint of light, arc around
 * the top like a rainbow, with gold bangles between them and a strand of
 * jasmine. A soft sheen passes over the glass (CSS .sm-glint). Each function
 * is a card ringed like a bangle.
 */

const W = 390, H = 844, MID = W / 2, CY = 250;

/** One glass bangle seen at an angle: a thick ring with a highlight. */
function Bangle({ x, y, rx, col, gold }: { x: number; y: number; rx: number; col: string; gold?: boolean }) {
  const ry = rx * 0.34;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={gold ? '#c9962e' : col} strokeWidth={gold ? 5 : 7} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#fff" strokeOpacity={gold ? 0.55 : 0.4} strokeWidth="1.4" strokeDasharray={`${rx * 0.6} ${rx * 6}`} strokeDashoffset={rx * 0.4} />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  const cols = [c.accent, c.alt, c.primary, '#2ea86a', '#3a7ad6', '#e8a51a'];
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="30%" r="80%"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {/* Stacks of bangles fanned in an arc, gold ones between the colours */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.06 + (i / 8) * 0.88), x = MID - Math.cos(a) * 150, y = CY - Math.sin(a) * 120 + 60;
        return (
          <g key={i} transform={`rotate(${(a * 180) / Math.PI - 90} ${r2(x)} ${r2(y)})`}>
            {[0, 1, 2, 3, 4].map((k) => <Bangle key={k} x={r2(x)} y={r2(y - 22 + k * 11)} rx={30} col={cols[(i + k) % cols.length]} gold={k === 2} />)}
          </g>
        );
      })}
      {/* A strand of jasmine below the arc */}
      {Array.from({ length: 23 }, (_, i) => {
        const t = i / 22, x = 50 + t * (W - 100), y = CY + 110 + Math.sin(t * Math.PI) * 22;
        return <g key={i}>{[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={r2(x)} cy={r2(y - 3.5)} rx="2" ry="4" fill="#fffdf2" transform={`rotate(${d} ${r2(x)} ${r2(y)})`} />)}<circle cx={r2(x)} cy={r2(y)} r="1.5" fill="#f2c94a" /></g>;
      })}
      <rect className="sm-glint" x="-260" y="-100" width="200" height="560" fill={`url(#${id}-sheen)`} transform="rotate(18)" />
      {/* Fine border */}
      <rect x="16" y="16" width={W - 32} height={H - 32} rx="22" fill="none" stroke={c.accent} strokeOpacity=".5" strokeWidth="1.5" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`ch-${design.id}`} /></svg>
      <div className="absolute inset-x-[11%] top-[47%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-primary" latinClass="font-italiana tracking-[0.1em] text-[6cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.5cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-pinyon text-inv-heading" amp="font-italiana text-inv-accent"
          sizes={['text-[13cqw]', 'text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]']} />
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
  const cols = [c.accent, c.alt, c.primary, '#2ea86a'];
  return (
    <section id="celebrations" className="relative bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-italiana text-[32px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-6">
          {invite.events.map((ev, i) => {
            const on = ev.id === main, col = cols[i % cols.length];
            return (
              // Ringed like a stack of bangles: two colours and gold.
              <li key={ev.id} className="rounded-[32px] p-[3px] text-center" style={{ background: `linear-gradient(${col}, #c9962e, ${col})` }}>
                <div className="rounded-[29px] p-[3px]" style={{ background: c.surface }}>
                  <div className="rounded-[26px] px-6 py-6" style={{ background: on ? col : '#fff', color: on ? '#fff' : undefined }}>
                    <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight`} style={{ color: on ? '#fff' : c.heading }}>{ev.name}</H3>
                    <p className="mt-1 font-lora text-[15px] font-semibold"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                    {ev.venue && <p className="font-lora text-[15px] opacity-85">{ev.venue}</p>}
                    {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
                    <EventActions ev={ev} invite={invite} link={link} framed={framed} t={t} className="mt-3 justify-center" />
                  </div>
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
      <g transform="translate(30 -30) scale(.85 .62)"><Art c={c} id={`ch-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={262} size={18} fill={c.primary} latinFont={SVG_FONT.italiana} lang={design.lang} width={240} />
      <g style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heading} textAnchor="middle">
        <text x="200" y="306" fontSize={fit(`${a} & ${b}`, 38, 280, 0.45)}>{b ? `${a} & ${b}` : a}</text>
      </g>
    </SwatchSvg>
  );
}

export const choodi: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-italiana text-[32px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
