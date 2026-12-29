/*
 * People for the illustrated looks, drawn flat and soft with simple faces
 * (closed, smiling eyes) or none (seen from behind): a couple walking away to
 * the mandap, a couple holding hands, a couple embracing, a ring exchange, a
 * mother-to-be seated, in profile, and with her husband. Each is drawn with
 * its feet at the origin, about 300 units tall; place it with x, y and s.
 */
import type { ReactNode } from 'react';

export const SKINS = { light: '#f1c6a2', wheat: '#e0a982', warm: '#c98c64', deep: '#a86e4a' };
type P = { x: number; y: number; s?: number; flip?: boolean; children?: ReactNode };
const T = ({ x, y, s = 1, flip, children }: P) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{children}</g>;

/** A face looking at us: closed smiling eyes, brows, a smile and a little blush. */
function Face({ x, y, r, skin, brow = '#3a2418', mouth = '#b5484a', bindi }: { x: number; y: number; r: number; skin: string; brow?: string; mouth?: string; bindi?: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={skin} />
      <path d={`M${x - r * 0.52} ${y - r * 0.05}q${r * 0.2} ${-r * 0.18} ${r * 0.38} 0M${x + r * 0.14} ${y - r * 0.05}q${r * 0.2} ${-r * 0.18} ${r * 0.38} 0`} stroke={brow} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
      <path d={`M${x - r * 0.52} ${y - r * 0.34}q${r * 0.2} ${-r * 0.1} ${r * 0.36} 0M${x + r * 0.16} ${y - r * 0.34}q${r * 0.2} ${-r * 0.1} ${r * 0.36} 0`} stroke={brow} strokeWidth={r * 0.07} fill="none" strokeLinecap="round" opacity=".7" />
      <path d={`M${x - r * 0.28} ${y + r * 0.42}q${r * 0.28} ${r * 0.28} ${r * 0.56} 0`} stroke={mouth} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
      <ellipse cx={x - r * 0.55} cy={y + r * 0.25} rx={r * 0.2} ry={r * 0.12} fill="#ff8f8f" opacity=".4" />
      <ellipse cx={x + r * 0.55} cy={y + r * 0.25} rx={r * 0.2} ry={r * 0.12} fill="#ff8f8f" opacity=".4" />
      {bindi && <circle cx={x} cy={y - r * 0.5} r={r * 0.08} fill={bindi} />}
    </g>
  );
}

/** The bride and groom walking away from us, hand in hand: his safa and sherwani, her braid, lehenga and dupatta. */
export function CoupleBack({ safa = '#a3232e', sherwani = '#f4ead6', lehenga = '#d9645a', dupatta = '#e88a7e', border = '#e0b44a', skin = SKINS.wheat, ...p }: P & { safa?: string; sherwani?: string; lehenga?: string; dupatta?: string; border?: string; skin?: string }) {
  return (
    <T {...p}>
      {/* groom, on the left */}
      <g transform="translate(-34 0)">
        <path d="M-14 -96L-20 -4H-6L-2 -90ZM6 -96L10 -4H24L18 -92Z" fill="#efe4cf" />
        <path d="M-24 0h20l2 -6h-20zM8 0h20l2 -6h-20z" fill="#7a3a1a" />
        <path d="M-30 -210C-36 -160 -38 -120 -32 -86H34C38 -120 36 -160 30 -210Z" fill={sherwani} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-24 + i * 12} -200q4 50 0 104`} stroke="#e0cfa8" strokeWidth="1.2" fill="none" opacity=".8" />)}
        <path d="M-30 -86H34" stroke="#d9c49a" strokeWidth="3" />
        <path d="M-28 -206C-40 -170 -42 -140 -38 -120" stroke={sherwani} strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d="M28 -204C40 -176 42 -150 40 -130" stroke={sherwani} strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx="40" cy="-126" r="7" fill={skin} />
        <rect x="-8" y="-226" width="16" height="18" fill={skin} />
        <ellipse cx="0" cy="-238" rx="18" ry="20" fill="#2a1a12" />
        {/* safa: wrapped turban with a long tail down the back */}
        <path d="M-22 -240C-24 -268 24 -270 22 -240C14 -248 -12 -248 -22 -240Z" fill={safa} />
        <path d="M-20 -246C-8 -258 10 -258 20 -246M-21 -240C-8 -252 10 -252 21 -240" stroke="#00000022" strokeWidth="2.4" fill="none" />
        <path d="M-6 -236C-12 -200 -8 -170 -2 -150L10 -152C6 -176 6 -204 8 -236Z" fill={safa} />
      </g>
      {/* bride, on the right */}
      <g transform="translate(34 0)">
        <path d="M-12 -150C-40 -100 -60 -40 -64 0H64C60 -40 40 -100 12 -150Z" fill={lehenga} />
        <path d="M-64 0H64L62 -14H-62Z" fill={border} /><path d="M-52 -30C-20 -24 20 -24 52 -30" stroke={border} strokeWidth="3" fill="none" opacity=".8" />
        {[-40, -20, 0, 20, 40].map((x) => <path key={x} d={`M${x * 0.3} -140L${x} -16`} stroke="#00000012" strokeWidth="2" />)}
        <path d="M-20 -206C-24 -180 -20 -160 -12 -150H12C20 -160 24 -180 20 -206Z" fill={lehenga} />
        <path d="M-20 -200C-34 -180 -38 -160 -38 -136" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M-34 -140c-4 4 -4 8 -2 12" stroke="#e0b44a" strokeWidth="3" />
        <rect x="-7" y="-222" width="14" height="16" fill={skin} />
        <ellipse cx="0" cy="-236" rx="17" ry="19" fill="#1e140e" />
        {/* the braid with jasmine, and the dupatta over one shoulder, falling */}
        <path d="M0 -222C-4 -190 4 -170 0 -146" stroke="#1e140e" strokeWidth="11" fill="none" strokeLinecap="round" />
        {[-212, -198, -184, -170].map((y) => <circle key={y} cx={(y % 3) - 1} cy={y} r="2.6" fill="#fff" />)}
        <path d="M-12 -254h24" stroke="#e0b44a" strokeWidth="2" /><circle cx="0" cy="-256" r="3" fill="#e0b44a" />
        <path d="M14 -206C30 -170 44 -110 52 -20L38 -16C32 -90 20 -150 6 -200Z" fill={dupatta} opacity=".9" />
        <path d="M52 -20L38 -16" stroke={border} strokeWidth="4" /><path d="M14 -206C30 -170 44 -110 52 -20" stroke={border} strokeWidth="2" fill="none" />
      </g>
    </T>
  );
}

/** A couple standing side by side, holding hands, faces turned to each other: his suit and bow tie, her flared skirt and a bouquet. */
export function CoupleHands({ suit = '#1f3a6a', trousers = '#7a3a2a', top = '#ffffff', skirt = '#f2b84a', skirtLow = '#e0645a', hair = '#4a2418', skin = SKINS.light, ...p }: P & { suit?: string; trousers?: string; top?: string; skirt?: string; skirtLow?: string; hair?: string; skin?: string }) {
  return (
    <T {...p}>
      <g transform="translate(-50 0)">
        <path d="M-18 -120L-22 -6H-4L0 -116ZM4 -120L6 -6H24L20 -116Z" fill={trousers} />
        <path d="M-26 0h22v-8h-20zM6 0h24l-2 -8h-22z" fill="#111" />
        <path d="M-32 -224C-40 -180 -38 -140 -30 -112H32C38 -140 40 -180 32 -224Z" fill={suit} />
        <path d="M-10 -224L0 -170L10 -224Z" fill="#fff" /><path d="M-8 -220l8 4l8 -4l-8 4z" fill="#111" stroke="#111" strokeWidth="3" />
        <path d="M-10 -224L0 -170M10 -224L0 -170" stroke="#152a50" strokeWidth="2" />
        <circle cx="-20" cy="-196" r="6" fill="#f2a0a0" /><path d="M-20 -190v8" stroke="#5aa44a" strokeWidth="2" />
        <path d="M-30 -220C-42 -180 -44 -150 -40 -120" stroke={suit} strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx="-40" cy="-116" r="7" fill={skin} />
        <path d="M30 -220C40 -190 46 -160 62 -140" stroke={suit} strokeWidth="14" fill="none" strokeLinecap="round" />
        <rect x="-7" y="-240" width="14" height="18" fill={skin} />
        <ellipse cx="4" cy="-256" rx="19" ry="21" fill={skin} />
        <path d="M-16 -262C-18 -284 14 -292 26 -270C20 -276 6 -276 -2 -268C-8 -262 -12 -254 -16 -250Z" fill="#1a1410" />
      </g>
      <g transform="translate(50 0)">
        <path d="M-8 -4h14l2 -6h-14zM10 -4h14l2 -6h-14z" fill="#111" />
        <path d="M-12 -150C-36 -100 -50 -40 -54 -10H54C50 -40 36 -100 12 -150Z" fill={skirt} />
        <path d="M-50 -40C-20 -30 20 -30 50 -40L54 -10H-54Z" fill={skirtLow} opacity=".85" />
        <path d="M-18 -214C-22 -186 -18 -164 -12 -150H12C18 -164 22 -186 18 -214Z" fill={top} />
        <path d="M-22 -214h44" stroke={top} strokeWidth="8" strokeLinecap="round" />
        <path d="M-20 -210C-34 -190 -42 -164 -54 -142" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M18 -210C28 -186 30 -170 26 -150" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
        {/* a rose bouquet */}
        <g transform="translate(28 -146)">{[[0, 0, '#c8384a'], [-8, 6, '#e0505a'], [8, 6, '#b02a3a'], [-4, -8, '#e0505a'], [6, -6, '#c8384a']].map(([dx, dy, c], i) => <circle key={i} cx={dx as number} cy={dy as number} r="7" fill={c as string} />)}{[[-12, 10], [12, 12], [0, 14]].map(([dx, dy], i) => <path key={i} d={`M0 0L${dx} ${dy + 10}`} stroke="#3f7a3a" strokeWidth="3" />)}</g>
        <rect x="-6" y="-230" width="12" height="16" fill={skin} />
        <ellipse cx="-4" cy="-246" rx="17" ry="20" fill={skin} />
        <path d="M14 -246C18 -270 -6 -282 -20 -264C-26 -250 -26 -230 -30 -200C-20 -210 -16 -226 -14 -240C-6 -256 6 -258 14 -246Z" fill={hair} />
        <path d="M10 -254C26 -244 30 -210 24 -186C30 -196 36 -224 30 -246Z" fill={hair} />
        <circle cx="6" cy="-266" r="4" fill="#f2a0b4" />
      </g>
      {/* their joined hands */}
      <circle cx="10" cy="-138" r="7" fill={skin} />
    </T>
  );
}

/** A couple seen from behind, arms round each other, heads leaning together: her gown with an open back and loose curls, his jacket. */
export function CoupleEmbrace({ gown = '#ffffff', jacket = '#e8dcc8', trousers = '#4a3428', hair = '#7a4a2a', skin = SKINS.light, ...p }: P & { gown?: string; jacket?: string; trousers?: string; hair?: string; skin?: string }) {
  return (
    <T {...p}>
      {/* him (right) */}
      <g transform="translate(34 0)">
        <path d="M-16 -150L-14 -6H2L6 -146ZM8 -150L14 -6H30L26 -146Z" fill={trousers} />
        <path d="M-14 0h18v-8h-18zM14 0h18v-8h-18z" fill="#3a2418" />
        <path d="M-34 -270C-44 -230 -42 -180 -34 -140H40C46 -180 44 -230 34 -270Z" fill={jacket} />
        <path d="M0 -268V-140" stroke="#d8c8ae" strokeWidth="2" />
        <path d="M34 -262C46 -220 48 -190 44 -160" stroke={jacket} strokeWidth="16" fill="none" strokeLinecap="round" />
        <rect x="-8" y="-288" width="16" height="20" fill={skin} />
        <ellipse cx="-4" cy="-306" rx="20" ry="22" fill={skin} />
        <path d="M-24 -310C-26 -336 18 -340 18 -306C10 -318 -8 -320 -24 -310Z" fill="#3a2418" />
        <path d="M16 -300C20 -310 18 -322 10 -330C18 -320 22 -312 16 -300Z" fill="#3a2418" />
      </g>
      {/* her (left) */}
      <g transform="translate(-30 0)">
        <path d="M-14 -170C-50 -110 -70 -40 -76 0H52C48 -40 34 -110 14 -170Z" fill={gown} />
        <path d="M-60 -50C-30 -40 10 -40 44 -50" stroke="#e8e2d6" strokeWidth="2" fill="none" />
        <path d="M-22 -244C-26 -210 -20 -184 -14 -170H14C22 -184 26 -210 22 -244Z" fill={skin} />
        <path d="M-22 -244C-22 -220 -14 -200 -12 -188M22 -244C22 -220 14 -200 12 -188" stroke={gown} strokeWidth="6" fill="none" />
        <path d="M-12 -188C-6 -176 6 -176 12 -188L14 -170H-14Z" fill={gown} />
        <path d="M-22 -238C-34 -210 -36 -190 -28 -170" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
        <rect x="-6" y="-258" width="12" height="16" fill={skin} />
        <ellipse cx="4" cy="-276" rx="18" ry="20" fill={hair} />
        <path d="M-12 -262C-22 -240 -18 -220 -10 -210C-16 -226 -10 -244 -4 -256ZM14 -262C24 -240 18 -224 10 -214C14 -230 10 -246 6 -258Z" fill={hair} />
        <circle cx="8" cy="-286" r="3" fill="#fff" /><circle cx="14" cy="-282" r="2.4" fill="#fff" />
      </g>
      {/* his arm round her waist */}
      <path d="M14 -236C-4 -222 -20 -204 -30 -190" stroke={jacket} strokeWidth="14" fill="none" strokeLinecap="round" /><ellipse cx="-32" cy="-186" rx="7" ry="6" fill={skin} />
    </T>
  );
}

/** A bride and groom facing each other, slipping on a ring, with hearts rising. */
export function RingExchange({ suit = '#4a3a4a', tie = '#c8384a', gown = '#ffffff', hair = '#8a5a2a', skin = SKINS.light, ...p }: P & { suit?: string; tie?: string; gown?: string; hair?: string; skin?: string }) {
  return (
    <T {...p}>
      <g transform="translate(-56 0)">
        <path d="M-36 -230C-46 -180 -44 -100 -40 0H36C40 -100 42 -180 30 -230Z" fill={suit} />
        <path d="M-6 -230L4 -170L12 -230Z" fill="#fff" /><path d="M2 -226l4 50l4 -50z" fill={tie} />
        <path d="M24 -222C40 -190 50 -170 60 -150" stroke={suit} strokeWidth="16" fill="none" strokeLinecap="round" />
        <rect x="-4" y="-248" width="16" height="20" fill={skin} />
        <ellipse cx="8" cy="-266" rx="20" ry="22" fill={skin} />
        <path d="M24 -262q-4 6 -10 6" stroke="#3a2418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M18 -272q4 -3 8 0" stroke="#3a2418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M-14 -276C-14 -302 26 -302 28 -276C22 -288 4 -288 -6 -280C-10 -272 -12 -262 -14 -256Z" fill="#7a4a2a" />
      </g>
      <g transform="translate(56 0)">
        <path d="M-16 -170C-56 -110 -72 -40 -76 0H70C66 -40 52 -110 16 -170Z" fill={gown} />
        <path d="M-60 -40C-20 -30 20 -30 60 -40" stroke="#ece6da" strokeWidth="2" fill="none" />
        <path d="M-20 -226C-24 -196 -20 -180 -16 -170H16C20 -180 24 -196 20 -226Z" fill={gown} />
        <path d="M-20 -220C-34 -190 -46 -170 -58 -152" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
        <rect x="-6" y="-242" width="12" height="16" fill={skin} />
        <ellipse cx="-6" cy="-260" rx="18" ry="21" fill={skin} />
        <path d="M-20 -258q4 6 10 6" stroke="#b5484a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M-22 -268q-4 -3 -8 0" stroke="#3a2418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M12 -258C16 -284 -10 -294 -24 -276C-20 -280 -6 -280 2 -270C6 -250 4 -230 10 -206C20 -220 18 -240 12 -258Z" fill={hair} />
        {/* the veil */}
        <path d="M6 -280C30 -260 44 -170 50 -60L30 -60C26 -150 18 -230 2 -270Z" fill="#fff" opacity=".7" />
        <circle cx="-2" cy="-282" r="4" fill="#e8c46a" />
      </g>
      <circle cx="0" cy="-152" r="7" fill={skin} /><circle cx="4" cy="-146" r="7" fill={skin} />
      <circle cx="2" cy="-156" r="4" fill="none" stroke="#e8b04a" strokeWidth="2" />
      {[[0, -200, 1], [-14, -230, 0.8], [12, -250, 0.7], [-4, -276, 0.6]].map(([hx, hy, hs], i) => <path key={i} transform={`translate(${hx} ${hy}) scale(${hs})`} d="M0 6c-8 -6 -12 -12 -7 -16c3 -3 7 -1 7 2c0 -3 4 -5 7 -2c5 4 1 10 -7 16z" fill="#e8607a" opacity=".85" />)}
    </T>
  );
}

/** A mother-to-be in a saree, seated, hands on her bump. Draw the chair first; origin: the floor under her feet. */
export function MotherSeated({ saree = '#2f8a4a', border = '#e0b44a', blouse = '#e8a040', hair = '#1e140e', skin = SKINS.wheat, ...p }: P & { saree?: string; border?: string; blouse?: string; hair?: string; skin?: string }) {
  return (
    <T {...p}>
      <path d="M-50 0C-56 -40 -50 -80 -40 -112H48C60 -80 64 -40 58 0Z" fill={saree} />
      <path d="M-50 0H58L56 -10H-50Z" fill={border} /><path d="M-44 -60C-10 -50 20 -50 52 -62" stroke={border} strokeWidth="3" fill="none" />
      <path d="M-30 -112C-40 -140 -34 -190 -24 -206H24C30 -190 34 -150 28 -112Z" fill={saree} />
      <ellipse cx="4" cy="-142" rx="30" ry="28" fill={saree} />
      <path d="M-22 -206C-12 -190 10 -190 22 -206L24 -196H-24Z" fill={blouse} />
      {/* the pallu over her shoulder */}
      <path d="M20 -206C34 -170 40 -130 44 -100L30 -96C28 -130 20 -170 8 -200Z" fill={saree} opacity=".85" /><path d="M20 -206C34 -170 40 -130 44 -100" stroke={border} strokeWidth="3" fill="none" />
      <path d="M-24 -200C-36 -176 -30 -150 -12 -140M24 -198C32 -170 26 -150 14 -140" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="-6" cy="-140" rx="9" ry="6" fill={skin} /><ellipse cx="10" cy="-138" rx="9" ry="6" fill={skin} />
      <path d="M-14 -146l4 6M14 -144l-4 6" stroke="#e0b44a" strokeWidth="2" />
      <rect x="-6" y="-222" width="12" height="18" fill={skin} />
      <path d="M-24 -250C-28 -220 -26 -190 -30 -150L-18 -160C-16 -190 -18 -220 -14 -240Z" fill={hair} />
      <Face x={0} y={-244} r={19} skin={skin} bindi="#c81d25" />
      <path d="M-20 -248C-22 -274 22 -276 20 -248C14 -262 -14 -264 -20 -248Z" fill={hair} />
      <path d="M0 -266v8" stroke="#e0b44a" strokeWidth="1.6" /><circle cx="0" cy="-256" r="2.6" fill="#e0b44a" />
      <circle cx="-19" cy="-236" r="3" fill="#e0b44a" /><circle cx="19" cy="-236" r="3" fill="#e0b44a" />
      <path d="M-12 -214q12 8 24 0" stroke="#e0b44a" strokeWidth="2.4" fill="none" />
    </T>
  );
}

/** A husband standing, in a kurta or sherwani, smiling. Origin: his feet. */
export function Father({ kurta = '#f2e3c6', pants = '#f6efe2', hair = '#1e140e', skin = SKINS.wheat, beard = true, ...p }: P & { kurta?: string; pants?: string; hair?: string; skin?: string; beard?: boolean }) {
  return (
    <T {...p}>
      <path d="M-18 -110L-20 -4H-4L0 -106ZM4 -110L6 -4H22L18 -106Z" fill={pants} />
      <path d="M-24 0h20v-6h-18zM6 0h20l-2 -6h-18z" fill="#7a3a1a" />
      <path d="M-34 -250C-42 -200 -40 -140 -34 -96H36C42 -140 42 -200 34 -250Z" fill={kurta} />
      <path d="M0 -250V-160" stroke="#00000018" strokeWidth="2" />{[-236, -216, -196, -176].map((y) => <circle key={y} cx="0" cy={y} r="2" fill="#c9a24a" />)}
      <path d="M-30 -244C-42 -200 -44 -160 -40 -126M30 -244C42 -200 44 -160 40 -126" stroke={kurta} strokeWidth="15" fill="none" strokeLinecap="round" />
      <circle cx="-40" cy="-122" r="7" fill={skin} /><circle cx="40" cy="-122" r="7" fill={skin} />
      <rect x="-8" y="-268" width="16" height="20" fill={skin} />
      <Face x={0} y={-288} r={21} skin={skin} />
      {beard && <path d="M-20 -284C-20 -262 -10 -254 0 -254C10 -254 20 -262 20 -284C14 -270 8 -268 0 -268C-8 -268 -14 -270 -20 -284Z" fill={hair} />}
      <path d="M-22 -292C-24 -322 22 -324 22 -292C16 -306 -16 -308 -22 -292Z" fill={hair} />
    </T>
  );
}

/** A mother-to-be in profile, facing right, eyes closed and smiling, hands under her bump, in a long gown. */
export function MotherProfile({ gown = '#a83a4a', hair = '#1e140e', skin = SKINS.light, flower = '#e8c46a', ...p }: P & { gown?: string; hair?: string; skin?: string; flower?: string }) {
  return (
    <T {...p}>
      <path d="M-14 0h22l4 -6h-24z" fill={gown} opacity=".8" />
      <path d="M-30 -170C-40 -110 -44 -40 -46 -6H40C38 -40 28 -90 24 -120C40 -130 46 -160 30 -190C14 -210 -10 -214 -24 -206Z" fill={gown} />
      <path d="M-34 -40C-10 -30 10 -32 36 -44" stroke="#00000018" strokeWidth="2" fill="none" />
      <path d="M-20 -240C-26 -220 -26 -206 -22 -190H8C12 -206 10 -226 4 -240Z" fill={skin} />
      <path d="M-22 -200C-6 -196 6 -196 10 -202L12 -190H-24Z" fill={gown} />
      {/* the bump, and her hands resting on it */}
      <ellipse cx="18" cy="-140" rx="34" ry="38" fill={gown} />
      <path d="M-2 -236C4 -200 10 -176 22 -168" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" /><ellipse cx="28" cy="-166" rx="11" ry="7" fill={skin} />
      <path d="M-10 -232C-12 -190 -4 -140 18 -112" stroke={skin} strokeWidth="9" fill="none" strokeLinecap="round" /><ellipse cx="26" cy="-110" rx="11" ry="7" fill={skin} />
      <rect x="-8" y="-258" width="12" height="20" fill={skin} />
      <ellipse cx="0" cy="-276" rx="18" ry="21" fill={skin} />
      <path d="M17 -280l5 6l-5 2z" fill={skin} />
      <path d="M6 -280q5 3 9 0" stroke="#3a2418" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M10 -264q4 2 7 -1" stroke="#b5484a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <ellipse cx="8" cy="-270" rx="5" ry="3" fill="#ff8f8f" opacity=".45" />
      <path d="M12 -290C10 -304 -10 -310 -22 -298C-30 -280 -30 -250 -36 -210C-40 -190 -30 -170 -26 -160C-22 -180 -20 -200 -16 -220C-14 -240 -10 -256 -6 -270C0 -282 6 -286 12 -290Z" fill={hair} />
      <circle cx="-6" cy="-298" r="4" fill={flower} /><circle cx="0" cy="-300" r="3" fill={flower} /><circle cx="-12" cy="-294" r="3" fill={flower} />
    </T>
  );
}

/** The parents-to-be, front, his arm round her, both hands on her bump. Origin: between their feet. */
export function ParentsToBe({ shirt = '#a8c8e0', saree = '#e8a040', pallu = '#b0305a', hair = '#2a1a12', skinHer = SKINS.wheat, skinHim = SKINS.warm, ...p }: P & { shirt?: string; saree?: string; pallu?: string; hair?: string; skinHer?: string; skinHim?: string }) {
  return (
    <T {...p}>
      {/* him, behind and to the left */}
      <g transform="translate(-36 0)">
        <path d="M-40 -250C-48 -200 -46 -120 -40 0H40C44 -120 46 -200 38 -250Z" fill={shirt} />
        <path d="M0 -250V0" stroke="#00000014" strokeWidth="2" />
        <path d="M-38 -244C-50 -200 -50 -150 -44 -110" stroke={shirt} strokeWidth="16" fill="none" strokeLinecap="round" />
        <rect x="-8" y="-268" width="16" height="20" fill={skinHim} />
        <Face x={0} y={-290} r={22} skin={skinHim} />
        <path d="M-22 -286C-22 -262 -12 -254 0 -254C12 -254 22 -262 22 -286C16 -272 8 -270 0 -270C-8 -270 -16 -272 -22 -286Z" fill={hair} />
        <path d="M-24 -294C-26 -326 24 -330 24 -294C16 -310 -18 -312 -24 -294Z" fill={hair} />
      </g>
      {/* her, in front and to the right */}
      <g transform="translate(30 0)">
        <path d="M-36 0C-44 -60 -40 -110 -30 -150H34C44 -110 46 -60 40 0Z" fill={saree} />
        <ellipse cx="0" cy="-150" rx="36" ry="32" fill={saree} />
        <path d="M-26 -230C-30 -200 -30 -180 -26 -170H26C30 -180 30 -200 26 -230Z" fill={pallu} />
        <path d="M-26 -230C-10 -200 20 -140 40 -40L52 -44C34 -140 8 -206 -14 -236Z" fill={pallu} opacity=".95" />
        <rect x="-7" y="-246" width="14" height="18" fill={skinHer} />
        <path d="M-24 -270C-30 -240 -28 -210 -32 -180L-20 -190C-18 -220 -20 -246 -16 -260ZM20 -270C26 -240 26 -216 22 -196L12 -206C14 -230 14 -250 12 -262Z" fill={hair} />
        <Face x={0} y={-266} r={19} skin={skinHer} bindi="#c81d25" />
        <path d="M-20 -270C-22 -296 22 -298 20 -270C14 -284 -14 -286 -20 -270Z" fill={hair} />
        <circle cx="-19" cy="-258" r="3" fill="#e0b44a" /><circle cx="19" cy="-258" r="3" fill="#e0b44a" />
        <path d="M-26 -224C-40 -196 -30 -166 -8 -156" stroke={skinHer} strokeWidth="9" fill="none" strokeLinecap="round" /><ellipse cx="-4" cy="-154" rx="10" ry="7" fill={skinHer} />
      </g>
      {/* his hand on the bump, his arm round her shoulder */}
      <path d="M-62 -236C-40 -250 0 -252 10 -238" stroke={shirt} strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx="12" cy="-236" r="7" fill={skinHim} />
      <path d="M-70 -160C-50 -140 -20 -136 8 -138" stroke={shirt} strokeWidth="14" fill="none" strokeLinecap="round" /><ellipse cx="14" cy="-138" rx="10" ry="7" fill={skinHim} />
    </T>
  );
}
