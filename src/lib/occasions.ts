/*
 * Occasions an invite can be for. Weddings are the default; an engagement
 * (Roka, Sagai, Mangni…) uses the same designs and features with its own
 * words: the top line and first function the family chooses, the guest-facing
 * lines that say "wedding" (countdown, share messages, link previews), and a
 * shorter list of functions to start with.
 */
import type { LangCode } from '@/lib/templates/languages';

export const OCCASIONS = ['wedding', 'engagement'] as const;
export type Occasion = (typeof OCCASIONS)[number];
export const isOccasion = (s: unknown): s is Occasion => typeof s === 'string' && (OCCASIONS as readonly string[]).includes(s);
/** An invite's occasion ('wedding' when not set). */
export const occasionOf = (inv: { occasion?: string | null }): Occasion => (isOccasion(inv.occasion) ? inv.occasion : 'wedding');

/** One name a family may use for the engagement: its top line and its first function. */
export type EngagementName = { label: string; native: string; top: string; event: string };

type EngagementLang = {
  /** What families commonly call it, first = suggested. */
  names: EngagementName[];
  /** The meal after the ceremony, the second function. */
  meal: string;
  // Guest-facing lines that say "wedding" in the wedding wording.
  timeUntil: string;
  done: string;
  celebrations: string;
  ofLine: string;
  /** "{couple}'s engagement" as it starts a sentence inviting someone: share message, link preview. */
  invited: (couple: string) => string;
  /** The family message's invitation sentence, with the date and city in brackets. */
  familyLine: (couple: string, when: string) => string;
  metaTitle: (couple: string) => string;
  metaShareTitle: (couple: string) => string;
};

const n = (label: string, native: string, top: string, event: string): EngagementName => ({ label, native, top, event });

export const ENGAGEMENT: Record<LangCode, EngagementLang> = {
  en: {
    names: [n('Engagement', 'Engagement', 'Engagement Ceremony', 'Engagement'), n('Roka', 'Roka', 'Roka Ceremony', 'Roka'), n('Ring ceremony', 'Ring ceremony', 'Ring Ceremony', 'Ring ceremony'), n('Sagai', 'Sagai', 'Sagai Ceremony', 'Sagai')],
    meal: 'Dinner',
    timeUntil: 'Time until the engagement', done: 'Engaged ♥', celebrations: 'Engagement celebrations', ofLine: 'The engagement of',
    invited: (c) => `You're invited to the engagement of ${c}`,
    familyLine: (c, w) => `With joy, we invite you and your family to the engagement of ${c} (${w}).`,
    metaTitle: (c) => `${c} — Engagement Invitation`, metaShareTitle: (c) => `${c} are getting engaged 💍`,
  },
  hi: {
    names: [n('Sagai', 'सगाई', '॥ शुभ सगाई ॥', 'सगाई समारोह'), n('Roka', 'रोका', '॥ शुभ रोका ॥', 'रोका'), n('Mangni', 'मंगनी', '॥ शुभ मंगनी ॥', 'मंगनी'), n('Ring ceremony', 'रिंग सेरेमनी', '॥ शुभ सगाई ॥', 'रिंग सेरेमनी'), n('Tilak', 'तिलक', '॥ शुभ तिलक ॥', 'तिलक समारोह')],
    meal: 'रात्रि भोज',
    timeUntil: 'सगाई में बाकी समय', done: 'शुभ सगाई संपन्न ♥', celebrations: 'सगाई के कार्यक्रम', ofLine: 'शुभ सगाई',
    invited: (c) => `${c} की सगाई में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `हर्ष के साथ हम आपको सपरिवार ${c} की सगाई (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — सगाई निमंत्रण`, metaShareTitle: (c) => `${c} की शुभ सगाई 💍`,
  },
  bho: {
    names: [n('Chhenka', 'छेंका', '॥ शुभ छेंका ॥', 'छेंका'), n('Sagai', 'सगाई', '॥ शुभ सगाई ॥', 'सगाई'), n('Tilak', 'तिलक', '॥ शुभ तिलक ॥', 'तिलक')],
    meal: 'भोज',
    timeUntil: 'सगाई में बाकी समय', done: 'सुभ सगाई सम्पन्न ♥', celebrations: 'सगाई के कार्यक्रम', ofLine: 'सुभ सगाई',
    invited: (c) => `${c} के सगाई में रउआ सादर नेवतल बानी`,
    familyLine: (c, w) => `बड़ा खुसी से रउआ के सपरिवार ${c} के सगाई (${w}) में नेवता दिहल जात बा।`,
    metaTitle: (c) => `${c} — सगाई के नेवता`, metaShareTitle: (c) => `${c} के सुभ सगाई 💍`,
  },
  mr: {
    names: [n('Sakharpuda', 'साखरपुडा', '॥ शुभ साखरपुडा ॥', 'साखरपुडा'), n('Engagement', 'एंगेजमेंट', '॥ शुभ साखरपुडा ॥', 'एंगेजमेंट')],
    meal: 'स्नेहभोजन',
    timeUntil: 'साखरपुड्याला उरलेला वेळ', done: 'साखरपुडा संपन्न ♥', celebrations: 'साखरपुड्याचे कार्यक्रम', ofLine: 'शुभ साखरपुडा',
    invited: (c) => `${c} यांच्या साखरपुड्यास आपण सादर आमंत्रित आहात`,
    familyLine: (c, w) => `मोठ्या आनंदाने आम्ही आपणास सहकुटुंब ${c} यांच्या साखरपुड्यास (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — साखरपुड्याचे निमंत्रण`, metaShareTitle: (c) => `${c} यांचा साखरपुडा 💍`,
  },
  gu: {
    names: [n('Sagai', 'સગાઈ', 'શુભ સગાઈ', 'સગાઈ'), n('Gol Dhana', 'ગોળ ધાણા', 'શુભ ગોળ ધાણા', 'ગોળ ધાણા')],
    meal: 'ભોજન સમારંભ',
    timeUntil: 'સગાઈને બાકી સમય', done: 'શુભ સગાઈ સંપન્ન ♥', celebrations: 'સગાઈના પ્રસંગો', ofLine: 'શુભ સગાઈ',
    invited: (c) => `${c}ની સગાઈમાં આપ સાદર આમંત્રિત છો`,
    familyLine: (c, w) => `આનંદ સાથે અમે આપને સહકુટુંબ ${c}ની સગાઈ (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — સગાઈનું આમંત્રણ`, metaShareTitle: (c) => `${c}ની શુભ સગાઈ 💍`,
  },
  pa: {
    names: [n('Roka', 'ਰੋਕਾ', 'ਰੋਕਾ', 'ਰੋਕਾ ਰਸਮ'), n('Kurmai', 'ਕੁੜਮਾਈ', 'ਕੁੜਮਾਈ', 'ਕੁੜਮਾਈ'), n('Mangni', 'ਮੰਗਣੀ', 'ਮੰਗਣੀ', 'ਮੰਗਣੀ'), n('Chunni Chadhai', 'ਚੁੰਨੀ ਚੜ੍ਹਾਈ', 'ਚੁੰਨੀ ਚੜ੍ਹਾਈ', 'ਚੁੰਨੀ ਚੜ੍ਹਾਈ')],
    meal: 'ਰਾਤ ਦਾ ਖਾਣਾ',
    timeUntil: 'ਮੰਗਣੀ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਮੰਗਣੀ ਸੰਪੰਨ ਹੋਈ ♥', celebrations: 'ਮੰਗਣੀ ਦੇ ਸਮਾਗਮ', ofLine: 'ਸ਼ੁਭ ਮੰਗਣੀ',
    invited: (c) => `${c} ਦੀ ਮੰਗਣੀ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਸਨਿਮਰ ਸੱਦਾ ਹੈ`,
    familyLine: (c, w) => `ਖ਼ੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ${c} ਦੀ ਮੰਗਣੀ (${w}) ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਮੰਗਣੀ ਦਾ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਦੀ ਮੰਗਣੀ 💍`,
  },
  bn: {
    names: [n('Ashirbad', 'আশীর্বাদ', 'শুভ আশীর্বাদ', 'আশীর্বাদ'), n('Paka Dekha', 'পাকা দেখা', 'শুভ পাকা দেখা', 'পাকা দেখা'), n('Engagement', 'বাগদান', 'শুভ বাগদান', 'বাগদান')],
    meal: 'প্রীতিভোজ',
    timeUntil: 'আশীর্বাদের বাকি সময়', done: 'শুভ আশীর্বাদ সম্পন্ন ♥', celebrations: 'আশীর্বাদের অনুষ্ঠান', ofLine: 'শুভ আশীর্বাদ',
    invited: (c) => `${c}-এর আশীর্বাদ অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (c, w) => `সানন্দে আমরা আপনাদের সপরিবারে ${c}-এর আশীর্বাদ অনুষ্ঠানে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — আশীর্বাদের আমন্ত্রণ`, metaShareTitle: (c) => `${c}-এর শুভ আশীর্বাদ 💍`,
  },
  as: {
    names: [n('Angathi Pindhowa', 'আঙঠি পিন্ধোৱা', 'শুভ আঙঠি পিন্ধোৱা', 'আঙঠি পিন্ধোৱা')],
    meal: 'প্ৰীতিভোজ',
    timeUntil: 'আঙঠি পিন্ধোৱালৈ বাকী সময়', done: 'আঙঠি পিন্ধোৱা সম্পন্ন ♥', celebrations: 'আঙঠি পিন্ধোৱা অনুষ্ঠান', ofLine: 'শুভ আঙঠি পিন্ধোৱা',
    invited: (c) => `${c}ৰ আঙঠি পিন্ধোৱা অনুষ্ঠানলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `আনন্দেৰে আমি আপোনালোকক সপৰিয়ালে ${c}ৰ আঙঠি পিন্ধোৱা অনুষ্ঠানলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — আঙঠি পিন্ধোৱাৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ৰ আঙঠি পিন্ধোৱা 💍`,
  },
  or: {
    names: [n('Nirbandha', 'ନିର୍ବନ୍ଧ', 'ଶୁଭ ନିର୍ବନ୍ଧ', 'ନିର୍ବନ୍ଧ')],
    meal: 'ଭୋଜି',
    timeUntil: 'ନିର୍ବନ୍ଧକୁ ବାକି ସମୟ', done: 'ଶୁଭ ନିର୍ବନ୍ଧ ସମ୍ପନ୍ନ ♥', celebrations: 'ନିର୍ବନ୍ଧ କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ନିର୍ବନ୍ଧ',
    invited: (c) => `${c}ଙ୍କ ନିର୍ବନ୍ଧରେ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ${c}ଙ୍କ ନିର୍ବନ୍ଧରେ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ନିର୍ବନ୍ଧ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କ ଶୁଭ ନିର୍ବନ୍ଧ 💍`,
  },
  ta: {
    names: [n('Nichayathartham', 'நிச்சயதார்த்தம்', 'நிச்சயதார்த்த விழா', 'நிச்சயதார்த்தம்')],
    meal: 'விருந்து',
    timeUntil: 'நிச்சயதார்த்தத்திற்கு மீதமுள்ள நேரம்', done: 'நிச்சயதார்த்தம் இனிதே நடந்தது ♥', celebrations: 'நிச்சயதார்த்த நிகழ்ச்சிகள்', ofLine: 'நிச்சயதார்த்தம்',
    invited: (c) => `${c} நிச்சயதார்த்தத்திற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `மகிழ்ச்சியுடன் ${c} நிச்சயதார்த்தத்திற்கு (${w}) உங்களைக் குடும்பத்துடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — நிச்சயதார்த்த அழைப்பிதழ்`, metaShareTitle: (c) => `${c} நிச்சயதார்த்தம் 💍`,
  },
  te: {
    names: [n('Nischitartham', 'నిశ్చితార్థం', 'శుభ నిశ్చితార్థం', 'నిశ్చితార్థం')],
    meal: 'విందు',
    timeUntil: 'నిశ్చితార్థానికి మిగిలిన సమయం', done: 'నిశ్చితార్థం శుభప్రదంగా జరిగింది ♥', celebrations: 'నిశ్చితార్థ వేడుకలు', ofLine: 'శుభ నిశ్చితార్థం',
    invited: (c) => `${c} నిశ్చితార్థానికి మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాం`,
    familyLine: (c, w) => `సంతోషంతో ${c} నిశ్చితార్థానికి (${w}) మిమ్మల్ని సకుటుంబంగా ఆహ్వానిస్తున్నాం.`,
    metaTitle: (c) => `${c} — నిశ్చితార్థ ఆహ్వానం`, metaShareTitle: (c) => `${c} నిశ్చితార్థం 💍`,
  },
  kn: {
    names: [n('Nischitartha', 'ನಿಶ್ಚಿತಾರ್ಥ', 'ಶುಭ ನಿಶ್ಚಿತಾರ್ಥ', 'ನಿಶ್ಚಿತಾರ್ಥ')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ನಿಶ್ಚಿತಾರ್ಥಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ನಿಶ್ಚಿತಾರ್ಥ ಶುಭವಾಗಿ ನೆರವೇರಿತು ♥', celebrations: 'ನಿಶ್ಚಿತಾರ್ಥ ಸಂಭ್ರಮ', ofLine: 'ಶುಭ ನಿಶ್ಚಿತಾರ್ಥ',
    invited: (c) => `${c} ನಿಶ್ಚಿತಾರ್ಥಕ್ಕೆ ತಮಗೆ ಆದರದ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಸಂತೋಷದಿಂದ ${c} ನಿಶ್ಚಿತಾರ್ಥಕ್ಕೆ (${w}) ತಮ್ಮನ್ನು ಸಕುಟುಂಬ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ನಿಶ್ಚಿತಾರ್ಥ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ನಿಶ್ಚಿತಾರ್ಥ 💍`,
  },
  ml: {
    names: [n('Vivaha Nischayam', 'വിവാഹനിശ്ചയം', 'വിവാഹനിശ്ചയം', 'വിവാഹനിശ്ചയം')],
    meal: 'വിരുന്ന്',
    timeUntil: 'വിവാഹനിശ്ചയത്തിന് ബാക്കിയുള്ള സമയം', done: 'വിവാഹനിശ്ചയം മംഗളമായി നടന്നു ♥', celebrations: 'വിവാഹനിശ്ചയ ചടങ്ങുകൾ', ofLine: 'വിവാഹനിശ്ചയം',
    invited: (c) => `${c} വിവാഹനിശ്ചയത്തിന് താങ്കളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `സന്തോഷത്തോടെ ${c} വിവാഹനിശ്ചയത്തിന് (${w}) താങ്കളെയും കുടുംബത്തെയും ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — വിവാഹനിശ്ചയ ക്ഷണം`, metaShareTitle: (c) => `${c} വിവാഹനിശ്ചയം 💍`,
  },
  ur: {
    names: [n('Mangni', 'منگنی', 'تقریبِ منگنی', 'منگنی')],
    meal: 'عشائیہ',
    timeUntil: 'منگنی میں باقی وقت', done: 'منگنی مبارک ♥', celebrations: 'منگنی کی تقریبات', ofLine: 'تقریبِ منگنی',
    invited: (c) => `${c} کی منگنی میں آپ مدعو ہیں`,
    familyLine: (c, w) => `بڑی خوشی کے ساتھ ہم آپ کو مع اہل خانہ ${c} کی منگنی (${w}) میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — منگنی کا دعوت نامہ`, metaShareTitle: (c) => `${c} کی منگنی 💍`,
  },
};

/** The functions an engagement invite starts with: the ceremony, then a meal. */
export function engagementEvents(lang: LangCode, eventName: string, date: string) {
  return [
    { id: 'ev-engagement', name: eventName, emoji: '💍', date, time: '18:00', venue: '', mapUrl: '', note: '' },
    { id: 'ev-meal', name: ENGAGEMENT[lang].meal, emoji: '🍽️', date, time: '20:30', venue: '', mapUrl: '', note: '' },
  ];
}

/** The message under the names on a new engagement invite. */
export const ENGAGEMENT_MESSAGE = 'With the blessings of our families, we invite you to celebrate the engagement of';
