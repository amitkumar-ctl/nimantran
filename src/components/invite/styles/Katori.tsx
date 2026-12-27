import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, scriptClass, ScriptText, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Katori (the silver bowl and spoon of the first rice; for an Annaprashan,
 * Mukhe Bhaat, Choroonu or Naamkaran): on a banana leaf sits a silver katori
 * of kheer with a little spoon, a silver glass beside it, ringed with
 * marigolds, while a glint passes over the silver (CSS .sm-glint). The
 * baby's name sits below; each function is a card with a silver rim.
 */

const W = 390, H = 844, MID = W / 2, CY = 270;

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="32%" r="80%"><stop offset="0" stopColor={c.heroFrom} /><stop offset=".6" stopColor={c.heroVia} /><stop offset="1" stopColor={c.heroTo} /></radialGradient>
        <linearGradient id={`${id}-silver`} x1="0" x2="1"><stop offset="0" stopColor="#8a96a6" /><stop offset=".35" stopColor="#f4f7fb" /><stop offset=".6" stopColor="#c2cad6" /><stop offset="1" stopColor="#7a8696" /></linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" x2="1"><stop offset="0" stopColor="#2f7d32" /><stop offset=".5" stopColor="#5caa48" /><stop offset="1" stopColor="#2f7d32" /></linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}-bowl`}><path d={`M${MID - 90} ${CY}Q${MID - 84} ${CY + 70} ${MID} ${CY + 76}Q${MID + 84} ${CY + 70} ${MID + 90} ${CY}Z`} /></clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {/* Banana leaf */}
      <path d={`M30 ${CY + 40}Q${MID} ${CY - 120} ${W - 30} ${CY + 40}Q${MID} ${CY + 150} 30 ${CY + 40}Z`} fill={`url(#${id}-leaf)`} />
      <path d={`M40 ${CY + 40}H${W - 40}`} stroke="#a8d890" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${60 + i * 24} ${CY + 40}l${i < 6 ? -14 : 14} -50M${60 + i * 24} ${CY + 40}l${i < 6 ? -14 : 14} 50`} stroke="#a8d890" strokeOpacity=".5" />)}
      {/* Marigolds around */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2, x = MID + Math.cos(a) * 170, y = CY + 20 + Math.sin(a) * 120;
        return <g key={i}><circle cx={r2(x)} cy={r2(y)} r="9" fill={i % 2 ? c.alt : c.accent} /><circle cx={r2(x)} cy={r2(y)} r="9" fill="none" stroke="#000" strokeOpacity=".12" strokeDasharray="2 2" strokeWidth="2" /></g>;
      })}
      {/* A silver glass */}
      <path d={`M${MID + 100} ${CY - 50}h44l-6 86h-32z`} fill={`url(#${id}-silver)`} stroke="#6a7686" />
      {/* The katori of kheer, with a spoon */}
      <ellipse cx={MID} cy={CY} rx="90" ry="24" fill="#fff6dc" stroke="#6a7686" strokeWidth="2" />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={MID - 60 + ((i * 37) % 120)} cy={CY - 6 + ((i * 11) % 12)} rx="5" ry="2" fill={i % 3 ? '#c9a03a' : '#7aa83a'} opacity=".7" />)}
      <path d={`M${MID - 90} ${CY}Q${MID - 84} ${CY + 70} ${MID} ${CY + 76}Q${MID + 84} ${CY + 70} ${MID + 90} ${CY}`} fill={`url(#${id}-silver)`} stroke="#6a7686" strokeWidth="2" />
      <g clipPath={`url(#${id}-bowl)`}><rect className="sm-glint" x="-260" y={CY - 40} width="160" height="160" fill={`url(#${id}-sheen)`} transform="rotate(18)" /></g>
      <path d={`M${MID + 20} ${CY - 6}L${MID + 92} ${CY - 70}`} stroke={`url(#${id}-silver)`} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx={MID + 12} cy={CY - 2} rx="16" ry="8" fill={`url(#${id}-silver)`} stroke="#6a7686" />
      {/* Fine border */}
      <rect x="16" y="16" width={W - 32} height={H - 32} rx="20" fill="none" stroke={c.accent} strokeOpacity=".55" strokeWidth="1.5" />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={`kt-${design.id}`} /></svg>
      <div className="absolute inset-x-[11%] top-[52%] bottom-[7%] flex flex-col items-center justify-center text-center">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[5.8cqw] leading-tight text-inv-accent" latinClass="font-cinzel tracking-[0.12em] text-[4.8cqw]" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[1.5cqw] line-clamp-2 text-[3.6cqw] leading-snug opacity-85" latinClass="font-marcellus" />}
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="mt-[2cqw] font-pinyon text-inv-hero-text" amp="font-cinzel text-inv-accent"
          sizes={['text-[16cqw]', 'text-[13cqw]', 'text-[10.5cqw]', 'text-[8.6cqw]']} />
        <p className="mt-[2.5cqw] font-marcellus text-[4.5cqw] tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="max-w-full truncate font-marcellus text-[3.8cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[56cqw] gap-1" />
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
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="rounded-2xl p-[3px] text-center" style={{ background: 'linear-gradient(135deg,#8a96a6,#f4f7fb,#9aa6b6,#f4f7fb,#7a8696)' }}>
                <div className="rounded-[13px] px-6 py-6" style={{ background: on ? c.accent : c.heroFrom, color: on ? c.heroFrom : undefined }}>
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
  const name = b ? `${a} & ${b}` : a;
  return (
    <SwatchSvg size={size} band={140}>
      <g transform="translate(30 -10) scale(.85 .62)"><Art c={c} id={`kt-s-${design.id}`} /></g>
      <SvgScript text={blessing} y={286} size={16} fill={c.accent} latinFont={SVG_FONT.cinzel} lang={design.lang} width={240} />
      <text x="200" y="334" textAnchor="middle" fontSize={fit(name, 46, 280, 0.45)} style={{ fontFamily: SVG_FONT.pinyon }} fill={c.heroText}>{name}</text>
    </SwatchSvg>
  );
}

export const katori: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-cinzel text-[28px] text-inv-heading', subClass: 'font-marcellus text-muted' },
};
