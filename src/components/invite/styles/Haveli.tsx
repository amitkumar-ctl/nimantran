import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Haveli Darwaza: a carved wooden haveli door with brass studs, in an arched
 * doorway on a painted wall, under a marigold toran with lanterns either side.
 * The doors swing open a moment after the page loads to reveal the names in
 * a lamp-lit courtyard (CSS only, see .hv-door in globals.css; reduced motion
 * and the video's snapshot show it already open).
 */

const W = 390, H = 844;
// The doorway: straight jambs and a pointed arch.
const DOOR_X = 58, DOOR_R = W - 58, DOOR_TOP = 196, DOOR_BOT = 742;
const ARCH = `M${DOOR_X} ${DOOR_BOT}V300C${DOOR_X} 236 128 214 195 ${DOOR_TOP}C262 214 ${DOOR_R} 236 ${DOOR_R} 300V${DOOR_BOT}Z`;

function Wall({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-stone`} width="48" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24H48M0 12H48M12 0V12M36 12V24" stroke={c.deep} strokeOpacity=".12" strokeWidth="1" fill="none" />
        </pattern>
        <radialGradient id={`${id}-court`} cx="50%" cy="48%" r="62%">
          <stop offset="0" stopColor="#fff6e2" /><stop offset=".6" stopColor={c.heroTo} /><stop offset="1" stopColor={c.heroFrom} />
        </radialGradient>
        <clipPath id={`${id}-arch`}><path d={ARCH} /></clipPath>
      </defs>
      <rect width={W} height={H} fill={c.heroVia} />
      <rect width={W} height={H} fill={`url(#${id}-stone)`} />
      {/* The courtyard inside, lamp-lit */}
      <path d={ARCH} fill={`url(#${id}-court)`} />
      <g clipPath={`url(#${id}-arch)`} stroke={c.alt} strokeOpacity=".14" fill="none">
        {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 75} ${DOOR_BOT}V560C${120 + i * 75} 530 ${157 + i * 75} 520 ${157 + i * 75} 520C${157 + i * 75} 520 ${195 + i * 75 - 1} 530 ${195 + i * 75 - 1} 560V${DOOR_BOT}`} strokeWidth="1.4" transform="translate(-37 0)" />)}
      </g>
      {/* Carved frame */}
      <path d={`M${DOOR_X - 26} ${DOOR_BOT + 12}V296C${DOOR_X - 26} 218 118 186 195 ${DOOR_TOP - 34}C272 186 ${DOOR_R + 26} 218 ${DOOR_R + 26} 296V${DOOR_BOT + 12}`} fill="none" stroke={c.deep} strokeWidth="22" />
      <path d={`M${DOOR_X - 26} ${DOOR_BOT + 12}V296C${DOOR_X - 26} 218 118 186 195 ${DOOR_TOP - 34}C272 186 ${DOOR_R + 26} 218 ${DOOR_R + 26} 296V${DOOR_BOT + 12}`} fill="none" stroke={c.accent} strokeWidth="1.4" strokeDasharray="2 5" />
      <path d={ARCH} fill="none" stroke={c.accent} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => {
        const t = (i + 1) / 10;
        const x = DOOR_X - 26 + (DOOR_R - DOOR_X + 52) * t;
        const y = 296 - Math.sin(t * Math.PI) * 112 - 6;
        return <circle key={i} cx={r2(x)} cy={r2(Math.max(y, DOOR_TOP - 30))} r="3" fill={c.accent} />;
      })}
      {/* Threshold steps */}
      <rect x={DOOR_X - 46} y={DOOR_BOT + 12} width={DOOR_R - DOOR_X + 92} height="16" fill={c.deep} />
      <rect x={DOOR_X - 64} y={DOOR_BOT + 28} width={DOOR_R - DOOR_X + 128} height="18" fill={c.alt} />
      {/* Toran and lanterns */}
      <path d={`M40 146Q195 186 350 146`} fill="none" stroke={c.deep} strokeWidth="1.4" />
      {Array.from({ length: 17 }, (_, i) => {
        const t = i / 16, x = 40 + 310 * t, y = 146 + Math.sin(t * Math.PI) * 30 - 10 * Math.sin(t * Math.PI);
        return (
          <g key={i}>
            <circle cx={r2(x)} cy={r2(y)} r="6" fill={i % 2 ? '#f29d1f' : '#ffc23a'} />
            {i % 4 === 2 && [10, 20, 30].map((d) => <circle key={d} cx={r2(x)} cy={r2(y + d)} r="3.6" fill={d === 30 ? '#ffc23a' : '#f29d1f'} />)}
          </g>
        );
      })}
      {[16, W - 16].map((x) => (
        <g key={x} transform={`translate(${x} 330)`}>
          <path d="M0 -100V-30" stroke={c.deep} strokeWidth="1.4" />
          <path d="M-12 -30H12L8 10H-8Z" fill={c.accent} stroke={c.deep} strokeWidth="1.2" />
          <path d="M-6 -24H6L4 4H-4Z" fill="#ffd56b" />
          <path d="M-8 10L0 20L8 10Z" fill={c.deep} />
        </g>
      ))}
    </>
  );
}

/** One door leaf: panels, studs and a ring knocker. `side` -1 = left leaf. */
function Leaf({ c, side }: { c: FullColors; side: -1 | 1 }) {
  const x0 = side < 0 ? DOOR_X : 195, x1 = side < 0 ? 195 : DOOR_R;
  const w = x1 - x0;
  const studs = [];
  for (let y = 330; y < DOOR_BOT - 20; y += 34) for (let k = 0; k < 4; k++) studs.push([x0 + w * (0.17 + k * 0.22), y]);
  return (
    <>
      <path d={ARCH} fill={c.alt} />
      <path d={ARCH} fill={c.deep} opacity=".35" />
      {[0, 1, 2].map((r) => <rect key={r} x={x0 + 14} y={340 + r * 134} width={w - 28} height="110" fill="none" stroke={c.deep} strokeWidth="3" />)}
      {[0, 1, 2].map((r) => <rect key={r} x={x0 + 22} y={348 + r * 134} width={w - 44} height="94" fill="none" stroke={c.accent} strokeOpacity=".5" strokeWidth="1" />)}
      {studs.map(([x, y]) => <circle key={`${x}-${y}`} cx={r2(x)} cy={y} r="4.4" fill={c.accent} stroke={c.deep} strokeWidth=".8" />)}
      <circle cx={side < 0 ? x1 - 22 : x0 + 22} cy="470" r="13" fill="none" stroke={c.accent} strokeWidth="3.4" />
      <circle cx={side < 0 ? x1 - 22 : x0 + 22} cy="456" r="4" fill={c.accent} />
      <path d={`M${side < 0 ? x1 - 1 : x0 + 1} ${DOOR_TOP}V${DOOR_BOT}`} stroke={c.deep} strokeWidth="2" />
    </>
  );
}

/** The two leaves, each clipped to its half of the arch; they swing open on load. */
function Doors({ c, id }: { c: FullColors; id: string }) {
  return (
    <div className="hv-doors pointer-events-none absolute inset-0 [perspective:900px]" aria-hidden="true">
      {([-1, 1] as const).map((side) => (
        <svg key={side} viewBox={`0 0 ${W} ${H}`} className={`hv-door absolute inset-0 h-full w-full ${side < 0 ? 'hv-door-l' : 'hv-door-r'}`}>
          <defs><clipPath id={`${id}-half${side}`}><rect x={side < 0 ? 0 : 195} y="0" width="195" height={H} /></clipPath></defs>
          <g clipPath={`url(#${id}-half${side})`}><Leaf c={c} side={side} /></g>
        </svg>
      ))}
    </div>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  const id = `hv-${framed ? 'p' : 'm'}`;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Wall c={c} id={id} /></svg>
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[12%] top-[5.5%] text-center text-[5cqw] leading-tight" latinClass="font-marcellus tracking-[0.1em]" />}
      {/* Inside the courtyard */}
      <div className="absolute inset-x-[20%] top-[31%] bottom-[16%] flex flex-col items-center justify-center text-center" style={{ color: c.deep }}>
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="font-marcellus" amp="text-[0.5em]"
          sizes={['text-[11.5cqw]', 'text-[9.4cqw]', 'text-[7.6cqw]', 'text-[6.2cqw]']} />
        <span className="my-[3cqw] block h-px w-[26cqw]" style={{ background: c.deep, opacity: 0.4 }} aria-hidden="true" />
        {invite.message && <p className="mb-[2cqw] line-clamp-3 font-marcellus text-[3.8cqw] leading-snug opacity-85">{invite.message}</p>}
        <p className="font-marcellus text-[4.6cqw]"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[0.5cqw] max-w-full truncate font-marcellus text-[3.8cqw] opacity-80">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[3cqw] max-w-[56cqw] gap-1" />
      </div>
      <Doors c={c} id={id} />
    </ArtHero>
  );
}

function Events({ invite, design, framed, link, H2, H3, t }: StyleProps) {
  const c = colorsOf(design);
  const main = mainEventId(invite.events);
  return (
    <section id="celebrations" className="bg-inv-surface px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-md">
        <H2 className="text-center font-marcellus text-[34px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative p-2.5 text-center" style={{ background: c.alt, boxShadow: `inset 0 0 0 3px ${c.deep}` }}>
                {[['left-1.5 top-1.5'], ['right-1.5 top-1.5'], ['left-1.5 bottom-1.5'], ['right-1.5 bottom-1.5']].map(([pos]) => (
                  <span key={pos} className={`absolute h-2.5 w-2.5 rounded-full ${pos}`} style={{ background: c.accent, boxShadow: `0 0 0 1px ${c.deep}` }} aria-hidden="true" />
                ))}
                <div className="px-5 py-5" style={{ background: on ? c.deep : '#fffaf1', color: on ? '#fff7e6' : undefined }}>
                  <H3 className={`font-marcellus text-[26px] leading-tight ${on ? '' : 'text-inv-heading'}`}>{ev.name}</H3>
                  <p className="mt-1 font-marcellus text-[15px]"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                  {ev.venue && <p className="font-marcellus text-[15px] opacity-80">{ev.venue}</p>}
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
  const id = `hv-s-${design.id}`;
  return (
    <SwatchSvg size={size} band={150}>
      <rect width="400" height="500" fill={c.heroVia} />
      {/* The doorway, from the toran to the threshold: art rows 120…790 → 0…500 */}
      <g transform="translate(57 -89) scale(.737)"><Wall c={c} id={id} /></g>
      {/* One leaf still ajar on the right */}
      <g transform="translate(57 -89) scale(.737)">
        <g transform={`translate(${DOOR_R} 0) scale(.28 1) translate(${-DOOR_R} 0)`}><defs><clipPath id={`${id}-h`}><rect x="195" y="0" width="195" height={H} /></clipPath></defs><g clipPath={`url(#${id}-h)`}><Leaf c={c} side={1} /></g></g>
      </g>
      <SvgScript text={blessing} y={40} size={17} fill={c.heroText} latinFont={SVG_FONT.marcellus} lang={design.lang} width={260} />
      <g style={{ fontFamily: SVG_FONT.marcellus }} fill={c.deep} textAnchor="middle">
        <text x="200" y="236" fontSize={fit(a, 36, 170, 0.56)}>{a}</text>
        <text x="200" y="262" fontSize="18">&amp;</text>
        <text x="200" y="296" fontSize={fit(b, 36, 170, 0.56)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const haveli: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-marcellus text-[32px] text-inv-heading', subClass: 'font-marcellus text-muted' },
};
