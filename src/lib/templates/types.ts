import type { LangCode } from './languages';

export type Ornament =
  | 'mandala' | 'leaves' | 'moon' | 'paisley' | 'lotus' | 'monogram' | 'arch' | 'lamp' | 'sun' | 'marigold'
  | 'rings' | 'kalash' | 'hearts';
export type Frame = 'double' | 'corners' | 'arch' | 'kasavu' | 'single' | 'toran';
/** How the couple's names are lettered: flowing script or engraved serif capitals. */
export type NameStyle = 'script' | 'serif';
export type EventSet =
  | 'north' | 'nikah' | 'south' | 'destination'
  | 'sikh' | 'bengali' | 'gujarati' | 'marathi' | 'telugu' | 'assamese' | 'christian' | 'parsi';
/**
 * The overall look. 'classic' = the original centred hero (crest + border);
 * the others are complete layouts of their own (see components/invite/styles).
 */
export type Layout = 'classic' | 'rajwada' | 'bagh' | 'patrika' | 'mehfil' | 'filmy' | 'lifafa' | 'kovil' | 'jaali'
  | 'warli' | 'madhubani' | 'phulkari' | 'chikan' | 'mandap' | 'haveli' | 'pichwai' | 'monogram'
  | 'sheesh' | 'chinar' | 'banarasi' | 'phere' | 'darshan' | 'saath' | 'ishq'
  // Griha Pravesh looks
  | 'dwaar' | 'mangal' | 'aangan'
  // Birthday looks
  | 'gubbare' | 'mithaas' | 'swarna'
  | 'savedate' | 'wisteria' | 'sweethome' | 'genda' | 'vandana' | 'katha' | 'seemant' | 'mamta' | 'hamsafar' | 'tiranga'
  | 'dulaar' | 'roop' | 'hariyali' | 'chandni' | 'komal' | 'neelam' | 'kanchi' | 'jodi' | 'ghanti' | 'gulaab' | 'utsav' | 'kaanch' | 'sahil' | 'saanjh' | 'mehrab' | 'noor' | 'mallige' | 'jashan' | 'sitara' | 'kutumb' | 'parivaar'
  | 'selfie' | 'tortai' | 'pehla' | 'mombatti'
  | 'chapel' | 'confetti' | 'altar' | 'bower' | 'aisle' | 'dehleez' | 'roshni' | 'deepmala' | 'nivas'
  | 'qandeel' | 'angoothi' | 'gulshan' | 'shirini' | 'mubarak' | 'minar' | 'izhaar' | 'aarsi' | 'baori' | 'rangmahal' | 'kinara' | 'saptapadi' | 'sindoor' | 'darbar' | 'dhol' | 'chadar'
  | 'lantern' | 'picado' | 'hanok' | 'habesha' | 'bosphorus' | 'andes' | 'kebaya' | 'santorini' | 'majlis' | 'orchard' | 'steppe' | 'kente' | 'midsummer' | 'aodai' | 'korowai' | 'yuino' | 'gele' | 'tartan' | 'riad'
  | 'kangan' | 'chanda' | 'kumbh' | 'rangoli' | 'jhulna' | 'paalna' | 'mor' | 'kamal' | 'thali' | 'kolam' | 'mehndi' | 'gubbara' | 'padchinh' | 'ghantika' | 'jharokha' | 'phoolmala' | 'peepal' | 'sonera' | 'chhatri' | 'gulabi'
  | 'ank' | 'dino' | 'jungle' | 'akshar' | 'shaam' | 'polaroid' | 'dost' | 'khilone' | 'pari'
  // Godh Bharai looks
  | 'choodi' | 'jhoola' | 'lori'
  // Naamkaran looks
  | 'palna' | 'kadam' | 'katori'
  // Anniversary looks
  | 'tota' | 'jubilee' | 'yaadein'
  // Shradhanjali looks (calm)
  | 'jyoti' | 'pushpanjali' | 'smriti';
export type Category = 'Traditional' | 'Regional' | 'Pastel & modern' | 'Destination';

export type Colors = {
  heroFrom: string; heroVia: string; heroTo: string; // hero gradient
  heroText: string; accent: string;                    // text + ornaments on the hero
  primary: string; heading: string; surface: string;   // buttons, headings, page background
  chip: string;                                        // countdown boxes on the hero
  alt?: string;   // second accent (styled layouts: scroll rods, film strip, flowers…)
  deep?: string;  // darkest detail (palace silhouette, envelope shadow, leaves…)
};

export type TemplateInfo = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  bestFor: string;
  ornament: Ornament;
  frame: Frame;
  nameStyle: NameStyle;
  dark: boolean; // dark hero: light text + glow on names
  colors: Colors;
  /** Which ceremonies a new invite with this design starts with. */
  events: EventSet;
  sample: { partner1: string; partner2: string; blessing: string; city: string; venue: string };
  /** Search keywords (English + common Hindi words). */
  tags: string[];
  featured: boolean;
  layout: Layout;
  /** Language of the design's top line and headings. */
  lang: LangCode;
  /** Wedding tradition, for styled designs (see templates/languages.ts). */
  culture?: string;
  /** Colour family shown in the filters. */
  family?: string;
  /** A look made for another occasion (offered only for it); none = weddings and engagements. */
  occasion?: import('../occasions').LookOccasion;
};

/** Shape of the hand-written featured entries (id/tags/etc. are filled in). */
export type FeaturedInfo = Omit<TemplateInfo, 'id' | 'nameStyle' | 'tags' | 'featured' | 'layout' | 'lang'> & { nameStyle?: NameStyle; tags?: string[] };
