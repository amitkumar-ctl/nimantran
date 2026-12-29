import { ArtHero, colorsOf, fit, ScriptText, scriptClass, SVG_FONT, SvgScript, SwatchSvg, type FullColors, type StyleProps, type StyleView, type SwatchProps } from './common';
import { dateParts, Leaves, MID, PartyDefs, PartyEvents, H, W } from './party';

/*
 * Saat Phere (a Hindu wedding): under a soft cream arch hung with jasmine
 * strands and pink lotus buds, between banana leaves, the couple walk hand in
 * hand toward the sacred fire, the groom in an ivory sherwani with a garland,
 * the bride in a flared lehenga with her dupatta over her head. A line-drawn
 * Ganesha above the words, a jasmine creeper and pale blooms at the foot. The
 * fire flickers (CSS .ph-fire).
 */
function Couple({ x, y, c }: { x: number; y: number; c: FullColors }) {
  const skin = '#e0a982', skin2 = '#c98c64', hair = '#24160e';
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* the bride, behind, walking right */}
      <g transform="translate(-58 0)">
        <path d="M-6 -150C-30 -100 -52 -40 -58 0H34C30 -40 18 -100 2 -150Z" fill={c.heroTo} />
        <path d="M-58 0H34L32 -10H-56Z" fill={c.accent} /><path d="M-44 -40Q-10 -30 26 -40" stroke={c.accent} strokeWidth="2" fill="none" opacity=".7" />
        <path d="M-12 -196C-16 -176 -14 -160 -6 -150H6C10 -160 12 -178 8 -196Z" fill={c.primary} />
        {/* dupatta over the head, flowing behind */}
        <path d="M-8 -238C-30 -230 -40 -200 -44 -160C-50 -100 -66 -60 -80 -10L-60 -12C-46 -70 -30 -120 -20 -170C-14 -200 -2 -222 12 -226Z" fill={c.heroVia} opacity=".92" />
        <path d="M-80 -10L-60 -12" stroke={c.accent} strokeWidth="3" />
        <circle cx="2" cy="-218" r="14" fill={skin} /><path d="M13 -220l5 4l-5 2z" fill={skin} />
        <path d="M-12 -226C-8 -238 8 -240 14 -232C6 -232 -2 -228 -8 -220Z" fill={hair} />
        <path d="M-8 -236C-16 -228 -18 -214 -12 -204" stroke={c.heroVia} strokeWidth="6" fill="none" opacity=".9" />
        <circle cx="4" cy="-212" r="2.4" fill="#e8b04a" /><path d="M2 -234v6" stroke="#e8b04a" strokeWidth="1.4" /><circle cx="2" cy="-226" r="2.2" fill="#e8b04a" />
        <path d="M2 -190C16 -176 30 -168 44 -160" stroke={skin} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M2 -190C12 -180 20 -174 30 -170" stroke={c.primary} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
      {/* the groom, in front */}
      <g>
        <path d="M-10 -84L-22 0H-8L2 -70Z" fill="#efe4cf" /><path d="M8 -84L24 -2H38L22 -80Z" fill="#e6d8bd" />
        <path d="M-26 0h20l2 -6h-20zM24 -2h20l2 -6h-18z" fill="#8a4a24" />
        <path d="M-22 -190C-30 -150 -32 -110 -26 -76H30C34 -110 32 -150 22 -190Z" fill="#f6efe0" />
        <path d="M0 -188V-80" stroke="#d9c9a8" strokeWidth="2" /><path d="M-26 -84H30" stroke="#d9c9a8" strokeWidth="3" />
        {[-170, -150, -130, -110].map((yy) => <circle key={yy} cx="0" cy={yy} r="2" fill="#c9a24a" />)}
        <path d="M-20 -184C-30 -150 -40 -140 -52 -132" stroke="#f6efe0" strokeWidth="12" fill="none" strokeLinecap="round" /><circle cx="-54" cy="-132" r="6" fill={skin2} />
        <path d="M18 -182C26 -160 28 -140 26 -124" stroke="#f6efe0" strokeWidth="12" fill="none" strokeLinecap="round" /><circle cx="26" cy="-120" r="6" fill={skin2} />
        {/* the garland */}
        <path d="M-14 -192C-20 -150 -8 -120 2 -112C12 -120 22 -150 16 -192" stroke={c.primary} strokeWidth="7" fill="none" strokeDasharray="0.1 7" strokeLinecap="round" />
        <path d="M-12 -190C-16 -152 -6 -128 2 -120C10 -128 18 -152 14 -190" stroke="#fff" strokeWidth="5" fill="none" strokeDasharray="0.1 7" strokeDashoffset="3.5" strokeLinecap="round" />
        <rect x="-5" y="-206" width="10" height="16" fill={skin} />
        <circle cx="2" cy="-222" r="15" fill={skin} /><path d="M14 -224l6 5l-6 2z" fill={skin} />
        <path d="M-14 -226C-14 -244 8 -246 18 -234C10 -236 -2 -234 -8 -222L-14 -214Z" fill={hair} />
        {/* a safa with a plume */}
        <path d="M-15 -228C-18 -250 4 -258 20 -244C22 -238 20 -232 16 -230C6 -236 -6 -234 -15 -228Z" fill={c.heroTo} />
        <path d="M-14 -236C-2 -244 10 -244 19 -238" stroke={c.accent} strokeWidth="2" fill="none" />
        <path d="M-6 -250C-12 -262 -8 -272 2 -270" stroke={c.accent} strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="-4" cy="-246" r="3" fill={c.accent} />
      </g>
    </g>
  );
}

function Fire({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34 0h68l-6 -14h-56z" fill="#c8463a" /><path d="M-26 -14h52l-6 -12h-40z" fill="#d85a48" /><path d="M-18 -26h36l-4 -10h-28z" fill="#e8704e" />
      <g className="ph-fire">
        <path d="M-14 -36C-20 -60 -2 -70 -4 -96C8 -78 22 -64 14 -36Z" fill="#ff9a1e" />
        <path d="M-6 -36C-8 -52 2 -58 2 -74C10 -60 14 -50 8 -36Z" fill="#ffd24a" />
      </g>
      <ellipse cx="0" cy="-50" rx="60" ry="40" fill="#ffb36b" opacity=".18" />
    </g>
  );
}

/** A line-drawn Ganesha: crown, ears, the curling trunk, one tusk. */
export function Ganesha({ x, y, s = 1, col }: { x: number; y: number; s?: number; col: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={col} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-8 -22L0 -34L8 -22Z" /><path d="M-12 -20H12" />
      <path d="M-12 -18C-14 -6 -10 4 -4 8" /><path d="M12 -18C14 -6 10 4 4 8" />
      <path d="M-12 -14C-30 -22 -36 0 -22 10C-16 14 -12 10 -10 4" /><path d="M12 -14C30 -22 36 0 22 10C16 14 12 10 10 4" />
      <path d="M-4 8C-4 18 2 24 8 24C14 24 16 16 10 14" /><path d="M4 8C4 14 6 18 8 20" />
      <path d="M-7 -8h2M5 -8h2" /><path d="M-2 -16h4" strokeWidth="2.4" />
      <path d="M-6 6l-6 6" />
    </g>
  );
}

export function Banana({ x, y, flip = false, s = 1 }: { x: number; y: number; flip?: boolean; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {[[-30, 0], [10, 70], [-10, 150]].map(([a, dy], i) => (
        <g key={i} transform={`translate(0 ${dy}) rotate(${a})`}>
          <path d="M0 0C50 -30 110 -20 150 10C100 10 50 20 0 0Z" fill={i % 2 ? '#3f8a3a' : '#5aa44a'} />
          <path d="M0 0C50 -6 100 -2 150 10" stroke="#2c6a2a" strokeWidth="1.6" fill="none" />
          {Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${18 + k * 16} ${-3 + k * 0.6}l8 -12`} stroke="#2c6a2a" strokeWidth=".8" opacity=".6" />)}
        </g>
      ))}
    </g>
  );
}

function Art({ c, id }: { c: FullColors; id: string }) {
  return (
    <>
      <PartyDefs id={id} c={c} />
      <rect width={W} height={H} fill={c.heroVia} />
      {/* the arch: an outer frame, pillars, and the cream inner arch */}
      <path d="M0 0H390V844H0Z M40 844V250Q40 80 195 60Q350 80 350 250V844Z" fill={c.heroFrom} fillRule="evenodd" />
      {[52, 338].map((x) => <g key={x}><rect x={x - 10} y="330" width="20" height="514" fill={c.heroVia} /><rect x={x - 14} y="330" width="28" height="10" fill={c.surface} /><rect x={x - 14} y="560" width="28" height="8" fill={c.surface} /></g>)}
      <path d="M62 844V258Q62 104 195 86Q328 104 328 258V844Z" fill={c.surface} />
      <path d="M62 844V258Q62 104 195 86Q328 104 328 258V844" fill="none" stroke={c.heroVia} strokeWidth="4" />
      {/* jasmine strands with lotus buds */}
      {Array.from({ length: 15 }, (_, i) => {
        const x = 10 + i * 26.5, len = 50 + Math.abs(7 - i) * 9;
        return (
          <g key={i}>
            <path d={`M${x} 0V${len}`} stroke="#d9d2bf" strokeWidth="1" />
            {Array.from({ length: Math.floor(len / 9) }, (_, k) => <circle key={k} cx={x} cy={6 + k * 9} r="3.4" fill="#fffdf4" stroke="#e6dcc0" strokeWidth=".6" />)}
            <g transform={`translate(${x} ${len + 10})`}><path d="M0 -12C-9 -6 -9 4 0 8C9 4 9 -6 0 -12Z" fill="#f3a3b8" /><path d="M0 -10C-4 -4 -4 4 0 8C4 4 4 -4 0 -10Z" fill="#f8c6d3" /><path d="M-8 6Q0 12 8 6" stroke="#5aa44a" strokeWidth="3" fill="none" /></g>
          </g>
        );
      })}
      <Banana x={-10} y={250} s={0.62} /><Banana x={400} y={250} s={0.62} flip />
      <Ganesha x={MID} y={160} s={1.1} col={c.accent} />
      {/* blooms and a jasmine creeper at the foot */}
      <g opacity=".35" filter={`url(#${id}-wash)`}>{[[150, 800, 40], [240, 810, 46], [300, 790, 30]].map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r} fill={i % 2 ? '#e8c8e0' : '#f3d6c8'} />)}</g>
      <Leaves x={392} y={830} a={-120} s={0.9} cols={['#3f8a3a', '#5aa44a']} />
      {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${344 - (i % 2) * 14} ${640 + i * 22})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5" rx="3" ry="6" fill="#fff" stroke="#e6dcc0" strokeWidth=".5" transform={`rotate(${a})`} />)}<circle r="2" fill="#f6c94a" /></g>)}
      <ellipse cx={MID + 20} cy="830" rx="150" ry="10" fill={c.heroVia} opacity=".7" />
      <Fire x={MID + 40} y={834} />
      <Couple x={150} y={834} c={c} />
    </>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design), id = `ph-${design.id}`, p = dateParts(invite.weddingDate, t);
  const time = invite.events.find((e) => /wedding|vivah|shaadi|lagna|phere|विवाह|शादी|लग्न/i.test(e.name))?.time ?? invite.weddingTime;
  const long = (invite.partner1 + invite.partner2).length > 16;
  return (
    <ArtHero framed={framed}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true"><Art c={c} id={id} /></svg>
      <div className="absolute inset-x-[18%] top-[22.5%] bottom-[36%] flex flex-col items-center text-center [&>*]:shrink-0">
        {invite.blessing && <ScriptText text={invite.blessing} className="text-[4.4cqw] text-inv-accent" latinClass="font-display text-[4.6cqw] italic" />}
        {invite.message && <ScriptText text={invite.message} className="mt-[1.5cqw] line-clamp-2 text-[3.6cqw] leading-snug text-inv-heading/80" latinClass="font-display text-[4.2cqw]" />}
        <H1 className={`mt-[3cqw] ${long ? 'flex flex-col' : 'flex flex-wrap items-baseline justify-center gap-x-[2cqw]'} leading-tight text-inv-primary`}>
          <span className={`${scriptClass(invite.partner1, 'font-script')} ${long ? 'text-[10cqw]' : 'text-[11cqw]'}`}>{invite.partner1}</span>
          <span className="font-script text-[8cqw] text-inv-accent">&amp;</span>
          <span className={`${scriptClass(invite.partner2, 'font-script')} ${long ? 'text-[10cqw]' : 'text-[11cqw]'}`}>{invite.partner2}</span>
        </H1>
        <p className="mt-[3cqw] font-josefin text-[3.6cqw] tracking-[.2em] text-inv-accent">{p.year}</p>
        <div className="mt-[1cqw] flex items-center justify-center gap-[3cqw] text-inv-accent">
          <span className="min-w-[20cqw] border-y border-inv-accent/60 py-[1cqw] font-josefin text-[3.4cqw] tracking-[.12em] uppercase">{p.month}</span>
          <time dateTime={invite.weddingDate} className="font-display text-[13cqw] leading-none font-semibold text-inv-primary">{p.day}</time>
          <span className="min-w-[20cqw] border-y border-inv-accent/60 py-[1cqw] font-josefin text-[3.4cqw] tracking-[.12em] uppercase">{p.weekday}</span>
        </div>
        {time && <p className="mt-[1.5cqw] font-josefin text-[3.4cqw] tracking-[.14em] text-inv-accent uppercase">{time}</p>}
        {(invite.venue || invite.city) && <p className="mt-[2.5cqw] font-display text-[4cqw] font-semibold text-inv-heading uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
      </div>
    </ArtHero>
  );
}

function Events(props: StyleProps) {
  const c = colorsOf(props.design);
  return <PartyEvents {...props} c={c} title="font-script text-[48px] font-normal" emblem={() => <svg viewBox="-40 -40 80 70" className="h-full w-full"><Ganesha x={0} y={0} s={1.1} col={c.accent} /></svg>} />;
}

function Swatch({ design, names: [a, b], blessing, size }: SwatchProps) {
  const c = colorsOf(design), id = `phs-${design.id}`;
  return (
    <SwatchSvg size={size} band={120}>
      <g transform="translate(5 -20) scale(1 .78)"><Art c={c} id={id} /></g>
      <SvgScript text={blessing} y={250} size={16} fill={c.accent} latinFont={SVG_FONT.cinzel} lang={design.lang} width={220} />
      <text x="200" y="300" textAnchor="middle" fontSize={fit(`${a} & ${b}`, 34, 230, 0.48)} style={{ fontFamily: SVG_FONT.vibes }} fill={c.primary}>{a} &amp; {b}</text>
    </SwatchSvg>
  );
}

export const phere: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-hero-via px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-script text-[48px] text-inv-heading', subClass: 'text-muted' },
};
