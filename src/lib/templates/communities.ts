/*
 * The questions a couple answers before starting an invite: their tradition,
 * then their community or region. Each community is backed by a design
 * culture (languages.ts), which decides the designs shown first, the
 * functions the invite starts with and its top line.
 */
import { getCulture, getLanguage, type LangCode, type Tradition } from './languages';

export type Community = {
  /** Culture id in languages.ts. */
  culture: string;
  name: string;
  /** Short line under the name. */
  note?: string;
  /** Top line when the culture's default doesn't suit this tradition (a Gujarati Jain wedding). */
  blessing?: string;
};

export type TraditionChoice = {
  id: Tradition;
  name: string;
  /** Typical functions, so the card says what it means. */
  note: string;
  communities: Community[];
};

export const TRADITION_CHOICES: TraditionChoice[] = [
  {
    id: 'hindu', name: 'Hindu', note: 'Haldi, Mehndi, Pheras…',
    communities: [
      { culture: 'hindu', name: 'North Indian', note: 'Hindi' },
      { culture: 'bhojpuri', name: 'Bhojpuri', note: 'Bihar & Purvanchal' },
      { culture: 'rajasthani', name: 'Rajasthani / Marwari' },
      { culture: 'gujarati', name: 'Gujarati' },
      { culture: 'marathi', name: 'Marathi' },
      { culture: 'bengali', name: 'Bengali' },
      { culture: 'assamese', name: 'Assamese' },
      { culture: 'odia', name: 'Odia' },
      { culture: 'tamil', name: 'Tamil' },
      { culture: 'telugu', name: 'Telugu' },
      { culture: 'kannada', name: 'Kannada' },
      { culture: 'malayali', name: 'Malayali' },
      { culture: 'southern', name: 'South Indian, in English' },
      { culture: 'modern', name: 'Modern, in English' },
    ],
  },
  {
    id: 'muslim', name: 'Muslim', note: 'Mehndi, Nikah, Walima',
    communities: [
      { culture: 'muslim', name: 'Urdu', note: 'Lucknow, Hyderabad, Bhopal…' },
      { culture: 'bengali-muslim', name: 'Bengali' },
      { culture: 'kerala-muslim', name: 'Malayali', note: 'Malabar' },
      { culture: 'nikah', name: 'In English', note: 'Any region' },
    ],
  },
  {
    id: 'sikh', name: 'Sikh', note: 'Chunni, Anand Karaj',
    communities: [{ culture: 'punjabi', name: 'Punjabi' }],
  },
  {
    id: 'christian', name: 'Christian', note: 'Church wedding, Reception',
    communities: [
      { culture: 'kerala-christian', name: 'Malayali', note: 'Kerala' },
      { culture: 'tamil-christian', name: 'Tamil' },
      { culture: 'goan', name: 'Goan Catholic' },
      { culture: 'northeast', name: 'North East', note: 'Mizo, Naga, Khasi…' },
      { culture: 'christian', name: 'In English', note: 'Any region' },
    ],
  },
  {
    id: 'jain', name: 'Jain', note: 'Jain vivah',
    communities: [
      { culture: 'jain', name: 'Hindi' },
      { culture: 'gujarati', name: 'Gujarati', blessing: '॥ જય જિનેન્દ્ર ॥' },
    ],
  },
  {
    id: 'buddhist', name: 'Buddhist', note: 'Buddhist vivah',
    communities: [
      { culture: 'buddhist', name: 'Marathi' },
      { culture: 'modern', name: 'In English', blessing: 'With the blessings of the Buddha' },
    ],
  },
  {
    id: 'parsi', name: 'Parsi', note: 'Madhavsaro, Lagan',
    communities: [{ culture: 'parsi', name: 'Parsi', note: 'In English' }],
  },
  {
    id: 'other', name: 'Interfaith / other', note: 'Mixed, civil or anything else',
    communities: [{ culture: 'modern', name: 'In English', note: 'Neutral wording' }],
  },
];

export const traditionChoice = (id: Tradition) => TRADITION_CHOICES.find((t) => t.id === id)!;

/** The language a community's designs are written in. */
export const communityLang = (c: Community): LangCode => getLanguage(getCulture(c.culture)?.lang).code;
