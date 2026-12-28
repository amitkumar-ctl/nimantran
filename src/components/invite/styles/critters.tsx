/*
 * Cute characters for children's designs, drawn flat with soft shading: a
 * giraffe, a lion, a tiger, an elephant, a monkey, a little dinosaur and a
 * child. Each is drawn around its own origin (its feet, or where it peeks in
 * from) at about 100 units tall for its head; place it with x, y and s.
 * Pure SVG, no state; they bob when given className="bd-bob".
 */
import type { ReactNode } from 'react';

type P = { x: number; y: number; s?: number; flip?: boolean; className?: string; children?: ReactNode };
const T = ({ x, y, s = 1, flip, className, children }: P) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={className}>{children}</g>;

/** Glossy cartoon eyes: dark ovals with two highlights. */
function Eye({ x, y, r = 7, look = 0 }: { x: number; y: number; r?: number; look?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#2a1a14" />
      <circle cx={x - r * 0.3 + look} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
      <circle cx={x + r * 0.35 + look} cy={y + r * 0.35} r={r * 0.16} fill="#fff" />
    </g>
  );
}
const Cheek = ({ x, y, r = 7 }: { x: number; y: number; r?: number }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.62} fill="#ff8fa3" opacity=".55" />;
const Smile = ({ x, y, w = 10, c = '#5a2a1a' }: { x: number; y: number; w?: number; c?: string }) => <path d={`M${x - w} ${y}q${w} ${w * 0.9} ${w * 2} 0`} stroke={c} strokeWidth="2.6" fill="none" strokeLinecap="round" />;

/** A giraffe peeking in from the left edge: long spotted neck, smiling head, ossicones and ears. */
export function Giraffe(p: P) {
  return (
    <T {...p}>
      <path d="M-40 260C-30 170 -8 110 6 50L40 58C30 120 22 190 26 260Z" fill="#f6b73c" />
      {[[2, 220, 13], [-6, 170, 11], [18, 140, 10], [8, 100, 9], [26, 190, 9], [20, 76, 7]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.8} fill="#c9762a" transform={`rotate(${i * 30} ${cx} ${cy})`} />)}
      <path d="M8 52C-2 40 2 14 18 8C26 4 40 4 48 10L58 18C74 24 82 40 76 54C70 66 52 70 36 66Z" fill="#f6b73c" />
      <ellipse cx="66" cy="50" rx="20" ry="15" fill="#fbd98a" />
      <circle cx="62" cy="47" r="2.4" fill="#7a4a24" /><circle cx="72" cy="47" r="2.4" fill="#7a4a24" />
      <path d="M58 58q8 6 16 0" stroke="#7a4a24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M22 10L16 -16M38 6L40 -20" stroke="#c9762a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="16" cy="-18" r="6" fill="#a85a1e" /><circle cx="40" cy="-22" r="6" fill="#a85a1e" />
      <path d="M8 18C-12 10 -18 22 -10 30C-2 32 6 28 10 24Z" fill="#f6b73c" /><path d="M4 22C-6 18 -10 24 -6 28Z" fill="#ffb3a7" />
      <path d="M52 10C64 -6 76 0 72 12C68 18 60 18 54 16Z" fill="#f6b73c" />
      <Eye x={30} y={30} r={7.5} /><Eye x={50} y={28} r={7} />
      <path d="M24 20q6 -5 12 0M46 18q5 -4 10 0" stroke="#7a4a24" strokeWidth="1.6" fill="none" />
      <Cheek x={22} y={44} r={7} />
      {[[10, 30], [16, 62], [32, 12]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx="4.5" ry="3.5" fill="#c9762a" opacity=".7" />)}
    </T>
  );
}

/** A lion with a round petalled mane, sitting (or peeking from behind something). */
export function Lion(p: P & { body?: boolean }) {
  const mane = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 46} cy={Math.sin(a) * 44} r="17" fill={i % 2 ? '#c8642a' : '#d9782f'} />; });
  return (
    <T {...p}>
      {p.body !== false && <>
        <path d="M-34 120C-40 60 -20 40 0 40C20 40 40 60 34 120Z" fill="#f2b84b" />
        <ellipse cx="0" cy="96" rx="20" ry="22" fill="#fbdc95" />
        <ellipse cx="-20" cy="120" rx="14" ry="8" fill="#f2b84b" /><ellipse cx="20" cy="120" rx="14" ry="8" fill="#f2b84b" />
        <path d="M30 110c18 -4 26 -20 20 -34" stroke="#f2b84b" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="50" cy="74" r="7" fill="#c8642a" />
      </>}
      {mane}
      <circle cx="0" cy="0" r="38" fill="#f6c158" />
      <circle cx="-26" cy="-28" r="10" fill="#f6c158" /><circle cx="26" cy="-28" r="10" fill="#f6c158" />
      <circle cx="-26" cy="-28" r="5" fill="#e8945a" /><circle cx="26" cy="-28" r="5" fill="#e8945a" />
      <ellipse cx="0" cy="16" rx="20" ry="14" fill="#fde7b5" />
      <path d="M-7 8h14l-7 8z" fill="#7a3a1a" />
      <path d="M0 16v4M-8 22q8 6 16 0" stroke="#7a3a1a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Eye x={-14} y={-6} r={6.5} /><Eye x={14} y={-6} r={6.5} />
      <Cheek x={-24} y={10} r={6} /><Cheek x={24} y={10} r={6} />
    </T>
  );
}

/** A tiger cub, sitting: orange with white muzzle and cheeks, and stripes. */
export function Tiger(p: P) {
  return (
    <T {...p}>
      <path d="M-36 122C-42 60 -20 40 0 40C20 40 42 60 36 122Z" fill="#f28c28" />
      <ellipse cx="0" cy="96" rx="20" ry="24" fill="#fff4e2" />
      {[[-30, 70], [-32, 90], [30, 70], [32, 90]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q${x < 0 ? 10 : -10} 4 ${x < 0 ? 14 : -14} -2`} stroke="#3a2214" strokeWidth="4" fill="none" strokeLinecap="round" />)}
      <ellipse cx="-20" cy="122" rx="14" ry="8" fill="#f28c28" /><ellipse cx="20" cy="122" rx="14" ry="8" fill="#f28c28" />
      <path d="M-34 110c-22 -2 -30 -18 -24 -32" stroke="#f28c28" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M-54 92l-6 -4M-58 82l-6 -2" stroke="#3a2214" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="42" ry="38" fill="#f28c28" />
      <circle cx="-30" cy="-30" r="13" fill="#f28c28" /><circle cx="30" cy="-30" r="13" fill="#f28c28" />
      <circle cx="-30" cy="-30" r="7" fill="#fff4e2" /><circle cx="30" cy="-30" r="7" fill="#fff4e2" />
      <path d="M-40 6C-30 -4 -14 2 0 12C14 2 30 -4 40 6C38 30 20 40 0 40C-20 40 -38 30 -40 6Z" fill="#fff4e2" />
      <path d="M-6 -36v12M6 -36v10M-16 -32l4 10M16 -32l-4 10" stroke="#3a2214" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-42 -6h12M-42 4h10M42 -6h-12M42 4h-10" stroke="#3a2214" strokeWidth="3" strokeLinecap="round" />
      <path d="M-7 14h14l-7 8z" fill="#e8607a" />
      <path d="M0 22v4M-8 28q8 6 16 0" stroke="#3a2214" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Eye x={-15} y={-4} r={6.5} /><Eye x={15} y={-4} r={6.5} />
      <Cheek x={-26} y={16} r={6} /><Cheek x={26} y={16} r={6} />
    </T>
  );
}

/** An elephant calf, sitting: big ears, a curled trunk. */
export function Elephant(p: P) {
  return (
    <T {...p}>
      <path d="M-40 124C-46 64 -22 44 0 44C22 44 46 64 40 124Z" fill="#9db3cf" />
      <ellipse cx="-22" cy="124" rx="16" ry="9" fill="#8aa2c2" /><ellipse cx="22" cy="124" rx="16" ry="9" fill="#8aa2c2" />
      <path d="M-34 10C-74 -10 -84 40 -60 58C-46 66 -34 50 -30 34Z" fill="#9db3cf" /><path d="M-38 18C-66 6 -70 40 -56 50C-46 54 -38 42 -36 32Z" fill="#f4b6c4" />
      <path d="M34 10C74 -10 84 40 60 58C46 66 34 50 30 34Z" fill="#9db3cf" /><path d="M38 18C66 6 70 40 56 50C46 54 38 42 36 32Z" fill="#f4b6c4" />
      <ellipse cx="0" cy="8" rx="38" ry="36" fill="#a9bfd9" />
      <path d="M-10 28C-14 52 -8 74 10 74C22 74 24 62 16 58" stroke="#a9bfd9" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M-14 40h10M-14 52h10M-10 64h10" stroke="#8aa2c2" strokeWidth="1.6" />
      <Eye x={-16} y={2} r={6.5} /><Eye x={16} y={2} r={6.5} />
      <Cheek x={-26} y={20} r={6} /><Cheek x={26} y={20} r={6} />
      <path d="M-4 -26q4 -10 10 -4" stroke="#8aa2c2" strokeWidth="2" fill="none" />
    </T>
  );
}

/** A monkey hanging by both hands from a branch (the branch is at the origin), tail curling below. */
export function Monkey(p: P) {
  return (
    <T {...p}>
      <path d="M-16 4C-20 24 -14 40 -10 52M16 4C20 24 14 40 10 52" stroke="#8a5432" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="-16" cy="2" r="6" fill="#e8b58a" /><circle cx="16" cy="2" r="6" fill="#e8b58a" />
      <ellipse cx="0" cy="104" rx="22" ry="28" fill="#8a5432" /><ellipse cx="0" cy="108" rx="14" ry="18" fill="#e8b58a" />
      <path d="M-14 128c-6 14 -4 24 2 28M14 128c6 14 4 24 -2 28" stroke="#8a5432" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M10 130C40 150 30 190 10 188C-6 186 -2 166 12 170" stroke="#8a5432" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="-30" cy="64" r="11" fill="#8a5432" /><circle cx="30" cy="64" r="11" fill="#8a5432" />
      <circle cx="-30" cy="64" r="6" fill="#e8b58a" /><circle cx="30" cy="64" r="6" fill="#e8b58a" />
      <circle cx="0" cy="66" r="28" fill="#8a5432" />
      <path d="M-20 64C-22 50 -10 44 0 52C10 44 22 50 20 64C20 80 10 88 0 88C-10 88 -20 80 -20 64Z" fill="#f2cba4" />
      <Eye x={-9} y={60} r={5} /><Eye x={9} y={60} r={5} />
      <ellipse cx="0" cy="72" rx="3" ry="2" fill="#5a2e14" />
      <Smile x={0} y={76} w={6} />
      <Cheek x={-16} y={74} r={4.5} /><Cheek x={16} y={74} r={4.5} />
    </T>
  );
}

/** A little green dinosaur in a party hat, holding a cupcake with a candle. Origin: between its feet. */
export function Dino(p: P & { hat?: string; spikes?: string; body?: string }) {
  const body = p.body ?? '#7cc576', dark = '#5aa85a', belly = '#f6eaa0', spikes = p.spikes ?? '#f59a4a';
  return (
    <T {...p}>
      {/* tail */}
      <path d="M-30 -40C-80 -40 -110 -10 -118 -60C-96 -30 -70 -50 -36 -70Z" fill={body} />
      {/* spikes along the back */}
      {[[-96, -50], [-76, -58], [-56, -72], [-40, -100], [-34, -130], [-30, -160], [-14, -186], [14, -196]].map(([x, y], i) => (
        <path key={i} d={`M${x - 9} ${y + 6}L${x} ${y - 14}L${x + 9} ${y + 6}Z`} fill={spikes} transform={`rotate(${-30 + i * 6} ${x} ${y})`} />
      ))}
      {/* body and legs */}
      <path d="M-44 -20C-56 -80 -40 -150 -10 -150C30 -150 44 -100 40 -40C38 -10 20 0 0 0C-24 0 -40 -6 -44 -20Z" fill={body} />
      <path d="M-20 -24C-30 -70 -20 -120 4 -126C26 -110 28 -60 20 -24Z" fill={belly} />
      {[-110, -96, -82, -68, -54, -40].map((y, i) => <path key={i} d={`M${-18 + i * 0.4} ${y}q20 6 36 0`} stroke="#e2d270" strokeWidth="1.6" fill="none" />)}
      <path d="M-34 -6C-38 6 -20 10 -14 2ZM16 -4C14 8 34 10 36 0Z" fill={dark} />
      <ellipse cx="-24" cy="0" rx="18" ry="7" fill={body} /><ellipse cx="26" cy="0" rx="18" ry="7" fill={body} />
      {/* head */}
      <path d="M-34 -170C-40 -230 0 -256 44 -244C86 -232 100 -196 86 -176C74 -158 40 -150 0 -152C-20 -152 -32 -158 -34 -170Z" fill={body} />
      <path d="M20 -170C40 -172 66 -168 84 -178C82 -164 64 -156 40 -156C26 -156 18 -162 20 -170Z" fill={belly} />
      <ellipse cx="70" cy="-210" rx="3" ry="2.4" fill={dark} /><ellipse cx="82" cy="-206" rx="3" ry="2.4" fill={dark} />
      <path d="M30 -176q24 10 48 -2" stroke="#3a5a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M66 -178l4 6l4 -6z" fill="#fff" />
      {[[-12, -216, 6], [-2, -232, 4.5], [8, -196, 4]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={dark} opacity=".8" />)}
      <circle cx="26" cy="-212" r="17" fill="#fff" /><Eye x={30} y={-210} r={11} />
      <Cheek x={14} y={-186} r={9} />
      {/* party hat */}
      <g transform="rotate(-18 16 -246)">
        <path d="M-6 -244L18 -300L42 -244Z" fill={p.hat ?? '#f5869a'} /><path d="M2 -262l26 -6M8 -278l16 -4" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="18" cy="-304" r="7" fill="#f59a4a" />
      </g>
      {/* arms and the cupcake */}
      <path d="M30 -110C46 -110 56 -100 60 -92" stroke={body} strokeWidth="11" fill="none" strokeLinecap="round" />
      <g transform="translate(70 -96)">
        <path d="M-16 0h32l-5 20h-22z" fill="#e8b46a" /><path d="M-10 0v20M-3 0v20M4 0v20M11 0v20" stroke="#c8903e" strokeWidth="1.4" />
        <path d="M-18 1C-20 -12 -8 -18 0 -16C8 -18 20 -12 18 1Z" fill="#f5869a" />
        {[[-8, -8, '#7ac4e8'], [4, -11, '#f6d33c'], [9, -4, '#7cc576'], [-2, -3, '#fff']].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width="4" height="2" rx="1" fill={c as string} />)}
        <rect x="-1.5" y="-30" width="3" height="14" fill="#7ac4e8" /><path d="M0 -32c-3 -4 -3 -7 0 -10c3 3 3 6 0 10z" fill="#ffb627" />
      </g>
      <path d="M26 -96C40 -92 50 -94 56 -100" stroke={body} strokeWidth="10" fill="none" strokeLinecap="round" />
    </T>
  );
}

/** A chibi child hugging something in front (draw it after), with arms over its top. Origin: feet. */
export function Kid({ hair = '#2a1a14', shirt = '#eef6fb', pants = '#3a6aa8', skin = '#f2c6a0', ...p }: P & { hair?: string; shirt?: string; pants?: string; skin?: string }) {
  return (
    <T {...p}>
      <path d="M-26 0V-60H26V0Z" fill={pants} /><path d="M0 -50V0" stroke="#2a4a7a" strokeWidth="2" />
      <ellipse cx="-14" cy="0" rx="14" ry="6" fill="#fff" /><ellipse cx="14" cy="0" rx="14" ry="6" fill="#fff" />
      <path d="M-34 -58C-36 -100 -24 -116 0 -116C24 -116 36 -100 34 -58Z" fill={shirt} />
      <circle cx="0" cy="-170" r="52" fill={skin} />
      <ellipse cx="-50" cy="-166" rx="9" ry="12" fill={skin} /><ellipse cx="50" cy="-166" rx="9" ry="12" fill={skin} />
      <path d="M-54 -176C-60 -230 -10 -244 22 -230C50 -224 62 -200 54 -176C46 -196 26 -206 6 -200C-14 -214 -40 -206 -54 -176Z" fill={hair} />
      <path d="M-4 -226c4 -12 16 -16 22 -10" stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round" />
      <Eye x={-20} y={-164} r={9} /><Eye x={20} y={-164} r={9} />
      <path d="M-12 -144q12 14 24 0q-12 6 -24 0z" fill="#c8384a" /><path d="M-6 -140q6 4 12 0" fill="#ff8fa3" />
      <Cheek x={-34} y={-146} r={9} /><Cheek x={34} y={-146} r={9} />
      <path d="M0 -156l-3 5h6z" fill="#e0a07a" />
    </T>
  );
}
/** The child's hands, drawn over whatever they hug. */
export const KidHands = ({ x, y, s = 1, skin = '#f2c6a0', sleeve = '#eef6fb' }: { x: number; y: number; s?: number; skin?: string; sleeve?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 -100C-50 -90 -46 -70 -30 -70M34 -100C50 -90 46 -70 30 -70" stroke={sleeve} strokeWidth="18" fill="none" strokeLinecap="round" />
    <ellipse cx="-24" cy="-72" rx="11" ry="9" fill={skin} /><ellipse cx="24" cy="-72" rx="11" ry="9" fill={skin} />
  </g>
);

/** A small butterfly (wings flap with className="bd-flap"). */
export function Butterfly({ x, y, s = 1, c1 = '#f4a259', c2 = '#f6d365', a = 0 }: { x: number; y: number; s?: number; c1?: string; c2?: string; a?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0C-14 -20 -26 -10 -18 2C-26 8 -16 20 0 6Z" fill={c1} /><path d="M0 0C14 -20 26 -10 18 2C26 8 16 20 0 6Z" fill={c1} />
      <circle cx="-12" cy="-6" r="3" fill={c2} /><circle cx="12" cy="-6" r="3" fill={c2} />
      <path d="M0 -6V10" stroke="#3a2214" strokeWidth="2.4" strokeLinecap="round" /><path d="M0 -6l-4 -6M0 -6l4 -6" stroke="#3a2214" strokeWidth="1" />
    </g>
  );
}
