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
  /** Where the video invite's camera leans in, as fractions of the picture (the mother-to-be, the couple). */
  focus: [number, number];
};

const at = (id: string, w: number, h: number, focus: [number, number], group = 'godh-bharai'): Painting => ({
  poster: `/api/designs/${group}/${id}.webp`, thumb: `/api/designs/${group}/${id}-s.webp`, w, h, focus,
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
  // Engagements, from around the world.
  lantern: at('lantern', 864, 1152, [0.5, 0.5], 'engagement'),
  picado: at('picado', 864, 1152, [0.5, 0.5], 'engagement'),
  hanok: at('hanok', 864, 1152, [0.5, 0.5], 'engagement'),
  habesha: at('habesha', 864, 1152, [0.5, 0.5], 'engagement'),
  bosphorus: at('bosphorus', 864, 1152, [0.5, 0.5], 'engagement'),
  andes: at('andes', 864, 1152, [0.5, 0.5], 'engagement'),
  kebaya: at('kebaya', 864, 1152, [0.5, 0.5], 'engagement'),
  santorini: at('santorini', 864, 1152, [0.5, 0.5], 'engagement'),
  majlis: at('majlis', 864, 1152, [0.5, 0.5], 'engagement'),
  orchard: at('orchard', 864, 1152, [0.5, 0.5], 'engagement'),
  steppe: at('steppe', 864, 1152, [0.5, 0.5], 'engagement'),
  kente: at('kente', 864, 1152, [0.5, 0.5], 'engagement'),
  midsummer: at('midsummer', 864, 1152, [0.5, 0.5], 'engagement'),
  aodai: at('aodai', 864, 1152, [0.5, 0.5], 'engagement'),
  korowai: at('korowai', 864, 1152, [0.5, 0.5], 'engagement'),
  yuino: at('yuino', 864, 1152, [0.5, 0.5], 'engagement'),
  gele: at('gele', 864, 1152, [0.5, 0.5], 'engagement'),
  tartan: at('tartan', 864, 1152, [0.5, 0.5], 'engagement'),
  riad: at('riad', 864, 1152, [0.5, 0.5], 'engagement'),
  // Weddings, Muslim and Hindu: wide pictures, shown around the couple.
  qandeel: at('qandeel', 1600, 900, [0.5, 0.5], 'wedding'),
  angoothi: at('angoothi', 1600, 900, [0.5, 0.5], 'wedding'),
  gulshan: at('gulshan', 1600, 900, [0.52, 0.5], 'wedding'),
  shirini: at('shirini', 1600, 900, [0.5, 0.5], 'wedding'),
  mubarak: at('mubarak', 1600, 900, [0.5, 0.5], 'wedding'),
  minar: at('minar', 1600, 900, [0.5, 0.5], 'wedding'),
  izhaar: at('izhaar', 1600, 900, [0.55, 0.5], 'wedding'),
  aarsi: at('aarsi', 1600, 900, [0.5, 0.5], 'wedding'),
  baori: at('baori', 1600, 900, [0.5, 0.5], 'wedding'),
  rangmahal: at('rangmahal', 1600, 900, [0.48, 0.5], 'wedding'),
  kinara: at('kinara', 1600, 900, [0.52, 0.5], 'wedding'),
  saptapadi: at('saptapadi', 1600, 900, [0.46, 0.5], 'wedding'),
  sindoor: at('sindoor', 1600, 900, [0.5, 0.5], 'wedding'),
  darbar: at('darbar', 1600, 900, [0.5, 0.5], 'wedding'),
  dhol: at('dhol', 1600, 900, [0.5, 0.5], 'wedding'),
  chadar: at('chadar', 1600, 900, [0.5, 0.5], 'wedding'),
  chapel: at('chapel', 1600, 900, [0.5, 0.5], 'wedding'),
  confetti: at('confetti', 1600, 900, [0.55, 0.5], 'wedding'),
  altar: at('altar', 1600, 900, [0.48, 0.5], 'wedding'),
  bower: at('bower', 1600, 900, [0.52, 0.5], 'wedding'),
  aisle: at('aisle', 1600, 900, [0.5, 0.5], 'wedding'),
  // Griha pravesh.
  dehleez: at('dehleez', 1536, 1024, [0.3, 0.5], 'griha-pravesh'),
  roshni: at('roshni', 1665, 945, [0.66, 0.5], 'griha-pravesh'),
  deepmala: at('deepmala', 1672, 941, [0.65, 0.5], 'griha-pravesh'),
  nivas: at('nivas', 1536, 1024, [0.7, 0.5], 'griha-pravesh'),
  // Birthdays.
  selfie: at('selfie', 1600, 900, [0.48, 0.5], 'birthday'),
  tortai: at('tortai', 1600, 900, [0.5, 0.5], 'birthday'),
  pehla: at('pehla', 1600, 900, [0.5, 0.5], 'birthday'),
  mombatti: at('mombatti', 1600, 900, [0.5, 0.5], 'birthday'),
};

export const paintingOf = (layout: Layout): Painting | undefined => PAINTINGS[layout];
