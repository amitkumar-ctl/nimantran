import type { Layout } from './types';

/**
 * Painted designs: an illustrated scene at the top of the invite, with the
 * family's own words below. The video invite leans in on the same picture,
 * then the words come on a panel. The pictures live in the Blob store
 * (scripts/upload-designs.mjs), served by /api/designs.
 */
export type Painting = {
  /** The picture, and its small marked thumbnail. */
  poster: string; thumb: string;
  /** The picture's size in pixels. */
  w: number; h: number;
  /** Where the video invite's camera leans in, as fractions of the picture (the mother-to-be). */
  focus: [number, number];
};

const at = (id: string, w: number, h: number, focus: [number, number]): Painting => ({
  poster: `/api/designs/godh-bharai/${id}.webp`, thumb: `/api/designs/godh-bharai/${id}-s.webp`, w, h, focus,
});

export const PAINTINGS: Partial<Record<Layout, Painting>> = {
  dulaar: at('dulaar', 864, 1152, [0.42, 0.55]),
  roop: at('roop', 864, 1152, [0.5, 0.55]),
  hariyali: at('hariyali', 864, 1152, [0.5, 0.55]),
  chandni: at('chandni', 864, 1152, [0.5, 0.55]),
  komal: at('komal', 864, 1152, [0.5, 0.55]),
  neelam: at('neelam', 864, 1152, [0.5, 0.55]),
  kanchi: at('kanchi', 864, 1152, [0.5, 0.52]),
  jodi: at('jodi', 864, 1152, [0.5, 0.55]),
  ghanti: at('ghanti', 864, 1152, [0.5, 0.52]),
  gulaab: at('gulaab', 864, 1152, [0.5, 0.55]),
  utsav: at('utsav', 1152, 864, [0.42, 0.45]),
  kaanch: at('kaanch', 864, 1152, [0.5, 0.56]),
  sahil: at('sahil', 864, 1152, [0.5, 0.52]),
  saanjh: at('saanjh', 864, 1152, [0.5, 0.56]),
  mehrab: at('mehrab', 864, 1152, [0.5, 0.52]),
  noor: at('noor', 864, 1152, [0.5, 0.52]),
  mallige: at('mallige', 864, 1152, [0.5, 0.5]),
  jashan: at('jashan', 864, 1152, [0.5, 0.5]),
  sitara: at('sitara', 864, 1152, [0.5, 0.48]),
  kutumb: at('kutumb', 864, 1152, [0.5, 0.5]),
  parivaar: at('parivaar', 864, 1152, [0.5, 0.5]),
};

export const paintingOf = (layout: Layout): Painting | undefined => PAINTINGS[layout];
