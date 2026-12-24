import { Countdown } from '../Countdown';
import { ArtHero, HeroNames, Say, colorsOf, type FullColors, EventActions, fit, mainEventId, NativeLine, r2, SaveAll, ScriptText, seeded, SVG_FONT, SvgScript, SwatchSvg, type StyleProps, type StyleView, type SwatchProps } from './common';

/*
 * Warli: white tribal line-art on a mud-plastered wall. A ring of tarpa
 * dancers holding hands circles the names; a baraat procession (the groom on
 * a horse, a drummer, the family) walks along the bottom under a sun and
 * birds, between two trees of life.
 */

/** One Warli figure: two triangles, a round head, stick limbs. Feet at y=0, facing up. */
function figurePath(s: number, arms: 'up' | 'out' | 'down' | 'hold' = 'out', stride = 0) {
  const h = (n: number) => r2(n * s);
  const torso = `M${h(-5)} ${h(-25)}L${h(5)} ${h(-25)}L0 ${h(-16)}Z M0 ${h(-16)}L${h(-5)} ${h(-7)}L${h(5)} ${h(-7)}Z`;
  const legs = `M${h(-2.5)} ${h(-7)}L${h(-4 - stride)} 0 M${h(2.5)} ${h(-7)}L${h(4 + stride)} 0`;
  const arm = {
    up: `M${h(-5)} ${h(-25)}L${h(-9)} ${h(-31)} M${h(5)} ${h(-25)}L${h(9)} ${h(-31)}`,
    out: `M${h(-5)} ${h(-25)}L${h(-10)} ${h(-20)} M${h(5)} ${h(-25)}L${h(10)} ${h(-20)}`,
    down: `M${h(-5)} ${h(-25)}L${h(-8)} ${h(-15)} M${h(5)} ${h(-25)}L${h(8)} ${h(-15)}`,
    hold: `M${h(-5)} ${h(-25)}L${h(-11)} ${h(-24)} M${h(5)} ${h(-25)}L${h(11)} ${h(-24)}`,
  }[arms];
  return { torso, limbs: `${legs} ${arm}`, head: { cy: h(-28.5), r: h(3) } };
}

function Figure({ x, y, s, rot = 0, arms, stride, fill }: { x: number; y: number; s: number; rot?: number; arms?: 'up' | 'out' | 'down' | 'hold'; stride?: number; fill: string }) {
  const f = figurePath(s, arms, stride);
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)})`}>
      <path d={f.torso} fill={fill} />
      <path d={f.limbs} stroke={fill} strokeWidth={r2(1.1 * s)} strokeLinecap="round" fill="none" />
      <circle cy={f.head.cy} r={f.head.r} fill={fill} />
    </g>
  );
}

/** The tarpa dance: figures around a circle, feet in, holding hands. */
function DanceRing({ cx, cy, r, n, s, fill }: { cx: number; cy: number; r: number; n: number; s: number; fill: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 24 * s} fill="none" stroke={fill} strokeWidth={1.2 * s} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 360;
        const rad = (a * Math.PI) / 180;
        return <Figure key={i} x={cx + Math.sin(rad) * r} y={cy - Math.cos(rad) * r} s={s} rot={a} arms="hold" fill={fill} />;
      })}
      <circle cx={cx} cy={cy} r={r - 3 * s} fill="none" stroke={fill} strokeWidth={0.8 * s} strokeDasharray={`${2 * s} ${3 * s}`} />
    </g>
  );
}

/** A Warli tree of life: a trunk with branches ending in dots of leaves. */
function Tree({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  const rnd = seeded(Math.round(x * 7 + y));
  const branches = Array.from({ length: 7 }, (_, i) => {
    const by = y - 20 * s - i * 9 * s;
    const side = i % 2 ? 1 : -1;
    const len = (14 + rnd() * 10) * s * (1 - i / 10);
    return { by, ex: x + side * len, ey: by - 8 * s };
  });
  return (
    <g stroke={fill} fill={fill} strokeLinecap="round">
      <path d={`M${x} ${y}L${x} ${r2(y - 86 * s)}`} strokeWidth={2.2 * s} />
      {branches.map((b, i) => (
        <g key={i}>
          <path d={`M${x} ${r2(b.by)}L${r2(b.ex)} ${r2(b.ey)}`} strokeWidth={1.2 * s} fill="none" />
          {[0, 1, 2].map((k) => <circle key={k} cx={r2(b.ex + (k - 1) * 3 * s)} cy={r2(b.ey - k * 2.4 * s)} r={1.5 * s} stroke="none" />)}
        </g>
      ))}
    </g>
  );
}

/** The groom on a horse: a triangle-bodied horse with a rider. */
function Horse({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  const h = (n: number) => r2(n * s);
  return (
    <g transform={`translate(${x} ${y})`} fill={fill} stroke={fill} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${h(-16)} ${h(-14)}L${h(14)} ${h(-14)}L${h(10)} ${h(-22)}L${h(-12)} ${h(-22)}Z`} stroke="none" />
      <path d={`M${h(12)} ${h(-20)}L${h(20)} ${h(-32)}L${h(26)} ${h(-30)}`} strokeWidth={h(2.6)} fill="none" />
      <path d={`M${h(-13)} ${h(-14)}L${h(-16)} 0 M${h(-8)} ${h(-14)}L${h(-6)} 0 M${h(7)} ${h(-14)}L${h(5)} 0 M${h(12)} ${h(-14)}L${h(15)} 0 M${h(-16)} ${h(-20)}L${h(-24)} ${h(-12)}`} strokeWidth={h(1.3)} fill="none" />
      <Figure x={-1 * s} y={-20 * s} s={s * 0.75} arms="down" fill={fill} />
      {/* The sehra's umbrella over the groom */}
      <path d={`M${h(-12)} ${h(-50)}Q${h(-1)} ${h(-62)} ${h(10)} ${h(-50)}Z M${h(-1)} ${h(-52)}L${h(-1)} ${h(-40)}`} strokeWidth={h(1)} />
    </g>
  );
}

function Drummer({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <g>
      <Figure x={x} y={y} s={s} arms="down" stride={1} fill={fill} />
      <rect x={r2(x - 6 * s)} y={r2(y - 17 * s)} width={r2(12 * s)} height={r2(7 * s)} rx={r2(3 * s)} fill="none" stroke={fill} strokeWidth={r2(1.2 * s)} />
    </g>
  );
}

function Bird({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path d={`M${x} ${y}q${r2(5 * s)} ${r2(-5 * s)} ${r2(10 * s)} 0q${r2(5 * s)} ${r2(-5 * s)} ${r2(10 * s)} 0`} stroke={fill} strokeWidth={r2(1.3 * s)} fill="none" strokeLinecap="round" />;
}

function Sun({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return (
    <g stroke={fill} strokeLinecap="round">
      <circle cx={x} cy={y} r={r} fill="none" strokeWidth="1.6" />
      <circle cx={x} cy={y} r={r * 0.45} fill={fill} stroke="none" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <path key={i} d={`M${r2(x + Math.cos(a) * (r + 3))} ${r2(y + Math.sin(a) * (r + 3))}L${r2(x + Math.cos(a) * (r + (i % 2 ? 7 : 11)))} ${r2(y + Math.sin(a) * (r + (i % 2 ? 7 : 11)))}`} strokeWidth="1.4" />;
      })}
    </g>
  );
}

/** Rough mud plaster: speckles a shade lighter and darker than the wall. */
function Plaster({ w, h, c, seed }: { w: number; h: number; c: FullColors; seed: number }) {
  const rnd = seeded(seed);
  return (
    <g>
      <rect width={w} height={h} fill={c.heroVia} />
      <rect width={w} height={h} fill={`url(#wl-g-${seed})`} />
      {Array.from({ length: 220 }, (_, i) => (
        <circle key={i} cx={r2(rnd() * w)} cy={r2(rnd() * h)} r={r2(0.6 + rnd() * 1.8)} fill={i % 2 ? c.heroFrom : c.heroTo} opacity={r2(0.18 + rnd() * 0.25)} />
      ))}
    </g>
  );
}

/** A band of small triangles, the classic Warli border. */
function TriangleBand({ x, y, w, s, fill }: { x: number; y: number; w: number; s: number; fill: string }) {
  const n = Math.floor(w / (10 * s));
  return <path d={Array.from({ length: n }, (_, i) => `M${r2(x + i * 10 * s)} ${y}l${r2(5 * s)} ${r2(-7 * s)}l${r2(5 * s)} ${r2(7 * s)}Z`).join('')} fill={fill} />;
}

function Procession({ y, s, fill, width }: { y: number; s: number; fill: string; width: number }) {
  const mid = width / 2;
  return (
    <g>
      <Drummer x={mid - 120 * s} y={y} s={s} fill={fill} />
      <Figure x={mid - 92 * s} y={y} s={s} arms="up" stride={1} fill={fill} />
      <Figure x={mid - 70 * s} y={y} s={s} arms="up" stride={1} fill={fill} />
      <Horse x={mid - 22 * s} y={y} s={s * 1.1} fill={fill} />
      <Figure x={mid + 26 * s} y={y} s={s} arms="out" stride={1} fill={fill} />
      <Figure x={mid + 48 * s} y={y} s={s} arms="up" stride={1} fill={fill} />
      <Figure x={mid + 70 * s} y={y} s={s * 0.8} arms="out" stride={1} fill={fill} />
      <Drummer x={mid + 94 * s} y={y} s={s} fill={fill} />
    </g>
  );
}

function Wall({ c, id }: { c: FullColors; id: string }) {
  const W = 390, H = 844, ink = c.accent;
  const seed = id.length * 31;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`wl-g-${seed}`} cx="50%" cy="38%" r="70%">
          <stop offset="0" stopColor={c.heroTo} stopOpacity=".35" />
          <stop offset="1" stopColor={c.heroFrom} stopOpacity=".55" />
        </radialGradient>
      </defs>
      <Plaster w={W} h={H} c={c} seed={seed} />
      {/* Chalk border with a triangle band */}
      <rect x="14" y="14" width={W - 28} height={H - 28} fill="none" stroke={ink} strokeWidth="2" />
      <rect x="21" y="21" width={W - 42} height={H - 42} fill="none" stroke={ink} strokeWidth="0.8" />
      <TriangleBand x={28} y={36} w={W - 56} s={1} fill={ink} />
      <Sun x={64} y={78} r={15} fill={c.alt} />
      <Bird x={250} y={70} s={1} fill={ink} />
      <Bird x={292} y={86} s={0.8} fill={ink} />
      <Bird x={318} y={64} s={0.7} fill={ink} />
      <DanceRing cx={195} cy={340} r={128} n={22} s={1.15} fill={ink} />
      <Tree x={44} y={782} s={0.9} fill={ink} />
      <Tree x={346} y={782} s={0.9} fill={ink} />
      <Procession y={778} s={1.15} fill={ink} width={W} />
      <path d={`M28 784H${W - 28}`} stroke={ink} strokeWidth="1.5" />
      <TriangleBand x={28} y={812} w={W - 56} s={1} fill={ink} />
    </svg>
  );
}

function Hero({ invite, design, framed, H1, t }: StyleProps) {
  const c = colorsOf(design);
  return (
    <ArtHero framed={framed}>
      <Wall c={c} id={`wl-${framed ? 'p' : 'm'}`} />
      {invite.blessing && <ScriptText text={invite.blessing} className="absolute inset-x-[16%] top-[12.3%] text-center text-[5cqw] leading-tight text-inv-accent" latinClass="font-baloo font-medium" />}
      {/* Inside the dance ring */}
      <div className="absolute inset-x-[25%] top-[29%] flex h-[22%] flex-col items-center justify-center text-center">
        <HeroNames a={invite.partner1} b={invite.partner2} H1={H1} className="font-baloo font-extrabold text-inv-accent" amp="font-medium opacity-80"
          sizes={['text-[11cqw]', 'text-[9cqw]', 'text-[7.4cqw]', 'text-[6cqw]']} />
      </div>
      <div className="absolute inset-x-[10%] top-[60.5%] text-center">
        {invite.message && <p className="mx-auto mb-[2cqw] line-clamp-2 max-w-[78cqw] font-baloo text-[3.9cqw] leading-snug opacity-85">{invite.message}</p>}
        <p className="font-baloo text-[5.2cqw] font-extrabold tracking-wide text-inv-accent"><time dateTime={invite.weddingDate}><Say text={t.longDate(invite.weddingDate)} lang={t.lang} /></time></p>
        {(invite.venue || invite.city) && <p className="mt-[1cqw] truncate font-baloo text-[3.9cqw] opacity-85">{invite.venue || invite.city}</p>}
        <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mx-auto mt-[3cqw] max-w-[64cqw] gap-1" />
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
        <svg viewBox="0 0 240 34" className="mx-auto h-9 w-auto" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <Figure key={i} x={24 + i * 24} y={32} s={0.9} arms={i % 2 ? 'up' : 'hold'} fill={c.accent} />)}
        </svg>
        <H2 className="mt-3 text-center font-baloo text-[34px] leading-tight font-extrabold text-inv-accent"><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl opacity-85" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-7 space-y-5">
          {invite.events.map((ev) => {
            const on = ev.id === main;
            return (
              <li key={ev.id} className="relative p-5 text-center" style={{ background: on ? c.accent : 'transparent', color: on ? c.heroVia : undefined, boxShadow: `inset 0 0 0 2px ${c.accent}, inset 0 0 0 5px ${on ? c.accent : c.heroVia}, inset 0 0 0 6px ${on ? c.heroVia : c.accent}` }}>
                <H3 className="font-baloo text-[26px] leading-tight font-extrabold">{ev.name}</H3>
                <p className="mt-1 font-baloo text-[15px] font-medium"><time dateTime={ev.date}><Say text={t.shortDate(ev.date)} lang={t.lang} /></time>{ev.time && <> · {ev.time}</>}</p>
                {ev.venue && <p className="font-baloo text-[15px] opacity-85">{ev.venue}</p>}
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
  const ink = c.accent;
  return (
    <SwatchSvg size={size} band={130}>
      <defs>
        <radialGradient id={`wl-g-${design.id.length * 13}`} cx="50%" cy="45%" r="70%"><stop offset="0" stopColor={c.heroTo} stopOpacity=".35" /><stop offset="1" stopColor={c.heroFrom} stopOpacity=".55" /></radialGradient>
      </defs>
      <Plaster w={400} h={500} c={c} seed={design.id.length * 13} />
      <rect x="12" y="12" width="376" height="476" fill="none" stroke={ink} strokeWidth="2" />
      <Sun x={58} y={62} r={13} fill={c.alt} />
      <Bird x={290} y={60} s={0.9} fill={ink} />
      <DanceRing cx={200} cy={250} r={112} n={20} s={1} fill={ink} />
      <SvgScript text={blessing} y={110} size={18} fill={ink} latinFont={SVG_FONT.baloo} lang={design.lang} width={220} />
      <g style={{ fontFamily: SVG_FONT.baloo, fontWeight: 800 }} fill={ink} textAnchor="middle">
        <text x="200" y="238" fontSize={fit(a, 40, 170, 0.55)}>{a}</text>
        <text x="200" y="262" fontSize="18" style={{ fontWeight: 500 }}>&amp;</text>
        <text x="200" y="298" fontSize={fit(b, 40, 170, 0.55)}>{b}</text>
      </g>
      <Procession y={462} s={1} fill={ink} width={400} />
      <path d="M24 464H376" stroke={ink} strokeWidth="1.4" />
    </SwatchSvg>
  );
}

export const warli: StyleView = {
  Hero, Events, Swatch,
  rsvp: { section: 'bg-inv-surface px-6 py-16 sm:py-20', title: (t) => t.willYouJoin, titleClass: 'font-baloo text-[32px] font-extrabold text-inv-heading', subClass: 'font-baloo text-muted' },
};
