/*
 * The photo on the invite (photos.cover) inside a design's frame: a number's
 * shape, a wavy blob, a polaroid, a brush stroke… The family centred the face
 * in a square when they chose it; placePic zooms and moves the photo so that
 * square sits in the frame, near the top (faces look best a little high).
 *
 * With no photo: previews (the editor's phone, the home page, samples) show a
 * soft "your photo here" placeholder; the live invite draws the design's own
 * fallback instead, never an empty frame.
 */
import type { InviteData, PhotoCrop } from '@/lib/types';
import { Kid } from './critters';

export type Pic = { url: string; crop: PhotoCrop };
export const picOf = (invite: InviteData): Pic | null => invite.photos?.cover ?? null;
/** Show the "your photo here" placeholder: a preview without a photo. */
export const wantsPlaceholder = (invite: InviteData, framed: boolean) => !picOf(invite) && (framed || invite.id === 'sample' || invite.id === 'demo');

/**
 * Where to draw a photo so it covers a box (bw×bh) with the chosen face square
 * spanning `fill` of the box's smaller side, its centre at `faceY` of the box's height.
 * The crop is square in pixels, so the photo's width ÷ height is crop.h ÷ crop.w.
 */
export function placePic(c: PhotoCrop, bw: number, bh: number, fill = 0.8, faceY = 0.42) {
  const aspect = c.h / c.w;
  const w = Math.max(bw, bh * aspect, (Math.min(bw, bh) * fill) / c.w), h = w / aspect;
  const cx = (c.x + c.w / 2) * w, cy = (c.y + c.h / 2) * h;
  const x = Math.min(0, Math.max(bw - w, bw / 2 - cx)), y = Math.min(0, Math.max(bh - h, bh * faceY - cy));
  return { x, y, w, h };
}

/** The photo in a box of an SVG, clipped to the box (a nested svg clips to itself). Clip to a shape around it with clipPath. */
export function SvgPic({ pic, x, y, w, h, fill, faceY, gray = false }: { pic: Pic; x: number; y: number; w: number; h: number; fill?: number; faceY?: number; gray?: boolean }) {
  const p = placePic(pic.crop, w, h, fill, faceY);
  return (
    <svg x={x} y={y} width={w} height={h} overflow="hidden">
      <image href={pic.url} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="none" style={gray ? { filter: 'grayscale(1) contrast(1.05)' } : undefined} />
    </svg>
  );
}

/**
 * A soft, photo-like placeholder for previews without a photo: warm light and blurred bokeh, with a smiling
 * cartoon child (kind 'kid', the default) or a few soft blooms (kind 'grown', for grown-ups' looks).
 */
export function SvgPicPlaceholder({ id, x, y, w, h, tint = '#f2d9bd', ink = '#a3825e', label = 'Your photo', kind = 'kid' }: { id: string; x: number; y: number; w: number; h: number; tint?: string; ink?: string; label?: string; kind?: 'kid' | 'grown' }) {
  const cx = x + w / 2, s = Math.min(w, h);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-pl`} cx=".5" cy=".35" r=".8"><stop offset="0" stopColor="#fffaf2" /><stop offset=".6" stopColor={tint} /><stop offset="1" stopColor={ink} stopOpacity=".55" /></radialGradient>
        <filter id={`${id}-bk`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={s * 0.05} /></filter>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-pl)`} />
      <g filter={`url(#${id}-bk)`} opacity=".7">
        {[[0.2, 0.2, 0.12, '#fff'], [0.82, 0.3, 0.16, '#ffe9c8'], [0.15, 0.72, 0.1, '#ffe2cf'], [0.78, 0.78, 0.13, '#fff3e0']].map(([fx, fy, fr, c], i) => <circle key={i} cx={x + w * (fx as number)} cy={y + h * (fy as number)} r={s * (fr as number)} fill={c as string} />)}
      </g>
      {kind === 'kid'
        ? <Kid x={cx} y={y + h * 0.42 + (s * 0.36 * 170) / 104} s={(s * 0.36) / 104} shirt="#fff6e8" />
        : <g opacity=".75">{[[0.3, 0.62, 0.16], [0.62, 0.5, 0.2], [0.5, 0.8, 0.13]].map(([fx, fy, fr], i) => (
            <g key={i} transform={`translate(${x + w * fx} ${y + h * fy}) scale(${(s * fr) / 40})`}>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-22" rx="14" ry="22" fill="#fff" opacity=".8" transform={`rotate(${a})`} />)}<circle r="9" fill={tint} /></g>
          ))}</g>}
      {label && <g transform={`translate(${cx} ${y + h * 0.2})`} opacity=".75">
        <rect x={-s * 0.26} y={-s * 0.055} width={s * 0.52} height={s * 0.11} rx={s * 0.055} fill="#fff" />
        <text y={s * 0.022} textAnchor="middle" fontSize={s * 0.058} fontWeight="600" fill={ink} style={{ fontFamily: 'var(--font-inter), sans-serif' }}>📷 {label}</text>
      </g>}
    </g>
  );
}
