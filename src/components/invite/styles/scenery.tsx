/*
 * Scenery for the illustrated wedding, griha pravesh, godh bharai and
 * shradhanjali looks: roses, lanterns, wisteria, marigold strands, a kalash
 * with a coconut, a puja chowki, an ornate chair, a golden mandap on a red
 * carpet, a cottage, fairy lights and a tricolour ribbon; plus CardText, the
 * words of these looks in one place (top line, message, names, the
 * function's name as a title, the date, the venue).
 */
import type { ReactNode } from 'react';
import { Countdown } from '../Countdown';
import { mainEventId, Say, ScriptText, scriptClass, type StyleProps } from './common';
import { dateParts, Leaves } from './party';
import { namesOf } from '@/lib/occasions';

/** A white garden rose, seen from above, with leaves. */
export function Rose({ x, y, r, c = '#fbf8f0', shade = '#e8e0cc', leaf = '#6a8a5a', a = 0 }: { x: number; y: number; r: number; c?: string; shade?: string; leaf?: string; a?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      {[-40, 60, 170].map((la) => <path key={la} transform={`rotate(${la}) translate(${r * 0.7} 0)`} d={`M0 0C${r * 0.4} ${-r * 0.4} ${r * 1.1} ${-r * 0.3} ${r * 1.3} 0C${r * 1.1} ${r * 0.3} ${r * 0.4} ${r * 0.4} 0 0Z`} fill={leaf} />)}
      <circle r={r} fill={c} />
      {[0.86, 0.68, 0.5, 0.32].map((k, i) => <path key={k} transform={`rotate(${i * 37})`} d={`M${-r * k} 0C${-r * k} ${-r * k * 1.1} ${r * k} ${-r * k * 1.1} ${r * k} 0`} fill="none" stroke={shade} strokeWidth={Math.max(1, r * 0.06)} />)}
      <circle r={r * 0.16} fill="#f2dca0" />
    </g>
  );
}

/** A cluster of roses and greenery spilling from a corner. dir: which way it leans (1 = right, -1 = left). */
export function RoseCorner({ x, y, s = 1, dir = 1, c, shade }: { x: number; y: number; s?: number; dir?: number; c?: string; shade?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      <Leaves x={0} y={0} a={30} s={1} cols={['#7a9a6a', '#5a7a4a', '#9ab88a']} /><Leaves x={0} y={20} a={70} s={0.8} cols={['#7a9a6a', '#5a7a4a', '#9ab88a']} />
      <Rose x={30} y={30} r={26} c={c} shade={shade} /><Rose x={74} y={14} r={18} c={c} shade={shade} a={40} /><Rose x={16} y={78} r={20} c={c} shade={shade} a={80} />
      {[[96, 40], [56, 60], [40, 110]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r="5" fill={c ?? '#fbf8f0'} stroke={shade ?? '#e8e0cc'} />)}
    </g>
  );
}

/** A brass lantern hanging on a chain. */
export function Lantern({ x, y, len, s = 1, glow = true }: { x: number; y: number; len: number; s?: number; glow?: boolean }) {
  return (
    <g>
      <path d={`M${x} ${y}V${y + len}`} stroke="#b08a3a" strokeWidth="1.2" />
      <g transform={`translate(${x} ${y + len}) scale(${s})`}>
        {glow && <circle cy="26" r="26" fill="#ffd88a" opacity=".25" />}
        <path d="M-4 0h8l3 6h-14z" fill="#b08a3a" /><path d="M-12 6h24l-2 6h-20z" fill="#c89a3a" />
        <path d="M-10 12h20v28h-20z" fill="#ffe7a8" /><path d="M-10 12h20v28h-20zM-3 12v28M3 12v28" fill="none" stroke="#b08a3a" strokeWidth="2" />
        <path d="M-12 40h24l-4 6h-16z" fill="#c89a3a" /><path d="M0 46v6" stroke="#b08a3a" strokeWidth="2" />
      </g>
    </g>
  );
}

/** A hanging spray of wisteria: tapering clusters of small purple petals. */
export function Wisteria({ x, y, len, s = 1, c1 = '#9a7ad8', c2 = '#c8b4f0' }: { x: number; y: number; len: number; s?: number; c1?: string; c2?: string }) {
  const petals = Array.from({ length: 26 }, (_, i) => { const t = i / 25, w = (1 - t) * 18 + 3; return [((i * 37) % 13) / 13 * w * 2 - w, t * len, 5 - t * 2, i % 3]; });
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{petals.map(([px, py, r, k], i) => <ellipse key={i} cx={px} cy={py} rx={r} ry={r * 0.8} fill={[c1, c2, '#7a5ab8'][k]} opacity=".92" />)}</g>;
}

/** A strand of marigolds hanging from the top, ending in a mango leaf. */
export function Marigolds({ x, y, len, r = 7 }: { x: number; y: number; len: number; r?: number }) {
  const n = Math.max(1, Math.floor(len / (r * 1.7)));
  return (
    <g>
      {Array.from({ length: n }, (_, k) => { const cy = y + k * r * 1.7, c = k % 4 === 3 ? '#f7c21b' : k % 2 ? '#f9a825' : '#f28c0f'; return <g key={k}><circle cx={x} cy={cy} r={r} fill={c} /><circle cx={x} cy={cy} r={r * 0.55} fill="#fbc02d" opacity=".7" /></g>; })}
      <path d={`M${x} ${y + n * r * 1.7}q-7 12 0 26q7 -14 0 -26z`} fill="#4f9a42" />
    </g>
  );
}

/** A copper kalash with mango leaves and a coconut on top, a red thread round its neck. */
export function KalashCoconut({ x, y, s = 1, metal = '#c8743a' }: { x: number; y: number; s?: number; metal?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 0C-50 -30 -40 -64 -20 -72H20C40 -64 50 -30 34 0Z" fill={metal} />
      <path d="M-26 -10C-34 -34 -28 -56 -14 -62" stroke="#fff" strokeOpacity=".35" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="-22" y="-82" width="44" height="12" rx="4" fill={metal} /><path d="M-22 -76h44" stroke="#c81d25" strokeWidth="3" />
      {[-60, -30, 0, 30, 60].map((a) => <path key={a} transform={`translate(0 -82) rotate(${a})`} d="M0 0C-10 -16 -8 -38 0 -46C8 -38 10 -16 0 0Z" fill={a % 60 ? '#3f8a3a' : '#5aa44a'} />)}
      <ellipse cx="0" cy="-110" rx="22" ry="26" fill="#8a5a2b" /><path d="M-14 -126C-6 -140 6 -140 14 -126" stroke="#6e4520" strokeWidth="4" fill="none" />
      <path d="M-20 -108C-10 -104 10 -104 20 -108" stroke="#c81d25" strokeWidth="3" fill="none" />
      <circle cx="0" cy="-138" r="9" fill="#f28c0f" /><circle cx="0" cy="-138" r="5" fill="#f9a825" />
      <circle cx="0" cy="-36" r="9" fill="none" stroke="#c81d25" strokeWidth="2.4" /><circle cx="0" cy="-36" r="2.6" fill="#c81d25" />
    </g>
  );
}

/** A low puja chowki with a red cloth: a kalash, a lamp, a plate of fruit, banana stems at both ends. */
export function PujaChowki({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 110} 0)`}><path d="M-6 0V-170" stroke="#6aa84a" strokeWidth="10" />{[0, 1, 2].map((i) => <path key={i} transform={`translate(0 ${-170 + i * 40}) rotate(${d * (30 + i * 15)})`} d="M0 0C30 -20 70 -16 90 6C60 6 30 10 0 0Z" fill={i % 2 ? '#3f8a3a' : '#5aa44a'} />)}</g>)}
      <path d="M-100 -46H100L92 0H-92Z" fill="#c81d25" /><path d="M-100 -46H100" stroke="#e0b44a" strokeWidth="4" /><path d="M-92 -10H92" stroke="#e0b44a" strokeWidth="2" strokeDasharray="6 6" />
      <rect x="-96" y="-4" width="10" height="12" fill="#8a4a24" /><rect x="86" y="-4" width="10" height="12" fill="#8a4a24" />
      <KalashCoconut x={0} y={-46} s={0.62} />
      <g transform="translate(-58 -46)"><path d="M-16 0q16 12 32 0l-4 -4h-24z" fill="#c8902c" /><path d="M0 -6c-5 -7 -4 -13 0 -18c4 5 5 11 0 18z" fill="#ffb627" /></g>
      <g transform="translate(58 -46)"><ellipse rx="26" ry="6" fill="#c8902c" />{[[-12, -6, '#f2c230'], [0, -8, '#5aa44a'], [12, -6, '#e8541a']].map(([fx, fy, c], i) => <circle key={i} cx={fx as number} cy={fy as number} r="7" fill={c as string} />)}</g>
    </g>
  );
}

/** An ornate gold armchair with a red cushion (seat a mother-to-be on it). Origin: the floor. */
export function Chair({ x, y, s = 1, cushion = '#c8384a', gold = '#d4a640' }: { x: number; y: number; s?: number; cushion?: string; gold?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-60 -110C-70 -200 -50 -260 0 -270C50 -260 70 -200 60 -110Z" fill={gold} />
      <path d="M-48 -116C-56 -196 -40 -246 0 -254C40 -246 56 -196 48 -116Z" fill={cushion} />
      {[-30, 0, 30].map((dx) => [-220, -180, -140].map((dy) => <circle key={`${dx}${dy}`} cx={dx} cy={dy} r="3" fill="#fff" opacity=".5" />))}
      <path d="M-14 -270q14 -24 28 0" fill={gold} /><circle cx="0" cy="-280" r="6" fill={gold} />
      <path d="M-76 -110H76L70 -80H-70Z" fill={cushion} /><path d="M-80 -112h160" stroke={gold} strokeWidth="8" strokeLinecap="round" />
      <path d="M-80 -160C-92 -150 -92 -116 -80 -112M80 -160C92 -150 92 -116 80 -112" stroke={gold} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M-66 -80L-72 0M66 -80L72 0" stroke={gold} strokeWidth="8" strokeLinecap="round" />
    </g>
  );
}

/** A golden mandap at the top of a red carpet that narrows towards it. Origin: the carpet's near edge, centred. */
export function MandapCarpet({ x, y, s = 1, cloth = '#f6dca0', carpet = '#a3232e' }: { x: number; y: number; s?: number; cloth?: string; carpet?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-150 0L-44 -170H44L150 0Z" fill={carpet} /><path d="M-130 0L-40 -166M130 0L40 -166" stroke="#7a1a22" strokeWidth="3" />
      <g transform="translate(0 -170)">
        <rect x="-110" y="-10" width="220" height="14" fill="#c8384a" /><path d="M-110 -10h220" stroke="#e0b44a" strokeWidth="3" />
        {[-100, -40, 40, 100].map((px) => <g key={px}><rect x={px - 6} y="-170" width="12" height="160" fill="#e0b44a" /><circle cx={px} cy="-174" r="8" fill="#e0b44a" /></g>)}
        <path d="M-120 -170H120L110 -186H-110Z" fill="#e0b44a" />
        <path d="M-90 -186Q0 -250 90 -186Z" fill="#e8c46a" /><path d="M-6 -230l6 -16l6 16z" fill="#e0b44a" />
        {[-1, 1].map((d) => <path key={d} d={`M${d * 100} -166C${d * 70} -130 ${d * 70} -70 ${d * 96} -14`} fill={cloth} opacity=".85" />)}
        <path d="M-100 -166Q0 -120 100 -166" stroke="#e8607a" strokeWidth="6" fill="none" strokeDasharray="0.1 9" strokeLinecap="round" />
        <path d="M-100 -164Q0 -130 100 -164" stroke="#3f8a3a" strokeWidth="3" fill="none" />
        {[-60, -20, 20, 60].map((bx) => <path key={bx} d={`M${bx} -150v30`} stroke="#e0b44a" strokeWidth="1.4" />)}
        {[-60, -20, 20, 60].map((bx) => <circle key={bx} cx={bx} cy="-118" r="3.4" fill="#e0b44a" />)}
      </g>
    </g>
  );
}

/** A little cottage with a red roof, a round window, an arched door and flowers. */
export function Cottage({ x, y, s = 1, roof = '#c0503a', wall = '#f4dba0' }: { x: number; y: number; s?: number; roof?: string; wall?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="70" y="-200" width="26" height="60" fill="#9a4a3a" /><rect x="66" y="-206" width="34" height="10" fill="#7a3a2a" />
      <path d="M-110 0V-120L-20 -210L90 -120V0Z" fill={wall} />
      <path d="M-130 -110L-20 -230L110 -96L96 -84L-20 -206L-116 -98Z" fill={roof} />
      <path d="M-20 -230L110 -96" stroke="#7a2a1a" strokeWidth="6" />
      <circle cx="-20" cy="-150" r="20" fill="#bfe3f2" stroke="#3a5a6a" strokeWidth="6" /><path d="M-20 -170v40M-40 -150h40" stroke="#3a5a6a" strokeWidth="3" />
      <path d="M-90 0V-70Q-90 -100 -60 -100Q-30 -100 -30 -70V0Z" fill="#9ac4d8" stroke="#3a5a6a" strokeWidth="6" /><path d="M-60 -100V0M-90 -50H-30" stroke="#3a5a6a" strokeWidth="3" />
      <path d="M20 0V-80Q20 -110 50 -110Q80 -110 80 -80V0Z" fill="#c8784a" stroke="#7a3a2a" strokeWidth="5" /><circle cx="68" cy="-50" r="4" fill="#e0b44a" />
      {[[-120, -10, '#f2a0a8'], [-100, -26, '#f6c94a'], [-130, -36, '#e8607a'], [96, -14, '#f2a0a8'], [116, -30, '#e8607a'], [86, -36, '#f6c94a']].map(([fx, fy, c], i) => <g key={i}><path d={`M${fx} ${fy}l-12 18M${fx} ${fy}l14 14`} stroke="#3f7a3a" strokeWidth="4" /><circle cx={fx as number} cy={fy as number} r="11" fill={c as string} /><circle cx={fx as number} cy={fy as number} r="4" fill="#fff6d0" /></g>)}
    </g>
  );
}

/** Glowing fairy lights: soft round blooms of light, seeded. */
export function FairyLights({ n, y0, y1, glow = '#fff4c8' }: { n: number; y0: number; y1: number; glow?: string }) {
  return <g>{Array.from({ length: n }, (_, i) => { const x = (i * 97 + 23) % 390, y = y0 + ((i * 61) % (y1 - y0)); return <g key={i}><circle cx={x} cy={y} r={14} fill={glow} opacity=".25" /><circle cx={x} cy={y} r={4.5} fill="#fff" opacity=".95" /></g>; })}</g>;
}

/** A tricolour ribbon, waving across the page behind the portrait. */
export function Tricolour({ y, h = 30 }: { y: number; h?: number }) {
  const band = (dy: number) => `M-10 ${y + dy}C90 ${y + dy - 40} 180 ${y + dy + 40} 400 ${y + dy - 20}V${y + dy - 20 + h}C180 ${y + dy + 40 + h} 90 ${y + dy - 40 + h} -10 ${y + dy + h}Z`;
  return <g><path d={band(0)} fill="#f28c28" /><path d={band(h)} fill="#ffffff" /><path d={band(h * 2)} fill="#3f9a3a" /></g>;
}

/**
 * The words of an illustrated look, in its own box: the top line, the message,
 * the names, an optional title (the main function's name, large: "Griha
 * Pravesh", "Baby Shower"), the date and the venue. Every line stays its own
 * height (the box may overflow rather than squash one).
 */
export function CardText({ invite, t, H1, box, align = 'center', ink, accent, names: namesStyle = 'inline', namesClass = 'font-script text-[10cqw]', titleClass = 'font-script text-[11cqw]', title = false, titleFirst = false, kickerClass = 'font-lora text-[3.3cqw] tracking-[.08em] uppercase', blessingClass = 'text-[3.6cqw]', date = 'row', dayClass = 'font-bodoni text-[13cqw] font-bold', countdown = false, extra }: Pick<StyleProps, 'invite' | 't' | 'H1'> & {
  box: string; align?: 'center' | 'left' | 'right'; ink: string; accent: string;
  names?: 'inline' | 'stack' | 'stagger'; namesClass?: string; titleClass?: string; title?: boolean; titleFirst?: boolean; kickerClass?: string; blessingClass?: string;
  date?: 'row' | 'line'; dayClass?: string; countdown?: boolean; extra?: ReactNode;
}) {
  const p = dateParts(invite.weddingDate, t);
  const main = invite.events.find((e) => e.id === mainEventId(invite.events)) ?? invite.events[0];
  const time = main?.time || invite.weddingTime;
  const items = align === 'center' ? 'items-center text-center' : align === 'left' ? 'items-start text-left' : 'items-end text-right';
  const two = !!invite.partner2;
  const nameEl = (n: string, cls = '') => <span className={`${scriptClass(n, namesClass.split(' ')[0])} ${namesClass.split(' ').slice(1).join(' ')} ${cls}`}>{n}</span>;
  const names = !two ? nameEl(invite.partner1)
    : namesStyle === 'stack' ? <>{nameEl(invite.partner1, 'block')}<span className="block font-script text-[8cqw] leading-none" style={{ color: accent }}>&amp;</span>{nameEl(invite.partner2, 'block')}</>
    : namesStyle === 'stagger' ? <span className="relative block w-full"><span className="pointer-events-none absolute top-[-2cqw] left-[2%] font-script text-[34cqw] leading-none opacity-25" style={{ color: accent }} aria-hidden="true">&amp;</span>{nameEl(invite.partner1, 'relative block pl-[18%] text-left')}{nameEl(invite.partner2, 'relative mt-[3cqw] block pl-[40%] text-left')}</span>
    : <>{nameEl(invite.partner1)} <span className="mx-[1.5cqw] inline-block font-script text-[7cqw]" style={{ color: accent }}>&amp;</span> {nameEl(invite.partner2)}</>;
  const titleEl = title && main?.name ? <ScriptText text={main.name} className={`text-[8cqw] leading-tight`} latinClass={`${titleClass} leading-[1.05]`} style={{ color: accent }} /> : null;
  return (
    <div className={`absolute flex flex-col ${items} [&>*]:shrink-0 ${box}`} style={{ color: ink }}>
      {invite.blessing && <ScriptText text={invite.blessing} className={blessingClass} latinClass="" style={{ color: accent }} />}
      {titleFirst && titleEl}
      {invite.message && <ScriptText text={invite.message} className={`mt-[2cqw] line-clamp-3 leading-snug ${kickerClass}`} latinClass="" />}
      <H1 className="mt-[2.5cqw] leading-[1.1]" aria-label={two ? namesOf(invite.partner1, invite.partner2) : undefined} style={{ color: accent }}>{names}</H1>
      {!titleFirst && titleEl}
      {extra}
      {date === 'row' ? (
        <>
          <p className="mt-[3.5cqw] font-lora text-[3.6cqw] tracking-[.12em]">{p.year}</p>
          <div className="mt-[.5cqw] flex items-center justify-center gap-[3cqw]">
            <span className="min-w-[20cqw] border-y py-[1cqw] text-center text-[3.3cqw] font-semibold tracking-[.1em] uppercase" style={{ borderColor: accent }}><Say text={p.month} lang={t.lang} /></span>
            <time dateTime={invite.weddingDate} className={`leading-none ${dayClass}`} style={{ color: accent }}>{p.day}</time>
            <span className="min-w-[20cqw] border-y py-[1cqw] text-center text-[3.3cqw] font-semibold tracking-[.1em] uppercase" style={{ borderColor: accent }}><Say text={p.weekday} lang={t.lang} /></span>
          </div>
          {time && <p className="mt-[1.5cqw] text-[3.4cqw] font-semibold tracking-[.1em] uppercase">{time}</p>}
        </>
      ) : (
        <p className="mt-[3.5cqw] font-lora text-[3.6cqw] font-semibold tracking-[.06em] uppercase"><time dateTime={invite.weddingDate}><Say text={p.weekday} lang={t.lang} />, {p.day} <Say text={p.month} lang={t.lang} /> {p.year}</time>{time && <> · {time}</>}</p>
      )}
      {(invite.venue || invite.city) && <p className="mt-[3cqw] max-w-full font-lora text-[3.4cqw] leading-relaxed tracking-[.06em] uppercase">{[invite.venue, invite.city].filter(Boolean).join(', ')}</p>}
      {countdown && <Countdown date={invite.weddingDate} time={invite.weddingTime} compact className="mt-[2.5cqw] max-w-[56cqw] gap-1" />}
    </div>
  );
}
