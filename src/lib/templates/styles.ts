import { CULTURES, getCulture, getLanguage, type Culture } from './languages';
import { hash } from './generator';
import type { Category, Colors, Layout, NameStyle, Ornament, Frame, TemplateInfo } from './types';
import { occasionLang } from '../occasions';
import { PAINTINGS } from './paintings';

/*
 * Styled designs: eight complete layouts, each drawn its own way (a palace
 * scene, a watercolour garden, a magazine cover, an Art Deco programme, a
 * film poster, a sealed envelope, a temple kolam, a Mughal jaali), offered in
 * every language/tradition that suits it and a few hand-picked colourways.
 *
 * Ids spell out the parts, like generated ones: s-<look>-<tradition>-<colours>
 * (e.g. s-kovil-tamil-leaf), so nothing is stored and ids never go stale.
 */

type StyleLayout = Exclude<Layout, 'classic'>;

export type StylePalette = {
  id: string;
  name: string;
  family: string;
  dark: boolean;
  words: string[];
  colors: Required<Colors>;
};

export type StyleInfo = {
  id: StyleLayout;
  name: string;
  /** One line for cards and the filter. */
  tagline: string;
  description: string;
  category: Category;
  nameStyle: NameStyle;
  bestFor: string;
  words: string[];
  /** Traditions offered in this look ('*' = all). */
  cultures: string[] | '*';
  /** Made for an occasion other than weddings (offered only for that one). */
  occasion?: import('../occasions').LookOccasion;
  palettes: StylePalette[];
};

/*
 * Colour roles: heroFrom/Via/To = hero background, heroText = hero text,
 * accent = names & ornaments, primary = buttons, heading = section headings,
 * surface = page background, chip = countdown boxes, alt = second accent,
 * deep = darkest detail.
 */
const pal = (id: string, name: string, family: string, dark: boolean, words: string[], c: Required<Colors>): StylePalette => ({ id, name, family, dark, words, colors: c });

export const STYLES: StyleInfo[] = [
  {
    id: 'rajwada', name: 'Rajwada', tagline: 'A palace at night, with fireworks',
    description: 'An illustrated palace under a dusk sky, with lit jharokhas, elephants at the gate and fireworks overhead. Names in carved capitals; functions written on parchment scrolls.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Royal, palace and destination weddings',
    words: ['palace', 'rajwada', 'royal', 'night', 'fireworks', 'elephant', 'illustrated', 'scroll', 'mahal'],
    cultures: '*',
    palettes: [
      pal('indigo', 'Indigo Night', 'Purple', true, ['indigo', 'purple', 'night', 'blue'], { heroFrom: '#120f33', heroVia: '#2a1d5c', heroTo: '#6a2f6e', heroText: '#f7ecd2', accent: '#f3c969', primary: '#7a2416', heading: '#6b1d12', surface: '#f6ead0', chip: 'rgba(255,255,255,.08)', alt: '#b07a3a', deep: '#1c0f2e' }),
      pal('maroon', 'Maroon Dusk', 'Red', true, ['maroon', 'red', 'lal', 'dusk'], { heroFrom: '#22060f', heroVia: '#5a1424', heroTo: '#b24a2e', heroText: '#fbeedd', accent: '#f2c66d', primary: '#7a1c22', heading: '#5a1424', surface: '#f8ebd4', chip: 'rgba(255,255,255,.08)', alt: '#a8692f', deep: '#1e060c' }),
      pal('emerald', 'Emerald Night', 'Green', true, ['emerald', 'green', 'hara'], { heroFrom: '#03150f', heroVia: '#0b3b30', heroTo: '#2f6a52', heroText: '#eef6ec', accent: '#e9c46a', primary: '#0b4a3a', heading: '#0b3b30', surface: '#f3ecd6', chip: 'rgba(255,255,255,.08)', alt: '#a8792f', deep: '#03140f' }),
      pal('midnight', 'Midnight Blue', 'Blue & teal', true, ['navy', 'blue', 'neela', 'midnight'], { heroFrom: '#050818', heroVia: '#14214d', heroTo: '#3d5596', heroText: '#eef0f8', accent: '#f0d79a', primary: '#1f3a85', heading: '#14214d', surface: '#f4eedd', chip: 'rgba(255,255,255,.08)', alt: '#a8803f', deep: '#060a1c' }),
      pal('rose', 'Rose Dusk', 'Pink', true, ['pink', 'rose', 'sunset', 'gulabi'], { heroFrom: '#2e1540', heroVia: '#a2406a', heroTo: '#f28a5c', heroText: '#fff3e6', accent: '#ffe3a3', primary: '#a2306a', heading: '#6e1f4a', surface: '#fbeee2', chip: 'rgba(255,255,255,.1)', alt: '#b47a46', deep: '#2a1030' }),
    ],
  },
  {
    id: 'bagh', name: 'Bagh', tagline: 'Watercolour garden, hand-lettered',
    description: 'Soft, hand-painted watercolour flowers on textured paper. Your names are written large in flowing script, like a letter; functions are pinned up like little cards with washi tape.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Day weddings, garden venues and mehndi',
    words: ['watercolour', 'watercolor', 'garden', 'floral', 'flowers', 'bagh', 'painted', 'pastel', 'botanical', 'soft'],
    cultures: '*',
    palettes: [
      pal('blush', 'Blush', 'Pink', false, ['pink', 'blush', 'gulabi', 'rose'], { heroFrom: '#f6d4c8', heroVia: '#dfe8d6', heroTo: '#f3d9cf', heroText: '#4a3a3f', accent: '#7c3a4d', primary: '#7c3a4d', heading: '#7c3a4d', surface: '#fbf8f3', chip: 'rgba(255,255,255,.7)', alt: '#e39aa6', deep: '#93ae90' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green', 'hara', 'mint'], { heroFrom: '#dfe8d6', heroVia: '#eaf0e1', heroTo: '#f3e6d2', heroText: '#33402f', accent: '#3f5a3c', primary: '#3f5a3c', heading: '#3f5a3c', surface: '#f8f9f3', chip: 'rgba(255,255,255,.7)', alt: '#f0b991', deep: '#7fa27a' }),
      pal('lilac', 'Lilac', 'Purple', false, ['lilac', 'lavender', 'purple', 'jamuni'], { heroFrom: '#e7dcf3', heroVia: '#dfe8d6', heroTo: '#f3e3ee', heroText: '#3d3148', accent: '#5a3f7a', primary: '#5a3f7a', heading: '#5a3f7a', surface: '#fbf9fc', chip: 'rgba(255,255,255,.7)', alt: '#b59ddb', deep: '#93ae90' }),
      pal('marigold', 'Marigold', 'Orange & yellow', false, ['yellow', 'marigold', 'genda', 'haldi', 'peela', 'orange'], { heroFrom: '#fbe3b0', heroVia: '#e3ead2', heroTo: '#fde8cf', heroText: '#4a3418', accent: '#9a4a12', primary: '#9a4a12', heading: '#9a4a12', surface: '#fffaf1', chip: 'rgba(255,255,255,.7)', alt: '#f2a43a', deep: '#8fae6a' }),
      pal('sky', 'Powder Blue', 'Blue & teal', false, ['blue', 'sky', 'neela', 'powder blue'], { heroFrom: '#d8e6f3', heroVia: '#e3ece0', heroTo: '#f1e3e8', heroText: '#2c3a4a', accent: '#2f4f73', primary: '#2f4f73', heading: '#2f4f73', surface: '#f8fafc', chip: 'rgba(255,255,255,.7)', alt: '#93b4dc', deep: '#93ae90' }),
    ],
  },
  {
    id: 'patrika', name: 'Patrika', tagline: 'Modern editorial, magazine-cover type',
    description: 'Pure typography, like a fashion magazine cover: towering high-contrast serif names, the city set vertically and a huge date as the hero. Functions read as an elegant agenda with big times.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Modern couples who want “not traditional”',
    words: ['modern', 'editorial', 'magazine', 'typography', 'minimal', 'patrika', 'clean', 'bodoni', 'vogue', 'contemporary'],
    cultures: '*',
    palettes: [
      pal('oxblood', 'Oxblood', 'Red', false, ['red', 'oxblood', 'maroon', 'white'], { heroFrom: '#ffffff', heroVia: '#ffffff', heroTo: '#ffffff', heroText: '#1d1a18', accent: '#5e1224', primary: '#5e1224', heading: '#1d1a18', surface: '#ffffff', chip: '#f4efe9', alt: '#8a7f78', deep: '#1d1a18' }),
      pal('ink', 'Ink & Emerald', 'Green', false, ['green', 'emerald', 'white'], { heroFrom: '#fbfaf6', heroVia: '#fbfaf6', heroTo: '#fbfaf6', heroText: '#14201b', accent: '#0f5b4a', primary: '#0f5b4a', heading: '#14201b', surface: '#fbfaf6', chip: '#eef1ea', alt: '#7a837d', deep: '#14201b' }),
      pal('cobalt', 'Cobalt', 'Blue & teal', false, ['blue', 'cobalt', 'navy', 'white'], { heroFrom: '#f7f8fb', heroVia: '#f7f8fb', heroTo: '#f7f8fb', heroText: '#111a2e', accent: '#1f3a85', primary: '#1f3a85', heading: '#111a2e', surface: '#f7f8fb', chip: '#e9edf6', alt: '#7a8193', deep: '#111a2e' }),
      pal('saffron', 'Saffron', 'Orange & yellow', false, ['orange', 'saffron', 'kesari'], { heroFrom: '#fffaf2', heroVia: '#fffaf2', heroTo: '#fffaf2', heroText: '#2a1a10', accent: '#c4520f', primary: '#b2480c', heading: '#2a1a10', surface: '#fffaf2', chip: '#f7ebda', alt: '#8f7f70', deep: '#2a1a10' }),
      pal('blush', 'Rose Print', 'Pink', false, ['pink', 'blush', 'rose'], { heroFrom: '#fbeeee', heroVia: '#fbeeee', heroTo: '#fbeeee', heroText: '#1d1a18', accent: '#b0304a', primary: '#a32a43', heading: '#1d1a18', surface: '#fdf6f6', chip: '#f6e1e3', alt: '#8f7c7f', deep: '#1d1a18' }),
      pal('noir', 'Noir & Gold', 'Black & grey', true, ['black', 'gold', 'kala', 'luxury', 'noir'], { heroFrom: '#141414', heroVia: '#141414', heroTo: '#141414', heroText: '#f5efe6', accent: '#d4af37', primary: '#8a6d1a', heading: '#141414', surface: '#faf8f4', chip: 'rgba(255,255,255,.06)', alt: '#a69f94', deep: '#000000' }),
    ],
  },
  {
    id: 'mehfil', name: 'Mehfil', tagline: 'Art Deco evening, ticket passes',
    description: 'Great Gatsby meets Bombay Deco: a radiating sunburst, a stepped gold frame and theatrical lettering. Each function is an “entry pass” ticket. Made for sangeet nights, cocktails and receptions.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Sangeet, cocktail and reception nights',
    words: ['art deco', 'deco', 'gatsby', 'mehfil', 'sangeet', 'cocktail', 'reception', 'ticket', 'glamour', 'luxury', 'sunburst'],
    cultures: '*',
    palettes: [
      pal('emerald', 'Emerald & Gold', 'Green', true, ['green', 'emerald', 'gold'], { heroFrom: '#0f2a25', heroVia: '#0f2a25', heroTo: '#0a1f1b', heroText: '#f3e2b3', accent: '#c9a44c', primary: '#0f2a25', heading: '#0f2a25', surface: '#f6f0e1', chip: 'rgba(201,164,76,.12)', alt: '#f3e2b3', deep: '#061512' }),
      pal('onyx', 'Black & Gold', 'Black & grey', true, ['black', 'gold', 'kala', 'onyx', 'luxury'], { heroFrom: '#121212', heroVia: '#121212', heroTo: '#050505', heroText: '#f2e3bd', accent: '#d4af37', primary: '#1c1c1c', heading: '#121212', surface: '#f7f3ea', chip: 'rgba(212,175,55,.12)', alt: '#f2e3bd', deep: '#000000' }),
      pal('navy', 'Navy & Gold', 'Blue & teal', true, ['navy', 'blue', 'gold'], { heroFrom: '#0c1a33', heroVia: '#0c1a33', heroTo: '#081225', heroText: '#efe0bb', accent: '#d6b46a', primary: '#0c1a33', heading: '#0c1a33', surface: '#f4f1e8', chip: 'rgba(214,180,106,.12)', alt: '#efe0bb', deep: '#040a17' }),
      pal('wine', 'Wine & Rose Gold', 'Red', true, ['wine', 'burgundy', 'rose gold', 'red'], { heroFrom: '#2a0a16', heroVia: '#2a0a16', heroTo: '#1c060e', heroText: '#f6dcc8', accent: '#e3b48f', primary: '#4a1226', heading: '#2a0a16', surface: '#faf2ee', chip: 'rgba(227,180,143,.12)', alt: '#f6dcc8', deep: '#12030a' }),
      pal('teal', 'Teal & Champagne', 'Blue & teal', true, ['teal', 'peacock', 'champagne'], { heroFrom: '#062f33', heroVia: '#062f33', heroTo: '#042125', heroText: '#efe2c4', accent: '#e7d3a1', primary: '#06474d', heading: '#062f33', surface: '#f2f5f2', chip: 'rgba(231,211,161,.12)', alt: '#efe2c4', deep: '#021316' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold', 'jamuni'], { heroFrom: '#24102e', heroVia: '#24102e', heroTo: '#170a1e', heroText: '#f3e0bd', accent: '#d9b25c', primary: '#3a1a4a', heading: '#24102e', surface: '#f7f2f6', chip: 'rgba(217,178,92,.12)', alt: '#f3e0bd', deep: '#0e0512' }),
    ],
  },
  {
    id: 'filmy', name: 'Filmy', tagline: 'Bollywood poster: our love story, now showing',
    description: 'A Bollywood film poster: sun-rays, marquee lights, a cheerful illustrated couple and chunky outlined lettering. Functions play out as frames on a film strip. Made for fun-loving couples, sangeet and haldi.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Fun weddings, sangeet and haldi',
    words: ['bollywood', 'filmy', 'film', 'movie', 'poster', 'fun', 'cartoon', 'caricature', 'illustrated', 'couple', 'quirky', 'colourful', 'colorful'],
    cultures: ['hindu', 'rajasthani', 'punjabi', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'muslim', 'nikah', 'jain', 'modern'],
    palettes: [
      pal('pink', 'Hot Pink', 'Pink', true, ['pink', 'rani', 'fuchsia', 'turquoise'], { heroFrom: '#e2267b', heroVia: '#f04a92', heroTo: '#e2267b', heroText: '#ffffff', accent: '#ffe066', primary: '#c41c69', heading: '#7a0e3c', surface: '#fff4f8', chip: 'rgba(122,14,60,.35)', alt: '#13b5b1', deep: '#7a0e3c' }),
      pal('tangerine', 'Tangerine', 'Orange & yellow', true, ['orange', 'kesari', 'purple'], { heroFrom: '#f26b1d', heroVia: '#ff8a3d', heroTo: '#f26b1d', heroText: '#ffffff', accent: '#fff06a', primary: '#c24f0d', heading: '#5a2a8a', surface: '#fff7f0', chip: 'rgba(90,30,5,.3)', alt: '#6a3fb5', deep: '#7a2a05' }),
      pal('ruby', 'Ruby', 'Red', true, ['red', 'lal', 'yellow'], { heroFrom: '#d7263d', heroVia: '#ef3e55', heroTo: '#d7263d', heroText: '#ffffff', accent: '#fff3b0', primary: '#b51d32', heading: '#6b0d18', surface: '#fff6f6', chip: 'rgba(107,13,24,.35)', alt: '#f5b700', deep: '#6b0d18' }),
      pal('teal', 'Turquoise', 'Blue & teal', true, ['teal', 'turquoise', 'blue', 'pink'], { heroFrom: '#0e9c9c', heroVia: '#22bdbd', heroTo: '#0e9c9c', heroText: '#ffffff', accent: '#ffe066', primary: '#0b7d7d', heading: '#075c5c', surface: '#f2fbfb', chip: 'rgba(7,92,92,.35)', alt: '#e2267b', deep: '#075c5c' }),
      pal('violet', 'Violet', 'Purple', true, ['purple', 'violet', 'green', 'jamuni'], { heroFrom: '#7b2cbf', heroVia: '#9d4edd', heroTo: '#7b2cbf', heroText: '#ffffff', accent: '#ffe066', primary: '#6a1fae', heading: '#3c096c', surface: '#f8f3fd', chip: 'rgba(60,9,108,.35)', alt: '#2ec27e', deep: '#3c096c' }),
    ],
  },
  {
    id: 'lifafa', name: 'Lifafa', tagline: 'A sealed envelope each guest opens',
    description: 'The invite opens like a real one: a velvet envelope closed with a wax seal of your initials. Guests tap to break the seal and a letterpress card slides out. Send personal links and the envelope is addressed to each family.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Every wedding; the most personal way to invite',
    words: ['envelope', 'lifafa', 'wax seal', 'seal', 'letterpress', 'card', 'personal', 'classic', 'elegant', 'opening', 'animated'],
    cultures: '*',
    palettes: [
      pal('maroon', 'Maroon Velvet', 'Red', false, ['maroon', 'red', 'lal', 'velvet', 'gold'], { heroFrom: '#efe3dc', heroVia: '#e6d3c9', heroTo: '#d9c4b8', heroText: '#4a1621', accent: '#5b1a28', primary: '#5b1a28', heading: '#5b1a28', surface: '#f6eee9', chip: 'rgba(91,26,40,.06)', alt: '#c9a04c', deep: '#7a1e33' }),
      pal('emerald', 'Emerald Velvet', 'Green', false, ['green', 'emerald', 'gold'], { heroFrom: '#e6eee8', heroVia: '#d9e4dc', heroTo: '#c9d8cd', heroText: '#12352a', accent: '#145a45', primary: '#145a45', heading: '#145a45', surface: '#f1f5f1', chip: 'rgba(20,90,69,.06)', alt: '#d4b062', deep: '#145a45' }),
      pal('navy', 'Navy Velvet', 'Blue & teal', false, ['navy', 'blue', 'neela', 'gold'], { heroFrom: '#e5e9f1', heroVia: '#d6dde9', heroTo: '#c8d0de', heroText: '#17244a', accent: '#1f3466', primary: '#1f3466', heading: '#1f3466', surface: '#f1f3f8', chip: 'rgba(31,52,102,.06)', alt: '#d8b866', deep: '#1f3466' }),
      pal('blush', 'Blush & Pearl', 'Pink', false, ['pink', 'blush', 'pastel', 'gulabi'], { heroFrom: '#f8ecea', heroVia: '#f1dedb', heroTo: '#ecd2cf', heroText: '#5a2a33', accent: '#9a4456', primary: '#9a4456', heading: '#9a4456', surface: '#fcf5f4', chip: 'rgba(154,68,86,.06)', alt: '#caa25a', deep: '#cf7d8a' }),
      pal('saffron', 'Saffron & Red Wax', 'Orange & yellow', false, ['orange', 'saffron', 'kesari', 'red'], { heroFrom: '#f8ecda', heroVia: '#f2dfc2', heroTo: '#ecd3b0', heroText: '#4a2410', accent: '#8a3a10', primary: '#a8460f', heading: '#8a3a10', surface: '#fcf5ea', chip: 'rgba(138,58,16,.06)', alt: '#a3172b', deep: '#d2691e' }),
      pal('kraft', 'Kraft & Red Wax', 'Ivory & gold', false, ['kraft', 'brown', 'rustic', 'ivory', 'beige'], { heroFrom: '#f1ece2', heroVia: '#e7dece', heroTo: '#ddd2bf', heroText: '#3e3122', accent: '#5a4128', primary: '#7a5634', heading: '#5a4128', surface: '#f8f5ef', chip: 'rgba(90,65,40,.06)', alt: '#a3172b', deep: '#b39570' }),
    ],
  },
  {
    id: 'kovil', name: 'Kovil', tagline: 'Temple gopuram, kolam and kasavu',
    description: 'A golden temple gopuram and brass lamps inside a white rice-flour kolam border, with a kasavu saree band at the foot. Functions are a timeline of temple bells, the muhurtham highlighted.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Tamil, Telugu, Kannada and Kerala temple weddings',
    words: ['temple', 'kovil', 'gopuram', 'kolam', 'rangoli', 'kasavu', 'south indian', 'lamp', 'deepam', 'banana leaf', 'muhurtham', 'traditional'],
    cultures: ['tamil', 'telugu', 'kannada', 'malayali', 'southern'],
    palettes: [
      pal('leaf', 'Banana Leaf', 'Green', true, ['green', 'banana leaf', 'hara'], { heroFrom: '#24572f', heroVia: '#1f4d2b', heroTo: '#173d21', heroText: '#fbf3df', accent: '#f2c14e', primary: '#1f4d2b', heading: '#1f4d2b', surface: '#fbf3df', chip: 'rgba(0,0,0,.18)', alt: '#b3261e', deep: '#e0a52a' }),
      pal('kumkum', 'Kumkum Red', 'Red', true, ['red', 'kumkum', 'maroon', 'lal'], { heroFrom: '#7c1420', heroVia: '#6e0f1a', heroTo: '#520a13', heroText: '#fdf1dc', accent: '#f2c14e', primary: '#6e0f1a', heading: '#6e0f1a', surface: '#fcf3e3', chip: 'rgba(0,0,0,.2)', alt: '#1f6b3a', deep: '#e0a52a' }),
      pal('peacock', 'Peacock Blue', 'Blue & teal', true, ['blue', 'peacock', 'teal', 'mor'], { heroFrom: '#0e5a63', heroVia: '#0b4f57', heroTo: '#073a40', heroText: '#f3f8f2', accent: '#f2c14e', primary: '#0b4f57', heading: '#0b4f57', surface: '#f8f5e8', chip: 'rgba(0,0,0,.2)', alt: '#b3261e', deep: '#e0a52a' }),
      pal('granite', 'Temple Granite', 'Black & grey', true, ['black', 'granite', 'stone', 'gold'], { heroFrom: '#2a221d', heroVia: '#1f1915', heroTo: '#15110e', heroText: '#f8efdc', accent: '#e8b84a', primary: '#2a221d', heading: '#2a221d', surface: '#f8f2e6', chip: 'rgba(255,255,255,.06)', alt: '#b3261e', deep: '#d9a43a' }),
      pal('turmeric', 'Turmeric', 'Orange & yellow', true, ['yellow', 'turmeric', 'manjal', 'haldi', 'mustard'], { heroFrom: '#c1820f', heroVia: '#b0740c', heroTo: '#8f5c08', heroText: '#fffaf0', accent: '#fff1c1', primary: '#8f5c08', heading: '#7a4a05', surface: '#fff9ec', chip: 'rgba(0,0,0,.16)', alt: '#9a1b1b', deep: '#fde4a6' }),
    ],
  },
  {
    id: 'jaali', name: 'Jaali', tagline: 'Mughal arch and carved lattice',
    description: 'A tall Mughal arch filled with a carved jaali lattice frames your names, with a crescent and star above. Functions sit in arched niches, the nikah highlighted.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Nikah, walima and Mughal-inspired weddings',
    words: ['jaali', 'jali', 'lattice', 'mughal', 'arch', 'nikah', 'walima', 'islamic', 'crescent', 'moon', 'chand'],
    cultures: ['muslim', 'nikah'],
    palettes: [
      pal('emerald', 'Emerald Stone', 'Green', false, ['green', 'emerald', 'stone', 'gold'], { heroFrom: '#eef2ec', heroVia: '#eef2ec', heroTo: '#e4ebe2', heroText: '#12392f', accent: '#0f5b4a', primary: '#0f5b4a', heading: '#0f5b4a', surface: '#eef2ec', chip: 'rgba(15,91,74,.06)', alt: '#b8963e', deep: '#0f5b4a' }),
      pal('lapis', 'Lapis & Ivory', 'Blue & teal', false, ['blue', 'lapis', 'ivory', 'royal blue'], { heroFrom: '#f4f1e8', heroVia: '#f4f1e8', heroTo: '#ebe6d8', heroText: '#17244a', accent: '#1f3a85', primary: '#1f3a85', heading: '#1f3a85', surface: '#f4f1e8', chip: 'rgba(31,58,133,.06)', alt: '#b8963e', deep: '#1f3a85' }),
      pal('gulabi', 'Gulabi Pink', 'Pink', false, ['pink', 'gulabi', 'rose', 'hyderabadi'], { heroFrom: '#fbf0f1', heroVia: '#fbf0f1', heroTo: '#f5e2e5', heroText: '#4a1a2a', accent: '#9c2f55', primary: '#9c2f55', heading: '#9c2f55', surface: '#fbf0f1', chip: 'rgba(156,47,85,.06)', alt: '#b8963e', deep: '#9c2f55' }),
      pal('teal', 'Firozi Teal', 'Blue & teal', false, ['teal', 'firozi', 'turquoise'], { heroFrom: '#edf5f4', heroVia: '#edf5f4', heroTo: '#dfecea', heroText: '#0d3434', accent: '#0d6b6b', primary: '#0d6b6b', heading: '#0d6b6b', surface: '#edf5f4', chip: 'rgba(13,107,107,.06)', alt: '#b8963e', deep: '#0d6b6b' }),
      pal('maroon', 'Maroon & Sandstone', 'Red', false, ['maroon', 'red', 'sandstone'], { heroFrom: '#f8efe6', heroVia: '#f8efe6', heroTo: '#efe1d3', heroText: '#3e0f1c', accent: '#7a1730', primary: '#7a1730', heading: '#7a1730', surface: '#f8efe6', chip: 'rgba(122,23,48,.06)', alt: '#b8963e', deep: '#7a1730' }),
      pal('night', 'Emerald Night', 'Green', true, ['green', 'night', 'dark', 'gold'], { heroFrom: '#0b2a24', heroVia: '#0b2a24', heroTo: '#071d19', heroText: '#f4ecd8', accent: '#e6cd85', primary: '#0b4a3e', heading: '#0b3b32', surface: '#f2f0e8', chip: 'rgba(230,205,133,.1)', alt: '#d8bd72', deep: '#e6cd85' }),
    ],
  },
  {
    id: 'warli', name: 'Warli', tagline: 'Tribal line art: a dance ring and a baraat',
    description: 'White Warli line art on a mud-plastered wall: a ring of tarpa dancers holding hands around your names, and a baraat procession with the groom on a horse, drummers and family walking under the sun.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Haldi, mehndi and village or farmhouse weddings',
    words: ['warli', 'tribal', 'folk', 'art', 'maharashtra', 'line art', 'mud', 'baraat', 'dance', 'terracotta', 'illustrated'],
    cultures: '*',
    palettes: [
      pal('terracotta', 'Terracotta', 'Orange & yellow', true, ['terracotta', 'mud', 'brown', 'orange', 'geru'], { heroFrom: '#7a3218', heroVia: '#a4502e', heroTo: '#c4744c', heroText: '#fbf3e8', accent: '#fbf3e8', primary: '#7a3218', heading: '#7a3218', surface: '#f6ebdd', chip: 'rgba(255,255,255,.12)', alt: '#f2c46b', deep: '#4a1d0e' }),
      pal('mud', 'Gobar Mud', 'Black & grey', true, ['mud', 'brown', 'earth', 'gobar'], { heroFrom: '#4a3424', heroVia: '#6e5238', heroTo: '#8c6c4c', heroText: '#f6efe4', accent: '#f6efe4', primary: '#5a3f2a', heading: '#5a3f2a', surface: '#f3ece1', chip: 'rgba(255,255,255,.12)', alt: '#e8c27a', deep: '#2e2016' }),
      pal('indigo', 'Indigo', 'Blue & teal', true, ['indigo', 'blue', 'neela', 'night'], { heroFrom: '#151d3f', heroVia: '#22306a', heroTo: '#33468f', heroText: '#f3f1ea', accent: '#f3f1ea', primary: '#22306a', heading: '#22306a', surface: '#eef0f6', chip: 'rgba(255,255,255,.12)', alt: '#f0c35a', deep: '#0d1228' }),
      pal('leaf', 'Leaf Green', 'Green', true, ['green', 'leaf', 'hara', 'forest'], { heroFrom: '#1e3320', heroVia: '#2f4f30', heroTo: '#44704a', heroText: '#f4f1e6', accent: '#f4f1e6', primary: '#2f4f30', heading: '#2f4f30', surface: '#eef2ea', chip: 'rgba(255,255,255,.12)', alt: '#e9b949', deep: '#132014' }),
      pal('haldi', 'Haldi Yellow', 'Orange & yellow', false, ['yellow', 'haldi', 'turmeric', 'peela'], { heroFrom: '#c98a1c', heroVia: '#e3a93a', heroTo: '#f2c862', heroText: '#3a2210', accent: '#3a2210', primary: '#7a3d10', heading: '#7a3d10', surface: '#fbf3e2', chip: 'rgba(58,34,16,.08)', alt: '#b23a1c', deep: '#3a2210' }),
    ],
  },
  {
    id: 'madhubani', name: 'Madhubani', tagline: 'Mithila painting: lotus and the fish pair',
    description: 'A Madhubani (Mithila) painting in double black outlines and bright flat colour: a full lotus over your names, a border of painted petals, and the pair of fish, the Mithila symbol of a happy marriage, curving round a lotus.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Bihari, Maithili and Bhojpuri weddings, and anyone who loves folk art',
    words: ['madhubani', 'mithila', 'folk', 'painting', 'bihar', 'maithili', 'fish', 'lotus', 'art', 'bright', 'illustrated'],
    cultures: '*',
    palettes: [
      pal('classic', 'Mithila Classic', 'Ivory & gold', false, ['cream', 'red', 'yellow', 'bright', 'classic'], { heroFrom: '#efd9ad', heroVia: '#f6e8c8', heroTo: '#f0dcb2', heroText: '#1d1410', accent: '#c0262d', primary: '#9b1c22', heading: '#9b1c22', surface: '#fbf3e1', chip: 'rgba(29,20,16,.06)', alt: '#f2b705', deep: '#1d1410' }),
      pal('bharni', 'Bharni Pink', 'Pink', false, ['pink', 'rani', 'bright', 'orange'], { heroFrom: '#fbd3e1', heroVia: '#fde6ee', heroTo: '#fbd9e4', heroText: '#20121a', accent: '#d6246e', primary: '#a3124f', heading: '#a3124f', surface: '#fff4f8', chip: 'rgba(32,18,26,.06)', alt: '#f7931e', deep: '#20121a' }),
      pal('indigo', 'Indigo Night', 'Blue & teal', true, ['indigo', 'blue', 'neela', 'night', 'dark'], { heroFrom: '#16204a', heroVia: '#1f2b5c', heroTo: '#2a3a74', heroText: '#f6e8c8', accent: '#e94e3d', primary: '#2a3a74', heading: '#1f2b5c', surface: '#f3efe4', chip: 'rgba(246,232,200,.1)', alt: '#f2b705', deep: '#f6e8c8' }),
      pal('kachni', 'Kachni Red & Black', 'Red', false, ['red', 'black', 'line art', 'kachni', 'minimal'], { heroFrom: '#f2e8d4', heroVia: '#f8f0e0', heroTo: '#efe3cc', heroText: '#1d1410', accent: '#9e1b1f', primary: '#9e1b1f', heading: '#9e1b1f', surface: '#fbf6ec', chip: 'rgba(29,20,16,.06)', alt: '#f8f0e0', deep: '#1d1410' }),
      pal('green', 'Mehendi Green', 'Green', false, ['green', 'mehendi', 'hara'], { heroFrom: '#dfe9cc', heroVia: '#e9f0da', heroTo: '#dce7c6', heroText: '#17200f', accent: '#2f7d3a', primary: '#2f6a2f', heading: '#2f6a2f', surface: '#f5f8ee', chip: 'rgba(23,32,15,.06)', alt: '#e8a317', deep: '#17200f' }),
    ],
  },
  {
    id: 'phulkari', name: 'Phulkari', tagline: 'Punjabi embroidery, stitched edge to edge',
    description: 'A Punjabi bagh phulkari: khaddar cloth covered in satin-stitched geometric flowers, with your names on a plain panel framed by running stitch and a row of stitched triangles.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Punjabi and Sikh weddings, sangeet and jaggo nights',
    words: ['phulkari', 'punjabi', 'embroidery', 'bagh', 'dupatta', 'geometric', 'thread', 'sikh', 'bright', 'textile'],
    cultures: '*',
    palettes: [
      pal('lal', 'Lal Khaddar', 'Red', true, ['red', 'lal', 'gold', 'traditional'], { heroFrom: '#6e0f19', heroVia: '#8e1622', heroTo: '#a52331', heroText: '#fde9c0', accent: '#f2b632', primary: '#8e1622', heading: '#8e1622', surface: '#fbf1e3', chip: 'rgba(253,233,192,.1)', alt: '#e8621c', deep: '#3a0509' }),
      pal('rani', 'Rani Pink', 'Pink', true, ['pink', 'rani', 'magenta', 'bright'], { heroFrom: '#8e0f3f', heroVia: '#b0154f', heroTo: '#c42762', heroText: '#fff0cf', accent: '#ffc93c', primary: '#a3124f', heading: '#a3124f', surface: '#fff3f6', chip: 'rgba(255,240,207,.1)', alt: '#ff8a1c', deep: '#4a0620' }),
      pal('mehendi', 'Mehendi Green', 'Green', true, ['green', 'mehendi', 'hara'], { heroFrom: '#22371a', heroVia: '#2f4a1f', heroTo: '#3d5c29', heroText: '#fbedc4', accent: '#f2c230', primary: '#2f4a1f', heading: '#2f4a1f', surface: '#f4f6ec', chip: 'rgba(251,237,196,.1)', alt: '#e8621c', deep: '#0f1a0a' }),
      pal('navy', 'Navy Multicolour', 'Blue & teal', true, ['navy', 'blue', 'multicolour', 'colourful'], { heroFrom: '#121838', heroVia: '#1b2350', heroTo: '#263066', heroText: '#fdeccb', accent: '#f2a52c', primary: '#1b2350', heading: '#1b2350', surface: '#f1f2f8', chip: 'rgba(253,236,203,.1)', alt: '#e8417a', deep: '#070a1c' }),
      pal('mustard', 'Mustard & Magenta', 'Orange & yellow', false, ['yellow', 'mustard', 'sarson', 'haldi', 'peela'], { heroFrom: '#e2a320', heroVia: '#efb933', heroTo: '#f5c94e', heroText: '#3a0c22', accent: '#9e1b4f', primary: '#9e1b4f', heading: '#9e1b4f', surface: '#fff8e6', chip: 'rgba(58,12,34,.08)', alt: '#1f5d8c', deep: '#3a0c22' }),
    ],
  },
  {
    id: 'chikan', name: 'Chikankari', tagline: 'Lucknowi white threadwork on muslin',
    description: 'Lucknowi chikankari: white running stitch, shadow work and french knots on soft pastel muslin. An oval medallion of little flowers holds your names in flowing script, with paisleys curling in the corners.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Nikah, day weddings and elegant small gatherings',
    words: ['chikankari', 'chikan', 'lucknowi', 'lucknow', 'embroidery', 'white', 'pastel', 'elegant', 'paisley', 'muslin', 'soft', 'thread'],
    cultures: '*',
    palettes: [
      pal('powder', 'Powder Blue', 'Blue & teal', false, ['blue', 'powder blue', 'sky', 'pastel'], { heroFrom: '#cfdeec', heroVia: '#dbe7f1', heroTo: '#e8f0f7', heroText: '#2d4a63', accent: '#ffffff', primary: '#2d4a63', heading: '#2d4a63', surface: '#f2f6fa', chip: 'rgba(255,255,255,.55)', alt: '#9fbad3', deep: '#2d4a63' }),
      pal('mint', 'Mint', 'Green', false, ['mint', 'green', 'pastel', 'sage'], { heroFrom: '#cfe7dc', heroVia: '#dcefe6', heroTo: '#e9f5ef', heroText: '#2c5446', accent: '#ffffff', primary: '#2c5446', heading: '#2c5446', surface: '#f1f8f4', chip: 'rgba(255,255,255,.55)', alt: '#9ccab5', deep: '#2c5446' }),
      pal('blush', 'Blush', 'Pink', false, ['pink', 'blush', 'pastel', 'rose', 'gulabi'], { heroFrom: '#f1d3d7', heroVia: '#f6dfe1', heroTo: '#faeaec', heroText: '#6b2f3b', accent: '#ffffff', primary: '#8a3a4a', heading: '#7a2f3f', surface: '#fcf3f4', chip: 'rgba(255,255,255,.55)', alt: '#e2aab3', deep: '#6b2f3b' }),
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'white', 'cream', 'minimal'], { heroFrom: '#ebe2d2', heroVia: '#f3ece0', heroTo: '#f8f3ea', heroText: '#5a4a3a', accent: '#ffffff', primary: '#6b5236', heading: '#5a4a3a', surface: '#faf7f1', chip: 'rgba(255,255,255,.6)', alt: '#d8c7a8', deep: '#5a4a3a' }),
      pal('lilac', 'Lilac', 'Purple', false, ['lilac', 'lavender', 'purple', 'pastel'], { heroFrom: '#ddd3ee', heroVia: '#e6def2', heroTo: '#f0ebf8', heroText: '#4a3a66', accent: '#ffffff', primary: '#5a4680', heading: '#4a3a66', surface: '#f7f4fb', chip: 'rgba(255,255,255,.55)', alt: '#b8a6d8', deep: '#4a3a66' }),
      pal('navy', 'Navy Night', 'Blue & teal', true, ['navy', 'blue', 'night', 'dark'], { heroFrom: '#16223c', heroVia: '#1d2b4a', heroTo: '#26375c', heroText: '#f3efe6', accent: '#f3efe6', primary: '#1d2b4a', heading: '#1d2b4a', surface: '#eef0f5', chip: 'rgba(243,239,230,.08)', alt: '#8fa3c7', deep: '#0d1424' }),
    ],
  },
  {
    id: 'phere', name: 'Saat Phere', tagline: 'The couple walking to the sacred fire, under jasmine',
    description: 'An illustrated wedding: under a soft cream arch hung with jasmine strands and pink lotus buds, between banana leaves, the two of you walk hand in hand toward the sacred fire. A line-drawn Ganesha above your names, and the date set like a printed card.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Pheras, South Indian and traditional Hindu weddings',
    words: ['pheras', 'saat phere', 'agni', 'havan', 'jasmine', 'mogra', 'lotus', 'banana leaves', 'couple', 'illustrated', 'cartoon', 'ganesha', 'arch', 'cream', 'pastel'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Gold', 'Ivory & gold', false, ['ivory', 'cream', 'gold', 'white'], { heroFrom: '#f6f1e2', heroVia: '#ece4cc', heroTo: '#f2b8a0', heroText: '#2a2a2a', accent: '#b08a2e', primary: '#a3232e', heading: '#5a3410', surface: '#fffdf6', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#3a2410' }),
      pal('gulabi', 'Lotus Pink', 'Pink', false, ['pink', 'lotus', 'blush'], { heroFrom: '#fbeef0', heroVia: '#f2dce0', heroTo: '#e88aa0', heroText: '#2a2a2a', accent: '#b08a2e', primary: '#9a1a3a', heading: '#5a1a2a', surface: '#fffafa', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#3a0a18' }),
      pal('pista', 'Mint', 'Green', false, ['mint', 'green', 'pista'], { heroFrom: '#eef6f0', heroVia: '#dcebe0', heroTo: '#f2b8a0', heroText: '#2a2a2a', accent: '#a8862b', primary: '#1f6a4a', heading: '#1e3a2a', surface: '#fbfefb', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#10241a' }),
      pal('genda', 'Marigold', 'Orange & yellow', false, ['marigold', 'orange', 'yellow', 'genda'], { heroFrom: '#fdf3dc', heroVia: '#f6e0b0', heroTo: '#e8541a', heroText: '#2a2a2a', accent: '#b0781e', primary: '#a8321e', heading: '#5a2a0a', surface: '#fffbf0', chip: 'rgba(42,42,42,.06)', alt: '#f2b51a', deep: '#3a1a06' }),
    ],
  },
  {
    id: 'darshan', name: 'Mandap Darshan', tagline: 'The two of you walking to the mandap, among white roses',
    description: 'An illustrated wedding: the two of you walk hand in hand up a red carpet to a golden mandap, seen from behind, with white roses in the corners, brass lanterns, banana leaves and a line-drawn Ganesha above your names.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Hindu weddings and engagements',
    words: ['mandap', 'couple', 'illustrated', 'cartoon', 'walking', 'red carpet', 'white roses', 'lanterns', 'banana leaves', 'ganesha', 'cream', 'pheras'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Maroon', 'Ivory & gold', false, ['ivory', 'cream', 'maroon', 'white roses'], { heroFrom: '#fbf6ea', heroVia: '#f0e4c8', heroTo: '#d9645a', heroText: '#2a2a2a', accent: '#a8321e', primary: '#9a2a2a', heading: '#7a2a1a', surface: '#fbf7ee', chip: 'rgba(42,42,42,.06)', alt: '#e88a7e', deep: '#3a1a10' }),
      pal('gulabi', 'Blush & Rose', 'Pink', false, ['pink', 'blush', 'rose'], { heroFrom: '#fdf4f4', heroVia: '#f6dede', heroTo: '#e07a8a', heroText: '#2a2a2a', accent: '#a83a5a', primary: '#8a1a3a', heading: '#6a1a2a', surface: '#fffafa', chip: 'rgba(42,42,42,.06)', alt: '#f2a8b4', deep: '#3a0a18' }),
      pal('sona', 'Gold & Red', 'Red', false, ['gold', 'red', 'classic'], { heroFrom: '#fdf6e4', heroVia: '#f4e2b0', heroTo: '#c8384a', heroText: '#2a2a2a', accent: '#9a6a14', primary: '#a3232e', heading: '#5a3410', surface: '#fffbf0', chip: 'rgba(42,42,42,.06)', alt: '#e8a040', deep: '#3a2006' }),
      pal('pista', 'Sage & Peach', 'Green', false, ['sage', 'green', 'peach'], { heroFrom: '#f4f8f2', heroVia: '#dfeadc', heroTo: '#f2a890', heroText: '#2a2a2a', accent: '#6a5a2a', primary: '#2f6a4a', heading: '#2a4a34', surface: '#fbfdfa', chip: 'rgba(42,42,42,.06)', alt: '#f6c4a8', deep: '#14301f' }),
    ],
  },
  {
    id: 'saath', name: 'Saath', tagline: 'A couple hand in hand under a soft sky',
    description: 'A modern illustrated wedding: the two of you stand hand in hand, she with a rose bouquet, under a soft sky that fades into sand, hearts rising between you, your words in flowing script beside you.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Modern and destination weddings, save the dates',
    words: ['modern', 'couple', 'illustrated', 'cartoon', 'save the date', 'sky', 'hearts', 'western', 'minimal', 'beach'],
    cultures: '*',
    palettes: [
      pal('aasmaan', 'Sky & Sand', 'Blue & teal', false, ['sky', 'blue', 'sand', 'beach'], { heroFrom: '#cfe0f2', heroVia: '#7ea8d8', heroTo: '#f6d9a8', heroText: '#2a2a2a', accent: '#e0645a', primary: '#1f3a6a', heading: '#2a2a2a', surface: '#eef4f8', chip: 'rgba(42,42,42,.06)', alt: '#f2b84a', deep: '#0f1e3a' }),
      pal('gulabi', 'Rose Dusk', 'Pink', false, ['pink', 'dusk', 'rose'], { heroFrom: '#f6d6e0', heroVia: '#e8a8c0', heroTo: '#fbe0c8', heroText: '#2a2a2a', accent: '#c8384a', primary: '#5a1a3a', heading: '#2a1a20', surface: '#fdf2f4', chip: 'rgba(42,42,42,.06)', alt: '#f2a0b4', deep: '#2a0a18' }),
      pal('lavender', 'Lavender Haze', 'Purple', false, ['lavender', 'purple', 'lilac'], { heroFrom: '#e6def6', heroVia: '#b8a8e0', heroTo: '#f6e0f0', heroText: '#2a2a2a', accent: '#8a4ad0', primary: '#3a2a6a', heading: '#221a2e', surface: '#f6f2fc', chip: 'rgba(42,42,42,.06)', alt: '#e0b8f0', deep: '#1a1040' }),
      pal('shaam', 'Golden Hour', 'Orange & yellow', false, ['golden hour', 'sunset', 'orange'], { heroFrom: '#fbd9a8', heroVia: '#f4a868', heroTo: '#fdeacc', heroText: '#2a2a2a', accent: '#c8503a', primary: '#3a2a4a', heading: '#2a1a14', surface: '#fff4e4', chip: 'rgba(42,42,42,.06)', alt: '#f2c84a', deep: '#2a1006' }),
    ],
  },
  {
    id: 'ishq', name: 'Ishq', tagline: 'A couple embracing under fairy lights',
    description: 'Soft and romantic: the two of you seen from behind, arms round each other, under glowing fairy lights, a great faint ampersand behind your names, the words set to one side like a letter.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Modern, Christian and court weddings',
    words: ['romantic', 'couple', 'illustrated', 'fairy lights', 'embrace', 'modern', 'christian', 'church', 'gown', 'minimal', 'pastel'],
    cultures: '*',
    palettes: [
      pal('sona', 'Champagne', 'Ivory & gold', false, ['champagne', 'gold', 'ivory'], { heroFrom: '#f4e2b0', heroVia: '#dceaf6', heroTo: '#ecd8a8', heroText: '#2a2a2a', accent: '#c8a85a', primary: '#2a2a2a', heading: '#2a2a2a', surface: '#f6f2ea', chip: 'rgba(42,42,42,.06)', alt: '#e8dcc8', deep: '#1a1a1a' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#f6dce0', heroVia: '#f6eaf0', heroTo: '#f2cfd8', heroText: '#2a2a2a', accent: '#d0909a', primary: '#5a2a34', heading: '#3a1a22', surface: '#fcf4f6', chip: 'rgba(42,42,42,.06)', alt: '#efe0d8', deep: '#2a1018' }),
      pal('neela', 'Dusk Blue', 'Blue & teal', false, ['blue', 'dusk', 'navy'], { heroFrom: '#dce6f6', heroVia: '#e8eef8', heroTo: '#c8d8ee', heroText: '#2a2a2a', accent: '#8aa8d0', primary: '#1f3a6a', heading: '#1a2a4a', surface: '#f2f6fc', chip: 'rgba(42,42,42,.06)', alt: '#cfd8e8', deep: '#0f1e3a' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green'], { heroFrom: '#e2ecdf', heroVia: '#f2f6f0', heroTo: '#d4e2cf', heroText: '#2a2a2a', accent: '#9ab08a', primary: '#2a3a2a', heading: '#1e2a1e', surface: '#f6f9f4', chip: 'rgba(42,42,42,.06)', alt: '#e6e0d0', deep: '#141e14' }),
    ],
  },
  {
    id: 'mandap', name: 'Mandap', tagline: 'Under the mandap, with marigolds and the sacred fire',
    description: 'An illustrated wedding mandap: a tiered roof with kalash, a mango-leaf toran, marigold garlands swagged between carved pillars, and the havan fire and diyas on the steps. Your names sit under the canopy, and each function hangs from a little bell.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Pheras, traditional Hindu and Jain weddings',
    words: ['mandap', 'mandapam', 'pheras', 'havan', 'marigold', 'genda', 'kalash', 'diya', 'toran', 'traditional', 'illustrated'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('marigold', 'Marigold Morning', 'Orange & yellow', false, ['marigold', 'genda', 'orange', 'yellow', 'day', 'haldi'], { heroFrom: '#fff6e0', heroVia: '#fde4bd', heroTo: '#f8cf96', heroText: '#5a1a10', accent: '#b3361b', primary: '#a8321a', heading: '#8a2412', surface: '#fff8ec', chip: 'rgba(90,26,16,.07)', alt: '#f29d1f', deep: '#7a2a12' }),
      pal('rani', 'Rani Night', 'Pink', true, ['pink', 'rani', 'night', 'magenta'], { heroFrom: '#24082a', heroVia: '#561050', heroTo: '#94245e', heroText: '#ffeccc', accent: '#ffc94a', primary: '#a3124f', heading: '#7a1046', surface: '#fff3f7', chip: 'rgba(255,236,204,.1)', alt: '#ff7a1a', deep: '#2a0620' }),
      pal('red', 'Sindoor Red', 'Red', true, ['red', 'sindoor', 'lal', 'maroon', 'royal'], { heroFrom: '#2e050c', heroVia: '#5e0d17', heroTo: '#8f1d22', heroText: '#fde9c0', accent: '#f2c66d', primary: '#7a1c22', heading: '#5e0d17', surface: '#fbf1e3', chip: 'rgba(253,233,192,.1)', alt: '#f29d1f', deep: '#1e0307' }),
      pal('mint', 'Mint & Gold', 'Green', false, ['mint', 'green', 'pastel', 'day'], { heroFrom: '#f1f8f2', heroVia: '#dcefe2', heroTo: '#c4e2cd', heroText: '#1f4a36', accent: '#1f6a4a', primary: '#1f6a4a', heading: '#1f5a40', surface: '#f4faf6', chip: 'rgba(31,74,54,.07)', alt: '#f2a72c', deep: '#2f5a44' }),
    ],
  },
  {
    id: 'haveli', name: 'Haveli Darwaza', tagline: 'A carved haveli door that opens',
    description: 'A carved wooden haveli door with brass studs and ring knockers, in an arched doorway under a marigold toran with lanterns either side. The doors swing open to show your names in a lamp-lit courtyard.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Heritage hotels, haveli and destination weddings',
    words: ['haveli', 'door', 'darwaza', 'heritage', 'rajasthan', 'carved', 'wood', 'opening', 'animated', 'brass', 'jodhpur', 'royal'],
    cultures: '*',
    palettes: [
      pal('sandstone', 'Sandstone & Teak', 'Orange & yellow', false, ['sandstone', 'teak', 'wood', 'beige', 'heritage'], { heroFrom: '#e3b77e', heroVia: '#e8c79a', heroTo: '#f8deb0', heroText: '#3e2210', accent: '#d9a84a', primary: '#6b3a1e', heading: '#5a3218', surface: '#fbf5ec', chip: 'rgba(62,34,16,.08)', alt: '#7a4424', deep: '#3e2210' }),
      pal('blue', 'Jodhpur Blue', 'Blue & teal', false, ['blue', 'jodhpur', 'neela', 'indigo', 'blue city'], { heroFrom: '#e2b37a', heroVia: '#5b8fc7', heroTo: '#f8dcae', heroText: '#fdf6ea', accent: '#e6b856', primary: '#2f5a8a', heading: '#2a4a75', surface: '#f2f6fb', chip: 'rgba(42,74,117,.08)', alt: '#7a4424', deep: '#3a2010' }),
      pal('pink', 'Pink City', 'Pink', false, ['pink', 'jaipur', 'pink city', 'gulabi', 'terracotta'], { heroFrom: '#e2a576', heroVia: '#e8a08c', heroTo: '#fbe0bd', heroText: '#4a1a14', accent: '#e9bb5c', primary: '#8a2f2a', heading: '#7a2a24', surface: '#fcf3f0', chip: 'rgba(74,26,20,.08)', alt: '#6b3820', deep: '#3a1a10' }),
      pal('green', 'Ivory & Green Door', 'Green', false, ['green', 'ivory', 'white', 'goa', 'painted door'], { heroFrom: '#e9c68f', heroVia: '#f2ede3', heroTo: '#fde7bf', heroText: '#1f3a2c', accent: '#d9a84a', primary: '#2f6b4f', heading: '#2a5a42', surface: '#f7f9f6', chip: 'rgba(31,58,44,.08)', alt: '#2f6b4f', deep: '#173326' }),
      pal('night', 'Lantern Night', 'Black & grey', true, ['night', 'dark', 'lantern', 'evening'], { heroFrom: '#c98a3a', heroVia: '#241a24', heroTo: '#f4cf8a', heroText: '#f8ecd6', accent: '#e6b856', primary: '#5a3a22', heading: '#3a2418', surface: '#f6f1ea', chip: 'rgba(58,36,24,.08)', alt: '#5a3a22', deep: '#2a170c' }),
    ],
  },
  {
    id: 'pichwai', name: 'Pichwai', tagline: 'Lotus pond and cows, Nathdwara painting',
    description: 'In the style of a Nathdwara pichwai painting: a border of full pink lotuses along the top, a jasmine garland, a gold arch round your names, and a lotus pond where two decorated cows stand facing each other.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Rajasthani, Gujarati and Vaishnav families, and art lovers',
    words: ['pichwai', 'nathdwara', 'lotus', 'kamal', 'cow', 'painting', 'temple', 'rajasthan', 'art', 'illustrated', 'jewel'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'odia', 'jain', 'modern'],
    palettes: [
      pal('green', 'Temple Green', 'Green', true, ['green', 'emerald', 'hara', 'jewel'], { heroFrom: '#0b2a20', heroVia: '#123b2f', heroTo: '#1d5442', heroText: '#fbeedb', accent: '#e9c46a', primary: '#14503c', heading: '#123b2f', surface: '#f2f4ee', chip: 'rgba(251,238,219,.1)', alt: '#e87a9a', deep: '#061710' }),
      pal('indigo', 'Krishna Blue', 'Blue & teal', true, ['blue', 'indigo', 'neela', 'night', 'jewel'], { heroFrom: '#0b1236', heroVia: '#152056', heroTo: '#23357c', heroText: '#f6eedc', accent: '#f0cf78', primary: '#1f3a85', heading: '#152056', surface: '#f1f2f8', chip: 'rgba(246,238,220,.1)', alt: '#ec86a6', deep: '#060a20' }),
      pal('red', 'Vermilion', 'Red', true, ['red', 'vermilion', 'sindoor', 'lal'], { heroFrom: '#4a0a0c', heroVia: '#7a1416', heroTo: '#a52a22', heroText: '#fdeedb', accent: '#f2c66d', primary: '#7a1416', heading: '#6a1214', surface: '#fbf2ea', chip: 'rgba(253,238,219,.1)', alt: '#f7a3b5', deep: '#2a0506' }),
      pal('ivory', 'Ivory Pichwai', 'Ivory & gold', false, ['ivory', 'cream', 'light', 'pastel'], { heroFrom: '#e9dcc0', heroVia: '#f3ead6', heroTo: '#fbf5e8', heroText: '#3a2a18', accent: '#9a6a1e', primary: '#7a4a1a', heading: '#6a4218', surface: '#fbf8f1', chip: 'rgba(58,42,24,.07)', alt: '#e87a9a', deep: '#6a5032' }),
    ],
  },
  {
    id: 'monogram', name: 'Monogram Luxe', tagline: 'Modern letterpress with a foil monogram',
    description: 'A modern letterpress card: fine gold rules on a matte ground, your initials enormous in italic foil and overlapping across a hairline, with everything else small, spaced and quiet.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'City weddings, receptions and minimal couples',
    words: ['monogram', 'initials', 'modern', 'minimal', 'luxe', 'luxury', 'letterpress', 'black', 'gold', 'foil', 'elegant', 'reception', 'cocktail'],
    cultures: '*',
    palettes: [
      pal('noir', 'Noir & Gold', 'Black & grey', true, ['black', 'noir', 'gold', 'dark'], { heroFrom: '#0b0b0b', heroVia: '#121212', heroTo: '#1c1c1c', heroText: '#f3ead6', accent: '#d8b66a', primary: '#1c1c1c', heading: '#1c1c1c', surface: '#f6f3ec', chip: 'rgba(243,234,214,.07)', alt: '#9a7a3a', deep: '#000000' }),
      pal('ivory', 'Ivory & Ink', 'Ivory & gold', false, ['ivory', 'white', 'cream', 'black', 'minimal'], { heroFrom: '#f1ebdf', heroVia: '#f7f2e8', heroTo: '#fbf8f2', heroText: '#1c1a16', accent: '#a5833e', primary: '#1c1a16', heading: '#1c1a16', surface: '#fbf9f4', chip: 'rgba(28,26,22,.06)', alt: '#6e5a2e', deep: '#1c1a16' }),
      pal('emerald', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold', 'dark'], { heroFrom: '#06231b', heroVia: '#0b3326', heroTo: '#124434', heroText: '#f3ead6', accent: '#d8b66a', primary: '#0b3326', heading: '#0b3326', surface: '#f3f5f1', chip: 'rgba(243,234,214,.08)', alt: '#9a7a3a', deep: '#03140f' }),
      pal('navy', 'Navy & Silver', 'Blue & teal', true, ['navy', 'blue', 'silver', 'dark'], { heroFrom: '#0b1426', heroVia: '#111d36', heroTo: '#1a2a4a', heroText: '#eef1f6', accent: '#c9d1de', primary: '#111d36', heading: '#111d36', surface: '#f2f4f8', chip: 'rgba(238,241,246,.08)', alt: '#7d8aa3', deep: '#050a14' }),
      pal('blush', 'Blush & Rose Gold', 'Pink', false, ['blush', 'pink', 'rose gold', 'pastel'], { heroFrom: '#f3dcd6', heroVia: '#f8e7e2', heroTo: '#fcf1ee', heroText: '#4a2a28', accent: '#b5745e', primary: '#7a3f36', heading: '#6a3830', surface: '#fdf7f5', chip: 'rgba(74,42,40,.06)', alt: '#8a5040', deep: '#4a2a28' }),
    ],
  },
  {
    id: 'sheesh', name: 'Sheesh Mahal', tagline: 'A palace hall of mirror work',
    description: 'A Sheesh Mahal: walls of little diamond mirrors that catch the light as a sheen sweeps across them and single mirrors twinkle. Your names sit inside a tall Mughal arch outlined in gold and studded with mirrors; each function has its own mirrored arch.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Palace, Rajasthani and evening weddings, nikah and receptions',
    words: ['sheesh mahal', 'sheesh', 'mirror', 'mirror work', 'palace', 'mughal', 'arch', 'royal', 'glamorous', 'night', 'animated', 'sparkle', 'amer'],
    cultures: '*',
    palettes: [
      pal('teal', 'Peacock Teal', 'Blue & teal', true, ['teal', 'peacock', 'blue', 'green'], { heroFrom: '#071a1d', heroVia: '#0d2a2e', heroTo: '#14393d', heroText: '#f6e7c1', accent: '#d6b464', primary: '#0f4a4f', heading: '#0d3a3e', surface: '#f3f5f2', chip: 'rgba(246,231,193,.08)', alt: '#bcd3d6', deep: '#031012' }),
      pal('plum', 'Royal Plum', 'Purple', true, ['plum', 'purple', 'royal', 'wine'], { heroFrom: '#1a0820', heroVia: '#2b0d2e', heroTo: '#3d1640', heroText: '#f7e8cf', accent: '#e0bd6a', primary: '#5a1a5e', heading: '#3d1640', surface: '#f7f2f6', chip: 'rgba(247,232,207,.08)', alt: '#d9c6dc', deep: '#0d0410' }),
      pal('ruby', 'Ruby Hall', 'Red', true, ['ruby', 'red', 'maroon', 'lal'], { heroFrom: '#24060c', heroVia: '#3a0a12', heroTo: '#561420', heroText: '#fbecd3', accent: '#e6bf68', primary: '#7a1626', heading: '#561420', surface: '#fbf3ef', chip: 'rgba(251,236,211,.08)', alt: '#e8cfc8', deep: '#120306' }),
      pal('noir', 'Black & Silver', 'Black & grey', true, ['black', 'silver', 'noir', 'modern'], { heroFrom: '#080808', heroVia: '#111111', heroTo: '#1c1c1c', heroText: '#f0f0f0', accent: '#cfd6de', primary: '#222222', heading: '#1c1c1c', surface: '#f5f5f4', chip: 'rgba(240,240,240,.08)', alt: '#9aa4ae', deep: '#000000' }),
    ],
  },
  {
    id: 'chinar', name: 'Chinar', tagline: 'Autumn on a Kashmiri lake',
    description: 'An autumn morning on a Kashmiri lake: misty mountains, a bank of chinar trees in their autumn colours, a houseboat and a shikara on still water. Chinar leaves drift down as the water ripples, and your names sit on an arched panel like a papier-mâché lid.',
    category: 'Destination', nameStyle: 'script', bestFor: 'Kashmiri families, autumn and destination weddings',
    words: ['chinar', 'kashmir', 'kashmiri', 'srinagar', 'dal lake', 'houseboat', 'shikara', 'autumn', 'leaves', 'lake', 'mountains', 'destination', 'illustrated', 'animated'],
    cultures: '*',
    palettes: [
      pal('autumn', 'Autumn Gold', 'Orange & yellow', false, ['autumn', 'orange', 'gold', 'fall'], { heroFrom: '#f7c89b', heroVia: '#efd9c2', heroTo: '#5f7680', heroText: '#3a1a0e', accent: '#c2410c', primary: '#8a2a1a', heading: '#7a2410', surface: '#fff8ef', chip: 'rgba(58,26,14,.07)', alt: '#e0901c', deep: '#4a2a24' }),
      pal('rust', 'Chinar Red', 'Red', false, ['red', 'rust', 'chinar', 'maroon'], { heroFrom: '#f4b48c', heroVia: '#f0d4c0', heroTo: '#6a6f80', heroText: '#3a120a', accent: '#a8261a', primary: '#7a1a12', heading: '#6a1a10', surface: '#fff6f0', chip: 'rgba(58,18,10,.07)', alt: '#d9661c', deep: '#3a1e1e' }),
      pal('dawn', 'Misty Dawn', 'Blue & teal', false, ['blue', 'mist', 'dawn', 'grey', 'pastel'], { heroFrom: '#d8dde8', heroVia: '#e9e4e0', heroTo: '#7a8ea0', heroText: '#2a2a3a', accent: '#b5562a', primary: '#4a5a7a', heading: '#3a4a6a', surface: '#f7f8fa', chip: 'rgba(42,42,58,.07)', alt: '#c9a23a', deep: '#3a4050' }),
      pal('saffron', 'Saffron Bloom', 'Purple', false, ['saffron', 'kesar', 'purple', 'lilac', 'pastel'], { heroFrom: '#e9c4d6', heroVia: '#efe0e6', heroTo: '#6e6a8a', heroText: '#3a1a3a', accent: '#7a3a8a', primary: '#5a2a6a', heading: '#4a1a5a', surface: '#fbf6fa', chip: 'rgba(58,26,58,.07)', alt: '#e0901c', deep: '#3a2a4a' }),
    ],
  },
  {
    id: 'qandeel', name: 'Qandeel', tagline: 'The couple under lanterns and a crystal chandelier',
    description: 'The couple stand hand in hand in a carved ivory hall hung with brass lanterns, fairy lights and a crystal chandelier, she in emerald, he in an ivory sherwani and safa, both families clapping among roses and candles.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'nikah', 'walima', 'lanterns', 'chandelier', 'emerald', 'ivory', 'arches'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Qandeel', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf5ea', heroVia: '#fbf5ea', heroTo: '#fbf5ea', heroText: '#3a2414', accent: '#1f6a4a', primary: '#1f6a4a', heading: '#3a2414', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#cfe4d4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'angoothi', name: 'Angoothi', tagline: 'A ring slipped on, on a velvet sofa',
    description: 'He slips a ring on her finger on a velvet sofa under a jasmine and rose arch, lanterns and chandeliers behind, the families clapping and a cousin filming it on her phone.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'ring', 'mangni', 'nikah', 'sofa', 'jasmine', 'roses', 'emerald'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Angoothi', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf3ec', heroVia: '#fbf3ec', heroTo: '#fbf3ec', heroText: '#3a2014', accent: '#1f6a4a', primary: '#1f6a4a', heading: '#3a2014', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#cfe4d4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'gulshan', name: 'Gulshan', tagline: 'Hand in hand under a rose arch, in a lit garden',
    description: 'The couple hold hands under an arch of white roses in a garden at night, fairy lights in the trees, lanterns along a petal path and a glowing pavilion behind.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'garden', 'night', 'roses', 'arch', 'fairy lights', 'walima', 'outdoor', 'emerald'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Gulshan', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f6f0', heroVia: '#f2f6f0', heroTo: '#f2f6f0', heroText: '#1e2a20', accent: '#1f6a4a', primary: '#1f6a4a', heading: '#1e2a20', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#cfe4d4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'shirini', name: 'Shirini', tagline: 'Side by side on a gold sofa, with sweets',
    description: 'The couple sit on a gold sofa under a canopy of roses and jasmine, she in maroon, he in a navy sherwani, sweets and dates on the table, lit arches all around.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'sofa', 'sweets', 'maroon', 'navy', 'canopy', 'roses', 'walima', 'gold'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Shirini', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf3ec', heroVia: '#fbf3ec', heroTo: '#fbf3ec', heroText: '#3a1418', accent: '#8a1a2a', primary: '#8a1a2a', heading: '#3a1418', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c8c8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'mubarak', name: 'Mubarak', tagline: 'Both families together, Shaadi Mubarak',
    description: 'Both families gather round the couple on a flowered stage under a Shaadi Mubarak sign in Urdu, children up front holding sweets, chandeliers and jaali screens behind.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'shaadi mubarak', 'urdu', 'family', 'stage', 'maroon', 'green', 'walima'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Mubarak', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf5ea', heroVia: '#fbf5ea', heroTo: '#fbf5ea', heroText: '#3a2414', accent: '#1f6a4a', primary: '#1f6a4a', heading: '#3a2414', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#cfe4d4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'minar', name: 'Minar', tagline: 'The couple in a carved hall, a minaret beyond',
    description: 'The couple stand in a carved sandstone hall with jaali windows and jasmine garlands, a minaret and domes beyond the arches, a photographer kneeling to catch the moment.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'mosque', 'minaret', 'domes', 'nikah', 'sandstone', 'maroon', 'emerald', 'photographer'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Minar', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f9f1e6', heroVia: '#f9f1e6', heroTo: '#f9f1e6', heroText: '#3a1a10', accent: '#8a1a2a', primary: '#8a1a2a', heading: '#3a1a10', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c8c8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'izhaar', name: 'Izhaar', tagline: 'He kneels with a ring, the dhol plays',
    description: 'He kneels with a ring as she gasps, in a lit courtyard of domes and jaali, dhol players and sparklers on either side and the whole family cheering.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'proposal', 'ring', 'dhol', 'sparklers', 'courtyard', 'night', 'blush', 'navy', 'mangni'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Izhaar', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f9f0ee', heroVia: '#f9f0ee', heroTo: '#f9f0ee', heroText: '#2a1e30', accent: '#7a4a8a', primary: '#7a4a8a', heading: '#2a1e30', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#e0d0ec', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'aarsi', name: 'Aarsi Mushaf', tagline: 'The first look, in the aarsi mirror',
    description: 'The couple share their first look in the aarsi mirror on a flowered sofa, a Quran open on its stand before them, the families smiling and a photographer at work.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'aarsi mushaf', 'mirror', 'first look', 'nikah', 'teal', 'navy', 'roses'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Aarsi Mushaf', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f6f6', heroVia: '#f2f6f6', heroTo: '#f2f6f6', heroText: '#1a2a30', accent: '#1f6a6a', primary: '#1f6a6a', heading: '#1a2a30', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8e0e0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'baori', name: 'Baori', tagline: 'A mandap at the bottom of a lit stepwell',
    description: 'The couple stand under a marigold mandap at the foot of a stepwell lit with a thousand diyas, the families on every step and balcony, lanterns and fireworks in the sky.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'stepwell', 'baori', 'diyas', 'mandap', 'marigold', 'rajasthani', 'fireworks', 'pink'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Baori', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf2ea', heroVia: '#fcf2ea', heroTo: '#fcf2ea', heroText: '#4a1410', accent: '#a8321e', primary: '#a8321e', heading: '#4a1410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c4b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'rangmahal', name: 'Rang Mahal', tagline: 'A marigold mandap in a palace courtyard',
    description: 'The couple hold hands under a mandap of marigolds and roses in a lit palace courtyard, fireworks and sky lanterns above, family on the balconies and dhol and shehnai below.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'palace', 'courtyard', 'mandap', 'marigold', 'fireworks', 'sky lanterns', 'red', 'royal'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Rang Mahal', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf2ea', heroVia: '#fcf2ea', heroTo: '#fcf2ea', heroText: '#4a1410', accent: '#a8321e', primary: '#a8321e', heading: '#4a1410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c4b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'kinara', name: 'Kinara', tagline: 'Varmala on a terrace by the sea',
    description: 'The couple exchange varmalas under a flowered mandap on a stone terrace above the sea at sunset, palms, boats and the beach behind, the families clapping and a dhol playing.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'beach', 'sea', 'sunset', 'goa', 'destination', 'varmala', 'palms', 'mandap', 'coastal'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'Kinara', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf4e8', heroVia: '#fdf4e8', heroTo: '#fdf4e8', heroText: '#3a2014', accent: '#b0602a', primary: '#b0602a', heading: '#3a2014', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6d0b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'saptapadi', name: 'Saptapadi', tagline: 'The pheras around the sacred fire',
    description: 'The couple walk the pheras around the sacred fire, tied together by her dupatta, as the pandit blesses them in a palace hall of chandeliers and velvet, the families on every side.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'pheras', 'saat phere', 'agni', 'havan', 'mandap', 'pandit', 'palace', 'orange', 'maroon'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Saptapadi', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf0e8', heroVia: '#fcf0e8', heroTo: '#fcf0e8', heroText: '#4a1410', accent: '#a8321e', primary: '#a8321e', heading: '#4a1410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c4b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'sindoor', name: 'Sindoor', tagline: 'Sindoor daan by the sacred fire',
    description: 'He fills her parting with sindoor beside the sacred fire as the pandit reads, she in a teal lehenga, he in green, the families clapping in a hall of chandeliers and flowered pillars.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'sindoor', 'sindoor daan', 'agni', 'havan', 'pandit', 'teal', 'green', 'north indian', 'bengali'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Sindoor', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf0ec', heroVia: '#fcf0ec', heroTo: '#fcf0ec', heroText: '#4a1418', accent: '#a8304a', primary: '#a8304a', heading: '#4a1418', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c8d0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'darbar', name: 'Darbar', tagline: 'On a throne in a haveli courtyard',
    description: 'The couple sit on a velvet throne by a lotus pool in a great haveli courtyard strung with marigolds and lights, family on every balcony and a photographer at work.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'haveli', 'courtyard', 'throne', 'marigold', 'reception', 'teal', 'rajasthani', 'royal'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Darbar', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf4ea', heroVia: '#fcf4ea', heroTo: '#fcf4ea', heroText: '#3a2014', accent: '#1a6a6a', primary: '#1a6a6a', heading: '#3a2014', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8e0e0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'dhol', name: 'Dhol', tagline: 'Dhol and sparklers at the entry',
    description: 'The couple meet on a red carpet under a flowered tent at night, dhol players on both sides, sparkler fountains and petals in the air, family cheering all round.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'dhol', 'entry', 'sparklers', 'tent', 'red carpet', 'night', 'pink', 'red', 'sangeet', 'baraat'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Dhol', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf0ee', heroVia: '#fcf0ee', heroTo: '#fcf0ee', heroText: '#4a1418', accent: '#b0304a', primary: '#b0304a', heading: '#4a1418', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f4c4cc', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'chadar', name: 'Phoolon ki Chadar', tagline: 'She walks in under a canopy of flowers',
    description: 'The bride walks in under a canopy of pink roses held by her brothers, flower girls beside her, dhol and sparklers along a petal-strewn aisle in a blush hall.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Weddings, painted',
    words: ['wedding', 'shaadi', 'vivah', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'phoolon ki chadar', 'bride entry', 'canopy', 'pink', 'blush', 'roses', 'dhol', 'sparklers', 'punjabi'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Phoolon ki Chadar', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf0f2', heroVia: '#fcf0f2', heroTo: '#fcf0f2', heroText: '#4a1428', accent: '#b0407a', primary: '#b0407a', heading: '#4a1428', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f4c8dc', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'chapel', name: 'Chapel', tagline: 'Vows before the altar, under stained glass',
    description: 'The couple take their vows before the altar of a stone chapel, the priest between them, stained glass and candles behind, bridesmaids and groomsmen on either side and family in the flowered pews.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Christian weddings, painted',
    words: ['wedding', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'church', 'chapel', 'vows', 'stained glass', 'christian', 'white gown', 'tuxedo', 'catholic'],
    cultures: ['christian', 'kerala-christian', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'Chapel', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f8f4ee', heroVia: '#f8f4ee', heroTo: '#f8f4ee', heroText: '#2a2420', accent: '#7a5a3a', primary: '#7a5a3a', heading: '#2a2420', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#e8dcc8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'confetti', name: 'Confetti', tagline: 'Just married, out through the church doors',
    description: 'The couple burst out of the church doors hand in hand, her bouquet held high, petals and bubbles in the air, bridesmaids, groomsmen and children cheering on the steps.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Christian weddings, painted',
    words: ['wedding', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'church', 'just married', 'confetti', 'petals', 'bouquet', 'christian', 'white gown', 'celebration'],
    cultures: ['christian', 'kerala-christian', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'Confetti', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf4f2', heroVia: '#fcf4f2', heroTo: '#fcf4f2', heroText: '#2a2030', accent: '#b0607a', primary: '#b0607a', heading: '#2a2030', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f4ccd8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'altar', name: 'Altar', tagline: 'A ring slipped on at the altar',
    description: 'He slips the ring on her finger at the altar, she in a lace gown and tiara, he in a wine velvet jacket, the priest smiling behind and the family clapping by the pews.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Christian weddings, painted',
    words: ['wedding', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'church', 'ring', 'altar', 'christian', 'wine', 'velvet', 'tiara', 'lace'],
    cultures: ['christian', 'kerala-christian', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'Altar', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf2f2', heroVia: '#fbf2f2', heroTo: '#fbf2f2', heroText: '#3a1420', accent: '#8a1a3a', primary: '#8a1a3a', heading: '#3a1420', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c8d0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'bower', name: 'Bower', tagline: 'Hand in hand under a rose arch in church',
    description: 'The couple hold hands beneath a great arch of roses and wisteria inside a stone church, garlands round every pillar, the priest, bridesmaids in lilac and the family in the pews.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Christian weddings, painted',
    words: ['wedding', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'church', 'rose arch', 'wisteria', 'flowers', 'christian', 'green velvet', 'lilac', 'pastel'],
    cultures: ['christian', 'kerala-christian', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'Bower', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f6f4f8', heroVia: '#f6f4f8', heroTo: '#f6f4f8', heroText: '#2a2438', accent: '#5a4a8a', primary: '#5a4a8a', heading: '#2a2438', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#dcd4ec', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'aisle', name: 'The Aisle', tagline: 'A kiss on the petal-strewn aisle',
    description: 'The couple share a kiss on a petal-strewn aisle under an arch of pink roses, lanterns along the pews, a photographer kneeling and every guest filming the moment.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Christian weddings, painted',
    words: ['wedding', 'couple', 'illustrated', 'cartoon', 'painted', 'video', 'church', 'kiss', 'aisle', 'roses', 'christian', 'navy velvet', 'pink', 'photographer'],
    cultures: ['christian', 'kerala-christian', 'goan', 'modern'],
    palettes: [
      pal('ivory', 'The Aisle', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf2f4', heroVia: '#fcf2f4', heroTo: '#fcf2f4', heroText: '#2a1e30', accent: '#2a3a8a', primary: '#2a3a8a', heading: '#2a1e30', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0ccd8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'dehleez', name: 'Dehleez', tagline: 'The family steps in over the threshold', occasion: 'griha-pravesh',
    description: 'The family walk in through a doorway hung with marigolds and mango leaves, a brass kalash with coconut, diyas and a kumkum thali in front and a Griha Pravesh sign beside the door.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh, painted',
    words: ['griha pravesh', 'housewarming', 'new home', 'illustrated', 'painted', 'video', 'threshold', 'family', 'kalash', 'marigold', 'toran', 'diya', 'new home', 'housewarming'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Dehleez', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf4ea', heroVia: '#fdf4ea', heroTo: '#fdf4ea', heroText: '#4a1a10', accent: '#a8321e', primary: '#a8321e', heading: '#4a1a10', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6d0b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'roshni', name: 'Roshni', tagline: 'A new home lit up for the evening', occasion: 'griha-pravesh',
    description: 'A new house glowing with fairy lights and marigold strings at dusk, a Welcome to our new home sign, a brass kalash on a flower rangoli and lanterns along the drive.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh, painted',
    words: ['griha pravesh', 'housewarming', 'new home', 'illustrated', 'painted', 'video', 'house', 'lights', 'evening', 'marigold', 'kalash', 'rangoli', 'welcome', 'housewarming', 'modern'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Roshni', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf3e6', heroVia: '#fdf3e6', heroTo: '#fdf3e6', heroText: '#3a1e10', accent: '#b0602a', primary: '#b0602a', heading: '#3a1e10', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6d0b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'deepmala', name: 'Deepmala', tagline: 'Diyas and a red carpet to the door', occasion: 'griha-pravesh',
    description: 'A lit new home at night, marigold strings on every pillar, a red carpet to the door, a kalash with coconut beside a brass lamp and a ring of diyas on the rangoli.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh, painted',
    words: ['griha pravesh', 'housewarming', 'new home', 'illustrated', 'painted', 'video', 'house', 'night', 'diyas', 'red carpet', 'kalash', 'marigold', 'lamp', 'housewarming'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Deepmala', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf1e8', heroVia: '#fdf1e8', heroTo: '#fdf1e8', heroText: '#4a1410', accent: '#a8321e', primary: '#a8321e', heading: '#4a1410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6ccb0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'nivas', name: 'Nivas', tagline: 'Diyas up the steps of a new home', occasion: 'griha-pravesh',
    description: 'A modern new home at dusk, fairy lights down the walls, diyas on every step, a flower rangoli with a diya at the door and a glowing Om panel by the gate.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh, painted',
    words: ['griha pravesh', 'housewarming', 'new home', 'illustrated', 'painted', 'video', 'house', 'dusk', 'diyas', 'steps', 'rangoli', 'om', 'modern', 'housewarming'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Nivas', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf4e6', heroVia: '#fdf4e6', heroTo: '#fdf4e6', heroText: '#3a2010', accent: '#b07a1a', primary: '#b07a1a', heading: '#3a2010', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6dca8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'selfie', name: 'Selfie', tagline: 'A family selfie with the birthday cake', occasion: 'birthday',
    description: 'The whole family squeezes in for a selfie on a carved sofa under a glowing Happy Birthday sign, a slice of cake on the way, balloons and flowers all round and the guests clapping.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays, painted',
    words: ['birthday', 'janamdin', 'illustrated', 'cartoon', 'painted', 'video', 'selfie', 'family', 'cake', 'balloons', 'adult', 'grown up', 'pink', 'gold'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Selfie', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf3ee', heroVia: '#fcf3ee', heroTo: '#fcf3ee', heroText: '#3a1a20', accent: '#b0506a', primary: '#b0506a', heading: '#3a1a20', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f4ccd8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'tortai', name: 'Cake Cutting', tagline: 'Cutting a tall cake with the whole family', occasion: 'birthday',
    description: 'The birthday boy cuts a three-tier cake under a golden Happy Birthday sign, his wife, parents and children clapping round him, balloons, roses and brass lamps on every side.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays, painted',
    words: ['birthday', 'janamdin', 'illustrated', 'cartoon', 'painted', 'video', 'cake cutting', 'family', 'cake', 'balloons', 'adult', '30th', '40th', '50th', 'gold'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Cake Cutting', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf4ea', heroVia: '#fcf4ea', heroTo: '#fcf4ea', heroText: '#3a2014', accent: '#a8603a', primary: '#a8603a', heading: '#3a2014', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6d4bc', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'pehla', name: 'Pehla Janamdin', tagline: 'For a first birthday: a baby with the cake', occasion: 'birthday',
    description: 'Made for a first birthday: the baby in a little crown cuts the cake with mummy and papa under a Happy 1st Birthday sign, with teddy bears, clouds, stars and a glowing 1.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'First birthdays, painted',
    words: ['birthday', 'janamdin', 'illustrated', 'cartoon', 'painted', 'video', 'first birthday', '1st birthday', 'pehla janamdin', 'baby', 'teddy', 'cake', 'blue', 'pastel'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Pehla Janamdin', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f6fb', heroVia: '#f2f6fb', heroTo: '#f2f6fb', heroText: '#1e2a40', accent: '#3a5a9a', primary: '#3a5a9a', heading: '#1e2a40', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#cfdcf0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'mombatti', name: 'Mombatti', tagline: 'Blowing out the candles, the family around', occasion: 'birthday',
    description: 'The birthday child blows out the candles on a rainbow cake in a party hat, mummy, papa, grandparents and cousins cheering round the table under a Happy Birthday sign and balloons.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays, painted',
    words: ['birthday', 'janamdin', 'illustrated', 'cartoon', 'painted', 'video', 'candles', 'kids', 'child', 'cake', 'party hat', 'balloons', 'colourful', 'family'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Mombatti', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf3ea', heroVia: '#fcf3ea', heroTo: '#fcf3ea', heroText: '#3a1e14', accent: '#c0503a', primary: '#c0503a', heading: '#3a1e14', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6d0bc', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'banarasi', name: 'Banarasi', tagline: 'Gold brocade woven on silk',
    description: 'Silk from a Banaras loom. A soft sheen moves across it and gold brocade weaves itself row by row, between woven zari borders. Your names shine in gold like zari thread, and each function sits on a panel with zari edges.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Banaras, North Indian and traditional weddings, and sari lovers',
    words: ['banarasi', 'benarasi', 'banaras', 'varanasi', 'kashi', 'silk', 'brocade', 'zari', 'sari', 'saree', 'gold', 'woven', 'royal', 'traditional', 'animated'],
    cultures: '*',
    palettes: [
      pal('purple', 'Royal Purple', 'Purple', true, ['purple', 'royal', 'jamuni'], { heroFrom: '#22052e', heroVia: '#3b0f4a', heroTo: '#2a0838', heroText: '#f8e3a6', accent: '#d9a640', primary: '#7a0f2a', heading: '#3b0f4a', surface: '#faf5fb', chip: 'rgba(248,227,166,.08)', alt: '#f3d27a', deep: '#14021c' }),
      pal('red', 'Banarasi Red', 'Red', true, ['red', 'lal', 'bridal', 'maroon'], { heroFrom: '#4a050f', heroVia: '#7a0f1f', heroTo: '#5a0814', heroText: '#fde6b0', accent: '#e2b04a', primary: '#1f5a42', heading: '#7a0f1f', surface: '#fdf4ef', chip: 'rgba(253,230,176,.08)', alt: '#f6d68a', deep: '#2a0208' }),
      pal('green', 'Peacock Green', 'Green', true, ['green', 'peacock', 'emerald', 'hara'], { heroFrom: '#05281f', heroVia: '#0f4a3a', heroTo: '#0a3a2c', heroText: '#f6e2a8', accent: '#d9a640', primary: '#8a1a3a', heading: '#0f4a3a', surface: '#f2f7f4', chip: 'rgba(246,226,168,.08)', alt: '#f3d27a', deep: '#021610' }),
      pal('rani', 'Rani Pink', 'Pink', true, ['pink', 'rani', 'magenta'], { heroFrom: '#7a0c3a', heroVia: '#c2185b', heroTo: '#9a1048', heroText: '#fff0c8', accent: '#f2c24a', primary: '#3b0f4a', heading: '#9a1048', surface: '#fff4f8', chip: 'rgba(255,240,200,.1)', alt: '#ffd98a', deep: '#3a0418' }),
    ],
  },
  // ── Griha Pravesh (housewarming) looks: offered only for that occasion ──
  {
    id: 'dwaar', name: 'Dwaar', tagline: 'The front door, dressed for the first welcome', occasion: 'griha-pravesh',
    description: 'The front door of the new home: a mango-leaf and marigold toran sways across a carved wooden frame, the doors stand open on a warm lit room, and brass kalash and diyas wait at the threshold beside a rangoli. Each function is a brass name plate.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha Pravesh and housewarming',
    words: ['griha pravesh', 'griha', 'pravesh', 'housewarming', 'new home', 'door', 'dwaar', 'toran', 'kalash', 'diya', 'vastu'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'punjabi', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('haldi', 'Turmeric Dusk', 'Orange', true, ['turmeric', 'haldi', 'orange', 'yellow'], { heroFrom: '#3a1a08', heroVia: '#6a3410', heroTo: '#a85a1a', heroText: '#fff2d6', accent: '#f4c04a', primary: '#8a2a12', heading: '#6a2410', surface: '#fbf1df', chip: 'rgba(255,255,255,.08)', alt: '#e8742a', deep: '#2a1206' }),
      pal('neel', 'Indigo Evening', 'Blue & teal', true, ['indigo', 'blue', 'neela', 'evening'], { heroFrom: '#0d1430', heroVia: '#1d2a5a', heroTo: '#3a4a86', heroText: '#f3efe2', accent: '#f2c766', primary: '#a8321e', heading: '#1d2a5a', surface: '#f4f0e6', chip: 'rgba(255,255,255,.08)', alt: '#e8742a', deep: '#070b1e' }),
      pal('hara', 'Leaf Green', 'Green', true, ['green', 'hara', 'leaf'], { heroFrom: '#08221a', heroVia: '#124232', heroTo: '#2a6a4c', heroText: '#f4f1e0', accent: '#f0c75e', primary: '#9a2a1a', heading: '#124232', surface: '#f2f4ea', chip: 'rgba(255,255,255,.08)', alt: '#f08a2a', deep: '#04140e' }),
      pal('sindoor', 'Vermilion', 'Red', true, ['red', 'sindoor', 'vermilion', 'lal'], { heroFrom: '#3a0608', heroVia: '#7a1414', heroTo: '#b8361e', heroText: '#fff0d8', accent: '#f6c454', primary: '#1f5a3a', heading: '#7a1414', surface: '#fdf2e6', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#240405' }),
    ],
  },
  {
    id: 'mangal', name: 'Mangal Kalash', tagline: 'A brass kalash on a lotus, light and auspicious', occasion: 'griha-pravesh',
    description: 'A light, auspicious card: a brass kalash crowned with mango leaves and a coconut rises from a lotus, while a lotus mandala turns slowly behind it and soft rays glow. Each function is a card topped with a little kalash.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Griha Pravesh, Vastu Shanti and puja invitations',
    words: ['griha pravesh', 'housewarming', 'new home', 'kalash', 'mangal', 'lotus', 'mandala', 'puja', 'vastu shanti', 'light', 'pastel'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'punjabi', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('kesar', 'Saffron Cream', 'Orange', false, ['saffron', 'kesar', 'cream', 'yellow'], { heroFrom: '#fffaf0', heroVia: '#fbe9c8', heroTo: '#f2c98a', heroText: '#4a2410', accent: '#c9881a', primary: '#a8321e', heading: '#5a2a10', surface: '#fffaf0', chip: 'rgba(74,36,16,.06)', alt: '#c99a3a', deep: '#4a2410' }),
      pal('gulabi', 'Lotus Pink', 'Pink', false, ['pink', 'gulabi', 'lotus'], { heroFrom: '#fff8f8', heroVia: '#fbe3e6', heroTo: '#f0b8c2', heroText: '#4a1a2a', accent: '#c2536e', primary: '#9a2a4a', heading: '#5a1a32', surface: '#fff8fa', chip: 'rgba(74,26,42,.06)', alt: '#c99a3a', deep: '#4a1a2a' }),
      pal('tulsi', 'Tulsi Green', 'Green', false, ['green', 'tulsi', 'mint'], { heroFrom: '#fbfdf6', heroVia: '#e8f2dc', heroTo: '#bcd9a8', heroText: '#1e3a20', accent: '#3f8a3a', primary: '#a8541e', heading: '#1e3a20', surface: '#fbfdf6', chip: 'rgba(30,58,32,.06)', alt: '#c99a3a', deep: '#1e3a20' }),
      pal('chandan', 'Sandalwood', 'Gold & cream', false, ['sandalwood', 'chandan', 'beige', 'gold'], { heroFrom: '#fffbf4', heroVia: '#f3e4cc', heroTo: '#d9b98a', heroText: '#3e2a1a', accent: '#a8742a', primary: '#7a2a1a', heading: '#3e2a1a', surface: '#fffbf4', chip: 'rgba(62,42,26,.06)', alt: '#c99a3a', deep: '#3e2a1a' }),
    ],
  },
  {
    id: 'aangan', name: 'Aangan', tagline: 'A courtyard rangoli that draws itself', occasion: 'griha-pravesh',
    description: 'The courtyard of the new home seen from above: a rangoli draws itself ring by ring in bright powder colours, ringed by flickering diyas. Names in round, festive letters; each function is a card with rangoli corners.',
    category: 'Regional', nameStyle: 'serif', bestFor: 'Griha Pravesh, Gruhapravesam and housewarming',
    words: ['griha pravesh', 'gruhapravesam', 'housewarming', 'new home', 'rangoli', 'kolam', 'aangan', 'courtyard', 'diya', 'colourful', 'animated'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'punjabi', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('terracotta', 'Terracotta', 'Orange', true, ['terracotta', 'clay', 'orange', 'brown'], { heroFrom: '#3a160c', heroVia: '#7a3420', heroTo: '#a24a2a', heroText: '#fff3e2', accent: '#ffc93c', primary: '#d6336c', heading: '#7a3420', surface: '#fdf3ea', chip: 'rgba(255,255,255,.08)', alt: '#ff7a1a', deep: '#200a04' }),
      pal('neela', 'Night Blue', 'Blue & teal', true, ['blue', 'neela', 'night', 'navy'], { heroFrom: '#0a1230', heroVia: '#1a2a6a', heroTo: '#2a3d8a', heroText: '#f5f1ff', accent: '#ffd23c', primary: '#e8407a', heading: '#1a2a6a', surface: '#f3f2fb', chip: 'rgba(255,255,255,.08)', alt: '#ff8a2a', deep: '#050a1e' }),
      pal('mitti', 'Clay Earth', 'Gold & cream', true, ['earth', 'mitti', 'brown', 'mud'], { heroFrom: '#2a2014', heroVia: '#5a4426', heroTo: '#7a5e36', heroText: '#fff6e6', accent: '#ffcf3a', primary: '#e0483a', heading: '#5a4426', surface: '#fbf5ea', chip: 'rgba(255,255,255,.08)', alt: '#3aa86a', deep: '#160f08' }),
      pal('jamuni', 'Jamuni Purple', 'Purple', true, ['purple', 'jamuni', 'violet'], { heroFrom: '#1e0a2a', heroVia: '#45185a', heroTo: '#6a2a7a', heroText: '#fff0fa', accent: '#ffcc3a', primary: '#ff5a7a', heading: '#45185a', surface: '#faf3fb', chip: 'rgba(255,255,255,.08)', alt: '#ff8a2a', deep: '#10041a' }),
    ],
  },
  // ── Birthday looks: offered only for birthdays, in every tradition ──
  {
    id: 'gubbare', name: 'Gubbare', tagline: 'Balloons, bunting and the age as a foil balloon', occasion: 'birthday',
    description: 'Bunting zigzags across the top, bunches of balloons float up both sides and bob on their strings, confetti everywhere, and the age they’re turning floats as a big foil balloon. The name in round, bold letters; each function is a card with a balloon.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'First birthdays and children’s birthdays',
    words: ['birthday', 'janamdin', 'first birthday', 'kids', 'children', 'balloons', 'gubbare', 'party', 'bunting', 'confetti', 'colourful', 'animated'],
    cultures: '*',
    palettes: [
      pal('mela', 'Carnival Cream', 'Pink', false, ['cream', 'carnival', 'colourful'], { heroFrom: '#fff8e8', heroVia: '#fff1d6', heroTo: '#ffe0ea', heroText: '#3a1a4a', accent: '#ff5a8a', primary: '#6a3ad6', heading: '#4a1a6a', surface: '#fffaf2', chip: 'rgba(58,26,74,.07)', alt: '#ffb800', deep: '#2a1040' }),
      pal('aasmaan', 'Sky Blue', 'Blue & teal', false, ['blue', 'sky', 'aasmaan', 'boy'], { heroFrom: '#eef8ff', heroVia: '#d6efff', heroTo: '#bfe3ff', heroText: '#123a5a', accent: '#ff6a3d', primary: '#1f6fd6', heading: '#0f3a6a', surface: '#f6fbff', chip: 'rgba(18,58,90,.07)', alt: '#ffc400', deep: '#0a2a4a' }),
      pal('gulabi', 'Candy Pink', 'Pink', false, ['pink', 'candy', 'gulabi', 'girl'], { heroFrom: '#fff4f8', heroVia: '#ffe2ee', heroTo: '#ffc8de', heroText: '#5a1238', accent: '#ff3d8a', primary: '#8a2ad6', heading: '#6a1a4a', surface: '#fff8fb', chip: 'rgba(90,18,56,.07)', alt: '#ffb02a', deep: '#3a0a24' }),
      pal('raat', 'Party Night', 'Purple', true, ['night', 'party', 'neon', 'purple'], { heroFrom: '#0e0a2a', heroVia: '#221a5a', heroTo: '#3a1a6a', heroText: '#fff6ff', accent: '#ff4fa8', primary: '#7a3aff', heading: '#f3e6ff', surface: '#f6f2ff', chip: 'rgba(255,255,255,.08)', alt: '#3ad6ff', deep: '#06041a' }),
    ],
  },
  {
    id: 'mithaas', name: 'Mithaas', tagline: 'A three-tier cake with flickering candles', occasion: 'birthday',
    description: 'A three-tier cake with dripping icing and sprinkles, its candles flickering while sprinkles drift down a polka-dot background. The age on a little flag on top; each function is a card with a scalloped icing edge.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays at any age',
    words: ['birthday', 'janamdin', 'cake', 'candles', 'mithaas', 'sweet', 'party', 'pastel', 'animated'],
    cultures: '*',
    palettes: [
      pal('vanilla', 'Vanilla Cream', 'Ivory & gold', false, ['vanilla', 'cream', 'pastel'], { heroFrom: '#fffaf0', heroVia: '#fff1dc', heroTo: '#fde3c4', heroText: '#4a2a1a', accent: '#e8648a', primary: '#a83a5a', heading: '#5a2a2a', surface: '#fffaf3', chip: 'rgba(74,42,26,.06)', alt: '#7ac4b0', deep: '#3a1a10' }),
      pal('pista', 'Pistachio', 'Green', false, ['pistachio', 'pista', 'green', 'mint'], { heroFrom: '#f8fdf2', heroVia: '#e6f5d8', heroTo: '#cfe9b8', heroText: '#2a3a1a', accent: '#e86a8a', primary: '#4a7a2a', heading: '#2a4a1a', surface: '#fbfef6', chip: 'rgba(42,58,26,.06)', alt: '#f4b63a', deep: '#1a2a10' }),
      pal('strawberry', 'Strawberry', 'Pink', false, ['strawberry', 'pink', 'red'], { heroFrom: '#fff5f6', heroVia: '#ffe0e6', heroTo: '#ffc2cf', heroText: '#5a1a2a', accent: '#e8325a', primary: '#b0244a', heading: '#6a1a2a', surface: '#fff8f9', chip: 'rgba(90,26,42,.06)', alt: '#8ad0e8', deep: '#3a0a18' }),
      pal('chocolate', 'Chocolate', 'Black & grey', true, ['chocolate', 'brown', 'dark'], { heroFrom: '#2a160e', heroVia: '#4a2818', heroTo: '#6a3a22', heroText: '#fff3e6', accent: '#ff9ab8', primary: '#e8648a', heading: '#fff0e0', surface: '#fdf5ee', chip: 'rgba(255,255,255,.08)', alt: '#ffd36a', deep: '#1a0c06' }),
    ],
  },
  {
    id: 'swarna', name: 'Swarna', tagline: 'The age in gold, inside a marigold garland', occasion: 'birthday',
    description: 'An elegant card for milestone birthdays: the age in tall gold numerals inside a garland of marigolds and jasmine, gold sparkles twinkling, a fine double border with corner flourishes. Made for a 50th, a 60th Shashtipoorthi, a 75th Amrit Mahotsav or an 80th.',
    category: 'Traditional', nameStyle: 'script', bestFor: '50th, 60th, 75th and 80th birthdays',
    words: ['birthday', 'janamdin', 'milestone', '50th', '60th', '75th', '80th', 'shashtipoorthi', 'shashtiabdapoorthi', 'amrit mahotsav', 'sathabhishekam', 'gold', 'garland', 'elders', 'swarna'],
    cultures: '*',
    palettes: [
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'red', 'gold'], { heroFrom: '#2a060e', heroVia: '#5a1022', heroTo: '#7a1a2e', heroText: '#fff2dc', accent: '#f2c66d', primary: '#7a1022', heading: '#5a1022', surface: '#fbf1e2', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#1a0408' }),
      pal('emerald', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#03150f', heroVia: '#0b3b30', heroTo: '#145a44', heroText: '#f3f1e0', accent: '#e9c46a', primary: '#0b4a3a', heading: '#0b3b30', surface: '#f3f1e4', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#02100b' }),
      pal('navy', 'Navy & Gold', 'Blue & teal', true, ['navy', 'blue', 'gold'], { heroFrom: '#050818', heroVia: '#14214d', heroTo: '#23336e', heroText: '#eef0f8', accent: '#f0d79a', primary: '#1f3a85', heading: '#14214d', surface: '#f4f1e6', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#03050f' }),
      pal('ivory', 'Ivory & Gold', 'Ivory & gold', false, ['ivory', 'cream', 'gold', 'light'], { heroFrom: '#fffbf2', heroVia: '#f6ecd6', heroTo: '#e8d6b0', heroText: '#3e2a10', accent: '#b08a2e', primary: '#7a1a22', heading: '#4a3410', surface: '#fffbf3', chip: 'rgba(62,42,16,.06)', alt: '#e07a1a', deep: '#3e2a10' }),
    ],
  },
  {
    id: 'ank', name: 'Sunehra Ank', tagline: 'The photo inside a glitter gold number', occasion: 'birthday',
    description: 'The age they’re turning as a big rounded number with your photo inside it, edged in white and gold, under a glitter crown, with gold bunting, shiny balloons and a soft sunburst. The name in gold script. No photo yet? The number shines in gold glitter.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'First birthdays and photo invites',
    words: ['birthday', 'janamdin', 'first birthday', 'photo', 'number', 'age', 'gold', 'glitter', 'crown', 'balloons', 'elegant'],
    cultures: '*',
    palettes: [
      pal('sona', 'Gold & Cream', 'Ivory & gold', false, ['gold', 'cream', 'sona'], { heroFrom: '#fffaf1', heroVia: '#f6e7c4', heroTo: '#e8cf96', heroText: '#2a2a2a', accent: '#b8862b', primary: '#8a6416', heading: '#5a3e10', surface: '#fffaf3', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#3e2a10' }),
      pal('gulabi', 'Rose Gold', 'Pink', false, ['rose gold', 'pink', 'gulabi', 'girl'], { heroFrom: '#fff6f4', heroVia: '#fbe0dc', heroTo: '#f2bdb4', heroText: '#2a2a2a', accent: '#c0727a', primary: '#9a4a56', heading: '#5a2a32', surface: '#fff8f7', chip: 'rgba(42,42,42,.06)', alt: '#e8a0a8', deep: '#4a1a24' }),
      pal('chandi', 'Silver Blue', 'Blue & teal', false, ['silver', 'blue', 'chandi', 'boy'], { heroFrom: '#f6f9fc', heroVia: '#e2ebf4', heroTo: '#c2d2e4', heroText: '#2a2a2a', accent: '#5a7aa0', primary: '#3a5a80', heading: '#22344a', surface: '#f8fafc', chip: 'rgba(42,42,42,.06)', alt: '#a8bcd4', deep: '#1a2a3e' }),
      pal('pista', 'Mint & Gold', 'Green', false, ['mint', 'green', 'pista'], { heroFrom: '#f6fcf8', heroVia: '#dff2e6', heroTo: '#b8e0c8', heroText: '#2a2a2a', accent: '#a8862b', primary: '#3a7a5a', heading: '#1e4a34', surface: '#f8fdf9', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#14301f' }),
    ],
  },
  {
    id: 'dino', name: 'Dino Party', tagline: 'A little dinosaur turning one, with a cupcake', occasion: 'birthday',
    description: 'A little dinosaur in a party hat holds a cupcake with a candle on a grassy mound, beside the age as a big glossy number. A watercolour sky, bunting, leafy corners and little hearts. Made for toddlers.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'First birthdays and toddlers',
    words: ['birthday', 'janamdin', 'first birthday', 'kids', 'children', 'dinosaur', 'dino', 'cute', 'cartoon', 'jungle', 'number'],
    cultures: '*',
    palettes: [
      pal('hara', 'Leafy Green', 'Green', false, ['green', 'hara', 'leafy'], { heroFrom: '#ffffff', heroVia: '#cfe9f7', heroTo: '#f8d6e0', heroText: '#2a2a2a', accent: '#f08aa8', primary: '#8cb83c', heading: '#4a7a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#7cc576', deep: '#2a4a10' }),
      pal('neela', 'Sky Blue', 'Blue & teal', false, ['blue', 'sky', 'neela', 'boy'], { heroFrom: '#ffffff', heroVia: '#cfe0fb', heroTo: '#d6f0e8', heroText: '#2a2a2a', accent: '#4a8ae8', primary: '#2a6ad6', heading: '#1a3a7a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#7cc576', deep: '#0a2a5a' }),
      pal('gulabi', 'Bubblegum', 'Pink', false, ['pink', 'gulabi', 'girl'], { heroFrom: '#ffffff', heroVia: '#fde0ea', heroTo: '#e8dcfb', heroText: '#2a2a2a', accent: '#f06a9a', primary: '#d6407a', heading: '#7a1a4a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#9ad08a', deep: '#5a0a30' }),
      pal('santra', 'Orange Pop', 'Orange & yellow', false, ['orange', 'santra', 'yellow'], { heroFrom: '#ffffff', heroVia: '#ffe8c8', heroTo: '#d8f0c8', heroText: '#2a2a2a', accent: '#ff8a3a', primary: '#e86a1a', heading: '#7a3a0a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#7cc576', deep: '#5a2a0a' }),
    ],
  },
  {
    id: 'jungle', name: 'Jungle Safari', tagline: 'Your photo in a frame, with jungle friends peeking in', occasion: 'birthday',
    description: 'Your photo in a soft wavy frame with a glowing edge and a glitter crown, while a giraffe peeks in from the top, a lion from behind a tree, and a tiger cub and an elephant sit by the trees below. Butterflies, hearts and bunting.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'First birthdays and children’s photo invites',
    words: ['birthday', 'janamdin', 'first birthday', 'kids', 'children', 'jungle', 'safari', 'animals', 'lion', 'giraffe', 'tiger', 'elephant', 'photo', 'cute', 'cartoon'],
    cultures: '*',
    palettes: [
      pal('jungle', 'Jungle Cream', 'Ivory & gold', false, ['cream', 'jungle', 'brown'], { heroFrom: '#ffffff', heroVia: '#fdf0c8', heroTo: '#f6e6b0', heroText: '#2a2a2a', accent: '#c9762a', primary: '#5a8a3a', heading: '#6b4226', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#3a2414' }),
      pal('neela', 'Sky Blue', 'Blue & teal', false, ['blue', 'sky', 'boy'], { heroFrom: '#ffffff', heroVia: '#d6ecfb', heroTo: '#c2def4', heroText: '#2a2a2a', accent: '#4a8ae8', primary: '#3a6aa8', heading: '#2a4a7a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#1a2a4a' }),
      pal('gulabi', 'Blush Pink', 'Pink', false, ['pink', 'gulabi', 'girl'], { heroFrom: '#ffffff', heroVia: '#fde0ea', heroTo: '#f6c6d6', heroText: '#2a2a2a', accent: '#e86a9a', primary: '#a84a7a', heading: '#8a2a5a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#4a1a30' }),
      pal('hara', 'Leaf Green', 'Green', false, ['green', 'hara', 'leaf'], { heroFrom: '#ffffff', heroVia: '#dff2d0', heroTo: '#c4e4b0', heroText: '#2a2a2a', accent: '#5aa44a', primary: '#3f7a2a', heading: '#2a5a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#143010' }),
    ],
  },
  {
    id: 'akshar', name: 'Foil Balloons', tagline: 'Your photo in a brush stroke, the age in foil balloon letters', occasion: 'birthday',
    description: 'Your photo in a soft brush stroke at the top, and below it the age as puffy foil balloon letters (ONE, TWO… in English; the number in other languages) in two pastel colours, with watercolour blooms down the sides.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'First birthdays and baby photo invites',
    words: ['birthday', 'janamdin', 'first birthday', 'one', 'baby', 'photo', 'foil', 'balloon letters', 'pastel', 'watercolour'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Pink & Blue', 'Pink', false, ['pink', 'blue', 'pastel'], { heroFrom: '#ffffff', heroVia: '#d6e8f8', heroTo: '#f8d6e6', heroText: '#2a2a2a', accent: '#e886a8', primary: '#8a9ae8', heading: '#6a4a9a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6e0b0', deep: '#3a2a5a' }),
      pal('jamuni', 'Lavender', 'Purple', false, ['lavender', 'purple', 'lilac'], { heroFrom: '#ffffff', heroVia: '#e8e0f8', heroTo: '#f6d6ea', heroText: '#2a2a2a', accent: '#b89ae8', primary: '#e890b8', heading: '#6a3a9a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6e0b0', deep: '#2a1a4a' }),
      pal('samudra', 'Aqua & Sun', 'Blue & teal', false, ['aqua', 'teal', 'blue', 'boy'], { heroFrom: '#ffffff', heroVia: '#d6f0f4', heroTo: '#fbe8c8', heroText: '#2a2a2a', accent: '#5ab8d0', primary: '#f2a03a', heading: '#1a5a6a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#bfe8d8', deep: '#0a2a34' }),
      pal('sona', 'Gold & Silver', 'Ivory & gold', false, ['gold', 'silver', 'sona'], { heroFrom: '#ffffff', heroVia: '#f4ecdc', heroTo: '#e8e8ec', heroText: '#2a2a2a', accent: '#d4a640', primary: '#9aa8b8', heading: '#5a4410', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#2a2410' }),
    ],
  },
  {
    id: 'shaam', name: 'Shaam', tagline: 'Your portrait beside gold script, for grown-ups', occasion: 'birthday',
    description: 'An elegant card for grown-ups: your portrait down the left, fading softly into the page, and on the right the words in gold script and fine serif type, aligned like a printed card, with gold sparkles. No photo yet? A gold line drawing of blooms and the age in outlined gold.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays of grown-ups: 18th, 21st, 30th, 40th',
    words: ['birthday', 'janamdin', 'adult', 'grown-up', '18th', '21st', '30th', '40th', 'photo', 'portrait', 'gold', 'script', 'elegant', 'minimal'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Gold', 'Ivory & gold', false, ['ivory', 'white', 'gold'], { heroFrom: '#ffffff', heroVia: '#f6eee2', heroTo: '#e8d8bc', heroText: '#2a2a2a', accent: '#b8862b', primary: '#7a1a22', heading: '#2a2a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#2a2010' }),
      pal('gulabi', 'Blush & Gold', 'Pink', false, ['blush', 'pink', 'rose'], { heroFrom: '#fffafa', heroVia: '#f6e2e2', heroTo: '#ecc8c8', heroText: '#2a2a2a', accent: '#b8862b', primary: '#8a2a3a', heading: '#2a1a1a', surface: '#fffafa', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#2a1010' }),
      pal('sage', 'Sage & Gold', 'Green', false, ['sage', 'green', 'olive'], { heroFrom: '#fbfcf9', heroVia: '#e2ecdf', heroTo: '#c8d8c0', heroText: '#2a2a2a', accent: '#a8862b', primary: '#3a5a3a', heading: '#1e2a1e', surface: '#fbfcf9', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#141e14' }),
      pal('lilac', 'Lilac & Gold', 'Purple', false, ['lilac', 'lavender', 'purple'], { heroFrom: '#fbf9fd', heroVia: '#ebe4f5', heroTo: '#d4c6ea', heroText: '#2a2a2a', accent: '#a8862b', primary: '#5a3a8a', heading: '#221a2e', surface: '#fbf9fd', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#1a1024' }),
    ],
  },
  {
    id: 'polaroid', name: 'Polaroid', tagline: 'Your photo as a polaroid, clipped to the page', occasion: 'birthday',
    description: 'Your photo as a polaroid print, tilted a touch and clipped to the page with a paperclip, the words handwritten on its border, with shiny balloons on both sides and fine flowing lines. Choose Monochrome to print the photo in black and white.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Birthdays of teens and grown-ups',
    words: ['birthday', 'janamdin', 'photo', 'polaroid', 'teen', 'adult', '21st', 'sweet sixteen', 'minimal', 'modern', 'balloons', 'black and white'],
    cultures: '*',
    palettes: [
      pal('safed', 'Monochrome', 'Black & grey', false, ['black and white', 'monochrome', 'grey', 'white'], { heroFrom: '#ffffff', heroVia: '#f2f2f2', heroTo: '#e0e0e0', heroText: '#2a2a2a', accent: '#5aa8e0', primary: '#2a2a2a', heading: '#2a2a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#d4a640', deep: '#1a1a1a' }),
      pal('rangeen', 'Colour', 'Ivory & gold', false, ['colour', 'color', 'white', 'gold'], { heroFrom: '#ffffff', heroVia: '#f8f2e6', heroTo: '#ece2cc', heroText: '#2a2a2a', accent: '#e86a9a', primary: '#2a2a2a', heading: '#2a2a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#d4a640', deep: '#1a1a1a' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#fff7f8', heroVia: '#fbe4e8', heroTo: '#f2c8d0', heroText: '#2a2a2a', accent: '#c0727a', primary: '#3a2228', heading: '#3a2228', surface: '#fff7f8', chip: 'rgba(42,42,42,.06)', alt: '#d4a640', deep: '#2a1018' }),
      pal('neela', 'Sky', 'Blue & teal', false, ['blue', 'sky'], { heroFrom: '#f6faff', heroVia: '#e2eefb', heroTo: '#c6dcf4', heroText: '#2a2a2a', accent: '#3a6ab8', primary: '#1e2a3a', heading: '#1e2a3a', surface: '#f6faff', chip: 'rgba(42,42,42,.06)', alt: '#d4a640', deep: '#101a2a' }),
    ],
  },
  {
    id: 'dost', name: 'Jungle Dost', tagline: 'A monkey on a branch and four jungle friends', occasion: 'birthday',
    description: 'A monkey swings from a leafy branch while four friends, a tiger cub, a giraffe, an elephant and a lion, sit together on the grass. Leafy corners, a faint rainbow, butterflies and hearts. Made for little ones.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'First birthdays and children’s parties',
    words: ['birthday', 'janamdin', 'first birthday', 'kids', 'children', 'jungle', 'animals', 'monkey', 'lion', 'giraffe', 'tiger', 'elephant', 'cute', 'cartoon', 'wild one'],
    cultures: '*',
    palettes: [
      pal('jungle', 'Jungle Green', 'Green', false, ['green', 'jungle'], { heroFrom: '#ffffff', heroVia: '#eef6e6', heroTo: '#d8ecc8', heroText: '#2a2a2a', accent: '#c9762a', primary: '#3f6a2a', heading: '#3f6a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f2a03a', deep: '#1e3414' }),
      pal('neela', 'Sky Blue', 'Blue & teal', false, ['blue', 'sky', 'boy'], { heroFrom: '#ffffff', heroVia: '#e6f0fb', heroTo: '#cfe0f4', heroText: '#2a2a2a', accent: '#c9762a', primary: '#2a5a9a', heading: '#2a5a9a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f2a03a', deep: '#142a4a' }),
      pal('gulabi', 'Pink', 'Pink', false, ['pink', 'girl'], { heroFrom: '#ffffff', heroVia: '#fdeaf0', heroTo: '#f6d0dc', heroText: '#2a2a2a', accent: '#c9762a', primary: '#a83a6a', heading: '#a83a6a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f2a03a', deep: '#4a1430' }),
      pal('laal', 'Berry Red', 'Red', false, ['red', 'berry', 'laal'], { heroFrom: '#ffffff', heroVia: '#fbe8e4', heroTo: '#f2cfc8', heroText: '#2a2a2a', accent: '#c9762a', primary: '#b0382a', heading: '#b0382a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f2a03a', deep: '#4a1410' }),
    ],
  },
  {
    id: 'khilone', name: 'Khilone', tagline: 'A child hugging the age as a big toy number', occasion: 'birthday',
    description: 'A watercolour sky with soft balloons and bead garlands, and below, a little one on a playmat hugging the age as a big toy number between its neighbours (0, 1, 2 for a first birthday). Hearts float.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'First birthdays and toddlers',
    words: ['birthday', 'janamdin', 'first birthday', 'kids', 'children', 'toddler', 'numbers', 'toys', 'khilone', 'watercolour', 'balloons', 'cute', 'cartoon'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Sky & Pink', 'Pink', false, ['pink', 'sky', 'pastel'], { heroFrom: '#fdf8fb', heroVia: '#cfe6f8', heroTo: '#f8d6e0', heroText: '#2a2a2a', accent: '#e8607a', primary: '#e8607a', heading: '#2a2a2a', surface: '#fdf8fb', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#3a1a24' }),
      pal('aasmaan', 'Sky Blue', 'Blue & teal', false, ['blue', 'sky', 'boy'], { heroFrom: '#f8fbff', heroVia: '#cfe0fb', heroTo: '#d6f0e8', heroText: '#2a2a2a', accent: '#3a7ad6', primary: '#3a7ad6', heading: '#2a2a2a', surface: '#f8fbff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#142a4a' }),
      pal('peela', 'Sunshine', 'Orange & yellow', false, ['yellow', 'sunshine', 'peela'], { heroFrom: '#fffcf4', heroVia: '#fff0c0', heroTo: '#ffe0c8', heroText: '#2a2a2a', accent: '#e8861a', primary: '#e8861a', heading: '#2a2a2a', surface: '#fffcf4', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#4a2a0a' }),
      pal('jamuni', 'Lilac', 'Purple', false, ['purple', 'lilac', 'lavender'], { heroFrom: '#fcf9ff', heroVia: '#e6dcfb', heroTo: '#fbd6e6', heroText: '#2a2a2a', accent: '#8a4ad6', primary: '#8a4ad6', heading: '#2a2a2a', surface: '#fcf9ff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#2a1450' }),
    ],
  },
  {
    id: 'pari', name: 'Nanhi Pari', tagline: 'Your photo with a satin bow, butterflies and blossoms', occasion: 'birthday',
    description: 'For a little princess: your photo across the top with petals drifting over it, a satin ribbon with a big bow, a soft gingham page with butterflies trailing dotted hearts, and blossoms along the foot.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Girls’ birthdays, with a photo',
    words: ['birthday', 'janamdin', 'girl', 'princess', 'pari', 'bow', 'ribbon', 'butterflies', 'blossoms', 'pink', 'photo', 'pastel'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Blossom Pink', 'Pink', false, ['pink', 'gulabi', 'blossom'], { heroFrom: '#fff8fa', heroVia: '#fbd3e0', heroTo: '#f4a8c0', heroText: '#2a2a2a', accent: '#e0708f', primary: '#c04a6a', heading: '#2a1a20', surface: '#fff8fa', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#4a1424' }),
      pal('lavender', 'Lavender', 'Purple', false, ['lavender', 'purple', 'lilac'], { heroFrom: '#fbf8ff', heroVia: '#e6dcf6', heroTo: '#c8b0ea', heroText: '#2a2a2a', accent: '#9a6ad0', primary: '#7a4ab0', heading: '#221a2e', surface: '#fbf8ff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#2a1450' }),
      pal('aasmani', 'Powder Blue', 'Blue & teal', false, ['blue', 'powder', 'sky'], { heroFrom: '#f8fbff', heroVia: '#d6e8f8', heroTo: '#a8c8ec', heroText: '#2a2a2a', accent: '#4a7ac0', primary: '#3a5aa0', heading: '#1a2230', surface: '#f8fbff', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#142a4a' }),
      pal('peach', 'Peach', 'Orange & yellow', false, ['peach', 'coral', 'orange'], { heroFrom: '#fffaf6', heroVia: '#fde0d0', heroTo: '#f6b8a0', heroText: '#2a2a2a', accent: '#e0805a', primary: '#c0603a', heading: '#2a1a14', surface: '#fffaf6', chip: 'rgba(42,42,42,.06)', alt: '#f6c94a', deep: '#4a2010' }),
    ],
  },
  {
    id: 'lantern', name: 'Red Lantern', tagline: 'Gifts exchanged in a courtyard of red lanterns', occasion: 'engagement',
    description: 'The couple exchange a red-wrapped gift in a wooden courtyard hung with red lanterns and cherry blossom, both families clapping, mooncakes and red envelopes on the table.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'chinese', 'red lanterns', 'cherry blossom', 'courtyard', 'qipao', 'betrothal', 'red'],
    cultures: ['modern', 'other', 'buddhist'],
    palettes: [
      pal('ivory', 'Red Lantern', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf1ea', heroVia: '#fbf1ea', heroTo: '#fbf1ea', heroText: '#4a1418', accent: '#b0242a', primary: '#b0242a', heading: '#4a1418', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c0b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'picado', name: 'Papel Picado', tagline: 'A ring slipped on under bright papel picado', occasion: 'engagement',
    description: 'The couple slip on a ring in a sunny hacienda courtyard strung with papel picado, she in an embroidered white dress with ribbons in her braid, the family clapping among marigolds.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'mexican', 'papel picado', 'hacienda', 'courtyard', 'embroidered', 'marigold', 'colourful', 'fiesta'],
    cultures: ['modern', 'christian', 'other'],
    palettes: [
      pal('ivory', 'Papel Picado', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf6ec', heroVia: '#fdf6ec', heroTo: '#fdf6ec', heroText: '#3a2a1e', accent: '#c2457a', primary: '#c2457a', heading: '#3a2a1e', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f6c8a8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'hanok', name: 'Hanok', tagline: 'A gift box offered in a wooden hanok', occasion: 'engagement',
    description: 'The couple kneel on a wooden hanok floor, he offering a gift wrapped in blue and red silk, she in a blush hanbok, the parents seated behind, pine trees and tiled roofs outside.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'korean', 'hanbok', 'hanok', 'gift', 'pine', 'pastel', 'calm'],
    cultures: ['modern', 'buddhist', 'other'],
    palettes: [
      pal('ivory', 'Hanok', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f8f2f2', heroVia: '#f8f2f2', heroTo: '#f8f2f2', heroText: '#2a2a40', accent: '#5a4a8a', primary: '#5a4a8a', heading: '#2a2a40', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#d8cce8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'habesha', name: 'Habesha', tagline: 'Rings in white and gold habesha dress', occasion: 'engagement',
    description: 'The couple exchange rings in white habesha clothes trimmed with woven gold, a coffee pot steaming beside them, flowers over the window and the family in white shawls cheering.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'ethiopian', 'habesha', 'white', 'gold', 'coffee ceremony', 'embroidered'],
    cultures: ['modern', 'christian', 'other'],
    palettes: [
      pal('ivory', 'Habesha', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf9f0', heroVia: '#fdf9f0', heroTo: '#fdf9f0', heroText: '#3a2a14', accent: '#a8801a', primary: '#a8801a', heading: '#3a2a14', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#ecdcb0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'bosphorus', name: 'Bosphorus', tagline: 'A red ribbon cut by the Bosphorus', occasion: 'engagement',
    description: 'The couple’s ribbon tied between their rings is cut by an elder, in a bright room over the Bosphorus and its bridge, tea and baklava on the table, the family on the sofas.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'turkish', 'istanbul', 'bosphorus', 'red ribbon', 'ring', 'sea view', 'modern'],
    cultures: ['modern', 'muslim', 'other'],
    palettes: [
      pal('ivory', 'Bosphorus', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f9f2ee', heroVia: '#f9f2ee', heroTo: '#f9f2ee', heroText: '#3a2430', accent: '#a85a6a', primary: '#a85a6a', heading: '#3a2430', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#ecc8cc', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'andes', name: 'Andes', tagline: 'Hands joined high in the Andes', occasion: 'engagement',
    description: 'The couple join hands in woven ponchos and bright skirts in the high Andes, terraced fields and peaks behind, corn, bread and coca leaves on a stone altar, the village clapping.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'peruvian', 'andes', 'mountains', 'poncho', 'woven', 'colourful', 'village'],
    cultures: ['modern', 'christian', 'other'],
    palettes: [
      pal('ivory', 'Andes', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf3ea', heroVia: '#fbf3ea', heroTo: '#fbf3ea', heroText: '#3a1a14', accent: '#b0302a', primary: '#b0302a', heading: '#3a1a14', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c8a8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'kebaya', name: 'Kebaya', tagline: 'A ring in a carved wooden pendopo', occasion: 'engagement',
    description: 'The couple sit in carved chairs in a teak pavilion, she in a lace kebaya and batik, he in a black beskap and blangkon, gifts in glass boxes before them, the family in batik.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'indonesian', 'javanese', 'kebaya', 'batik', 'teak', 'carved', 'lamaran'],
    cultures: ['modern', 'muslim', 'other'],
    palettes: [
      pal('ivory', 'Kebaya', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f9f1ea', heroVia: '#f9f1ea', heroTo: '#f9f1ea', heroText: '#3a2414', accent: '#8a5a2a', primary: '#8a5a2a', heading: '#3a2414', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#e6ceb4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'santorini', name: 'Santorini', tagline: 'Rings blessed above the Aegean', occasion: 'engagement',
    description: 'A priest blesses the rings at a long table on a terrace over the Aegean, white houses and blue domes on the cliff, olive branches, candles and wine, the parents clapping.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'greek', 'santorini', 'sea', 'blue', 'white', 'olive', 'priest', 'terrace'],
    cultures: ['christian', 'modern'],
    palettes: [
      pal('ivory', 'Santorini', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f6fa', heroVia: '#f2f6fa', heroTo: '#f2f6fa', heroText: '#1a2a40', accent: '#2a5a9a', primary: '#2a5a9a', heading: '#1a2a40', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8d8ec', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'majlis', name: 'Majlis', tagline: 'A ring in a golden majlis', occasion: 'engagement',
    description: 'The couple sit on a gilded sofa as he slips a ring on her finger, she in embroidered champagne lace, incense burners smoking, dates and coffee on carved tables, the family behind.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'arab', 'gulf', 'majlis', 'gold', 'incense', 'dates', 'elegant', 'khaleeji'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Majlis', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fbf5ec', heroVia: '#fbf5ec', heroTo: '#fbf5ec', heroText: '#3a2414', accent: '#9a7a3a', primary: '#9a7a3a', heading: '#3a2414', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#ecdcc0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'orchard', name: 'Apple Orchard', tagline: 'Bread and blessings in an apple orchard', occasion: 'engagement',
    description: 'The couple hold a braided wedding loaf on an embroidered towel in an apple orchard, she in a flower crown with ribbons, both in red-stitched shirts, the family cheering.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'ukrainian', 'orchard', 'apple', 'flower crown', 'embroidered', 'korovai', 'red', 'folk'],
    cultures: ['christian', 'modern'],
    palettes: [
      pal('ivory', 'Apple Orchard', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf6f0', heroVia: '#fcf6f0', heroTo: '#fcf6f0', heroText: '#3a1a14', accent: '#b0242a', primary: '#b0242a', heading: '#3a1a14', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c4b4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'steppe', name: 'Steppe', tagline: 'Blue silk and milk bowls on the steppe', occasion: 'engagement',
    description: 'The couple hold milk bowls over a blue silk scarf outside a white ger, horses grazing on the green steppe under a wide blue sky, the families in embroidered robes.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'mongolian', 'steppe', 'ger', 'yurt', 'horses', 'blue sky', 'khadag'],
    cultures: ['buddhist', 'modern', 'other'],
    palettes: [
      pal('ivory', 'Steppe', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f6fa', heroVia: '#f2f6fa', heroTo: '#f2f6fa', heroText: '#1a2440', accent: '#2a4a8a', primary: '#2a4a8a', heading: '#1a2440', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8d4ec', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'kente', name: 'Kente', tagline: 'A ring in kente cloth, with gifts', occasion: 'engagement',
    description: 'The couple sit on a carved sofa in matching kente cloth as he slips on the ring, gift boxes and baskets around them and both families in kente cheering.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'ghanaian', 'african', 'kente', 'colourful', 'gifts', 'knocking', 'festive'],
    cultures: ['christian', 'modern', 'other'],
    palettes: [
      pal('ivory', 'Kente', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fdf6e8', heroVia: '#fdf6e8', heroTo: '#fdf6e8', heroText: '#3a2410', accent: '#b07a1a', primary: '#b07a1a', heading: '#3a2410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0d8a8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'midsummer', name: 'Midsummer', tagline: 'A ring under a wildflower arch', occasion: 'engagement',
    description: 'The couple exchange rings in folk dress under an arch of daisies and cornflowers among birch trees, a red cottage behind, friends raising glasses.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'swedish', 'scandinavian', 'midsummer', 'birch', 'wildflowers', 'folk', 'red cottage', 'green'],
    cultures: ['christian', 'modern'],
    palettes: [
      pal('ivory', 'Midsummer', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f4f8f6', heroVia: '#f4f8f6', heroTo: '#f4f8f6', heroText: '#1a2a3a', accent: '#2a4a8a', primary: '#2a4a8a', heading: '#1a2a3a', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8dce8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'aodai', name: 'Ao Dai', tagline: 'A ring in red and gold ao dai', occasion: 'engagement',
    description: 'The couple in red ao dai with gold phoenix and dragon exchange a ring before the family altar, red lacquered gift boxes, tea and fruit on the table, both families clapping.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'vietnamese', 'ao dai', 'red', 'gold', 'dragon', 'phoenix', 'altar', 'dam ngo'],
    cultures: ['buddhist', 'modern', 'other'],
    palettes: [
      pal('ivory', 'Ao Dai', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf0ea', heroVia: '#fcf0ea', heroTo: '#fcf0ea', heroText: '#4a1410', accent: '#b0242a', primary: '#b0242a', heading: '#4a1410', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0c0b0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'korowai', name: 'Korowai', tagline: 'Foreheads together in feather cloaks', occasion: 'engagement',
    description: 'The couple touch foreheads in feather korowai cloaks before a carved meeting house, greenstone pendants at their throats, the elders standing by.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'maori', 'new zealand', 'korowai', 'feather cloak', 'carved', 'greenstone', 'calm'],
    cultures: ['modern', 'christian', 'other'],
    palettes: [
      pal('ivory', 'Korowai', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f8f4ee', heroVia: '#f8f4ee', heroTo: '#f8f4ee', heroText: '#2a2420', accent: '#8a3a2a', primary: '#8a3a2a', heading: '#2a2420', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#e6ccc0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'yuino', name: 'Yuino', tagline: 'Gifts on lacquer trays, kneeling on tatami', occasion: 'engagement',
    description: 'The couple kneel on tatami in kimono and hakama, gifts tied with red and white cord on lacquered trays before them, a garden beyond the open shoji, the parents beside.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'japanese', 'kimono', 'tatami', 'shoji', 'garden', 'yuino', 'pastel', 'calm'],
    cultures: ['buddhist', 'modern', 'other'],
    palettes: [
      pal('ivory', 'Yuino', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#fcf4f2', heroVia: '#fcf4f2', heroTo: '#fcf4f2', heroText: '#2a2020', accent: '#b0405a', primary: '#b0405a', heading: '#2a2020', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#f0ccd4', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'gele', name: 'Gele', tagline: 'A ring in royal blue aso oke', occasion: 'engagement',
    description: 'The couple sit on a gilded sofa in royal blue aso oke and gele as he slips on the ring, coral beads at her throat, woven gift boxes at their feet, the family dancing and clapping.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'nigerian', 'yoruba', 'gele', 'aso oke', 'blue', 'coral beads', 'festive'],
    cultures: ['christian', 'muslim', 'modern'],
    palettes: [
      pal('ivory', 'Gele', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f4fb', heroVia: '#f2f4fb', heroTo: '#f2f4fb', heroText: '#1a2040', accent: '#2a3a9a', primary: '#2a3a9a', heading: '#1a2040', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8d0ee', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'tartan', name: 'Tartan', tagline: 'Hands fasted by a Highland loch', occasion: 'engagement',
    description: 'The couple’s hands are bound with tartan by a minister on the heather beside a Highland loch, light breaking through the clouds, a piper and the family in kilts.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'scottish', 'highlands', 'loch', 'tartan', 'kilt', 'handfasting', 'heather', 'bagpipes'],
    cultures: ['christian', 'modern'],
    palettes: [
      pal('ivory', 'Tartan', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f4f4ee', heroVia: '#f4f4ee', heroTo: '#f4f4ee', heroText: '#1e2a22', accent: '#3a5a3a', primary: '#3a5a3a', heading: '#1e2a22', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#d0dcc8', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'riad', name: 'Riad', tagline: 'A ring in a riad, by the fountain', occasion: 'engagement',
    description: 'The couple sit on a carved sofa in a tiled riad as he slips a ring on her finger, she in an emerald kaftan, mint tea and cookies on brass tables, orange trees and a fountain behind.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Engagements, painted',
    words: ['engagement', 'ring ceremony', 'sagai', 'roka', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'painted', 'world', 'moroccan', 'riad', 'kaftan', 'emerald', 'mint tea', 'tiles', 'fountain', 'arches'],
    cultures: ['muslim', 'nikah', 'modern'],
    palettes: [
      pal('ivory', 'Riad', 'Ivory & gold', false, ['light', 'painted'], { heroFrom: '#f2f8f4', heroVia: '#f2f8f4', heroTo: '#f2f8f4', heroText: '#1a2a20', accent: '#2a6a4a', primary: '#2a6a4a', heading: '#1a2a20', surface: '#fffcf8', chip: 'rgba(42,26,20,.06)', alt: '#c8e0d0', deep: '#1a0e0a' }),
    ],
  },
  {
    id: 'savedate', name: 'Save the Date', tagline: 'Your photo melting into the page, with big script', occasion: 'engagement',
    description: 'Your photo across the top, melting softly into the page, then the words in big black script and fine serif type, your names joined by a heart. With no photo yet, a garden in soft light and white roses.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Engagements and save the dates, with a photo',
    words: ['save the date', 'photo', 'couple', 'modern', 'minimal', 'script', 'engagement', 'roka', 'white'],
    cultures: '*',
    palettes: [
      pal('safed', 'Classic White', 'Ivory & gold', false, ['white', 'classic', 'black'], { heroFrom: '#ffffff', heroVia: '#eef0ea', heroTo: '#e8e0d0', heroText: '#2a2a2a', accent: '#c8384a', primary: '#1a1a1a', heading: '#1a1a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#d0d8c8', deep: '#0a0a0a' }),
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'cream'], { heroFrom: '#fbf7ee', heroVia: '#f0e6d0', heroTo: '#e8d8b8', heroText: '#2a2a2a', accent: '#b8862b', primary: '#3a2a14', heading: '#3a2a14', surface: '#fbf7ee', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#1a1006' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#fff7f8', heroVia: '#f6e2e6', heroTo: '#efc8d0', heroText: '#2a2a2a', accent: '#c8384a', primary: '#4a1a24', heading: '#4a1a24', surface: '#fff7f8', chip: 'rgba(42,42,42,.06)', alt: '#f2a8b4', deep: '#2a0a10' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green'], { heroFrom: '#f6f9f4', heroVia: '#e2ecdf', heroTo: '#c8d8c0', heroText: '#2a2a2a', accent: '#5a7a4a', primary: '#1e2a1e', heading: '#1e2a1e', surface: '#f6f9f4', chip: 'rgba(42,42,42,.06)', alt: '#a8c0a0', deep: '#0e140e' }),
    ],
  },
  {
    id: 'wisteria', name: 'Wisteria', tagline: 'Purple wisteria and a ring exchange', occasion: 'engagement',
    description: 'Purple wisteria and leaves spill from a corner while the two of you slip on rings, hearts rising; your names in script, the date set like a printed card.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Engagements and ring ceremonies',
    words: ['engagement', 'ring ceremony', 'sagai', 'wisteria', 'purple', 'flowers', 'couple', 'illustrated', 'cartoon', 'rings', 'hearts'],
    cultures: '*',
    palettes: [
      pal('jamuni', 'Wisteria', 'Purple', false, ['purple', 'wisteria', 'lavender'], { heroFrom: '#ffffff', heroVia: '#d8ccf2', heroTo: '#ece4fa', heroText: '#2a2a2a', accent: '#8a6ad0', primary: '#4a3a14', heading: '#2a2a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#c8b4f0', deep: '#3a2a4a' }),
      pal('gulabi', 'Cherry Blossom', 'Pink', false, ['pink', 'blossom', 'cherry'], { heroFrom: '#ffffff', heroVia: '#f8d6e2', heroTo: '#fcecf2', heroText: '#2a2a2a', accent: '#e07a9a', primary: '#5a2a34', heading: '#2a1a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6b6c8', deep: '#4a2a34' }),
      pal('neela', 'Hydrangea', 'Blue & teal', false, ['blue', 'hydrangea'], { heroFrom: '#ffffff', heroVia: '#d6e2f6', heroTo: '#ecf2fc', heroText: '#2a2a2a', accent: '#5a7ad0', primary: '#1a2a4a', heading: '#1a2230', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#a8c0ec', deep: '#2a3a5a' }),
      pal('safed', 'White Jasmine', 'Ivory & gold', false, ['white', 'jasmine', 'ivory'], { heroFrom: '#ffffff', heroVia: '#eee8dc', heroTo: '#f6f2ea', heroText: '#2a2a2a', accent: '#c8bfae', primary: '#4a3a14', heading: '#2a2a2a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e8e0d0', deep: '#3a3428' }),
    ],
  },
  {
    id: 'sweethome', name: 'Sweet Home', tagline: 'A cottage in a cloud of watercolour', occasion: 'griha-pravesh',
    description: 'A cosy cottage with a red roof and flowers at the door, in a soft cloud of watercolour; your names in script, then the occasion’s name large and flowing.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Griha pravesh and housewarmings, any tradition',
    words: ['housewarming', 'griha pravesh', 'new home', 'sweet home', 'cottage', 'house', 'watercolour', 'pastel', 'modern'],
    cultures: '*',
    palettes: [
      pal('pastel', 'Pastel Wash', 'Pink', false, ['pastel', 'pink', 'blue'], { heroFrom: '#ffffff', heroVia: '#cfe2ee', heroTo: '#f6d0d8', heroText: '#2a2a2a', accent: '#c0503a', primary: '#c0503a', heading: '#1a1a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e0d0f0', deep: '#1a1a1a' }),
      pal('hara', 'Garden', 'Green', false, ['green', 'garden'], { heroFrom: '#ffffff', heroVia: '#d6ecd0', heroTo: '#f6e8c0', heroText: '#2a2a2a', accent: '#3f7a3a', primary: '#b0402a', heading: '#1a2a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#c8e0f0', deep: '#0e1a0e' }),
      pal('peela', 'Sunny', 'Orange & yellow', false, ['yellow', 'sunny'], { heroFrom: '#ffffff', heroVia: '#fbe6b0', heroTo: '#f6d0b8', heroText: '#2a2a2a', accent: '#c0702a', primary: '#a83a2a', heading: '#2a1a0a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#cfe2ee', deep: '#2a1a0a' }),
      pal('neela', 'Sea Breeze', 'Blue & teal', false, ['blue', 'teal', 'sea'], { heroFrom: '#ffffff', heroVia: '#c8e0ec', heroTo: '#d8ecea', heroText: '#2a2a2a', accent: '#2a6a8a', primary: '#2a6a8a', heading: '#10202a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e8e0f4', deep: '#10202a' }),
    ],
  },
  {
    id: 'genda', name: 'Genda', tagline: 'Marigold strands, banana leaves and a kalash', occasion: 'griha-pravesh',
    description: 'Strands of marigolds hang across the top, longest at the sides, with banana leaves, a copper kalash with a coconut and mango leaves, and a faint Ganesha behind the words.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh and vastu shanti',
    words: ['griha pravesh', 'housewarming', 'marigold', 'genda', 'kalash', 'coconut', 'banana leaves', 'ganesha', 'puja', 'traditional', 'yellow'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('genda', 'Marigold', 'Orange & yellow', false, ['marigold', 'orange', 'yellow'], { heroFrom: '#ffffff', heroVia: '#fdeccc', heroTo: '#fbd9a0', heroText: '#2a2a2a', accent: '#d9822a', primary: '#a8321e', heading: '#2a1a0a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f7c21b', deep: '#2a1a0a' }),
      pal('kesar', 'Saffron', 'Red', false, ['saffron', 'red', 'kesar'], { heroFrom: '#fffaf2', heroVia: '#fbe0c0', heroTo: '#f6c4a0', heroText: '#2a2a2a', accent: '#c0502a', primary: '#9a1a1a', heading: '#3a1006', surface: '#fffaf2', chip: 'rgba(42,42,42,.06)', alt: '#f28c28', deep: '#3a1006' }),
      pal('hara', 'Leafy', 'Green', false, ['green', 'leafy'], { heroFrom: '#fbfdf8', heroVia: '#e6f2d8', heroTo: '#d0e6c0', heroText: '#2a2a2a', accent: '#4a8a2a', primary: '#2a5a1a', heading: '#1a2a0e', surface: '#fbfdf8', chip: 'rgba(42,42,42,.06)', alt: '#f7c21b', deep: '#0e1a06' }),
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'cream', 'gold'], { heroFrom: '#fbf6ea', heroVia: '#f4e6c8', heroTo: '#ecd8a8', heroText: '#2a2a2a', accent: '#b0781e', primary: '#7a3a10', heading: '#3a2006', surface: '#fbf6ea', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#3a2006' }),
    ],
  },
  {
    id: 'vandana', name: 'Vandana', tagline: 'A gold Ganesha framed in marigold garlands', occasion: 'griha-pravesh',
    description: 'A gold Ganesha in a soft glow at the top, framed by marigold garlands down both sides and across, a faint outline of a home behind your names and the occasion in bold.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Griha pravesh, vastu shanti and puja',
    words: ['griha pravesh', 'housewarming', 'ganesha', 'ganpati', 'marigold', 'garland', 'puja', 'traditional', 'gold'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('sona', 'Gold', 'Ivory & gold', false, ['gold', 'yellow'], { heroFrom: '#ffffff', heroVia: '#fbe8c8', heroTo: '#f6d6a0', heroText: '#2a2a2a', accent: '#c8902c', primary: '#c0502a', heading: '#1a1a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f7c21b', deep: '#1a1a1a' }),
      pal('kesar', 'Saffron', 'Orange & yellow', false, ['saffron', 'orange'], { heroFrom: '#fffaf2', heroVia: '#fbd9b0', heroTo: '#f6c090', heroText: '#2a2a2a', accent: '#d9662a', primary: '#a8321e', heading: '#2a1006', surface: '#fffaf2', chip: 'rgba(42,42,42,.06)', alt: '#f28c28', deep: '#2a1006' }),
      pal('laal', 'Kumkum Red', 'Red', false, ['red', 'kumkum'], { heroFrom: '#fff8f6', heroVia: '#fbd6cc', heroTo: '#f2b0a0', heroText: '#2a2a2a', accent: '#b02a2a', primary: '#8a1a1a', heading: '#2a0a0a', surface: '#fff8f6', chip: 'rgba(42,42,42,.06)', alt: '#f28c28', deep: '#2a0a0a' }),
      pal('neela', 'Peacock', 'Blue & teal', false, ['peacock', 'blue', 'teal'], { heroFrom: '#f6fbfc', heroVia: '#d0ecf0', heroTo: '#a8d8e0', heroText: '#2a2a2a', accent: '#1a7a8a', primary: '#0e4a6a', heading: '#0a1a2a', surface: '#f6fbfc', chip: 'rgba(42,42,42,.06)', alt: '#f7c21b', deep: '#0a1a2a' }),
    ],
  },
  {
    id: 'katha', name: 'Satyanarayan Katha', tagline: 'A cream arch, lotus strands and the puja chowki', occasion: 'griha-pravesh',
    description: 'For a griha pravesh with Satyanarayan katha: a soft cream arch hung with lotus strands, banana leaves, and below, the puja chowki with its kalash, coconut, lamp and fruit, lotuses at the foot.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Griha pravesh with Satyanarayan puja, vastu shanti',
    words: ['satyanarayan', 'katha', 'puja', 'pooja', 'griha pravesh', 'housewarming', 'lotus', 'kalash', 'banana leaves', 'arch', 'cream', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Lotus', 'Ivory & gold', false, ['ivory', 'cream', 'lotus'], { heroFrom: '#f6f1e2', heroVia: '#ece4cc', heroTo: '#f3a3b8', heroText: '#2a2a2a', accent: '#b08a2e', primary: '#8a3a14', heading: '#2a1a0a', surface: '#fffdf4', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#2a1a0a' }),
      pal('kesar', 'Saffron', 'Orange & yellow', false, ['saffron', 'orange'], { heroFrom: '#fdf0dc', heroVia: '#f6dcb0', heroTo: '#f3a3b8', heroText: '#2a2a2a', accent: '#c0702a', primary: '#9a2a14', heading: '#2a1006', surface: '#fffaf0', chip: 'rgba(42,42,42,.06)', alt: '#f28c28', deep: '#2a1006' }),
      pal('gulabi', 'Lotus Pink', 'Pink', false, ['pink', 'lotus'], { heroFrom: '#fbeef0', heroVia: '#f2dce0', heroTo: '#e88aa0', heroText: '#2a2a2a', accent: '#b08a2e', primary: '#8a1a3a', heading: '#2a0a14', surface: '#fffafa', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#2a0a14' }),
      pal('pista', 'Mint', 'Green', false, ['mint', 'green'], { heroFrom: '#eef6f0', heroVia: '#dcebe0', heroTo: '#f3a3b8', heroText: '#2a2a2a', accent: '#8a7a2a', primary: '#1f5a3a', heading: '#10241a', surface: '#fbfefb', chip: 'rgba(42,42,42,.06)', alt: '#e9c46a', deep: '#10241a' }),
    ],
  },
  {
    id: 'seemant', name: 'Seemant', tagline: 'The mother-to-be on a throne, her husband beside her', occasion: 'godh-bharai',
    description: 'Big blooms spill from a corner; the mother-to-be sits on an ornate gold chair in her saree, hands on her bump, her husband standing proudly beside her. The occasion’s name in flowing script.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'saree', 'throne', 'flowers'],
    cultures: '*',
    palettes: [
      pal('peach', 'Peach Bloom', 'Orange & yellow', false, ['peach', 'orange', 'coral'], { heroFrom: '#ffffff', heroVia: '#e6f2ea', heroTo: '#f6b890', heroText: '#2a2a2a', accent: '#e0703a', primary: '#c0502a', heading: '#2a1a14', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6d4a8', deep: '#14301f' }),
      pal('gulabi', 'Rose', 'Pink', false, ['pink', 'rose'], { heroFrom: '#ffffff', heroVia: '#f8e2ea', heroTo: '#f2a8c0', heroText: '#2a2a2a', accent: '#c0386a', primary: '#a83a5a', heading: '#2a1018', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f6d0dc', deep: '#4a1a2a' }),
      pal('haldi', 'Turmeric', 'Orange & yellow', false, ['yellow', 'turmeric', 'haldi'], { heroFrom: '#ffffff', heroVia: '#fbf0c8', heroTo: '#f6d070', heroText: '#2a2a2a', accent: '#2f8a4a', primary: '#c0702a', heading: '#2a1a06', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f7c21b', deep: '#14301f' }),
      pal('jamuni', 'Orchid', 'Purple', false, ['purple', 'orchid'], { heroFrom: '#ffffff', heroVia: '#ece0f6', heroTo: '#d0b0ea', heroText: '#2a2a2a', accent: '#8a3ab0', primary: '#6a2a8a', heading: '#1e1028', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#e8d4f4', deep: '#2a1040' }),
    ],
  },
  {
    id: 'mamta', name: 'Mamta', tagline: 'The mother-to-be in profile, eucalyptus above', occasion: 'godh-bharai',
    description: 'Calm and modern: eucalyptus and white berries along the top, and the mother-to-be in profile in a flowing gown, eyes closed, cradling her bump, two little hearts beside her.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Baby showers and godh bharai, modern',
    words: ['baby shower', 'godh bharai', 'mother to be', 'maternity', 'profile', 'eucalyptus', 'minimal', 'modern', 'illustrated', 'gown'],
    cultures: '*',
    palettes: [
      pal('laal', 'Wine', 'Red', false, ['wine', 'red', 'maroon'], { heroFrom: '#ffffff', heroVia: '#f2eeea', heroTo: '#e8dcd6', heroText: '#2a2a2a', accent: '#c8384a', primary: '#a83a4a', heading: '#1a1a1a', surface: '#f8f8f6', chip: 'rgba(42,42,42,.06)', alt: '#e8a0a8', deep: '#3a0a14' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#ffffff', heroVia: '#f8eef0', heroTo: '#f2dce0', heroText: '#2a2a2a', accent: '#e0708f', primary: '#e08aa0', heading: '#2a1a20', surface: '#fffafb', chip: 'rgba(42,42,42,.06)', alt: '#f6c6d0', deep: '#4a1424' }),
      pal('neela', 'Dusty Blue', 'Blue & teal', false, ['blue', 'dusty blue'], { heroFrom: '#ffffff', heroVia: '#eef2f6', heroTo: '#d8e2ec', heroText: '#2a2a2a', accent: '#5a7aa0', primary: '#6a8ab0', heading: '#1a2230', surface: '#f8fafc', chip: 'rgba(42,42,42,.06)', alt: '#c0d0e0', deep: '#142a4a' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green', 'olive'], { heroFrom: '#ffffff', heroVia: '#eef2ec', heroTo: '#dce6d8', heroText: '#2a2a2a', accent: '#5a7a4a', primary: '#7a9a6a', heading: '#1e2a1e', surface: '#f8faf6', chip: 'rgba(42,42,42,.06)', alt: '#c8d8c0', deep: '#141e14' }),
    ],
  },
  {
    id: 'hamsafar', name: 'Hamsafar', tagline: 'The parents-to-be, a marble wash and gold', occasion: 'godh-bharai',
    description: 'A watercolour marble wash with fine gold veins, and the parents-to-be before a gold arch, his arm round her, both hands on the bump; the occasion in big gold script, the words aligned to the right.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai',
    words: ['baby shower', 'godh bharai', 'parents to be', 'couple', 'marble', 'gold', 'watercolour', 'modern', 'illustrated', 'cartoon'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Rose Marble', 'Pink', false, ['pink', 'rose', 'marble'], { heroFrom: '#ffffff', heroVia: '#f6d6dc', heroTo: '#f2e0d6', heroText: '#2a2a2a', accent: '#c0607a', primary: '#c0708f', heading: '#1a1a1a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#a8c8e0', deep: '#4a1a2a' }),
      pal('peach', 'Peach Marble', 'Orange & yellow', false, ['peach', 'coral'], { heroFrom: '#ffffff', heroVia: '#fbe0cc', heroTo: '#f6e6d8', heroText: '#2a2a2a', accent: '#d0704a', primary: '#c0604a', heading: '#1a1410', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#b8d0c8', deep: '#3a1a10' }),
      pal('lavender', 'Lilac Marble', 'Purple', false, ['lilac', 'lavender', 'purple'], { heroFrom: '#ffffff', heroVia: '#e8dcf4', heroTo: '#f0e8f6', heroText: '#2a2a2a', accent: '#8a5ab8', primary: '#7a4aa0', heading: '#1a1424', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#c8d8ec', deep: '#2a1440' }),
      pal('aasmani', 'Sky Marble', 'Blue & teal', false, ['blue', 'sky'], { heroFrom: '#ffffff', heroVia: '#d6e6f4', heroTo: '#e6eef6', heroText: '#2a2a2a', accent: '#4a7ab0', primary: '#3a6a9a', heading: '#10182a', surface: '#ffffff', chip: 'rgba(42,42,42,.06)', alt: '#f2c8b4', deep: '#14243a' }),
    ],
  },
  // ── Godh Bharai looks: offered only for that occasion, in every tradition ──
  {
    id: 'choodi', name: 'Choodiyan', tagline: 'Glass bangles fanned like a rainbow', occasion: 'godh-bharai',
    description: 'Stacks of glass bangles in every colour, each with a glint of light, fan around the top like a rainbow, gold bangles between them and a strand of jasmine below. A soft sheen passes over the glass; each function is a card ringed like a bangle.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh Bharai, Valaikaapu and Bangle ceremonies',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'valaikappu', 'bangles', 'choodi', 'choodiyan', 'glass', 'jasmine'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Rose Glass', 'Pink', false, ['pink', 'rose', 'gulabi'], { heroFrom: '#fff6f8', heroVia: '#ffe6ee', heroTo: '#ffd0de', heroText: '#5a1238', accent: '#d6336c', primary: '#9a1a4a', heading: '#5a1238', surface: '#fff8fa', chip: 'rgba(90,18,56,.06)', alt: '#e8a51a', deep: '#3a0a24' }),
      pal('hara', 'Mehndi Green', 'Green', false, ['green', 'mehndi', 'hara'], { heroFrom: '#f8fcf2', heroVia: '#e8f3d8', heroTo: '#cfe4b0', heroText: '#22381a', accent: '#2e8a3a', primary: '#a8321e', heading: '#1e3a1a', surface: '#fbfdf6', chip: 'rgba(34,56,26,.06)', alt: '#e8a51a', deep: '#14240f' }),
      pal('peela', 'Haldi Yellow', 'Orange & yellow', false, ['yellow', 'haldi', 'peela'], { heroFrom: '#fffbea', heroVia: '#fff1c4', heroTo: '#ffe08a', heroText: '#4a3008', accent: '#e07a10', primary: '#a8321e', heading: '#5a3408', surface: '#fffbf0', chip: 'rgba(74,48,8,.06)', alt: '#c9962e', deep: '#3a2406' }),
      pal('neela', 'Glass Blue', 'Blue & teal', false, ['blue', 'neela', 'glass'], { heroFrom: '#f4f8ff', heroVia: '#e2ecff', heroTo: '#c8daff', heroText: '#14285a', accent: '#2a5ad6', primary: '#9a1a6a', heading: '#14285a', surface: '#f8faff', chip: 'rgba(20,40,90,.06)', alt: '#e8a51a', deep: '#0a1a3a' }),
    ],
  },
  {
    id: 'jhoola', name: 'Jhoola', tagline: 'A flower swing for the mother-to-be', occasion: 'godh-bharai',
    description: 'The flower swing the mother-to-be sits on: ropes wound with marigolds and jasmine hang from a garlanded beam and the cushioned seat sways gently while petals drift down. Each function is a card hung from two flower ropes.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Godh Bharai, Seemantham, Dohale Jevan and baby showers',
    words: ['godh bharai', 'baby shower', 'seemantham', 'dohale jevan', 'simant', 'swing', 'jhoola', 'jhula', 'flowers', 'marigold', 'pastel'],
    cultures: '*',
    palettes: [
      pal('kesar', 'Saffron', 'Orange & yellow', false, ['saffron', 'kesar', 'orange'], { heroFrom: '#fffaf0', heroVia: '#ffeccc', heroTo: '#ffd59a', heroText: '#4a2a10', accent: '#e8641a', primary: '#a8321e', heading: '#5a2a10', surface: '#fffaf2', chip: 'rgba(74,42,16,.06)', alt: '#f2b51a', deep: '#3a1a08' }),
      pal('pista', 'Pistachio', 'Green', false, ['pistachio', 'pista', 'green', 'mint'], { heroFrom: '#f8fdf2', heroVia: '#e6f5d8', heroTo: '#cfe9b8', heroText: '#2a3a1a', accent: '#d6336c', primary: '#4a7a2a', heading: '#2a4a1a', surface: '#fbfef6', chip: 'rgba(42,58,26,.06)', alt: '#f4b63a', deep: '#1a2a10' }),
      pal('gulabi', 'Lotus Pink', 'Pink', false, ['pink', 'lotus', 'gulabi'], { heroFrom: '#fff8fa', heroVia: '#ffe4ec', heroTo: '#ffc8d8', heroText: '#5a1a32', accent: '#e8467a', primary: '#9a2a4a', heading: '#5a1a32', surface: '#fff9fb', chip: 'rgba(90,26,50,.06)', alt: '#f2b51a', deep: '#3a0a20' }),
      pal('lavender', 'Lavender', 'Purple', false, ['lavender', 'lilac', 'purple'], { heroFrom: '#faf8ff', heroVia: '#ece6ff', heroTo: '#d8ccff', heroText: '#2e1a5a', accent: '#7a4ad6', primary: '#5a2aa8', heading: '#2e1a5a', surface: '#fbfaff', chip: 'rgba(46,26,90,.06)', alt: '#f2b51a', deep: '#1e0f3a' }),
    ],
  },
  {
    id: 'lori', name: 'Lori', tagline: 'A lullaby moon and twinkling stars', occasion: 'godh-bharai',
    description: 'A soft night sky like a lullaby: a crescent moon rests on a cloud with a little star hanging from it, stars twinkle and clouds drift. The names in a gentle script; each function is a cloud-edged card.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers, Godh Bharai and Sadh',
    words: ['godh bharai', 'baby shower', 'sadh', 'moon', 'stars', 'lullaby', 'lori', 'night', 'clouds', 'twinkle'],
    cultures: '*',
    palettes: [
      pal('neela', 'Night Blue', 'Blue & teal', true, ['blue', 'night', 'neela'], { heroFrom: '#0e1a3a', heroVia: '#22346a', heroTo: '#3a4f8a', heroText: '#f4f6ff', accent: '#ffd98a', primary: '#2a4ab0', heading: '#1a2a5a', surface: '#f4f6fc', chip: 'rgba(255,255,255,.08)', alt: '#b8c8ff', deep: '#0a1228' }),
      pal('gulabi', 'Dusk Pink', 'Pink', true, ['pink', 'dusk', 'gulabi'], { heroFrom: '#3a1a3e', heroVia: '#7a3a6e', heroTo: '#c26a8e', heroText: '#fff4f8', accent: '#ffd2a0', primary: '#a83a6a', heading: '#5a1a42', surface: '#fff6f9', chip: 'rgba(255,255,255,.08)', alt: '#ffc8dc', deep: '#24081e' }),
      pal('teal', 'Teal Night', 'Blue & teal', true, ['teal', 'green', 'night'], { heroFrom: '#062a2e', heroVia: '#0f4a50', heroTo: '#2a6e70', heroText: '#effcfa', accent: '#ffe08a', primary: '#0f6a6a', heading: '#0f3a3e', surface: '#f2faf9', chip: 'rgba(255,255,255,.08)', alt: '#a8f0e0', deep: '#031a1c' }),
      pal('jamuni', 'Violet Night', 'Purple', true, ['purple', 'violet', 'jamuni'], { heroFrom: '#1a0e3a', heroVia: '#3a2270', heroTo: '#5a3a9a', heroText: '#f6f0ff', accent: '#ffd98a', primary: '#5a3ab0', heading: '#2e1a5a', surface: '#f7f4ff', chip: 'rgba(255,255,255,.08)', alt: '#d0c0ff', deep: '#0e0624' }),
    ],
  },
  // ── Naamkaran looks (naming, Annaprashan, Mundan…): offered only for that occasion, in every tradition ──
  {
    id: 'palna', name: 'Palna', tagline: 'A flower-hung cradle with dangling toys', occasion: 'naamkaran',
    description: 'A carved wooden cradle hung with flowers rocks gently, with a toy moon, star, parrot and ball dangling above it on ribbons against a pastel nursery wall. The baby’s name in a soft script; each function is a rounded card with a little star.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Naamkaran, Barasala, Barse and cradle ceremonies',
    words: ['naamkaran', 'naming ceremony', 'barasala', 'barse', 'cradle', 'palna', 'thottil', 'baby', 'pastel', 'toys'],
    cultures: '*',
    palettes: [
      pal('aasmaan', 'Baby Blue', 'Blue & teal', false, ['blue', 'baby blue', 'boy'], { heroFrom: '#f2f8ff', heroVia: '#e0eeff', heroTo: '#c8e0ff', heroText: '#1a3a5a', accent: '#4a8ad6', primary: '#2a5aa8', heading: '#1a3a5a', surface: '#f6faff', chip: 'rgba(26,58,90,.06)', alt: '#f2b51a', deep: '#0f2440' }),
      pal('gulabi', 'Baby Pink', 'Pink', false, ['pink', 'baby pink', 'girl'], { heroFrom: '#fff6f9', heroVia: '#ffe6ef', heroTo: '#ffcfe0', heroText: '#5a1a3a', accent: '#e8679a', primary: '#b03a6a', heading: '#5a1a3a', surface: '#fff9fb', chip: 'rgba(90,26,58,.06)', alt: '#f2b51a', deep: '#3a0a24' }),
      pal('pudina', 'Mint', 'Green', false, ['mint', 'green', 'pudina'], { heroFrom: '#f4fdf8', heroVia: '#e0f6ea', heroTo: '#c4ecd6', heroText: '#1a3a2a', accent: '#3aa86a', primary: '#2a7a4a', heading: '#1a3a2a', surface: '#f8fefb', chip: 'rgba(26,58,42,.06)', alt: '#f2b51a', deep: '#0f2418' }),
      pal('peach', 'Peach', 'Orange & yellow', false, ['peach', 'orange'], { heroFrom: '#fff8f2', heroVia: '#ffeadb', heroTo: '#ffd4b8', heroText: '#5a2a14', accent: '#f08a4a', primary: '#c0521e', heading: '#5a2a14', surface: '#fffaf6', chip: 'rgba(90,42,20,.06)', alt: '#e8b51a', deep: '#3a1a08' }),
    ],
  },
  {
    id: 'kadam', name: 'Nanhe Kadam', tagline: 'Tiny kumkum footprints walking to a rangoli', occasion: 'naamkaran',
    description: 'A trail of little kumkum footprints walks up the page between scattered rangoli flowers, each print appearing in turn, towards a small round rangoli. The baby’s name in round, gentle letters; each function is a card with a pair of footprints.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Naamkaran, Annaprashan and a baby’s first ceremonies',
    words: ['naamkaran', 'annaprashan', 'footprints', 'kadam', 'kumkum', 'lakshmi', 'baby', 'rangoli', 'first steps'],
    cultures: '*',
    palettes: [
      pal('kumkum', 'Kumkum Cream', 'Orange & yellow', false, ['cream', 'kumkum', 'red'], { heroFrom: '#fffaf2', heroVia: '#fff0dc', heroTo: '#ffe0c0', heroText: '#4a1a10', accent: '#e8641a', primary: '#c8102e', heading: '#4a1a10', surface: '#fffbf5', chip: 'rgba(74,26,16,.06)', alt: '#f2b51a', deep: '#2a0a06' }),
      pal('gulabi', 'Rose', 'Pink', false, ['pink', 'rose', 'gulabi'], { heroFrom: '#fff7f9', heroVia: '#ffe8ee', heroTo: '#ffd2de', heroText: '#5a1a32', accent: '#e8467a', primary: '#c8102e', heading: '#5a1a32', surface: '#fff9fb', chip: 'rgba(90,26,50,.06)', alt: '#f2b51a', deep: '#3a0a20' }),
      pal('neela', 'Sky', 'Blue & teal', false, ['blue', 'sky', 'neela'], { heroFrom: '#f4f9ff', heroVia: '#e2efff', heroTo: '#cbe2ff', heroText: '#14305a', accent: '#3a7ad6', primary: '#c8102e', heading: '#14305a', surface: '#f8fbff', chip: 'rgba(20,48,90,.06)', alt: '#f2b51a', deep: '#0a1a3a' }),
      pal('hara', 'Leaf', 'Green', false, ['green', 'leaf', 'hara'], { heroFrom: '#f7fcf2', heroVia: '#e8f5da', heroTo: '#d0ebb8', heroText: '#1e3a14', accent: '#3a9a3a', primary: '#c8102e', heading: '#1e3a14', surface: '#fafdf6', chip: 'rgba(30,58,20,.06)', alt: '#f2b51a', deep: '#10240a' }),
    ],
  },
  {
    id: 'katori', name: 'Katori', tagline: 'A silver bowl of kheer on a banana leaf', occasion: 'naamkaran',
    description: 'For the first rice: on a banana leaf sits a silver katori of kheer with a little spoon and a silver glass, ringed with marigolds, while a glint passes over the silver. The baby’s name below; each function is a card with a silver rim.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Annaprashan, Mukhe Bhaat, Choroonu and Naamkaran',
    words: ['annaprashan', 'annaprasana', 'mukhe bhaat', 'choroonu', 'first rice', 'silver', 'katori', 'kheer', 'banana leaf', 'naamkaran'],
    cultures: '*',
    palettes: [
      pal('neela', 'Peacock Blue', 'Blue & teal', true, ['blue', 'peacock', 'neela'], { heroFrom: '#06203a', heroVia: '#0f3a5e', heroTo: '#1f5a80', heroText: '#f0f6fb', accent: '#f2d27a', primary: '#0f3a5e', heading: '#0f3a5e', surface: '#f2f6f9', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#03101e' }),
      pal('lal', 'Kumkum Red', 'Red', true, ['red', 'kumkum', 'lal'], { heroFrom: '#3a060c', heroVia: '#6a0f1e', heroTo: '#8a1a2a', heroText: '#fff0e6', accent: '#f2c66d', primary: '#6a0f1e', heading: '#6a0f1e', surface: '#fbf1e6', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#1e0306' }),
      pal('hara', 'Banana Leaf', 'Green', true, ['green', 'banana leaf', 'hara'], { heroFrom: '#06200f', heroVia: '#0f3a1e', heroTo: '#1f5a30', heroText: '#f2f8ee', accent: '#f2d27a', primary: '#0f3a1e', heading: '#0f3a1e', surface: '#f2f7ef', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#031008' }),
      pal('jamuni', 'Plum', 'Purple', true, ['purple', 'plum', 'jamuni'], { heroFrom: '#1e0a26', heroVia: '#3a1446', heroTo: '#5a2066', heroText: '#fbf0ff', accent: '#f2d27a', primary: '#3a1446', heading: '#3a1446', surface: '#f8f2fa', chip: 'rgba(255,255,255,.08)', alt: '#ff9a2a', deep: '#0e0414' }),
    ],
  },
  // ── Anniversary looks: offered only for that occasion, in every tradition ──
  {
    id: 'tota', name: 'Tota-Maina', tagline: 'Two lovebirds on a mango branch', occasion: 'anniversary',
    description: 'The lovebirds of Indian folk tales: two parrots sit facing each other on a curving mango branch, heads leaning in to make a heart, among mango leaves, ripe mangoes and blossoms, with a little heart floating up between them. The years together hang in a gold ring below.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Wedding anniversaries at any year',
    words: ['anniversary', 'varshganth', 'saalgirah', 'lovebirds', 'parrots', 'tota maina', 'mango', 'love', 'couple'],
    cultures: '*',
    palettes: [
      pal('aam', 'Mango Cream', 'Orange & yellow', false, ['mango', 'cream', 'yellow'], { heroFrom: '#fffbf0', heroVia: '#fff1d0', heroTo: '#ffe0a0', heroText: '#4a2a10', accent: '#c9962e', primary: '#c0392b', heading: '#3a2a10', surface: '#fffbf3', chip: 'rgba(74,42,16,.06)', alt: '#e8a51a', deep: '#2a1a06' }),
      pal('gulabi', 'Rose', 'Pink', false, ['pink', 'rose', 'gulabi'], { heroFrom: '#fff6f8', heroVia: '#ffe4ec', heroTo: '#ffcadb', heroText: '#5a1a32', accent: '#c9962e', primary: '#b0244a', heading: '#5a1a32', surface: '#fff9fb', chip: 'rgba(90,26,50,.06)', alt: '#e8a51a', deep: '#3a0a20' }),
      pal('pista', 'Pistachio', 'Green', false, ['pistachio', 'green', 'mint'], { heroFrom: '#f7fcf2', heroVia: '#e6f3d6', heroTo: '#cde6b0', heroText: '#1e3a14', accent: '#c9962e', primary: '#a8321e', heading: '#1e3a14', surface: '#fafdf6', chip: 'rgba(30,58,20,.06)', alt: '#e8a51a', deep: '#10240a' }),
      pal('neela', 'Sky', 'Blue & teal', false, ['blue', 'sky', 'neela'], { heroFrom: '#f3f8ff', heroVia: '#e0ecfb', heroTo: '#c6dcf4', heroText: '#14305a', accent: '#c9962e', primary: '#b0244a', heading: '#14305a', surface: '#f7faff', chip: 'rgba(20,48,90,.06)', alt: '#e8a51a', deep: '#0a1a3a' }),
    ],
  },
  {
    id: 'jubilee', name: 'Jubilee', tagline: 'The years in silver, ruby, gold or diamond', occasion: 'anniversary',
    description: 'For milestone anniversaries: the years together in tall metallic numerals framed by two laurel branches, with interlinked rings below and a glint sweeping across the metal. Choose silver for a 25th, ruby for a 40th, gold for a 50th or diamond for a 60th.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Silver (25th), ruby (40th), golden (50th) and diamond (60th) anniversaries',
    words: ['anniversary', 'jubilee', 'silver jubilee', 'golden jubilee', 'ruby', 'diamond', '25th', '40th', '50th', '60th', 'rajat jayanti', 'swarna jayanti', 'laurel', 'rings'],
    cultures: '*',
    palettes: [
      pal('chandi', 'Silver (25th)', 'White & silver', true, ['silver', 'chandi', '25th', 'silver jubilee'], { heroFrom: '#0e1218', heroVia: '#232a36', heroTo: '#3a4454', heroText: '#f4f6f9', accent: '#d8dee8', primary: '#3a4454', heading: '#232a36', surface: '#f3f5f8', chip: 'rgba(255,255,255,.08)', alt: '#8a96a6', deep: '#06080c' }),
      pal('ruby', 'Ruby (40th)', 'Red', true, ['ruby', 'red', '40th'], { heroFrom: '#2a040c', heroVia: '#5a0a1c', heroTo: '#8a1430', heroText: '#fff0f2', accent: '#ff8aa0', primary: '#8a1430', heading: '#5a0a1c', surface: '#fdf2f4', chip: 'rgba(255,255,255,.08)', alt: '#c8102e', deep: '#18020a' }),
      pal('sona', 'Gold (50th)', 'Ivory & gold', true, ['gold', 'golden', 'sona', '50th', 'golden jubilee'], { heroFrom: '#1e1406', heroVia: '#3e2a0c', heroTo: '#5e4214', heroText: '#fff6e0', accent: '#f2c66d', primary: '#5e4214', heading: '#3e2a0c', surface: '#fbf5e8', chip: 'rgba(255,255,255,.08)', alt: '#b08a2e', deep: '#100a02' }),
      pal('heera', 'Diamond (60th)', 'Blue & teal', true, ['diamond', 'heera', 'platinum', '60th'], { heroFrom: '#08141e', heroVia: '#163248', heroTo: '#2a5470', heroText: '#f2fbff', accent: '#cfefff', primary: '#163248', heading: '#163248', surface: '#f2f8fb', chip: 'rgba(255,255,255,.08)', alt: '#7ab8d8', deep: '#040a10' }),
    ],
  },
  {
    id: 'yaadein', name: 'Yaadein', tagline: 'Two framed portraits under fairy lights', occasion: 'anniversary',
    description: 'Like the framed photos in every family home: two gilt oval frames hang side by side from marigold garlands under twinkling fairy lights, each with one partner’s initial, a little heart between them and the years together on a brass plaque. Each function is a photo print.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Anniversaries hosted by children and family',
    words: ['anniversary', 'memories', 'yaadein', 'photo', 'frames', 'portrait', 'fairy lights', 'family', 'nostalgic'],
    cultures: '*',
    palettes: [
      pal('chandan', 'Sandalwood', 'Ivory & gold', false, ['sandalwood', 'beige', 'cream'], { heroFrom: '#fbf5ea', heroVia: '#f2e4cc', heroTo: '#e2c9a0', heroText: '#3e2a14', accent: '#a8742a', primary: '#8a2a1a', heading: '#3e2a14', surface: '#fffaf2', chip: 'rgba(62,42,20,.06)', alt: '#c9962e', deep: '#2a1a08' }),
      pal('gulabi', 'Dusty Rose', 'Pink', false, ['pink', 'rose', 'dusty'], { heroFrom: '#fbf1f2', heroVia: '#f2dde0', heroTo: '#e2c0c6', heroText: '#4a1a24', accent: '#a84a5a', primary: '#8a2a3a', heading: '#4a1a24', surface: '#fdf6f7', chip: 'rgba(74,26,36,.06)', alt: '#c9962e', deep: '#2a0a12' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green'], { heroFrom: '#f3f6ef', heroVia: '#e2eadb', heroTo: '#c8d6bc', heroText: '#24331a', accent: '#5a7a3a', primary: '#8a3a2a', heading: '#24331a', surface: '#f8faf5', chip: 'rgba(36,51,26,.06)', alt: '#c9962e', deep: '#14200c' }),
      pal('neela', 'Dusk Blue', 'Blue & teal', false, ['blue', 'dusk'], { heroFrom: '#eef2f8', heroVia: '#dbe3ef', heroTo: '#bfcde2', heroText: '#1a2a44', accent: '#4a6a9a', primary: '#8a2a3a', heading: '#1a2a44', surface: '#f5f7fb', chip: 'rgba(26,42,68,.06)', alt: '#c9962e', deep: '#0c1424' }),
    ],
  },
  // ── Shradhanjali looks: calm and still, offered only for that occasion, in every tradition ──
  {
    id: 'dulaar', name: 'Dulaar', tagline: 'The couple on a flower swing, the grandmother feeding them', occasion: 'godh-bharai',
    description: 'The parents-to-be on a swing under marigold and rose garlands, the grandmother feeding them sweets. Your words sit on a panel of colour beneath.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'swing', 'jhoola', 'couple', 'grandmother', 'family', 'marigold', 'pergola'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'roop', name: 'Roop', tagline: 'A champagne silk gown under an arch of roses', occasion: 'godh-bharai',
    description: 'The mother-to-be in a champagne silk gown on a cream armchair under an arch of roses and pampas. Your words sit on a panel of colour beneath.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'arch', 'pampas', 'roses', 'garden', 'pastel', 'gown', 'silk', 'champagne', 'beige', 'western'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
    ],
  },
  {
    id: 'hariyali', name: 'Hariyali', tagline: 'A sage-green dress in a garden of roses', occasion: 'godh-bharai',
    description: 'The mother-to-be in a flowing sage-green dress on a cane chair under an arch of roses and pampas. Your words sit on a panel of colour beneath.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'arch', 'pampas', 'roses', 'garden', 'pastel', 'green', 'sage', 'dress', 'cane chair'],
    cultures: '*',
    palettes: [
      pal('hara', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#1e4a36', heroVia: '#18402e', heroTo: '#143826', heroText: '#f4fbf6', accent: '#f1d27a', primary: '#2a6a4a', heading: '#143826', surface: '#f5faf6', chip: 'rgba(20,56,38,.06)', alt: '#a8d8b8', deep: '#0a2016' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
    ],
  },
  {
    id: 'chandni', name: 'Chandni', tagline: 'A cream suit, roses and candlelight', occasion: 'godh-bharai',
    description: 'The mother-to-be in a cream trouser suit on a velvet armchair under an arch of roses and pampas. Your words sit on a panel of colour beneath.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'arch', 'pampas', 'roses', 'garden', 'pastel', 'cream', 'white', 'suit', 'trouser suit', 'chic'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
    ],
  },
  {
    id: 'komal', name: 'Komal', tagline: 'A blush-pink dress under an arch of roses', occasion: 'godh-bharai',
    description: 'The mother-to-be in a ruffled blush-pink dress on a tufted armchair under an arch of roses and pampas. Your words sit on a panel of colour beneath.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'arch', 'pampas', 'roses', 'garden', 'pastel', 'pink', 'blush', 'dress', 'ruffles'],
    cultures: '*',
    palettes: [
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
    ],
  },
  {
    id: 'neelam', name: 'Neelam', tagline: 'A powder-blue lehenga under a rose pergola', occasion: 'godh-bharai',
    description: 'The mother-to-be in a powder-blue lehenga on a carved sofa under a rose and marigold pergola, candles lit and a flower rangoli at her feet.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'lehenga', 'blue', 'pergola', 'roses', 'marigold', 'rangoli', 'modern'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'kanchi', name: 'Kanchi', tagline: 'A yellow silk saree, brass lamps and jasmine', occasion: 'godh-bharai',
    description: 'The mother-to-be in a turmeric-yellow silk saree on a carved chair, marigold and jasmine wound round the posts, brass lamps glowing, a rangoli of petals at her feet. Made for valaikaapu and seemantham.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'saree', 'silk', 'kanjivaram', 'yellow', 'south indian', 'brass lamps', 'jasmine', 'rangoli', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('hara', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#1e4a36', heroVia: '#18402e', heroTo: '#143826', heroText: '#f4fbf6', accent: '#f1d27a', primary: '#2a6a4a', heading: '#143826', surface: '#f5faf6', chip: 'rgba(20,56,38,.06)', alt: '#a8d8b8', deep: '#0a2016' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'jodi', name: 'Jodi', tagline: 'The parents-to-be together on a swing', occasion: 'godh-bharai',
    description: 'The parents-to-be close together on a wooden swing, hands on the bump, under fairy lights and marigold strands.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'couple', 'swing', 'jhoola', 'parents to be', 'fairy lights', 'marigold', 'diyas', 'rangoli'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'ghanti', name: 'Ghanti', tagline: 'A rani-pink silk saree under ringing temple bells', occasion: 'godh-bharai',
    description: 'The mother-to-be in a rani-pink silk saree on a carved chair, temple bells hanging from the marigold pergola, brass lamps lit, sweets and fruit around a flower rangoli.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'saree', 'silk', 'pink', 'rani', 'bells', 'temple bells', 'brass lamps', 'rangoli', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'gulaab', name: 'Gulaab', tagline: 'A peach lehenga, roses and candlelight', occasion: 'godh-bharai',
    description: 'The mother-to-be in a peach embroidered lehenga on a gilded armchair, roses spilling from the pergola, lantern candles lit, the cake waiting, petals round a flower rangoli.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'lehenga', 'peach', 'roses', 'candles', 'lanterns', 'pergola', 'modern', 'pastel', 'gulab'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
    ],
  },
  {
    id: 'utsav', name: 'Utsav', tagline: 'The whole family in a decorated courtyard', occasion: 'godh-bharai',
    description: 'The whole family gathered in a courtyard of marigold strands, the grandmother blessing the mother-to-be, the father beside her, a little girl clapping, the pandit at the havan.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai, baby showers, seemantham and valaikaapu',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'illustrated', 'cartoon', 'anime', 'video', 'family', 'courtyard', 'grandmother', 'havan', 'puja', 'pandit', 'children', 'marigold', 'traditional', 'gifts'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'kaanch', name: 'Kaanch', tagline: 'The parents-to-be in a glasshouse of roses', occasion: 'godh-bharai',
    description: 'The parents-to-be close together on a cream sofa in a glasshouse hung with roses, lanterns hanging overhead. Your words sit on a panel of colour beneath.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai, modern',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'pampas', 'roses', 'pastel', 'glasshouse', 'conservatory', 'lanterns', 'sofa', 'garden'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
    ],
  },
  {
    id: 'sahil', name: 'Sahil', tagline: 'The parents-to-be by the sea, under macramé', occasion: 'godh-bharai',
    description: 'The parents-to-be on a cane sofa on the sand, under a driftwood arch of macramé and roses, the sea behind them.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai, modern',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'pampas', 'roses', 'pastel', 'beach', 'sea', 'boho', 'macrame', 'destination', 'cane sofa'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('navy', 'Midnight & Gold', 'Blue & teal', true, ['navy', 'blue', 'midnight', 'gold'], { heroFrom: '#243a60', heroVia: '#1e3254', heroTo: '#1a2c4a', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#2a4a7a', heading: '#1a2c4a', surface: '#f5f7fb', chip: 'rgba(26,44,74,.06)', alt: '#a8c0e0', deep: '#0e1830' }),
      pal('hara', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#1e4a36', heroVia: '#18402e', heroTo: '#143826', heroText: '#f4fbf6', accent: '#f1d27a', primary: '#2a6a4a', heading: '#143826', surface: '#f5faf6', chip: 'rgba(20,56,38,.06)', alt: '#a8d8b8', deep: '#0a2016' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
    ],
  },
  {
    id: 'saanjh', name: 'Saanjh', tagline: 'The parents-to-be on the beach at sunset', occasion: 'godh-bharai',
    description: 'The parents-to-be on a cream sofa on the beach at sunset, under an arch of roses and peach drapes, the waves behind them.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai, modern',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'pampas', 'roses', 'pastel', 'beach', 'sunset', 'sea', 'peach', 'destination', 'lanterns'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
    ],
  },
  {
    id: 'mehrab', name: 'Mehrab', tagline: 'The parents-to-be in a courtyard of arches', occasion: 'godh-bharai',
    description: 'The parents-to-be on a cane sofa in a sunlit courtyard of terracotta arches and olive trees, under an arch of roses and pampas strung with fairy lights.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai, modern',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'modern', 'pampas', 'roses', 'pastel', 'courtyard', 'arches', 'olive trees', 'terracotta', 'fairy lights', 'cane sofa', 'boho'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
    ],
  },
  {
    id: 'noor', name: 'Noor', tagline: 'The parents-to-be under an arch of roses, she in a blush hijab', occasion: 'godh-bharai',
    description: 'The parents-to-be on a gilded sofa in a garden under an arch of roses and pampas, she in a blush hijab and embroidered sharara, he in an ivory sherwani.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai for Muslim families',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'muslim', 'hijab', 'sharara', 'sherwani', 'garden', 'lanterns', 'modern'],
    cultures: ['muslim', 'nikah', 'bengali-muslim', 'kerala-muslim', 'modern'],
    palettes: [
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('hara', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#1e4a36', heroVia: '#18402e', heroTo: '#143826', heroText: '#f4fbf6', accent: '#f1d27a', primary: '#2a6a4a', heading: '#143826', surface: '#f5faf6', chip: 'rgba(20,56,38,.06)', alt: '#a8d8b8', deep: '#0a2016' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
    ],
  },
  {
    id: 'mallige', name: 'Mallige', tagline: 'The parents-to-be in silk, jasmine and marigolds', occasion: 'godh-bharai',
    description: 'The parents-to-be on a carved sofa in a temple courtyard, she in a blush silk saree with jasmine in her braid, marigold strands around them, diyas lit round a flower rangoli.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Seemantham, valaikaapu and godh bharai, South Indian',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'south indian', 'silk saree', 'jasmine', 'mallige', 'marigold', 'diyas', 'rangoli', 'seemantham', 'valaikaapu', 'traditional'],
    cultures: ['tamil', 'telugu', 'kannada', 'malayali', 'southern', 'hindu', 'modern'],
    palettes: [
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('hara', 'Emerald & Gold', 'Green', true, ['emerald', 'green', 'gold'], { heroFrom: '#1e4a36', heroVia: '#18402e', heroTo: '#143826', heroText: '#f4fbf6', accent: '#f1d27a', primary: '#2a6a4a', heading: '#143826', surface: '#f5faf6', chip: 'rgba(20,56,38,.06)', alt: '#a8d8b8', deep: '#0a2016' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'jashan', name: 'Jashan', tagline: 'The parents-to-be under roses and marigolds, he in a turban', occasion: 'godh-bharai',
    description: 'The parents-to-be on a cream sofa in a courtyard, under an arch of roses, pampas and marigolds, he in an ivory turban and kurta, she in a blush lehenga.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers for Sikh and Punjabi families',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'couple', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'sikh', 'punjabi', 'turban', 'pagri', 'lehenga', 'marigold', 'lanterns', 'courtyard'],
    cultures: ['punjabi', 'modern'],
    palettes: [
      pal('rani', 'Rani & Gold', 'Pink', true, ['rani', 'pink', 'magenta', 'gold'], { heroFrom: '#7a1450', heroVia: '#6a0e46', heroTo: '#600e3a', heroText: '#fff4f8', accent: '#f6d47a', primary: '#a8206a', heading: '#600e3a', surface: '#fdf4f8', chip: 'rgba(96,14,58,.06)', alt: '#f2a8c8', deep: '#34061e' }),
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
      pal('plum', 'Plum & Gold', 'Purple', true, ['plum', 'purple', 'gold'], { heroFrom: '#5a1e5c', heroVia: '#4a1650', heroTo: '#3e1240', heroText: '#fff4f8', accent: '#f3cf7a', primary: '#7a2a7a', heading: '#3e1240', surface: '#fbf5fa', chip: 'rgba(62,18,64,.06)', alt: '#e8b0d8', deep: '#22082a' }),
    ],
  },
  {
    id: 'sitara', name: 'Sitara', tagline: 'The parents-to-be in a glasshouse, she in round glasses', occasion: 'godh-bharai',
    description: 'The parents-to-be on a cream sofa in a glasshouse hung with roses and lanterns, she in a blush dress and round glasses, he in a sage suit.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Baby showers and godh bharai, modern',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'couple', 'glasshouse', 'glasses', 'lanterns', 'modern', 'sofa'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'kutumb', name: 'Kutumb', tagline: 'The whole family gathered in a South Indian courtyard', occasion: 'godh-bharai',
    description: 'The parents-to-be on a carved sofa in a tiled courtyard, both grandmothers and grandfathers and a brother around them, brass lamps lit and a flower rangoli at their feet.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Seemantham, valaikaapu and godh bharai with the whole family',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'family', 'grandparents', 'south indian', 'kerala', 'courtyard', 'brass lamps', 'rangoli', 'silk saree', 'traditional', 'seemantham', 'valaikaapu'],
    cultures: ['tamil', 'telugu', 'kannada', 'malayali', 'southern', 'hindu', 'modern'],
    palettes: [
      pal('maroon', 'Maroon & Gold', 'Red', true, ['maroon', 'gold', 'red'], { heroFrom: '#6a1426', heroVia: '#5a1020', heroTo: '#4a0c1e', heroText: '#fff6e6', accent: '#f1c45a', primary: '#8a1a2a', heading: '#4a0c1e', surface: '#fbf4ec', chip: 'rgba(74,12,30,.06)', alt: '#e9a6b4', deep: '#2a0610' }),
    ],
  },
  {
    id: 'parivaar', name: 'Parivaar', tagline: 'The whole family in a garden, a little sister beside her', occasion: 'godh-bharai',
    description: 'The parents-to-be in a garden under an arch of roses and pampas, the grandparents seated and standing around them and a little girl at her side.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers with the whole family',
    words: ['godh bharai', 'baby shower', 'mother to be', 'parents to be', 'illustrated', 'cartoon', 'anime', 'video', 'pampas', 'roses', 'arch', 'family', 'grandparents', 'children', 'garden', 'lanterns', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Rose', 'Ivory & gold', false, ['ivory', 'cream', 'rose gold', 'light'], { heroFrom: '#fdf8f2', heroVia: '#f6ece2', heroTo: '#fcf4ec', heroText: '#4a2a24', accent: '#a8563e', primary: '#9a5a48', heading: '#4a2a24', surface: '#fffaf5', chip: 'rgba(74,42,36,.06)', alt: '#e8c0b0', deep: '#2a1410' }),
    ],
  },
  {
    id: 'kangan', name: 'Kangan', tagline: 'Your photo in an arch of glass bangles', occasion: 'godh-bharai',
    description: 'Your photo in a gold ring under an arch of glass bangles in red, green, gold and violet, glittering, on a deep colour; with no photo, a stack of bangles fills the ring.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'bangles', 'choodi', 'glass bangles', 'emerald', 'gold', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('hara', 'Emerald', 'Green', true, ['emerald', 'green'], { heroFrom: '#1d6b57', heroVia: '#0e4a3c', heroTo: '#072a22', heroText: '#fff6e0', accent: '#f3d27a', primary: '#f3d27a', heading: '#1d6b57', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('laal', 'Maroon', 'Red', true, ['maroon', 'red'], { heroFrom: '#8a1a2a', heroVia: '#6a1020', heroTo: '#3a0610', heroText: '#fff6e0', accent: '#f3d27a', primary: '#f3d27a', heading: '#8a1a2a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Midnight', 'Blue & teal', true, ['navy', 'blue'], { heroFrom: '#243a70', heroVia: '#1a2c54', heroTo: '#0e1830', heroText: '#f6f8ff', accent: '#f2d79a', primary: '#f2d79a', heading: '#243a70', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'chanda', name: 'Chanda', tagline: 'Your photo as the moon, among hanging stars', occasion: 'godh-bharai',
    description: 'Your photo as a full moon glowing in a night sky of hanging stars, above soft clouds; with no photo, a crescent moon and a star.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'moon', 'stars', 'night', 'lavender', 'modern', 'pastel'],
    cultures: '*',
    palettes: [
      pal('lavender', 'Lavender Night', 'Purple', false, ['lavender', 'purple', 'night'], { heroFrom: '#2b2559', heroVia: '#5b4a8f', heroTo: '#f3c7d6', heroText: '#4a3a6b', accent: '#7a5ab0', primary: '#7a5ab0', heading: '#7a5ab0', surface: '#fff6f8', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Starry Blue', 'Blue & teal', false, ['blue', 'night'], { heroFrom: '#1a2a5a', heroVia: '#3a5a9a', heroTo: '#cfe0f6', heroText: '#22304a', accent: '#3a5a9a', primary: '#3a5a9a', heading: '#3a5a9a', surface: '#f4f8fe', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Rose Dusk', 'Pink', false, ['pink', 'dusk'], { heroFrom: '#4a1f4a', heroVia: '#8a3f7a', heroTo: '#fbd0dc', heroText: '#4a2440', accent: '#a04a80', primary: '#a04a80', heading: '#a04a80', surface: '#fff4f7', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'kumbh', name: 'Kalash', tagline: 'Your photo in an arch, under marigold toran', occasion: 'godh-bharai',
    description: 'Your photo in a gold arch between strands of marigolds, a marigold toran across the top and a red border; with no photo, a brass kalash with mango leaves and coconut.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'kalash', 'marigold', 'toran', 'puja', 'traditional', 'cream'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('ivory', 'Ivory & Red', 'Ivory & gold', false, ['ivory', 'cream', 'red'], { heroFrom: '#fff6e6', heroVia: '#fdebd0', heroTo: '#fbe3c4', heroText: '#4a1a0e', accent: '#a8321e', primary: '#a8321e', heading: '#a8321e', surface: '#fff6e6', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('peela', 'Haldi', 'Orange & yellow', false, ['yellow', 'haldi'], { heroFrom: '#fff4cc', heroVia: '#fde9a8', heroTo: '#f8dc8a', heroText: '#4a2a06', accent: '#b0501a', primary: '#c0602a', heading: '#b0501a', surface: '#fff4cc', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Rose', 'Pink', false, ['pink', 'rose'], { heroFrom: '#fff0f2', heroVia: '#fbdde4', heroTo: '#f6ccd6', heroText: '#4a1a24', accent: '#a8305a', primary: '#a8305a', heading: '#a8305a', surface: '#fff0f2', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'rangoli', name: 'Rangoli', tagline: 'Your photo at the heart of a flower rangoli', occasion: 'godh-bharai',
    description: 'Your photo at the centre of a rangoli of marigolds, jasmine and petals on a rich colour; with no photo, a smaller rangoli with a red bindu.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'rangoli', 'flowers', 'marigold', 'pink', 'festive'],
    cultures: '*',
    palettes: [
      pal('rani', 'Rani Pink', 'Pink', true, ['rani', 'pink', 'magenta'], { heroFrom: '#c2185b', heroVia: '#8e0f44', heroTo: '#5a0a2c', heroText: '#fff3f7', accent: '#ffd88a', primary: '#ffd88a', heading: '#c2185b', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('laal', 'Kumkum', 'Red', true, ['red', 'kumkum'], { heroFrom: '#b0201a', heroVia: '#801410', heroTo: '#4a0806', heroText: '#fff3ec', accent: '#ffd88a', primary: '#ffd88a', heading: '#b0201a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('jamuni', 'Plum', 'Purple', true, ['purple', 'plum'], { heroFrom: '#6a2a8a', heroVia: '#4a1a66', heroTo: '#2a0a40', heroText: '#fbf2ff', accent: '#ffd88a', primary: '#ffd88a', heading: '#6a2a8a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'jhulna', name: 'Jhoola', tagline: 'Your photo on a marigold swing', occasion: 'godh-bharai',
    description: 'Your photo in an oval frame hung on a swing of marigold ropes, a jasmine trim beneath; with no photo, a lit diya.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'swing', 'jhoola', 'marigold', 'jasmine', 'cream', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('kesar', 'Saffron Cream', 'Orange & yellow', false, ['cream', 'saffron'], { heroFrom: '#fdf0d8', heroVia: '#fbe3c4', heroTo: '#f6d9a8', heroText: '#4a1a0e', accent: '#a8321e', primary: '#a8321e', heading: '#a8321e', surface: '#fdf0d8', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('pista', 'Mint', 'Green', false, ['mint', 'green'], { heroFrom: '#eef8ee', heroVia: '#dcefdc', heroTo: '#c8e6c8', heroText: '#1e3a1e', accent: '#a8321e', primary: '#a8321e', heading: '#a8321e', surface: '#eef8ee', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#fff0f0', heroVia: '#fbe0e0', heroTo: '#f6d0d0', heroText: '#4a1a1a', accent: '#a8305a', primary: '#a8305a', heading: '#a8305a', surface: '#fff0f0', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'paalna', name: 'Paalna', tagline: 'Your photo as a polaroid under a baby mobile', occasion: 'godh-bharai',
    description: 'Your photo as a polaroid that reads “baby on the way”, hanging beneath a mobile of stars, on a soft sky; with no photo, a moon and a star.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'polaroid', 'cradle', 'mobile', 'pastel', 'modern', 'blue'],
    cultures: '*',
    palettes: [
      pal('aasmani', 'Sky', 'Blue & teal', false, ['sky', 'blue'], { heroFrom: '#dbeaf6', heroVia: '#e6eef8', heroTo: '#fdf3f6', heroText: '#3a3050', accent: '#6a7fb0', primary: '#6a7fb0', heading: '#6a7fb0', surface: '#dbeaf6', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Blush', 'Pink', false, ['pink', 'blush'], { heroFrom: '#fbe2ea', heroVia: '#fdeef2', heroTo: '#fff8f6', heroText: '#4a3040', accent: '#c0607a', primary: '#c0607a', heading: '#c0607a', surface: '#fbe2ea', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('pista', 'Mint', 'Green', false, ['mint', 'green'], { heroFrom: '#dcf0e6', heroVia: '#eaf6ef', heroTo: '#fbfdf8', heroText: '#2a3a30', accent: '#4a8a6a', primary: '#4a8a6a', heading: '#4a8a6a', surface: '#dcf0e6', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'mor', name: 'Mor', tagline: 'Your photo in a fan of peacock feathers', occasion: 'godh-bharai',
    description: 'Your photo in a gold ring at the heart of a fan of peacock feathers, on deep teal; with no photo, a peacock eye.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'peacock', 'mor', 'feathers', 'teal', 'blue', 'gold'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('teal', 'Peacock Teal', 'Blue & teal', true, ['teal', 'peacock'], { heroFrom: '#155a6a', heroVia: '#0e3a48', heroTo: '#062a35', heroText: '#e8f6f2', accent: '#f1d27a', primary: '#f1d27a', heading: '#155a6a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Royal Blue', 'Blue & teal', true, ['royal blue', 'navy'], { heroFrom: '#1a3a8a', heroVia: '#12286a', heroTo: '#0a1640', heroText: '#f0f4ff', accent: '#f1d27a', primary: '#f1d27a', heading: '#1a3a8a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('hara', 'Emerald', 'Green', true, ['emerald', 'green'], { heroFrom: '#1a6a4a', heroVia: '#104a32', heroTo: '#06281a', heroText: '#effaf2', accent: '#f1d27a', primary: '#f1d27a', heading: '#1a6a4a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'kamal', name: 'Kamal', tagline: 'Your photo above a lotus on still water', occasion: 'godh-bharai',
    description: 'Your photo in a round frame above a pink lotus on a calm pond; with no photo, a lotus in bloom.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'lotus', 'kamal', 'pond', 'pink', 'pastel'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Lotus Pink', 'Pink', false, ['pink', 'lotus'], { heroFrom: '#fdeef2', heroVia: '#f8dbe4', heroTo: '#d2ece9', heroText: '#3a1a2a', accent: '#b0406a', primary: '#b0406a', heading: '#b0406a', surface: '#fdeef2', chip: 'rgba(42,26,20,.06)', alt: '#e07a9a', deep: '#1a0a06' }),
      pal('pista', 'Mint Pond', 'Green', false, ['mint', 'green'], { heroFrom: '#f2f8ee', heroVia: '#e2f0da', heroTo: '#cfe8de', heroText: '#1e3a2a', accent: '#3f8a5a', primary: '#3f8a5a', heading: '#3f8a5a', surface: '#f2f8ee', chip: 'rgba(42,26,20,.06)', alt: '#7ab890', deep: '#1a0a06' }),
      pal('lavender', 'Lilac', 'Purple', false, ['lilac', 'lavender'], { heroFrom: '#f6f0fc', heroVia: '#e8dcf6', heroTo: '#dce6f2', heroText: '#2a2040', accent: '#7a5ab0', primary: '#7a5ab0', heading: '#7a5ab0', surface: '#f6f0fc', chip: 'rgba(42,26,20,.06)', alt: '#b49ad8', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'thali', name: 'Thali', tagline: 'Your photo in a brass thali of marigolds', occasion: 'godh-bharai',
    description: 'Your photo at the centre of a gleaming brass thali ringed with marigolds, on a deep colour; with no photo, a lit diya.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'thali', 'brass', 'puja', 'marigold', 'gold', 'traditional'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('laal', 'Sindoor', 'Red', true, ['red', 'sindoor'], { heroFrom: '#8a1a1a', heroVia: '#6a1010', heroTo: '#4a0808', heroText: '#fff3e6', accent: '#f1d27a', primary: '#f1d27a', heading: '#8a1a1a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('hara', 'Banana Leaf', 'Green', true, ['green'], { heroFrom: '#1e5a32', heroVia: '#144224', heroTo: '#0a2814', heroText: '#f2faef', accent: '#f1d27a', primary: '#f1d27a', heading: '#1e5a32', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('jamuni', 'Plum', 'Purple', true, ['purple', 'plum'], { heroFrom: '#5a1a5a', heroVia: '#401040', heroTo: '#280828', heroText: '#fbf2fb', accent: '#f1d27a', primary: '#f1d27a', heading: '#5a1a5a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'kolam', name: 'Kolam', tagline: 'Your photo in a kolam, with banana leaves', occasion: 'godh-bharai',
    description: 'Your photo in a circle of kolam dots and marigolds, banana leaves on both sides; with no photo, a flower rangoli. Made for valaikaapu and seemantham.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'kolam', 'banana leaves', 'south indian', 'valaikaapu', 'seemantham', 'marigold'],
    cultures: ['tamil', 'telugu', 'kannada', 'malayali', 'southern', 'hindu', 'modern'],
    palettes: [
      pal('laal', 'Kumkum Red', 'Red', true, ['red', 'maroon'], { heroFrom: '#7a1a12', heroVia: '#6a140e', heroTo: '#5a120c', heroText: '#fff3e6', accent: '#f7c21b', primary: '#f7c21b', heading: '#7a1a12', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('rani', 'Rani', 'Pink', true, ['pink', 'rani'], { heroFrom: '#8a0f44', heroVia: '#740c38', heroTo: '#600a2e', heroText: '#fff3f7', accent: '#f7c21b', primary: '#f7c21b', heading: '#8a0f44', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Peacock', 'Blue & teal', true, ['blue', 'teal'], { heroFrom: '#0e4a5a', heroVia: '#0a3a48', heroTo: '#082e3a', heroText: '#eefafc', accent: '#f7c21b', primary: '#f7c21b', heading: '#0e4a5a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'mehndi', name: 'Mehndi', tagline: 'Your photo in an arch of henna paisleys', occasion: 'godh-bharai',
    description: 'Your photo in an arch drawn like henna, with paisleys and dots around it on warm cream; with no photo, a henna paisley.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'mehndi', 'henna', 'paisley', 'cream', 'hand drawn'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('mehndi', 'Henna', 'Orange & yellow', false, ['henna', 'cream', 'brown'], { heroFrom: '#f6e6cf', heroVia: '#fbefdf', heroTo: '#f0dcc0', heroText: '#4a1a08', accent: '#8a3a12', primary: '#8a3a12', heading: '#8a3a12', surface: '#f6e6cf', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('hara', 'Mehndi Green', 'Green', false, ['green', 'olive'], { heroFrom: '#eef0dc', heroVia: '#f6f8ea', heroTo: '#e2e6c8', heroText: '#2a3010', accent: '#5a6a1a', primary: '#5a6a1a', heading: '#5a6a1a', surface: '#eef0dc', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Rose', 'Pink', false, ['pink', 'rose'], { heroFrom: '#f8e6e6', heroVia: '#fdf0f0', heroTo: '#f0d4d4', heroText: '#4a1a20', accent: '#9a3040', primary: '#9a3040', heading: '#9a3040', surface: '#f8e6e6', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'gubbara', name: 'Gubbare', tagline: 'Your photo in a heart balloon', occasion: 'godh-bharai',
    description: 'Your photo in a heart-shaped balloon among pastel balloons on a soft sky; with no photo, a pink heart.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'balloons', 'heart', 'pastel', 'modern', 'sky'],
    cultures: '*',
    palettes: [
      pal('aasmani', 'Sky', 'Blue & teal', false, ['sky', 'blue'], { heroFrom: '#cfe6f6', heroVia: '#e6f0f8', heroTo: '#fff7f2', heroText: '#3a3a50', accent: '#c0607a', primary: '#c0607a', heading: '#c0607a', surface: '#cfe6f6', chip: 'rgba(42,26,20,.06)', alt: '#f29bb0', deep: '#1a0a06' }),
      pal('gulabi', 'Candy', 'Pink', false, ['pink', 'candy'], { heroFrom: '#fbd6e2', heroVia: '#fde8ee', heroTo: '#fff8f4', heroText: '#4a3040', accent: '#c0406a', primary: '#c0406a', heading: '#c0406a', surface: '#fbd6e2', chip: 'rgba(42,26,20,.06)', alt: '#e0608a', deep: '#1a0a06' }),
      pal('peela', 'Sunny', 'Orange & yellow', false, ['yellow', 'sunny'], { heroFrom: '#fdecc0', heroVia: '#fdf3da', heroTo: '#fffaf0', heroText: '#4a3a20', accent: '#c0703a', primary: '#c0703a', heading: '#c0703a', surface: '#fdecc0', chip: 'rgba(42,26,20,.06)', alt: '#f2a070', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'padchinh', name: 'Nanhe Kadam', tagline: 'Your photo as a polaroid, with tiny footprints', occasion: 'godh-bharai',
    description: 'Your photo as a polaroid that reads “tiny feet, big love”, with a trail of tiny footprints; with no photo, two little feet.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'footprints', 'baby feet', 'polaroid', 'pastel', 'modern', 'pink', 'blue'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#fdf2ec', heroVia: '#fbe8ee', heroTo: '#f8e4e0', heroText: '#4a3040', accent: '#c0607a', primary: '#c0607a', heading: '#c0607a', surface: '#fdf2ec', chip: 'rgba(42,26,20,.06)', alt: '#f29bb0', deep: '#1a0a06' }),
      pal('aasmani', 'Baby Blue', 'Blue & teal', false, ['blue', 'baby blue'], { heroFrom: '#eef4fb', heroVia: '#e2ecf8', heroTo: '#dce8f4', heroText: '#2a3450', accent: '#5a7ab0', primary: '#5a7ab0', heading: '#5a7ab0', surface: '#eef4fb', chip: 'rgba(42,26,20,.06)', alt: '#f29bb0', deep: '#1a0a06' }),
      pal('peela', 'Lemon', 'Orange & yellow', false, ['lemon', 'yellow'], { heroFrom: '#fdf8e6', heroVia: '#fbf0d0', heroTo: '#f8ecc4', heroText: '#4a3a20', accent: '#b0803a', primary: '#b0803a', heading: '#b0803a', surface: '#fdf8e6', chip: 'rgba(42,26,20,.06)', alt: '#f2b08a', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'ghantika', name: 'Ghanti Dwaar', tagline: 'Your photo in a gold arch hung with temple bells', occasion: 'godh-bharai',
    description: 'Your photo in a gold arch beneath a garland of marigolds and two temple bells, on deep maroon; with no photo, three bells.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'bells', 'ghanti', 'temple', 'arch', 'maroon', 'gold'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('maroon', 'Maroon', 'Red', true, ['maroon', 'wine'], { heroFrom: '#6a0e2a', heroVia: '#540a22', heroTo: '#3a0618', heroText: '#fff3e6', accent: '#f1d27a', primary: '#f1d27a', heading: '#6a0e2a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('hara', 'Temple Green', 'Green', true, ['green'], { heroFrom: '#174a2e', heroVia: '#103a22', heroTo: '#082414', heroText: '#f2faef', accent: '#f1d27a', primary: '#f1d27a', heading: '#174a2e', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Indigo', 'Blue & teal', true, ['indigo', 'blue'], { heroFrom: '#22285a', heroVia: '#181e48', heroTo: '#0e1230', heroText: '#f2f4ff', accent: '#f1d27a', primary: '#f1d27a', heading: '#22285a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'jharokha', name: 'Jharokha', tagline: 'Your photo in a Rajasthani jharokha window', occasion: 'godh-bharai',
    description: 'Your photo in a carved jharokha window on a sandstone wall with a fine lattice, a railing beneath; with no photo, a lit diya.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'jharokha', 'rajasthani', 'window', 'sandstone', 'haveli', 'arch'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('sandstone', 'Sandstone', 'Orange & yellow', false, ['sandstone', 'beige'], { heroFrom: '#f3d9b0', heroVia: '#f8e6c8', heroTo: '#e2b880', heroText: '#4a1a08', accent: '#9a3a12', primary: '#9a4a1a', heading: '#9a3a12', surface: '#f3d9b0', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Jaipur Pink', 'Pink', false, ['pink', 'jaipur'], { heroFrom: '#f6d4cc', heroVia: '#fbe4de', heroTo: '#e8b0a4', heroText: '#4a1a14', accent: '#9a3a2a', primary: '#a0402e', heading: '#9a3a2a', surface: '#f6d4cc', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Jodhpur Blue', 'Blue & teal', false, ['blue', 'jodhpur'], { heroFrom: '#cfe0f0', heroVia: '#e2ecf6', heroTo: '#a8c4e0', heroText: '#1a2a40', accent: '#2a4a7a', primary: '#2a4a7a', heading: '#2a4a7a', surface: '#cfe0f0', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'phoolmala', name: 'Phool Mala', tagline: 'Your photo in a round garland of roses', occasion: 'godh-bharai',
    description: 'Your photo in a round garland of roses and leaves on a soft blush ground; with no photo, a single rose.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'roses', 'garland', 'mala', 'flowers', 'blush', 'pastel'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Blush Rose', 'Pink', false, ['blush', 'rose'], { heroFrom: '#fff7f4', heroVia: '#fdeeec', heroTo: '#fbe6e6', heroText: '#4a2a30', accent: '#b0607a', primary: '#d9708a', heading: '#b0607a', surface: '#fff7f4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('peach', 'Peach', 'Orange & yellow', false, ['peach', 'coral'], { heroFrom: '#fff6ef', heroVia: '#fdeadc', heroTo: '#fbe0cc', heroText: '#4a2a20', accent: '#c0603a', primary: '#e07a50', heading: '#c0603a', surface: '#fff6ef', chip: 'rgba(42,26,20,.06)', alt: '#f6b090', deep: '#1a0a06' }),
      pal('lavender', 'Lilac', 'Purple', false, ['lilac', 'lavender'], { heroFrom: '#faf6fd', heroVia: '#f2eafa', heroTo: '#ebe0f6', heroText: '#2a2040', accent: '#7a5ab0', primary: '#9a78d0', heading: '#7a5ab0', surface: '#faf6fd', chip: 'rgba(42,26,20,.06)', alt: '#c8b0ec', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'peepal', name: 'Peepal', tagline: 'Your photo in a gold peepal leaf', occasion: 'godh-bharai',
    description: 'Your photo inside a gold peepal leaf on deep emerald scattered with faint leaves; with no photo, a gold leaf outline.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'peepal', 'leaf', 'emerald', 'gold', 'nature'],
    cultures: ['hindu', 'bhojpuri', 'rajasthani', 'gujarati', 'marathi', 'bengali', 'assamese', 'odia', 'tamil', 'telugu', 'kannada', 'malayali', 'southern', 'jain', 'modern'],
    palettes: [
      pal('hara', 'Emerald', 'Green', true, ['emerald', 'green'], { heroFrom: '#1e4a36', heroVia: '#163a2a', heroTo: '#0a2016', heroText: '#f2f8ef', accent: '#f1d27a', primary: '#f1d27a', heading: '#1e4a36', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('maroon', 'Wine', 'Red', true, ['wine', 'maroon'], { heroFrom: '#5a1428', heroVia: '#440e1e', heroTo: '#280610', heroText: '#fff4ee', accent: '#f1d27a', primary: '#f1d27a', heading: '#5a1428', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('neela', 'Midnight', 'Blue & teal', true, ['navy', 'midnight'], { heroFrom: '#1a2a4a', heroVia: '#121e38', heroTo: '#0a1222', heroText: '#f2f6ff', accent: '#f1d27a', primary: '#f1d27a', heading: '#1a2a4a', surface: '#fffaf4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'sonera', name: 'Sona Frame', tagline: 'Your photo in an ornate gold frame', occasion: 'godh-bharai',
    description: 'Your photo in a carved gold frame with rosettes at the corners, on ivory; with no photo, a brass kalash.',
    category: 'Traditional', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'gold frame', 'ornate', 'ivory', 'classic', 'elegant'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'cream'], { heroFrom: '#fffaf0', heroVia: '#f8efdc', heroTo: '#f4e8d0', heroText: '#3a2a10', accent: '#9a6416', primary: '#9a6416', heading: '#9a6416', surface: '#fffaf0', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('gulabi', 'Blush', 'Pink', false, ['blush', 'pink'], { heroFrom: '#fff4f4', heroVia: '#fbe6e6', heroTo: '#f6dcdc', heroText: '#3a1a20', accent: '#9a5a2a', primary: '#9a5a2a', heading: '#9a5a2a', surface: '#fff4f4', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
      pal('pista', 'Sage', 'Green', false, ['sage', 'green'], { heroFrom: '#f6f9f2', heroVia: '#e8f0e0', heroTo: '#dce8d4', heroText: '#1e2a1a', accent: '#7a6a2a', primary: '#7a6a2a', heading: '#7a6a2a', surface: '#f6f9f2', chip: 'rgba(42,26,20,.06)', alt: '#f2a0b4', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'chhatri', name: 'Chhatri', tagline: 'Your photo under an umbrella of hearts', occasion: 'godh-bharai',
    description: 'Your photo in a circle beneath an umbrella dropping little hearts, a shower of love, on soft pink; with no photo, a small umbrella.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'umbrella', 'shower', 'hearts', 'pink', 'pastel', 'modern'],
    cultures: '*',
    palettes: [
      pal('gulabi', 'Pink Shower', 'Pink', false, ['pink'], { heroFrom: '#f6e2ef', heroVia: '#fbeef5', heroTo: '#fdf6fa', heroText: '#4a3040', accent: '#c0607a', primary: '#c0607a', heading: '#c0607a', surface: '#f6e2ef', chip: 'rgba(42,26,20,.06)', alt: '#f29bb0', deep: '#1a0a06' }),
      pal('aasmani', 'Blue Shower', 'Blue & teal', false, ['blue'], { heroFrom: '#e2ecf8', heroVia: '#eef4fb', heroTo: '#f8fbfe', heroText: '#2a3450', accent: '#5a7ab0', primary: '#5a7ab0', heading: '#5a7ab0', surface: '#e2ecf8', chip: 'rgba(42,26,20,.06)', alt: '#8ab0e0', deep: '#1a0a06' }),
      pal('pista', 'Mint Shower', 'Green', false, ['mint', 'green'], { heroFrom: '#e2f4ea', heroVia: '#eef9f2', heroTo: '#f8fdfa', heroText: '#1e3a2a', accent: '#3f8a5a', primary: '#3f8a5a', heading: '#3f8a5a', surface: '#e2f4ea', chip: 'rgba(42,26,20,.06)', alt: '#8acaa0', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'gulabi', name: 'Gulab Mehraab', tagline: 'Your photo in an arch of roses', occasion: 'godh-bharai',
    description: 'Your photo in an arch made of roses in blush and peach, with roses down both sides, on warm cream; with no photo, a single rose.',
    category: 'Pastel & modern', nameStyle: 'script', bestFor: 'Godh bharai and baby showers, with your photo',
    words: ['godh bharai', 'baby shower', 'seemantham', 'valaikaapu', 'mother to be', 'photo', 'photo frame', 'your photo', 'roses', 'arch', 'mehraab', 'blush', 'peach', 'pastel'],
    cultures: '*',
    palettes: [
      pal('peach', 'Peach Rose', 'Orange & yellow', false, ['peach', 'blush'], { heroFrom: '#fcf4ee', heroVia: '#fdeee8', heroTo: '#f6e4dc', heroText: '#4a2a20', accent: '#b0606a', primary: '#d9708a', heading: '#b0606a', surface: '#fcf4ee', chip: 'rgba(42,26,20,.06)', alt: '#f6a8b8', deep: '#1a0a06' }),
      pal('laal', 'Red Rose', 'Red', false, ['red', 'rose'], { heroFrom: '#fdf2f0', heroVia: '#fbe6e2', heroTo: '#f6d8d2', heroText: '#4a1a1a', accent: '#a8303a', primary: '#b02a3a', heading: '#a8303a', surface: '#fdf2f0', chip: 'rgba(42,26,20,.06)', alt: '#e86a78', deep: '#1a0a06' }),
      pal('ivory', 'White Rose', 'Ivory & gold', false, ['white', 'ivory'], { heroFrom: '#fdfbf6', heroVia: '#f8f4ec', heroTo: '#f0eadc', heroText: '#3a3020', accent: '#9a7a4a', primary: '#d8c8a8', heading: '#9a7a4a', surface: '#fdfbf6', chip: 'rgba(42,26,20,.06)', alt: '#f2ece0', deep: '#1a0a06' }),
    ],
  },
  {
    id: 'tiranga', name: 'Tiranga', tagline: 'A portrait over the tricolour, for those who served', occasion: 'shradhanjali',
    description: 'For those who served the nation: their portrait in a gold frame over a waving tricolour, a line of roses beneath, a faint star badge, and the words below, calm and clear.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Prayer meetings for soldiers, police and public servants',
    words: ['shradhanjali', 'tribute', 'in loving memory', 'police', 'army', 'soldier', 'jawan', 'service', 'tricolour', 'tiranga', 'photo', 'portrait'],
    cultures: '*',
    palettes: [
      pal('sand', 'Khaki', 'Ivory & gold', false, ['khaki', 'sand', 'police'], { heroFrom: '#e8d8a8', heroVia: '#dccb98', heroTo: '#c8b480', heroText: '#2a2a2a', accent: '#b08a2e', primary: '#b0502a', heading: '#1a1a14', surface: '#e6d6a6', chip: 'rgba(42,42,42,.06)', alt: '#c8a85a', deep: '#2a2410' }),
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'white', 'cream'], { heroFrom: '#f6f2ea', heroVia: '#ece6da', heroTo: '#ddd4c4', heroText: '#2a2a2a', accent: '#a8862b', primary: '#3a2a14', heading: '#1a1a14', surface: '#f6f2ea', chip: 'rgba(42,42,42,.06)', alt: '#c8a85a', deep: '#1a1006' }),
      pal('olive', 'Olive', 'Green', false, ['olive', 'army', 'green'], { heroFrom: '#dde2cc', heroVia: '#ccd4b4', heroTo: '#b8c098', heroText: '#2a2a2a', accent: '#8a7a2a', primary: '#3a4a1a', heading: '#14180a', surface: '#dde2cc', chip: 'rgba(42,42,42,.06)', alt: '#a8a860', deep: '#14180a' }),
      pal('neela', 'Navy', 'Blue & teal', false, ['navy', 'blue', 'navy service'], { heroFrom: '#dfe4ec', heroVia: '#cfd6e2', heroTo: '#b8c2d4', heroText: '#2a2a2a', accent: '#9a7a2a', primary: '#1a2a4a', heading: '#0e1424', surface: '#dfe4ec', chip: 'rgba(42,42,42,.06)', alt: '#c8a85a', deep: '#0e1424' }),
    ],
  },
  {
    id: 'jyoti', name: 'Jyoti', tagline: 'A single diya burning steadily', occasion: 'shradhanjali',
    description: 'A calm, dark card with a single brass diya whose small flame burns steadily inside a soft halo, resting on a few white flowers. Nothing falls, bursts or counts down. The name in a quiet serif.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Shradhanjali sabha, Chautha, Terahvin and Barsi',
    words: ['shradhanjali', 'shraddhanjali', 'prayer meeting', 'chautha', 'uthamna', 'terahvin', 'barsi', 'diya', 'jyoti', 'memorial', 'om shanti', 'calm'],
    cultures: '*',
    palettes: [
      pal('raat', 'Night', 'Black & grey', true, ['black', 'dark', 'night'], { heroFrom: '#0a0a10', heroVia: '#16161f', heroTo: '#24242e', heroText: '#efece4', accent: '#e7cf94', primary: '#24242e', heading: '#24242e', surface: '#f4f3f0', chip: 'rgba(255,255,255,.06)', alt: '#b89a5a', deep: '#050508' }),
      pal('neela', 'Deep Blue', 'Blue & teal', true, ['blue', 'navy', 'deep'], { heroFrom: '#060b18', heroVia: '#101a30', heroTo: '#1c2a48', heroText: '#eef1f6', accent: '#e2cf9e', primary: '#1c2a48', heading: '#1c2a48', surface: '#f2f4f7', chip: 'rgba(255,255,255,.06)', alt: '#b89a5a', deep: '#03060c' }),
      pal('maroon', 'Deep Maroon', 'Red', true, ['maroon', 'deep'], { heroFrom: '#120406', heroVia: '#24090e', heroTo: '#381218', heroText: '#f4ece6', accent: '#e2c48e', primary: '#381218', heading: '#381218', surface: '#f6f2ef', chip: 'rgba(255,255,255,.06)', alt: '#b89a5a', deep: '#080203' }),
      pal('slate', 'Slate', 'Black & grey', true, ['grey', 'slate'], { heroFrom: '#121417', heroVia: '#1f2328', heroTo: '#2e343b', heroText: '#eef0f2', accent: '#d9d2bf', primary: '#2e343b', heading: '#2e343b', surface: '#f3f4f5', chip: 'rgba(255,255,255,.06)', alt: '#9aa0a8', deep: '#08090a' }),
    ],
  },
  {
    id: 'pushpanjali', name: 'Pushpanjali', tagline: 'A garland of white flowers around a portrait oval', occasion: 'shradhanjali',
    description: 'A floral tribute: on a soft ivory or grey card, a garland of white jasmine and rajnigandha with a few leaves frames an oval like a memorial portrait, holding the first letter of the name. Completely still.',
    category: 'Traditional', nameStyle: 'serif', bestFor: 'Shradhanjali, Besnu, Shraddha and prayer meetings',
    words: ['shradhanjali', 'pushpanjali', 'prayer meeting', 'besnu', 'shraddha', 'white flowers', 'jasmine', 'rajnigandha', 'garland', 'memorial', 'calm'],
    cultures: '*',
    palettes: [
      pal('shwet', 'White', 'White & silver', false, ['white', 'shwet'], { heroFrom: '#ffffff', heroVia: '#f4f2ec', heroTo: '#e8e4da', heroText: '#2a2a2a', accent: '#8a7a5a', primary: '#4a4030', heading: '#2a2a2a', surface: '#fbfaf7', chip: 'rgba(42,42,42,.06)', alt: '#b8a878', deep: '#1a1a1a' }),
      pal('grey', 'Soft Grey', 'Black & grey', false, ['grey', 'soft'], { heroFrom: '#f6f6f6', heroVia: '#e8e8e8', heroTo: '#d6d6d6', heroText: '#222222', accent: '#707070', primary: '#3a3a3a', heading: '#222222', surface: '#fafafa', chip: 'rgba(34,34,34,.06)', alt: '#a0a0a0', deep: '#111111' }),
      pal('chandan', 'Sandal', 'Ivory & gold', false, ['sandal', 'beige', 'ivory'], { heroFrom: '#fbf7ef', heroVia: '#f0e8d8', heroTo: '#e2d4b8', heroText: '#3a2e1e', accent: '#9a7a4a', primary: '#5a4428', heading: '#3a2e1e', surface: '#fdfaf4', chip: 'rgba(58,46,30,.06)', alt: '#c0a070', deep: '#241a0e' }),
      pal('neela', 'Pale Blue', 'Blue & teal', false, ['blue', 'pale'], { heroFrom: '#f6f8fb', heroVia: '#e6ecf3', heroTo: '#d2dce8', heroText: '#1e2a38', accent: '#6a7a8e', primary: '#2e3e52', heading: '#1e2a38', surface: '#f9fbfd', chip: 'rgba(30,42,56,.06)', alt: '#9aaabe', deep: '#0e1620' }),
    ],
  },
  {
    id: 'smriti', name: 'Smriti', tagline: 'The quietest card, for every faith', occasion: 'shradhanjali',
    description: 'Remembrance: a pale ground, a fine double border and a single sprig of leaves drawn in one line above the text, with no religious symbol, so it suits every family, from a Shradhanjali to a memorial service or a Dua-e-Maghfirat. No motion.',
    category: 'Pastel & modern', nameStyle: 'serif', bestFor: 'Memorial services, prayer meetings and Dua-e-Maghfirat',
    words: ['shradhanjali', 'memorial service', 'prayer meeting', 'dua e maghfirat', 'qul', 'remembrance', 'smriti', 'minimal', 'simple', 'calm'],
    cultures: '*',
    palettes: [
      pal('ivory', 'Ivory', 'Ivory & gold', false, ['ivory', 'cream'], { heroFrom: '#fdfbf6', heroVia: '#f5f1e8', heroTo: '#ebe5d8', heroText: '#2e2a22', accent: '#8e8068', primary: '#4e4636', heading: '#2e2a22', surface: '#fdfcf9', chip: 'rgba(46,42,34,.06)', alt: '#b0a488', deep: '#1a1712' }),
      pal('grey', 'Mist', 'Black & grey', false, ['grey', 'mist'], { heroFrom: '#f7f8f8', heroVia: '#eceeee', heroTo: '#dde1e1', heroText: '#232828', accent: '#6e7878', primary: '#3a4242', heading: '#232828', surface: '#fafbfb', chip: 'rgba(35,40,40,.06)', alt: '#a0a8a8', deep: '#111515' }),
      pal('sage', 'Sage', 'Green', false, ['sage', 'green'], { heroFrom: '#f6f8f4', heroVia: '#e8ede3', heroTo: '#d6dfcf', heroText: '#24301f', accent: '#6e8264', primary: '#3a4a32', heading: '#24301f', surface: '#f9fbf7', chip: 'rgba(36,48,31,.06)', alt: '#9aae90', deep: '#121a0e' }),
      pal('lavender', 'Lavender Mist', 'Purple', false, ['lavender', 'lilac'], { heroFrom: '#f8f7fb', heroVia: '#eeecf4', heroTo: '#dedbe9', heroText: '#2a2638', accent: '#7a7290', primary: '#443e5a', heading: '#2a2638', surface: '#fbfafd', chip: 'rgba(42,38,56,.06)', alt: '#aaa2c0', deep: '#16131e' }),
    ],
  },
];

const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]));
export const getStyle = (id: string) => STYLE_BY_ID.get(id as StyleLayout);

/**
 * Looks no longer offered: hidden from every list, search and picker, but still
 * drawn for invites already made with them. (The godh bharai keeps only its
 * painted designs; Saath, Ishq, Saat Phere and Mandap Darshan left the weddings, Wisteria the engagements.)
 */
/** Godh bharai looks with a frame for the family's photo: one card per colour in lists, not one per tradition too. */
export const PHOTO_FRAME_LOOKS: ReadonlySet<string> = new Set(['kangan', 'chanda', 'kumbh', 'rangoli', 'jhulna', 'paalna', 'mor', 'kamal', 'thali', 'kolam', 'mehndi', 'gubbara', 'padchinh', 'ghantika', 'jharokha', 'phoolmala', 'peepal', 'sonera', 'chhatri', 'gulabi']);
export const RETIRED_LOOKS: ReadonlySet<string> = new Set(['seemant', 'mamta', 'hamsafar', 'choodi', 'jhoola', 'lori', 'saath', 'ishq', 'phere', 'wisteria', 'darshan']);
/** Wedding looks not offered for engagements (they show a wedding ceremony: pheras, sindoor, nikah, church vows). */
export const NOT_FOR_ENGAGEMENT: ReadonlySet<string> = new Set(['darshan', 'saath', 'ishq', 'phere', 'mubarak', 'minar', 'aarsi', 'saptapadi', 'sindoor', 'chapel', 'confetti', 'altar', 'bower', 'aisle']);

export const LAYOUTS: { id: Layout; name: string }[] = [
  { id: 'classic', name: 'Classic crest' },
  ...STYLES.filter((s) => !RETIRED_LOOKS.has(s.id)).map((s) => ({ id: s.id as Layout, name: s.name })),
];

const culturesOf = (s: StyleInfo): Culture[] => (s.cultures === '*' ? CULTURES : CULTURES.filter((c) => (s.cultures as string[]).includes(c.id)));

// Placeholder crest/border for styled designs (they draw their own art; these
// only keep older code paths that read them working).
const PLACEHOLDER: Record<StyleLayout, { ornament: Ornament; frame: Frame }> = {
  rajwada: { ornament: 'mandala', frame: 'double' }, bagh: { ornament: 'leaves', frame: 'single' }, patrika: { ornament: 'monogram', frame: 'single' },
  mehfil: { ornament: 'sun', frame: 'double' }, filmy: { ornament: 'hearts', frame: 'single' }, lifafa: { ornament: 'monogram', frame: 'single' },
  kovil: { ornament: 'lamp', frame: 'kasavu' }, jaali: { ornament: 'arch', frame: 'arch' },
  warli: { ornament: 'sun', frame: 'single' }, madhubani: { ornament: 'lotus', frame: 'double' }, phulkari: { ornament: 'mandala', frame: 'corners' },
  chikan: { ornament: 'paisley', frame: 'single' }, mandap: { ornament: 'kalash', frame: 'toran' }, haveli: { ornament: 'arch', frame: 'arch' },
  pichwai: { ornament: 'lotus', frame: 'double' }, monogram: { ornament: 'monogram', frame: 'single' },
  sheesh: { ornament: 'arch', frame: 'arch' }, chinar: { ornament: 'leaves', frame: 'arch' }, banarasi: { ornament: 'paisley', frame: 'kasavu' },
  dwaar: { ornament: 'kalash', frame: 'toran' }, mangal: { ornament: 'kalash', frame: 'double' }, aangan: { ornament: 'mandala', frame: 'corners' },
  gubbare: { ornament: 'sun', frame: 'single' }, mithaas: { ornament: 'sun', frame: 'single' }, swarna: { ornament: 'marigold', frame: 'double' },
  ank: { ornament: 'sun', frame: 'single' }, dino: { ornament: 'leaves', frame: 'single' }, jungle: { ornament: 'leaves', frame: 'single' }, akshar: { ornament: 'sun', frame: 'single' },
  shaam: { ornament: 'sun', frame: 'single' }, polaroid: { ornament: 'sun', frame: 'single' }, dost: { ornament: 'leaves', frame: 'single' }, khilone: { ornament: 'sun', frame: 'single' }, pari: { ornament: 'hearts', frame: 'single' },
  phere: { ornament: 'kalash', frame: 'arch' },
  darshan: { ornament: 'kalash', frame: 'single' }, saath: { ornament: 'hearts', frame: 'single' }, ishq: { ornament: 'hearts', frame: 'single' }, savedate: { ornament: 'hearts', frame: 'single' }, wisteria: { ornament: 'leaves', frame: 'single' },
  sweethome: { ornament: 'leaves', frame: 'single' }, genda: { ornament: 'marigold', frame: 'single' }, vandana: { ornament: 'marigold', frame: 'single' }, katha: { ornament: 'kalash', frame: 'arch' },
  seemant: { ornament: 'leaves', frame: 'single' }, mamta: { ornament: 'leaves', frame: 'single' }, hamsafar: { ornament: 'hearts', frame: 'single' }, tiranga: { ornament: 'sun', frame: 'single' },
  dulaar: { ornament: 'marigold', frame: 'single' }, roop: { ornament: 'leaves', frame: 'single' }, hariyali: { ornament: 'leaves', frame: 'single' }, chandni: { ornament: 'leaves', frame: 'single' }, komal: { ornament: 'hearts', frame: 'single' }, neelam: { ornament: 'leaves', frame: 'single' }, kanchi: { ornament: 'lamp', frame: 'single' },
  jodi: { ornament: 'hearts', frame: 'single' }, ghanti: { ornament: 'lamp', frame: 'single' }, gulaab: { ornament: 'leaves', frame: 'single' }, utsav: { ornament: 'marigold', frame: 'single' }, kaanch: { ornament: 'hearts', frame: 'single' }, sahil: { ornament: 'hearts', frame: 'single' }, saanjh: { ornament: 'hearts', frame: 'single' }, mehrab: { ornament: 'hearts', frame: 'single' }, noor: { ornament: 'hearts', frame: 'single' }, mallige: { ornament: 'marigold', frame: 'single' }, jashan: { ornament: 'hearts', frame: 'single' }, sitara: { ornament: 'hearts', frame: 'single' }, kutumb: { ornament: 'marigold', frame: 'single' }, parivaar: { ornament: 'hearts', frame: 'single' }, lantern: { ornament: 'hearts', frame: 'single' }, picado: { ornament: 'hearts', frame: 'single' }, hanok: { ornament: 'hearts', frame: 'single' }, habesha: { ornament: 'hearts', frame: 'single' }, bosphorus: { ornament: 'hearts', frame: 'single' }, andes: { ornament: 'hearts', frame: 'single' }, kebaya: { ornament: 'hearts', frame: 'single' }, santorini: { ornament: 'hearts', frame: 'single' }, majlis: { ornament: 'hearts', frame: 'single' }, orchard: { ornament: 'hearts', frame: 'single' }, steppe: { ornament: 'hearts', frame: 'single' }, kente: { ornament: 'hearts', frame: 'single' }, midsummer: { ornament: 'hearts', frame: 'single' }, aodai: { ornament: 'hearts', frame: 'single' }, korowai: { ornament: 'hearts', frame: 'single' }, yuino: { ornament: 'hearts', frame: 'single' }, gele: { ornament: 'hearts', frame: 'single' }, tartan: { ornament: 'hearts', frame: 'single' }, riad: { ornament: 'hearts', frame: 'single' }, qandeel: { ornament: 'hearts', frame: 'single' }, angoothi: { ornament: 'hearts', frame: 'single' }, gulshan: { ornament: 'hearts', frame: 'single' }, shirini: { ornament: 'hearts', frame: 'single' }, mubarak: { ornament: 'hearts', frame: 'single' }, minar: { ornament: 'hearts', frame: 'single' }, izhaar: { ornament: 'hearts', frame: 'single' }, aarsi: { ornament: 'hearts', frame: 'single' }, baori: { ornament: 'marigold', frame: 'single' }, rangmahal: { ornament: 'marigold', frame: 'single' }, kinara: { ornament: 'marigold', frame: 'single' }, saptapadi: { ornament: 'marigold', frame: 'single' }, sindoor: { ornament: 'marigold', frame: 'single' }, darbar: { ornament: 'marigold', frame: 'single' }, dhol: { ornament: 'marigold', frame: 'single' }, chadar: { ornament: 'marigold', frame: 'single' }, chapel: { ornament: 'hearts', frame: 'single' }, confetti: { ornament: 'hearts', frame: 'single' }, altar: { ornament: 'hearts', frame: 'single' }, bower: { ornament: 'hearts', frame: 'single' }, aisle: { ornament: 'hearts', frame: 'single' }, dehleez: { ornament: 'lamp', frame: 'single' }, roshni: { ornament: 'lamp', frame: 'single' }, deepmala: { ornament: 'lamp', frame: 'single' }, nivas: { ornament: 'lamp', frame: 'single' }, selfie: { ornament: 'hearts', frame: 'single' }, tortai: { ornament: 'hearts', frame: 'single' }, pehla: { ornament: 'hearts', frame: 'single' }, mombatti: { ornament: 'hearts', frame: 'single' },
  kangan: { ornament: 'hearts', frame: 'single' }, chanda: { ornament: 'hearts', frame: 'single' }, kumbh: { ornament: 'marigold', frame: 'single' }, rangoli: { ornament: 'marigold', frame: 'single' }, jhulna: { ornament: 'marigold', frame: 'single' }, paalna: { ornament: 'hearts', frame: 'single' }, mor: { ornament: 'hearts', frame: 'single' }, kamal: { ornament: 'hearts', frame: 'single' }, thali: { ornament: 'marigold', frame: 'single' }, kolam: { ornament: 'marigold', frame: 'single' }, mehndi: { ornament: 'hearts', frame: 'single' }, gubbara: { ornament: 'hearts', frame: 'single' }, padchinh: { ornament: 'hearts', frame: 'single' }, ghantika: { ornament: 'marigold', frame: 'single' }, jharokha: { ornament: 'hearts', frame: 'single' }, phoolmala: { ornament: 'hearts', frame: 'single' }, peepal: { ornament: 'hearts', frame: 'single' }, sonera: { ornament: 'hearts', frame: 'single' }, chhatri: { ornament: 'hearts', frame: 'single' }, gulabi: { ornament: 'hearts', frame: 'single' },
  choodi: { ornament: 'mandala', frame: 'single' }, jhoola: { ornament: 'marigold', frame: 'single' }, lori: { ornament: 'sun', frame: 'single' },
  palna: { ornament: 'sun', frame: 'single' }, kadam: { ornament: 'lotus', frame: 'single' }, katori: { ornament: 'marigold', frame: 'single' },
  tota: { ornament: 'leaves', frame: 'single' }, jubilee: { ornament: 'rings', frame: 'double' }, yaadein: { ornament: 'hearts', frame: 'single' },
  jyoti: { ornament: 'lamp', frame: 'single' }, pushpanjali: { ornament: 'lotus', frame: 'single' }, smriti: { ornament: 'leaves', frame: 'single' },
};

export const styledId = (style: string, culture: string, palette: string) => `s-${style}-${culture}-${palette}`;

/** Rebuild a styled design from its id, or null if it isn't a valid one. */
export function buildStyled(id: string): TemplateInfo | null {
  const m = /^s-([a-z]+)-([a-z]+(?:-[a-z]+)*)-([a-z]+)$/.exec(id);
  if (!m) return null;
  const style = getStyle(m[1]);
  const culture = getCulture(m[2]);
  const palette = style?.palettes.find((p) => p.id === m[3]);
  if (!style || !culture || !palette || !culturesOf(style).includes(culture)) return null;

  const h = hash(id);
  const lang = getLanguage(culture.lang);
  const [partner1, partner2] = culture.couples[h % culture.couples.length];
  const [city, venue] = culture.places[(h >>> 8) % culture.places.length];
  const languageNote = lang.code === 'en' ? 'in English' : `in ${lang.name} (${lang.native})`;
  return {
    id, layout: style.id, lang: culture.lang, culture: culture.id, family: palette.family, featured: false,
    name: `${style.name} ${palette.name} · ${culture.name}`,
    tagline: style.tagline,
    description: style.occasion ? `${style.description} This version opens ${languageNote}.` : `${style.description} ${culture.id === 'modern' || culture.id === 'southern' || culture.id === 'nikah' || culture.id === 'christian' || culture.id === 'parsi' ? `This version is ${languageNote}, for ${culture.name.toLowerCase()} weddings.` : `This version opens ${languageNote}.`}`,
    category: style.category, bestFor: style.bestFor, nameStyle: style.nameStyle,
    ...PLACEHOLDER[style.id],
    dark: palette.dark, colors: palette.colors, events: culture.events, occasion: style.occasion,
    // An occasion's look opens with that occasion's top line in its language (e.g. ॥ शुभ गृह प्रवेश ॥).
    sample: { partner1, partner2, blessing: style.occasion ? occasionLang(style.occasion, lang.code).names[0].top : culture.blessings[(h >>> 16) % culture.blessings.length], city, venue },
    tags: [
      ...style.words, style.name.toLowerCase(), ...palette.words, palette.name.toLowerCase(), palette.family.toLowerCase(),
      palette.dark ? 'dark' : 'light pastel soft', ...culture.words, culture.name.toLowerCase(), ...lang.words, lang.name.toLowerCase(),
      'new', city.toLowerCase(),
    ],
  };
}

/** Every valid styled id. */
export function styledIds(): string[] {
  const ids: string[] = [];
  for (const s of STYLES) {
    if (RETIRED_LOOKS.has(s.id)) continue;
    // A painted design is its picture: one colourway is offered (others still draw for invites made with them).
    const palettes = s.id in PAINTINGS ? s.palettes.slice(0, 1) : s.palettes;
    for (const c of culturesOf(s)) for (const p of palettes) ids.push(styledId(s.id, c.id, p.id));
  }
  return ids;
}

/** One default colourway per look and tradition (used for "featured"-style showcases). */
export const showcaseId = (style: string, culture: string) => {
  const s = getStyle(style);
  return s ? styledId(s.id, culture, s.palettes[0].id) : null;
};
