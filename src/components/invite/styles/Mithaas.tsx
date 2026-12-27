import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Mithaas (for a birthday): a three-tier cake with dripping icing and
 * sprinkles, its candles flickering (CSS .gp-flame) and sprinkles drifting
 * down the polka-dot background (.bd-fall). The age sits on a little flag on
 * top of the cake; the name below in a sweet script. Each function is a card
 * with a scalloped icing edge.
 */

const W = 390, H = 844, MID = W / 2;

/** A tier: body, a drip of icing along the top, sprinkles. */
function Tier({ y, w, h, body, icing, c, seed }: { y: number; w: number; h: number; body: string; icing: string; c: FullColors; seed: number }) {
  const x0 = MID - w / 2, drips = Math.round(w / 26);
  let d = `M${x0} ${y}H${x0 + w}V${y + 14}`;
  for (let i = drips; i >= 0; i--) {
    const x = x0 + (w / drips) * i, len = 10 + ((i * 7 + seed) % 4) * 6;
    d += `L${r2(x)} ${y + 14}q-${r2(w / drips / 4)} ${len} -${r2(w / drips / 2)} 0`;
  }
  d += 'Z';
  const cols = [c.accent, c.alt, c.primary, '#2ec4a0', '#fff'];
  return (
    <g>
      <rect x={x0} y={y} width={w} height={h} rx="8" fill={body} />
      <rect x={x0} y={y + h - 8} width={w} height="8" rx="4" fill="#000" opacity=".08" />
      <path d={d} fill={icing} />
      {Array.from({ length: Math.round(w / 14) }, (_, i) => {
        const x = x0 + 10 + ((i * 37 + seed * 11) % (w - 20)), yy = y + 30 + ((i * 23 + seed) % (h - 40));
        return <rect key={i} x={r2(x)} y={r2(yy)} width="6" height="2.6" rx="1.3" fill={cols[i % cols.length]} transform={`rotate(${(i * 53) % 180} ${r2(x)} ${r2(yy)})`} />;
      })}
    </g>
  );
}

function Cake({ c, age }: { c: FullColors; age: number | null }) {
  const base = 400;
  return (
    <g>
      <ellipse cx={MID} cy={base + 6} rx="150" ry="14" fill="#000" opacity=".12" />
      <rect x={MID - 160} y={base - 4} width="320" height="10" rx="5" fill={c.heroText} opacity=".18" />
      <Tier y={base - 92} w={250} h={88} body={c.primary} icing="#fff8ee" c={c} seed={1} />
      <Tier y={base - 168} w={190} h={76} body={c.accent} icing="#fff8ee" c={c} seed={3} />
      <Tier y={base - 230} w={130} h={62} body={c.alt} icing="#fff8ee" c={c} seed={5} />
      {/* Candles with flickering flames */}
      {[-36, -12, 12, 36].map((dx, i) => (
        <g key={dx}>
          <rect x={MID + dx - 4} y={base - 268} width="8" height="38" rx="2" fill={i % 2 ? '#fff' : c.heroText} opacity=".9" />
          <path d={`M${MID + dx - 4} ${base - 260}l8 -6M${MID + dx - 4} ${base - 248}l8 -6`} stroke={c.accent} strokeWidth="2" />
          <circle cx={MID + dx} cy={base - 282} r="12" fill="#ffcf6a" opacity=".25" />
          <path className="gp-flame" style={{ animationDelay: `${i * 0.3}s`, transformOrigin: `${MID + dx}px ${base - 270}px` }} d={`M${MID + dx} ${base - 292}c-5 7 -4 13 0 15c4 -2 5 -8 0 -15z`} fill="#ffd36a" stroke="#ff9a2a" strokeWidth=".8" />
        </g>
      ))}
      {/* A little flag with the age */}
      {age !== null && (
        <g>
          <path d={`M${MID + 66} ${base - 230}V${base - 320}`} stroke={c.deep} strokeWidth="2" />
          <path d={`M${MID + 66} ${base - 320}h54l-12 20l12 20h-54z`} fill={c.accent} />
          <text x={MID + 90} y={base - 293} textAnchor="middle" fontSize={String(age).length > 2 ? 18 : 24} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill="#fff">{age}</text>
        </g>
      )}
    </g>
  );
}

function Art({ c, id, age }: { c: FullColors; id: string; age: number | null }) {
  const cols = [c.accent, c.alt, c.primary, '#2ec4a0'];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <pattern id={`${id}-dots`} width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill={c.accent} opacity=".16" /><circle cx="25" cy="25" r="3" fill={c.alt} opacity=".18" /></pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect width={W} height={H} fill={`url(#${id}-dots)`} />
      {/* Sprinkles drifting down */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = 12 + ((i * 89) % (W - 24));
        return <rect key={i} className="bd-fall" style={{ animationDelay: `${(i * 0.53) % 7}s`, animationDuration: `${7 + (i % 4)}s` }} x={x} y={-20} width="8" height="3" rx="1.5" fill={cols[i % 4]} transform={`rotate(${(i * 41) % 180} ${x} -20)`} />;
      })}
      <Cake c={c} age={age} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`mt-${design.id}`} age={invite.age ?? null} /></svg>
      <div className="absolute inset-x-[10%] top-[50%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[6cqw] leading-tight text-inv-primary" latinClass="font-pinyon text-[9cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[1.5cqw] line-clamp-2 text-[3.6cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[1.5cqw] font-baloo font-extrabold text-inv-heading" amp="text-inv-accent"
          sizes={['text-[14cqw]', 'text-[11.5cqw]', 'text-[9.6cqw]', 'text-[7.8cqw]']} />
        <p className="mt-[2.5cqw] font-lora text-[4.4cqw] font-semibold text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-lora text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  // A scalloped icing edge along the top of each card.
  const scallop = `radial-gradient(circle at 10px 0, transparent 10px, #fff8ee 10.5px) 0 0 / 20px 12px repeat-x`;
  return (
    <section id="celebrations" className="relative bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-pinyon text-[42px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-6">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="overflow-hidden rounded-2xl text-center shadow-md" style={{ background: on ? c.accent : c.primary }}>
                <div className="h-3" style={{ background: scallop }} />
                <div className="mx-[3px] mb-[3px] rounded-b-2xl px-6 pb-6 pt-4" style={{ background: '#fff8ee', color: c.deep }}>
                  <H3 className={`${scriptClass(ev.name, 'font-baloo')} text-[26px] font-extrabold leading-tight`} style={{ color: c.heading }}>{ev.name}</H3>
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
  const name = b?.trim() ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={130}>
      <g transform="translate(40 -10) scale(.8 .6)"><Art c={c} id={`mt-s-${design.id}`} age={7} /></g>
      <SvgScript text={blessing} y={286} size={30} fill={c.primary} latinFont={SVG_FONT.pinyon} lang={design.lang} width={260} />
      <text x="200" y="334" textAnchor="middle" fontSize={fit(name, 42, 260, 0.58)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const mithaas: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-pinyon text-[42px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
