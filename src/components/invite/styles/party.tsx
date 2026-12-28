/*
 * Shared art for the photo and children's birthday looks (Sunehra Ank, Dino
 * Party, Jungle Safari, Foil Balloons, Shaam, Polaroid, Jungle Dost, Khilone,
 * Nanhi Pari): a glossy 3D number, foil balloon letters, metallic balloons,
 * glitter, a crown, bunting, leafy corners, watercolour balloons and a grass
 * mound, and the functions as soft cards. Everything is SVG at the phone's
 * 390×844 and takes the design's colours.
 */
import type { ReactNode } from 'react';
import { EventActions, mainEventId, NativeLine, r2, Say, SaveAll, scriptClass, seeded, type FullColors, type StyleProps } from './common';

export const W = 390, H = 844, MID = W / 2;

/** Gradients and the glitter pattern a look's art uses, under its own id. */
export function PartyDefs({ id, c }: { id: string; c: FullColors }) {
  const rnd = seeded(11);
  const dots = Array.from({ length: 150 }, () => [rnd() * 48, rnd() * 48, 0.4 + rnd() * 1.1, Math.floor(rnd() * 5), 0.5 + rnd() * 0.5]);
  return (
    <defs>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a6416" /><stop offset=".3" stopColor="#e9c46a" /><stop offset=".5" stopColor="#fff0b8" /><stop offset=".7" stopColor="#d4a640" /><stop offset="1" stopColor="#8a6416" /></linearGradient>
      <linearGradient id={`${id}-goldText`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2b955" /><stop offset=".5" stopColor="#b8862b" /><stop offset="1" stopColor="#8a6416" /></linearGradient>
      <linearGradient id={`${id}-goldFlat`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c99a35" /><stop offset=".5" stopColor="#e6c066" /><stop offset="1" stopColor="#b8862b" /></linearGradient>
      <pattern id={`${id}-glit`} width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#d4ac4e" />
        {dots.map(([x, y, r, k, o], i) => <circle key={i} cx={r2(x)} cy={r2(y)} r={r2(r)} fill={['#fff6d0', '#fff9e6', '#8a6416', '#a7781e', '#f1d27a'][k]} opacity={r2(o)} />)}
      </pattern>
      <radialGradient id={`${id}-ball`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff6cf" /><stop offset=".18" stopColor="#f1d27a" /><stop offset=".55" stopColor="#c99a35" /><stop offset=".85" stopColor="#8f6418" /><stop offset="1" stopColor="#6e4b10" /></radialGradient>
      <radialGradient id={`${id}-ballW`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#ffffff" /><stop offset=".4" stopColor="#f6efe2" /><stop offset=".85" stopColor="#d9ccb4" /><stop offset="1" stopColor="#bfae90" /></radialGradient>
      <radialGradient id={`${id}-ballA`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" /><stop offset=".2" stopColor={c.accent} stopOpacity=".6" /><stop offset=".6" stopColor={c.accent} /><stop offset="1" stopColor={c.deep} /></radialGradient>
      <linearGradient id={`${id}-num`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.accent} /><stop offset="1" stopColor={c.accent} /></linearGradient>
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity=".45" /><stop offset=".45" stopColor="#fff6d0" stopOpacity="0" /><stop offset=".7" stopColor="#7a5410" stopOpacity=".25" /><stop offset="1" stopColor="#fff6d0" stopOpacity=".3" /></linearGradient>
      <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset=".42" stopColor="#fff" stopOpacity=".12" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient>
      <filter id={`${id}-lift`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="9" floodColor={c.deep} floodOpacity=".28" /></filter>
      <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
      <filter id={`${id}-wash`} x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="14" /><feGaussianBlur stdDeviation="1.2" /></filter>
    </defs>
  );
}

/** A metallic or coloured party balloon on a curly string. fill: a gradient url. */
export function Balloon({ x, y, r, fill, tilt = 0, string = 120, knot = '#8f6418', bob = 0 }: { x: number; y: number; r: number; fill: string; tilt?: number; string?: number; knot?: string; bob?: number | null }) {
  return (
    <g className={bob === null ? undefined : 'bd-bob'} style={bob === null ? undefined : { animationDelay: `${bob}s` }}>
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <path d={`M0 ${r * 1.18}q-8 ${string * 0.3} 6 ${string * 0.55}t-4 ${string * 0.45}`} stroke="#b8862b" strokeOpacity=".8" strokeWidth="1.2" fill="none" />
        <ellipse rx={r} ry={r * 1.15} fill={fill} />
        <path d={`M-5 ${r * 1.13}h10l-5 8z`} fill={knot} />
        <ellipse cx={-r * 0.38} cy={-r * 0.45} rx={r * 0.18} ry={r * 0.3} fill="#fff" opacity=".55" transform={`rotate(-25 ${r2(-r * 0.38)} ${r2(-r * 0.45)})`} />
      </g>
    </g>
  );
}

/** A soft watercolour balloon (translucent, a darker rim, a highlight). */
export function WashBalloon({ x, y, r, col, id, string = 90 }: { x: number; y: number; r: number; col: string; id: string; string?: number }) {
  return (
    <g className="bd-bob" style={{ animationDelay: `${(x % 7) / 3}s` }}>
      <path d={`M${x} ${y + r * 1.15}c-4 ${string * 0.4} 6 ${string * 0.6} 0 ${string}`} stroke={col} strokeOpacity=".7" strokeWidth="1" fill="none" />
      <g filter={`url(#${id}-wash)`}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={col} opacity=".45" />
        <ellipse cx={x + r * 0.1} cy={y + r * 0.12} rx={r * 0.85} ry={r * 0.98} fill={col} opacity=".3" />
      </g>
      <ellipse cx={x - r * 0.35} cy={y - r * 0.42} rx={r * 0.12} ry={r * 0.22} fill="#fff" opacity=".7" transform={`rotate(-20 ${x - r * 0.35} ${y - r * 0.42})`} />
    </g>
  );
}

/** A glitter crown. */
export function Crown({ x, y, s = 1, id }: { x: number; y: number; s?: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#${id}-lift)`}>
      <path d="M-46 22L-52 -18L-26 4L0 -30L26 4L52 -18L46 22Z" fill={`url(#${id}-glit)`} />
      <rect x="-47" y="20" width="94" height="12" rx="3" fill={`url(#${id}-glit)`} />
      {[-52, 0, 52].map((cx, i) => <circle key={cx} cx={cx} cy={i === 1 ? -34 : -22} r="6" fill={`url(#${id}-glit)`} />)}
      <path d="M-46 22L-52 -18L-26 4L0 -30L26 4L52 -18L46 22Z" fill={`url(#${id}-sheen)`} />
      <circle cx="0" cy="8" r="5" fill="#fff6d0" opacity=".9" />
    </g>
  );
}

/** Pennant flags on a sagging string, from (x1,y1) to (x2,y2). fill: colours or a glitter url. */
export function Pennants({ x1, y1, x2, y2, sag, n, fills, size = 1, str = '#c99a35' }: { x1: number; y1: number; x2: number; y2: number; sag: number; n: number; fills: string[]; size?: number; str?: string }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
  const at = (t: number) => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2];
  return (
    <g>
      <path d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} stroke={str} strokeWidth="1.2" fill="none" />
      {Array.from({ length: n - 1 }, (_, k) => {
        const t = (k + 1) / n, [x, y] = at(t);
        return <path key={k} d={`M${r2(x - 11 * size)} ${r2(y)}L${r2(x + 11 * size)} ${r2(y)}L${r2(x)} ${r2(y + 24 * size)}Z`} fill={fills[k % fills.length]} transform={`rotate(${r2((t - 0.5) * 16)} ${r2(x)} ${r2(y)})`} />;
      })}
    </g>
  );
}

/** A cluster of leaves (a corner of greenery), fanning from (x,y) in direction a (degrees). */
export function Leaves({ x, y, a = 0, s = 1, n = 7, cols = ['#7cc576', '#4f9a42', '#a6d98a', '#3f8a3a'] }: { x: number; y: number; a?: number; s?: number; n?: number; cols?: string[] }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0Q40 10 90 4" stroke="#4f8a3a" strokeWidth="2.4" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1), px = 90 * t, py = 10 * t * (1 - t) * 4, side = i % 2 ? 1 : -1, rot = side * (40 + (i % 3) * 10);
        return (
          <g key={i} transform={`translate(${r2(px)} ${r2(py)}) rotate(${rot})`}>
            <path d="M0 0C10 -8 30 -8 42 0C30 8 10 8 0 0Z" fill={cols[i % cols.length]} />
            <path d="M2 0H38" stroke="#00000022" strokeWidth="1" />
          </g>
        );
      })}
      <path d="M90 4C100 -4 116 -4 124 4C116 12 100 12 90 4Z" fill={cols[0]} />
    </g>
  );
}

/** A green grass mound with tufts. */
export function Grass({ x, y, w, h = 26, c = '#8ccf6a', dark = '#5aa84a' }: { x: number; y: number; w: number; h?: number; c?: string; dark?: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={c} />
      <ellipse cx={x} cy={y - h * 0.18} rx={w / 2 - 8} ry={h / 2 - 6} fill="#a6dd84" opacity=".55" />
      {Array.from({ length: 7 }, (_, i) => { const gx = x - w / 2 + 14 + i * ((w - 28) / 6); return <path key={i} d={`M${r2(gx)} ${y - 4}l-5 -14l6 9l2 -16l3 15l5 -10l-3 16z`} fill={dark} />; })}
    </g>
  );
}

/** A glossy 3D number (the age): a darker extruded edge, the face, a white shine. */
export function GlossyNumber({ n, x, y, size, id, face, edge }: { n: string; x: number; y: number; size: number; id: string; face?: string; edge?: string }) {
  const font = { fontFamily: 'var(--nf-baloo), sans-serif', fontWeight: 800, fontSize: size } as const;
  return (
    <g filter={`url(#${id}-lift)`}>
      {[6, 4, 2].map((d) => <text key={d} x={x + d * 0.6} y={y + d} textAnchor="middle" style={font} fill={edge ?? '#00000033'} stroke={edge ?? '#00000033'} strokeWidth="6" strokeLinejoin="round">{n}</text>)}
      <text x={x} y={y} textAnchor="middle" style={font} fill={face ?? `url(#${id}-num)`} stroke="#fff" strokeOpacity=".55" strokeWidth="2">{n}</text>
      <text x={x} y={y} textAnchor="middle" style={font} fill={`url(#${id}-shine)`}>{n}</text>
    </g>
  );
}

/** Words as foil balloon letters: each letter puffy and shiny, slightly tilted, in two alternating colours. */
export function FoilWord({ word, x, y, size, cols, id }: { word: string; x: number; y: number; size: number; cols: [string, string]; id: string }) {
  const chars = [...word], adv = size * 0.62, start = x - ((chars.length - 1) * adv) / 2;
  return (
    <g filter={`url(#${id}-lift)`}>
      <defs>
        {cols.map((c, i) => <linearGradient key={i} id={`${id}-foil${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor={c} /><stop offset=".55" stopColor="#fff" stopOpacity=".85" /><stop offset=".75" stopColor={c} /><stop offset="1" stopColor={c} /></linearGradient>)}
      </defs>
      {chars.map((ch, i) => {
        const cx = start + i * adv, rot = (i % 2 ? 5 : -5) + (i === 0 ? -3 : 0), f = `url(#${id}-foil${i % 2})`;
        const st = { fontFamily: 'var(--nf-baloo), sans-serif', fontWeight: 800, fontSize: size } as const;
        return (
          <g key={i} transform={`rotate(${rot} ${r2(cx)} ${y})`}>
            <text x={r2(cx)} y={y} textAnchor="middle" style={st} fill={cols[i % 2]} stroke={cols[i % 2]} strokeWidth={size * 0.16} strokeLinejoin="round" opacity=".55">{ch}</text>
            <text x={r2(cx)} y={y} textAnchor="middle" style={st} fill={f} stroke={f} strokeWidth={size * 0.1} strokeLinejoin="round">{ch}</text>
            <text x={r2(cx)} y={y} textAnchor="middle" style={st} fill={`url(#${id}-shine)`}>{ch}</text>
          </g>
        );
      })}
    </g>
  );
}

/** Little floating hearts. */
export function Hearts({ pts, col }: { pts: [number, number, number][]; col: string | string[] }) {
  return <g>{pts.map(([x, y, s], i) => <path key={i} d={`M${x} ${y + 5 * s}c-6 -5 -10 -9 -6 -13c3 -3 6 -1 6 1c0 -2 3 -4 6 -1c4 4 0 8 -6 13z`} fill={Array.isArray(col) ? col[i % col.length] : col} opacity=".75" />)}</g>;
}

/** Confetti dots, seeded so server and browser agree. */
export function Dots({ n, cols, y0 = 60, y1 = H - 40, seed = 3 }: { n: number; cols: string[]; y0?: number; y1?: number; seed?: number }) {
  const rnd = seeded(seed);
  return <g>{Array.from({ length: n }, (_, i) => <circle key={i} cx={r2(rnd() * W)} cy={r2(y0 + rnd() * (y1 - y0))} r={r2(1 + rnd() * 2.2)} fill={cols[i % cols.length]} opacity={r2(0.35 + rnd() * 0.45)} />)}</g>;
}

/** "28": the day's number from an ISO date, and the month and weekday in the guest's language. */
export function dateParts(iso: string, t: StyleProps['t']) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return { day: '', month: '', weekday: '', year: '' };
  return { day: String(Number(m[3])), month: t.monthName(iso), weekday: t.weekdayName(iso), year: m[1] };
}

/** The date as a row: MONTH ─ 28 ─ TIME, with rules above and below the side words. */
export function DateRow({ invite, t, className = '', dayClass = '', sideClass = '', rule = 'border-current' }: { invite: StyleProps['invite']; t: StyleProps['t']; className?: string; dayClass?: string; sideClass?: string; rule?: string }) {
  const p = dateParts(invite.weddingDate, t);
  const time = invite.events[0]?.time || '';
  return (
    <div className={`flex items-center justify-center gap-[3cqw] ${className}`}>
      <span className={`min-w-[22cqw] border-y py-[1cqw] text-center ${rule} ${sideClass}`}><Say text={p.month} lang={t.lang} /></span>
      <time dateTime={invite.weddingDate} className={`leading-none ${dayClass}`}>{p.day}</time>
      <span className={`min-w-[22cqw] border-y py-[1cqw] text-center ${rule} ${sideClass}`}>{time || <Say text={p.weekday} lang={t.lang} />}</span>
    </div>
  );
}

/** The functions as soft white cards with a coloured top edge and an emblem, for the children's and photo looks. */
export function PartyEvents({ invite, design, framed, link, H2, H3, t, c, title, emblem, bg }: StyleProps & { c: FullColors; title: string; emblem?: (i: number) => ReactNode; bg?: ReactNode }) {
  const main = mainEventId(invite.events);
  const cols = [c.accent, c.primary, c.alt];
  return (
    <section id="celebrations" className="relative overflow-hidden bg-inv-surface px-6 py-16 sm:py-20">
      {bg}
      <div className="relative mx-auto max-w-md">
        <H2 className={`text-center text-[34px] leading-tight text-inv-heading ${title}`}><Say text={t.celebrations} lang={t.lang} /></H2>
        <NativeLine t={t} design={design} kind="events" className="mt-1 text-center text-xl text-inv-heading" />
        <SaveAll invite={invite} link={link} framed={framed} t={t} className="mt-4" />
        <ol className="mt-8 space-y-5">
          {invite.events.map((ev, i) => {
            const on = ev.id === main, col = cols[i % cols.length];
            return (
              <li key={ev.id} className="relative overflow-hidden rounded-[26px] bg-white/95 px-6 pt-7 pb-6 text-center shadow-[0_10px_30px_-12px_rgba(0,0,0,.25)]" style={{ boxShadow: on ? `0 0 0 3px ${col}, 0 10px 30px -12px rgba(0,0,0,.25)` : undefined }}>
                <span className="absolute inset-x-0 top-0 h-2" style={{ background: col }} aria-hidden="true" />
                {emblem && <div className="mx-auto mb-1 h-10 w-10" aria-hidden="true">{emblem(i)}</div>}
                <H3 className={`${scriptClass(ev.name, 'font-baloo')} text-[26px] font-extrabold leading-tight`} style={{ color: c.heading }}>{ev.name}</H3>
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

/** The age as English words for balloon letters ("ONE"…"TEN"); digits otherwise. */
export const ageWord = (age: number, lang: string) => (lang === 'en' && age >= 1 && age <= 10 ? ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'][age - 1] : String(age));
/** "1st", "2nd", "23rd": English ordinal suffix. */
export const ordinal = (n: number) => { const t = n % 100, o = n % 10; return t >= 11 && t <= 13 ? 'th' : o === 1 ? 'st' : o === 2 ? 'nd' : o === 3 ? 'rd' : 'th'; };
