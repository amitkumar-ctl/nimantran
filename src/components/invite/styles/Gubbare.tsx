import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Gubbare (for a birthday, made with children in mind): bunting zigzags
 * across the top, bunches of balloons float up both sides and bob on their
 * strings (CSS .bd-bob), confetti is scattered everywhere, and the age they're
 * turning is a big foil balloon at the top. The name sits in round, bold
 * letters; each function is a card with a balloon.
 */

const W = 390, H = 844, MID = W / 2;

function Balloon({ x, y, r, col, c, d = 0, string = 90 }: { x: number; y: number; r: number; col: string; c: FullColors; d?: number; string?: number }) {
  return (
    <g className="bd-bob" style={{ animationDelay: `${d}s` }}>
      <path d={`M${x} ${y + r * 1.18}c-6 ${string * 0.3} 8 ${string * 0.6} 0 ${string}`} stroke={c.deep} strokeOpacity=".45" strokeWidth="1.2" fill="none" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.16} fill={col} />
      <ellipse cx={r2(x - r * 0.35)} cy={r2(y - r * 0.45)} rx={r * 0.22} ry={r * 0.34} fill="#fff" opacity=".45" transform={`rotate(-25 ${r2(x - r * 0.35)} ${r2(y - r * 0.45)})`} />
      <path d={`M${x - 4} ${y + r * 1.2}h8l-4 -7z`} fill={col} />
    </g>
  );
}

/** Triangle flags on a sagging string. */
function Bunting({ y, sag, cols, c }: { y: number; sag: number; cols: string[]; c: FullColors }) {
  const n = 11;
  return (
    <g>
      <path d={`M-10 ${y}Q${MID} ${y + sag * 2} ${W + 10} ${y}`} stroke={c.deep} strokeOpacity=".4" strokeWidth="1.2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n, x = -10 + (W + 20) * t, yy = y + Math.sin(t * Math.PI) * sag;
        return <path key={i} d={`M${r2(x - 14)} ${r2(yy)}L${r2(x + 14)} ${r2(yy)}L${r2(x)} ${r2(yy + 30)}Z`} fill={cols[i % cols.length]} />;
      })}
    </g>
  );
}

function Confetti({ c }: { c: FullColors }) {
  const cols = [c.accent, c.alt, c.primary, '#2ec4a0'];
  return (
    <g>
      {Array.from({ length: 46 }, (_, i) => {
        const x = (i * 97) % W, y = 140 + ((i * 173) % (H - 180)), rot = (i * 47) % 180;
        return i % 3 ? <rect key={i} x={x} y={y} width="7" height="3.5" rx="1" fill={cols[i % 4]} opacity=".75" transform={`rotate(${rot} ${x} ${y})`} />
          : <circle key={i} cx={x} cy={y} r="2.6" fill={cols[i % 4]} opacity=".7" />;
      })}
    </g>
  );
}

function Art({ c, id, age }: { c: FullColors; id: string; age: number | null }) {
  const cols = [c.accent, c.alt, c.primary, '#2ec4a0', '#ff8a3d'];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".55" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></linearGradient>
        <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6c8" /><stop offset=".35" stopColor={c.alt} /><stop offset=".7" stopColor="#fff2b0" /><stop offset="1" stopColor={c.alt} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <Confetti c={c} />
      <Bunting y={18} sag={26} cols={cols} c={c} />
      <Bunting y={64} sag={18} cols={[...cols].reverse()} c={c} />
      {/* Balloon bunches on both sides */}
      {[[38, 250, 34, 0], [86, 196, 30, 1], [60, 330, 28, 2], [20, 420, 24, 3], [352, 240, 34, 4], [306, 186, 28, 0], [334, 330, 30, 1], [372, 430, 22, 2]].map(([x, y, r, k], i) => (
        <Balloon key={i} x={x} y={y} r={r} col={cols[k]} c={c} d={(i * 0.45) % 2.4} string={120} />
      ))}
      {/* The age as a big foil balloon */}
      {age !== null && (
        <g className="bd-bob" style={{ animationDelay: '.8s' }}>
          <path d={`M${MID} 300c-5 30 8 60 0 90`} stroke={c.deep} strokeOpacity=".45" strokeWidth="1.2" fill="none" />
          <text x={MID} y="292" textAnchor="middle" fontSize={String(age).length > 2 ? 132 : 176} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={`url(#${id}-foil)`} stroke={c.deep} strokeOpacity=".25" strokeWidth="2">{age}</text>
        </g>
      )}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  const age = invite.age ?? null;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`gb-${design.id}`} age={age} /></svg>
      <div className={`absolute inset-x-[16%] ${age !== null ? 'top-[45%]' : 'top-[26%]'} bottom-[7%] flex flex-col items-center justify-center text-center`}>
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[6.4cqw] font-bold leading-tight text-inv-primary" latinClass="font-baloo font-extrabold text-[7.4cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-3 text-[3.6cqw] leading-snug opacity-85" latinClass="" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-baloo font-extrabold text-inv-heading" amp="text-inv-accent"
          sizes={['text-[15cqw]', 'text-[12.5cqw]', 'text-[10cqw]', 'text-[8cqw]']} />
        <p className="mt-[3cqw] rounded-full bg-inv-accent px-[4cqw] py-[1cqw] font-baloo text-[4.4cqw] font-bold text-white"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[1.5cqw] max-w-full truncate text-[3.8cqw] font-semibold opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[58cqw] gap-1" />
      </div>
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  const cols = [c.accent, c.alt, c.primary, '#2ec4a0'];
  return (
    <section id="celebrations" className="relative overflow-hidden bg-inv-surface px-6 py-16 sm:py-20">
      <div className="relative mx-auto max-w-md">
        <H2 className="text-center font-baloo text-[32px] font-extrabold leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev, i) => {
            const on = ev.id === main, col = cols[i % cols.length];
            return (
              <li key={ev.id} className="relative rounded-[28px] border-[3px] bg-white px-6 pb-6 pt-7 text-center shadow-[0_6px_0_rgba(0,0,0,.08)]" style={{ borderColor: col, background: on ? col : '#fff', color: on ? '#fff' : undefined }}>
                <svg viewBox="0 0 40 60" className="absolute -top-6 right-5 h-12 w-8" aria-hidden="true">
                  <ellipse cx="20" cy="18" rx="15" ry="17" fill={on ? '#fff' : col} /><path d="M20 35c-3 8 4 14 0 24" stroke={c.deep} strokeOpacity=".4" fill="none" />
                </svg>
                <H3 className={`${scriptClass(ev.name, 'font-baloo')} text-[26px] font-extrabold leading-tight`} style={{ color: on ? '#fff' : c.heading }}>{ev.name}</H3>
                <p className="mt-1 text-[15px] font-semibold"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="text-[15px] opacity-85">{ev.venue}</p>}
                {ev.note && <p className="text-sm opacity-80">{ev.note}</p>}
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
  const name = b?.trim() ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={150}>
      <g transform="translate(-20 -10) scale(1.1 .62)"><Art c={c} id={`gb-s-${design.id}`} age={1} /></g>
      <SvgScript text={blessing} y={262} size={22} fill={c.primary} latinFont={SVG_FONT.baloo} lang={design.lang} width={240} />
      <text x="200" y="310" textAnchor="middle" fontSize={fit(name, 44, 260, 0.58)} fontWeight="800" style={{ fontFamily: SVG_FONT.baloo }} fill={c.heading}>{name}</text>
    </SwatchSvg>
  );
}

export const gubbare: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[32px] font-extrabold text-inv-heading', subClass: 'text-muted' },
};
