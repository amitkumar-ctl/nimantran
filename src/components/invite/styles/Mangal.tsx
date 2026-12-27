import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Mangal Kalash (for a Griha Pravesh): a light, auspicious card. A brass
 * kalash crowned with mango leaves and a coconut rises from a lotus; behind
 * it a lotus mandala turns slowly and soft rays glow (CSS .gp-turn,
 * .gp-glow). The hosts' names sit below in a quiet serif; each function is a
 * card with a small kalash at its top.
 */

const W = 390, H = 844, MID = W / 2, KY = 300;

function Mandala({ c }: { c: FullColors }) {
  return (
    <g className="gp-turn" style={{ transformOrigin: `${MID}px ${KY - 40}px` }}>
      {[0, 1].map((ring) => {
        const n = ring ? 24 : 16, r = ring ? 150 : 108, len = ring ? 34 : 40;
        return Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 360;
          return <path key={`${ring}-${i}`} transform={`rotate(${a} ${MID} ${KY - 40})`} d={`M${MID} ${KY - 40 - r}c-${len / 3} ${len / 2} -${len / 3} ${len} 0 ${len + 6}c${len / 3} -6 ${len / 3} -${len / 2} 0 -${len + 6}z`}
            fill={ring ? c.alt : c.accent} fillOpacity={ring ? 0.16 : 0.22} stroke={ring ? c.alt : c.accent} strokeOpacity=".5" strokeWidth=".8" />;
        });
      })}
      <circle cx={MID} cy={KY - 40} r="122" fill="none" stroke={c.accent} strokeOpacity=".45" strokeDasharray="1 6" strokeWidth="2" />
      <circle cx={MID} cy={KY - 40} r="190" fill="none" stroke={c.alt} strokeOpacity=".3" strokeWidth="1" />
    </g>
  );
}

function BigKalash({ c, id }: { c: FullColors; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" x2="1"><stop offset="0" stopColor={c.alt} /><stop offset=".45" stopColor="#fff3c4" /><stop offset="1" stopColor={c.alt} /></linearGradient>
      </defs>
      {/* Lotus seat */}
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${MID + k * 16} ${KY + 46}c-10 -8 -14 -22 0 -34c14 12 10 26 0 34z`} transform={`rotate(${k * 13} ${MID + k * 16} ${KY + 46})`} fill={c.primary} fillOpacity={0.55 + Math.abs(k) * 0.06} stroke={c.primary} strokeWidth=".8" />
      ))}
      {/* Pot */}
      <path d={`M${MID - 52} ${KY + 34}C${MID - 70} ${KY - 4} ${MID - 46} ${KY - 52} ${MID - 22} ${KY - 58}H${MID + 22}C${MID + 46} ${KY - 52} ${MID + 70} ${KY - 4} ${MID + 52} ${KY + 34}Z`} fill={`url(#${id}-brass)`} stroke={c.deep} strokeWidth="1.6" />
      <path d={`M${MID - 60} ${KY - 6}H${MID + 60}`} stroke={c.primary} strokeWidth="4" strokeOpacity=".8" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={MID - 48 + i * 12} cy={KY - 6} r="2.2" fill="#fff" />)}
      <rect x={MID - 26} y={KY - 72} width="52" height="14" rx="4" fill={`url(#${id}-brass)`} stroke={c.deep} strokeWidth="1.3" />
      {/* Mango leaves fanning out */}
      {[-58, -36, -14, 14, 36, 58].map((a) => (
        <path key={a} transform={`rotate(${a} ${MID} ${KY - 72})`} d={`M${MID} ${KY - 72}c-12 -14 -12 -40 0 -58c12 18 12 44 0 58z`} fill={Math.abs(a) > 30 ? '#4f9a44' : '#3f8a3a'} stroke="#24521f" strokeWidth=".8" />
      ))}
      {/* Coconut */}
      <ellipse cx={MID} cy={KY - 98} rx="22" ry="27" fill="#8a5a2a" stroke={c.deep} strokeWidth="1.3" />
      <path d={`M${MID - 8} ${KY - 122}q8 -14 16 0`} stroke="#5a3a1a" strokeWidth="2.5" fill="none" />
      <path d={`M${MID - 14} ${KY - 86}q14 8 28 0`} stroke={c.primary} strokeWidth="3" fill="none" />
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="30%" r="75%"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></radialGradient>
        <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {/* Soft rays */}
      <g className="gp-glow" style={{ transformOrigin: `${MID}px ${KY - 40}px` }}>
        {Array.from({ length: 18 }, (_, i) => <path key={i} transform={`rotate(${i * 20} ${MID} ${KY - 40})`} d={`M${MID - 6} ${KY - 40}L${MID} ${KY - 380}L${MID + 6} ${KY - 40}Z`} fill={c.accent} opacity=".07" />)}
      </g>
      <circle cx={MID} cy={KY - 40} r="140" fill={`url(#${id}-halo)`} />
      <Mandala c={c} />
      <BigKalash c={c} id={id} />
      {/* A fine border */}
      <rect x="16" y="16" width={W - 32} height={H - 32} rx="18" fill="none" stroke={c.accent} strokeOpacity=".7" strokeWidth="1.5" />
      <rect x="24" y="24" width={W - 48} height={H - 48} rx="14" fill="none" stroke={c.accent} strokeOpacity=".35" strokeWidth="1" />
      {[[24, 24], [W - 24, 24], [24, H - 24], [W - 24, H - 24]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill={c.accent} />)}
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={r2(MID - 40 + i * 20)} cy={H - 62} r={i === 2 ? 4 : 2.5} fill={c.accent} opacity=".8" />)}
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`mk-${design.id}`} /></svg>
      <div className="absolute inset-x-[12%] top-[45%] bottom-[9%] flex flex-col items-center justify-start text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.6cqw] leading-tight text-inv-heading" latinClass="font-italiana tracking-[0.14em] text-[4.6cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[2cqw] line-clamp-2 text-[3.7cqw] leading-snug opacity-80" latinClass="font-lora italic" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2.5cqw] font-italiana text-inv-heading" amp="font-pinyon text-inv-accent"
          sizes={['text-[12cqw]', 'text-[10cqw]', 'text-[8.4cqw]', 'text-[7cqw]']} />
        <p className="mt-[3cqw] font-lora text-[4.3cqw] font-semibold tracking-wide text-inv-primary"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[0.5cqw] max-w-full truncate font-lora text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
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
        <H2 className="text-center font-italiana text-[32px] leading-tight text-inv-heading"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-10 space-y-9">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative rounded-3xl border px-6 pb-6 pt-9 text-center shadow-sm" style={{ borderColor: c.accent, background: on ? c.heroFrom : '#fff' }}>
                {/* A small kalash on top of each card */}
                <svg viewBox="-24 -62 48 66" className="absolute left-1/2 top-0 h-12 w-10 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                  <path d="M-14 0C-19 -12 -11 -24 -6 -26H6C11 -24 19 -12 14 0Z" fill={c.alt} stroke={c.deep} />
                  {[-30, 0, 30].map((a) => <path key={a} transform={`rotate(${a} 0 -28)`} d="M0 -28c-5 -6 -5 -16 0 -22c5 6 5 16 0 22z" fill="#3f8a3a" />)}
                  <ellipse cy="-38" rx="7" ry="8" fill="#8a5a2a" />
                </svg>
                <H3 className={`${scriptClass(ev.name, 'font-italiana')} text-[28px] leading-tight text-inv-heading`}>{ev.name}</H3>
                <p className="mt-1 font-lora text-[15px] text-inv-primary"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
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
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(18 -16) scale(.94 .62)"><Art c={c} id={`mk-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={262} size={15} fill={c.heading} latinFont={SVG_FONT.italiana} lang={design.lang} width={220} />
      <g style={{ fontFamily: SVG_FONT.italiana }} fill={c.heading} textAnchor="middle">
        <text x="200" y="302" fontSize={fit(a, 34, 240, 0.55)}>{a}</text>
        <text x="200" y="324" fontSize="18" fill={c.accent} style={{ fontFamily: SVG_FONT.pinyon }}>&amp;</text>
        <text x="200" y="358" fontSize={fit(b, 34, 240, 0.55)}>{b}</text>
      </g>
    </SwatchSvg>
  );
}

export const mangal: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-from px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-italiana text-[32px] text-inv-heading', subClass: 'font-lora italic text-muted' },
};
