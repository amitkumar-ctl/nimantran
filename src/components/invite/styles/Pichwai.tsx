import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Pichwai: a Nathdwara temple painting. A deep jewel-toned ground with a
 * border of full pink lotuses and leaves along the top, a jasmine garland
 * swagged beneath it, a gold arch round the names, and a lotus pond at the
 * bottom where two decorated cows stand facing each other.
 */

const W = 390, H = 844;

function Lotus({ x, y, s, c }: { x: number; y: number; s: number; c: FullColors }) {
  const petal = 'M0 0C8 -10 8 -26 0 -36C-8 -26 -8 -10 0 0Z';
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) scale(${s})`}>
      {[-64, -40, -18, 18, 40, 64].map((a) => <path key={a} d={petal} transform={`rotate(${a})`} fill={c.alt} stroke={c.deep} strokeOpacity=".5" strokeWidth=".8" />)}
      <path d={petal} fill="#fbd3dd" stroke={c.deep} strokeOpacity=".5" strokeWidth=".8" />
      {[-30, 30].map((a) => <path key={a} d="M0 0C6 -8 6 -20 0 -28C-6 -20 -6 -8 0 0Z" transform={`rotate(${a})`} fill="#f7b9c8" />)}
      <ellipse cy="-3" rx="9" ry="4" fill={c.accent} />
    </g>
  );
}

function Pad({ x, y, r }: { x: number; y: number; r: number; c?: FullColors }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      <path d={`M0 0L${r2(r * 0.95)} ${r2(-r * 0.3)}A${r} ${r * 0.42} 0 1 1 ${r2(r * 0.95)} ${r2(r * 0.3)}Z`} fill="#3f7a46" stroke="#24502c" strokeWidth="1" />
      <path d={`M0 0L${-r * 0.7} 0M0 0L${r2(-r * 0.4)} ${r2(-r * 0.3)}M0 0L${r2(-r * 0.4)} ${r2(r * 0.3)}`} stroke="#7fb27f" strokeWidth=".8" />
    </g>
  );
}

function Bud({ x, y, c }: { x: number; y: number; c: FullColors }) {
  return (
    <g>
      <path d={`M${x} ${y}V${y + 28}`} stroke="#2f6a39" strokeWidth="1.6" />
      <path d={`M${x} ${y}C${x + 7} ${y - 8} ${x + 5} ${y - 18} ${x} ${y - 22}C${x - 5} ${y - 18} ${x - 7} ${y - 8} ${x} ${y}Z`} fill={c.alt} />
    </g>
  );
}

/** A decorated cow in profile, facing +x, hooves at y=0. */
function Cow({ c }: { c: FullColors }) {
  return (
    <g stroke={c.deep} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
      {/* legs */}
      <path d="M-34 -14V0M-24 -14V0M22 -14V0M32 -14V0" strokeWidth="4.5" stroke="#f6efe2" />
      <path d="M-34 -14V0M-24 -14V0M22 -14V0M32 -14V0" fill="none" />
      {/* body */}
      <path d="M-44 -46C-46 -60 -30 -66 -6 -64C20 -62 40 -64 44 -50C48 -36 42 -14 30 -14H-36C-46 -16 -44 -32 -44 -46Z" fill="#f6efe2" />
      <path d="M-44 -44C-54 -40 -56 -26 -52 -14" fill="none" />
      {/* head and horns */}
      <path d="M40 -56C48 -64 58 -64 64 -54L70 -40C72 -34 66 -30 60 -32L48 -40Z" fill="#f6efe2" />
      <path d="M50 -62C48 -74 54 -80 60 -80M58 -62C60 -72 68 -76 72 -72" fill="none" strokeWidth="2" stroke={c.accent} />
      <circle cx="58" cy="-52" r="1.6" fill={c.deep} stroke="none" />
      {/* the jhool (embroidered back cloth) and bells */}
      <path d="M-28 -62C-10 -66 16 -66 30 -62L26 -30C10 -26 -10 -26 -24 -30Z" fill={c.primary} stroke={c.accent} />
      <path d="M-22 -54H22M-20 -44H20M-20 -36H20" stroke={c.accent} strokeDasharray="2 3" fill="none" />
      <path d="M44 -42C40 -36 40 -30 44 -26" fill="none" stroke={c.accent} strokeWidth="2" />
      <circle cx="44" cy="-24" r="3" fill={c.accent} />
      <path d="M-40 -40C-48 -28 -46 -20 -50 -10" fill="none" stroke={c.deep} />
    </g>
  );
}

function Painting({ c, id, w = W, h = H }: { c: FullColors; id: string; w?: number; h?: number }) {
  const lotusRow = (y: number, n: number, s: number) => Array.from({ length: n }, (_, i) => <Lotus key={i} x={(w / n) * (i + 0.5)} y={y} s={s} c={c} />);
  // Vertical positions scale with the height, so the same painting fits a phone or a card.
  const k = h / H, top = h * 0.2, spring = h * 0.39, foot = h * 0.775, pond = h - 150 * k, ox = (w - W) / 2;
  return (
    <>
      <defs>
        <radialGradient id={`${id}-g`} cx="50%" cy="42%" r="70%">
          <stop offset="0" stopColor={c.heroTo} /><stop offset="1" stopColor={c.heroFrom} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-g)`} />
      {/* Top border: leaves behind a row of full lotuses */}
      <rect width={w} height="96" fill={c.deep} opacity=".35" />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={(w / 8) * i} cy="74" rx="28" ry="11" fill="#2f6a39" transform={`rotate(${i % 2 ? 14 : -14} ${(w / 8) * i} 74)`} />)}
      {lotusRow(78, 5, 1.05)}
      <path d={`M0 98H${w}`} stroke={c.accent} strokeWidth="2.5" />
      {/* Jasmine garland */}
      {Array.from({ length: 4 }, (_, k) => (
        <g key={k}>
          {Array.from({ length: 13 }, (_, i) => {
            const t = i / 12, x = (w / 4) * (k + t), y = 104 + Math.sin(t * Math.PI) * 22;
            return <circle key={i} cx={r2(x)} cy={r2(y)} r={i % 2 ? 2.6 : 3.4} fill="#fffaf0" />;
          })}
        </g>
      ))}
      {/* Gold arch round the names */}
      <path d={`M${60 + ox} ${r2(foot)}V${r2(spring)}C${60 + ox} ${r2(top + 62 * k)} ${140 + ox} ${r2(top + 18 * k)} ${195 + ox} ${r2(top)}C${250 + ox} ${r2(top + 18 * k)} ${330 + ox} ${r2(top + 62 * k)} ${330 + ox} ${r2(spring)}V${r2(foot)}`} fill="none" stroke={c.accent} strokeWidth="2" />
      <path d={`M${72 + ox} ${r2(foot)}V${r2(spring + 4 * k)}C${72 + ox} ${r2(top + 76 * k)} ${146 + ox} ${r2(top + 34 * k)} ${195 + ox} ${r2(top + 18 * k)}C${244 + ox} ${r2(top + 34 * k)} ${318 + ox} ${r2(top + 76 * k)} ${318 + ox} ${r2(spring + 4 * k)}V${r2(foot)}`} fill="none" stroke={c.accent} strokeOpacity=".6" strokeWidth="1" />
      {/* The pond */}
      <rect y={r2(pond)} width={w} height={r2(h - pond)} fill={c.deep} opacity=".45" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 70 - 20} ${r2(pond + (30 + (i % 2) * 40) * k)}q20 -6 40 0t40 0`} stroke={c.accent} strokeOpacity=".35" fill="none" />)}
      <Pad x={w * 0.5} y={h - 40 * k} r={26 * Math.max(k, 0.7)} c={c} />
      <Pad x={w * 0.2} y={h - 70 * k} r={20 * Math.max(k, 0.7)} c={c} />
      <Pad x={w * 0.82} y={h - 64 * k} r={22 * Math.max(k, 0.7)} c={c} />
      <Bud x={w * 0.36} y={h - 96 * k} c={c} />
      <Bud x={w * 0.64} y={h - 100 * k} c={c} />
      <Lotus x={w * 0.5} y={h - 54 * k} s={0.8 * Math.max(k, 0.7)} c={c} />
      <g transform={`translate(${w * 0.18} ${r2(h - 112 * k)}) scale(${r2(0.95 * Math.max(k, 0.72))})`}><Cow c={c} /></g>
      <g transform={`translate(${w * 0.82} ${r2(h - 112 * k)}) scale(${r2(-0.95 * Math.max(k, 0.72))} ${r2(0.95 * Math.max(k, 0.72))})`}><Cow c={c} /></g>
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Painting c={c} id={`pw-${framed ? 'p' : 'm'}`} /></svg>
      <div className="absolute inset-x-[20%] top-[25%] bottom-[29%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5cqw] leading-tight text-inv-accent" latinClass="font-display italic text-[5.4cqw]" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-display font-bold text-inv-accent" amp="font-script font-normal text-[0.6em] text-inv-hero-text"
          sizes={['text-[12cqw]', 'text-[10cqw]', 'text-[8cqw]', 'text-[6.4cqw]']} />
        {invite.message && <p className="mt-[2cqw] line-clamp-3 font-display text-[4cqw] leading-snug italic opacity-85">{invite.message}</p>}
        <p className="mt-[3cqw] font-display text-[5cqw] font-bold"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-display text-[4.2cqw] italic opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-hero-via px-6 py-16 text-inv-hero-text sm:py-20">
      <div className="mx-auto max-w-md">
        <svg viewBox="-40 -42 80 46" className="mx-auto h-12 w-20" aria-hidden="true"><Lotus x={0} y={0} s={1} c={c} /></svg>
        <H2 className="mt-2 text-center font-display text-[38px] leading-tight font-bold text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl opacity-85" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="px-5 pt-7 pb-5 text-center" style={{
                borderRadius: '120px 120px 10px 10px / 46px 46px 10px 10px',
                background: on ? c.accent : 'rgba(255,255,255,.06)', color: on ? c.heroFrom : undefined,
                boxShadow: `inset 0 0 0 1.5px ${c.accent}`,
              }}>
                <H3 className="font-display text-[28px] leading-tight font-bold">{ev.name}</H3>
                <p className="mt-1 font-display text-[17px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-display text-[16px] italic opacity-85">{ev.venue}</p>}
                {ev.note && <p className="text-sm opacity-85">{ev.note}</p>}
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
  return (
    <SwatchSvg size={size} band={140}>
      <Painting c={c} id={`pw-s-${design.id}`} w={400} h={500} />
      <SvgScript text={blessing} y={180} size={16} fill={c.accent} latinFont="var(--font-cormorant), Georgia, serif" lang={design.lang} width={200} />
      <g style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 700 }} fill={c.accent} textAnchor="middle">
        <text x="200" y="226" fontSize={fit(a, 38, 190, 0.5)}>{a}</text>
        <text x="200" y="250" fontSize="20" fill={c.heroText} style={{ fontFamily: SVG_FONT.vibes, fontWeight: 400 }}>&amp;</text>
        <text x="200" y="284" fontSize={fit(b, 38, 190, 0.5)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const pichwai: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-display text-[36px] font-bold text-inv-heading', subClass: 'font-display italic text-muted' },
};
