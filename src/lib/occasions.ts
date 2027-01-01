/*
 * Occasions an invite can be for. Weddings are the default; an engagement
 * (Roka, Sagai, Mangni…) uses the same designs and features with its own
 * words: the top line and first function the family chooses, the guest-facing
 * lines that say "wedding" (countdown, share messages, link previews), and a
 * shorter list of functions to start with.
 */
import type { LangCode } from '@/lib/templates/languages';

export const OCCASIONS = ['wedding', 'engagement', 'griha-pravesh', 'birthday', 'godh-bharai', 'naamkaran', 'anniversary', 'shradhanjali'] as const;
export type Occasion = (typeof OCCASIONS)[number];
export const isOccasion = (s: unknown): s is Occasion => typeof s === 'string' && (OCCASIONS as readonly string[]).includes(s);
/** Occasions with looks of their own (weddings and engagements share the wedding looks). */
/** Occasions with looks of their own (an engagement also has every wedding look). */
export type LookOccasion = Exclude<Occasion, 'wedding'>;
/** Occasions about a newly-wed couple (the shagun and blessing lines speak of "the couple" or "the bride and groom"); the rest speak of "the family". */
export const coupleOccasion = (o: string) => o === 'wedding' || o === 'engagement';
/** Occasions celebrating one person, so there is one name, not two. */
/**
 * Occasions an account may have only one invite for. None now: every invite buys its own package,
 * so an account can have as many weddings, engagements, birthdays… as it pays for.
 * (Put an occasion back here to bring the one-per-account rule back for it.)
 */
export const ONE_PER_ACCOUNT: readonly Occasion[] = [];
export const onePerAccount = (o: Occasion) => ONE_PER_ACCOUNT.includes(o);
/** "a wedding" / "an engagement", for messages. */
export const aOccasion = (o: Occasion) => `${/^[aeiou]/.test(OCCASION_INFO[o].noun) ? 'an' : 'a'} ${OCCASION_INFO[o].noun}`;
export const singleName = (o: Occasion) => o === 'birthday' || o === 'naamkaran' || o === 'shradhanjali';
/** A sombre occasion: no envelope, petals, music, fireworks, countdown or shagun; condolences instead of blessings. */
export const calmOccasion = (o: Occasion) => o === 'shradhanjali';
/** "Aarav & Meera", or "Aarav" alone when there is one name (a birthday). */
export const namesOf = (a: string, b?: string | null) => (b?.trim() ? `${a} & ${b}` : a);
/** An invite's occasion ('wedding' when not set). */
export const occasionOf = (inv: { occasion?: string | null }): Occasion => (isOccasion(inv.occasion) ? inv.occasion : 'wedding');

/** One name a family may use for the engagement: its top line and its first function. */
export type EngagementName = { label: string; native: string; top: string; event: string };

export type OccasionLang = {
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
  /** The message under the names on a new invite (else the English engagement one). */
  message?: string;
};

const n = (label: string, native: string, top: string, event: string): EngagementName => ({ label, native, top, event });

export const ENGAGEMENT: Record<LangCode, OccasionLang> = {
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

/*
 * Griha Pravesh (housewarming). The "couple" in these lines is the hosts,
 * e.g. "Rohit & Priya". Each language also has the message under the names.
 */
export const GRIHA_PRAVESH: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Griha Pravesh', 'Griha Pravesh', 'Griha Pravesh', 'Griha Pravesh Puja'), n('Housewarming', 'Housewarming', 'Housewarming', 'Housewarming'), n('Vastu Shanti', 'Vastu Shanti', 'Vastu Shanti Puja', 'Vastu Shanti Puja'), n('Satyanarayan Katha', 'Satyanarayan Katha', 'Griha Pravesh', 'Satyanarayan Katha')],
    meal: 'Lunch',
    timeUntil: 'Time until the griha pravesh', done: 'Welcome home ♥', celebrations: 'Griha Pravesh programme', ofLine: 'Griha Pravesh',
    invited: (c) => `You're invited to the griha pravesh of ${c}'s new home`,
    familyLine: (_c, w) => `With joy, we invite you and your family to the griha pravesh of our new home (${w}).`,
    metaTitle: (c) => `${c} — Griha Pravesh Invitation`, metaShareTitle: (c) => `${c} have a new home 🏡`,
    message: 'With the blessings of the Almighty, we warmly invite you and your family to the griha pravesh of our new home',
  },
  hi: {
    names: [n('Griha Pravesh', 'गृह प्रवेश', '॥ शुभ गृह प्रवेश ॥', 'गृह प्रवेश पूजा'), n('Vastu Shanti', 'वास्तु शांति', '॥ वास्तु शांति पूजा ॥', 'वास्तु शांति पूजा'), n('Satyanarayan Katha', 'सत्यनारायण कथा', '॥ शुभ गृह प्रवेश ॥', 'सत्यनारायण कथा')],
    meal: 'प्रीतिभोज',
    timeUntil: 'गृह प्रवेश में बाकी समय', done: 'शुभ गृह प्रवेश संपन्न ♥', celebrations: 'गृह प्रवेश के कार्यक्रम', ofLine: 'शुभ गृह प्रवेश',
    invited: (c) => `${c} के नए घर के गृह प्रवेश में आप सादर आमंत्रित हैं`,
    familyLine: (_c, w) => `हर्ष के साथ हम आपको सपरिवार हमारे नए घर के गृह प्रवेश (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — गृह प्रवेश निमंत्रण`, metaShareTitle: (c) => `${c} का शुभ गृह प्रवेश 🏡`,
    message: 'प्रभु की कृपा से हमारे नए घर के गृह प्रवेश के शुभ अवसर पर आप सपरिवार सादर आमंत्रित हैं',
  },
  bho: {
    names: [n('Griha Pravesh', 'गृह प्रवेश', '॥ शुभ गृह प्रवेश ॥', 'गृह प्रवेश पूजा'), n('Satyanarayan Katha', 'सत्यनारायण कथा', '॥ शुभ गृह प्रवेश ॥', 'सत्यनारायण कथा')],
    meal: 'भोज',
    timeUntil: 'गृह प्रवेश में बाकी समय', done: 'शुभ गृह प्रवेश संपन्न ♥', celebrations: 'गृह प्रवेश के कार्यक्रम', ofLine: 'शुभ गृह प्रवेश',
    invited: (c) => `${c} के नया घर के गृह प्रवेश में रउआ सादर आमंत्रित बानी`,
    familyLine: (_c, w) => `खुसी के साथ हमनी के रउआ के सपरिवार अपना नया घर के गृह प्रवेश (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `${c} — गृह प्रवेश निमंत्रण`, metaShareTitle: (c) => `${c} के शुभ गृह प्रवेश 🏡`,
    message: 'भगवान के किरपा से हमनी के नया घर के गृह प्रवेश में रउआ सपरिवार सादर आमंत्रित बानी',
  },
  mr: {
    names: [n('Gruhapravesh', 'गृहप्रवेश', '॥ शुभ गृहप्रवेश ॥', 'गृहप्रवेश पूजा'), n('Vastushanti', 'वास्तुशांती', '॥ वास्तुशांती ॥', 'वास्तुशांती पूजा'), n('Satyanarayan Puja', 'सत्यनारायण पूजा', '॥ शुभ गृहप्रवेश ॥', 'सत्यनारायण पूजा')],
    meal: 'स्नेहभोजन',
    timeUntil: 'गृहप्रवेशाला उरलेला वेळ', done: 'शुभ गृहप्रवेश संपन्न ♥', celebrations: 'गृहप्रवेश सोहळा', ofLine: 'शुभ गृहप्रवेश',
    invited: (c) => `${c} यांच्या नवीन घराच्या गृहप्रवेशाचे आपणास सस्नेह निमंत्रण`,
    familyLine: (_c, w) => `आनंदाने आम्ही आपणास सहकुटुंब आमच्या नवीन घराच्या गृहप्रवेशासाठी (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — गृहप्रवेश निमंत्रण`, metaShareTitle: (c) => `${c} यांचा शुभ गृहप्रवेश 🏡`,
    message: 'श्रींच्या कृपेने आमच्या नवीन घराच्या गृहप्रवेशानिमित्त आपण सहकुटुंब अवश्य यावे',
  },
  gu: {
    names: [n('Gruh Pravesh', 'ગૃહ પ્રવેશ', '॥ શુભ ગૃહ પ્રવેશ ॥', 'ગૃહ પ્રવેશ પૂજા'), n('Vastu Pujan', 'વાસ્તુ પૂજન', '॥ વાસ્તુ પૂજન ॥', 'વાસ્તુ પૂજન'), n('Satyanarayan Katha', 'સત્યનારાયણ કથા', '॥ શુભ ગૃહ પ્રવેશ ॥', 'સત્યનારાયણ કથા')],
    meal: 'ભોજન',
    timeUntil: 'ગૃહ પ્રવેશમાં બાકી સમય', done: 'શુભ ગૃહ પ્રવેશ સંપન્ન ♥', celebrations: 'ગૃહ પ્રવેશના કાર્યક્રમો', ofLine: 'શુભ ગૃહ પ્રવેશ',
    invited: (c) => `${c}ના નવા ઘરના ગૃહ પ્રવેશમાં આપને ભાવભર્યું આમંત્રણ`,
    familyLine: (_c, w) => `આનંદ સાથે અમે આપને સહપરિવાર અમારા નવા ઘરના ગૃહ પ્રવેશ (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — ગૃહ પ્રવેશ આમંત્રણ`, metaShareTitle: (c) => `${c}નો શુભ ગૃહ પ્રવેશ 🏡`,
    message: 'પ્રભુની કૃપાથી અમારા નવા ઘરના ગૃહ પ્રવેશ પ્રસંગે આપ સહપરિવાર પધારશો',
  },
  pa: {
    names: [n('Griha Pravesh', 'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼', '॥ ਸ਼ੁਭ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ॥', 'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼'), n('Sukhmani Sahib Path', 'ਸੁਖਮਨੀ ਸਾਹਿਬ ਪਾਠ', 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ', 'ਸੁਖਮਨੀ ਸਾਹਿਬ ਦਾ ਪਾਠ')],
    meal: 'ਭੋਜਨ',
    timeUntil: 'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਸ਼ੁਭ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਸੰਪੰਨ ♥', celebrations: 'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਦੇ ਸਮਾਗਮ', ofLine: 'ਸ਼ੁਭ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼',
    invited: (c) => `${c} ਦੇ ਨਵੇਂ ਘਰ ਦੇ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ`,
    familyLine: (_c, w) => `ਖੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਆਪਣੇ ਨਵੇਂ ਘਰ ਦੇ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ (${w}) ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਦਾ ਸ਼ੁਭ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ 🏡`,
    message: 'ਪ੍ਰਭੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੇ ਨਵੇਂ ਘਰ ਦੇ ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼ ਮੌਕੇ ਆਪ ਜੀ ਪਰਿਵਾਰ ਸਮੇਤ ਪਧਾਰੋ ਜੀ',
  },
  bn: {
    names: [n('Griha Probesh', 'গৃহপ্রবেশ', '॥ শুভ গৃহপ্রবেশ ॥', 'গৃহপ্রবেশ পূজা'), n('Satyanarayan Puja', 'সত্যনারায়ণ পূজা', '॥ শুভ গৃহপ্রবেশ ॥', 'সত্যনারায়ণ পূজা')],
    meal: 'প্রীতিভোজ',
    timeUntil: 'গৃহপ্রবেশের বাকি সময়', done: 'শুভ গৃহপ্রবেশ সম্পন্ন ♥', celebrations: 'গৃহপ্রবেশের অনুষ্ঠান', ofLine: 'শুভ গৃহপ্রবেশ',
    invited: (c) => `${c}-এর নতুন বাড়ির গৃহপ্রবেশে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (_c, w) => `আনন্দের সঙ্গে আমরা আপনাকে সপরিবারে আমাদের নতুন বাড়ির গৃহপ্রবেশে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — গৃহপ্রবেশের নিমন্ত্রণ`, metaShareTitle: (c) => `${c}-এর শুভ গৃহপ্রবেশ 🏡`,
    message: 'ঈশ্বরের আশীর্বাদে আমাদের নতুন বাড়ির গৃহপ্রবেশ উপলক্ষে আপনি সপরিবারে আমন্ত্রিত',
  },
  as: {
    names: [n('Griha Prabesh', 'গৃহপ্ৰৱেশ', '॥ শুভ গৃহপ্ৰৱেশ ॥', 'গৃহপ্ৰৱেশ পূজা'), n('Satyanarayan Puja', 'সত্যনাৰায়ণ পূজা', '॥ শুভ গৃহপ্ৰৱেশ ॥', 'সত্যনাৰায়ণ পূজা')],
    meal: 'প্ৰীতিভোজ',
    timeUntil: 'গৃহপ্ৰৱেশলৈ বাকী সময়', done: 'শুভ গৃহপ্ৰৱেশ সম্পন্ন ♥', celebrations: 'গৃহপ্ৰৱেশৰ অনুষ্ঠান', ofLine: 'শুভ গৃহপ্ৰৱেশ',
    invited: (c) => `${c}ৰ নতুন ঘৰৰ গৃহপ্ৰৱেশলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (_c, w) => `আনন্দেৰে আমি আপোনাক সপৰিয়ালে আমাৰ নতুন ঘৰৰ গৃহপ্ৰৱেশলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — গৃহপ্ৰৱেশৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ৰ শুভ গৃহপ্ৰৱেশ 🏡`,
    message: 'ঈশ্বৰৰ আশীৰ্বাদত আমাৰ নতুন ঘৰৰ গৃহপ্ৰৱেশ উপলক্ষে আপুনি সপৰিয়ালে আমন্ত্ৰিত',
  },
  or: {
    names: [n('Gruha Prabesha', 'ଗୃହପ୍ରବେଶ', '॥ ଶୁଭ ଗୃହପ୍ରବେଶ ॥', 'ଗୃହପ୍ରବେଶ ପୂଜା'), n('Satyanarayan Puja', 'ସତ୍ୟନାରାୟଣ ପୂଜା', '॥ ଶୁଭ ଗୃହପ୍ରବେଶ ॥', 'ସତ୍ୟନାରାୟଣ ପୂଜା')],
    meal: 'ଭୋଜି',
    timeUntil: 'ଗୃହପ୍ରବେଶକୁ ବାକି ସମୟ', done: 'ଶୁଭ ଗୃହପ୍ରବେଶ ସମ୍ପନ୍ନ ♥', celebrations: 'ଗୃହପ୍ରବେଶ କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ଗୃହପ୍ରବେଶ',
    invited: (c) => `${c}ଙ୍କ ନୂଆ ଘରର ଗୃହପ୍ରବେଶକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (_c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ଆମ ନୂଆ ଘରର ଗୃହପ୍ରବେଶକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ଗୃହପ୍ରବେଶ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କ ଶୁଭ ଗୃହପ୍ରବେଶ 🏡`,
    message: 'ପ୍ରଭୁଙ୍କ କୃପାରୁ ଆମ ନୂଆ ଘରର ଗୃହପ୍ରବେଶ ଅବସରରେ ଆପଣ ସପରିବାର ସାଦର ନିମନ୍ତ୍ରିତ',
  },
  ta: {
    names: [n('Pudhumanai Puguvizha', 'புதுமனை புகுவிழா', 'புதுமனை புகுவிழா', 'புதுமனை புகுவிழா'), n('Grahapravesam', 'கிரகப்பிரவேசம்', 'கிரகப்பிரவேசம்', 'கிரகப்பிரவேசம்'), n('Paal Kaaichal', 'பால் காய்ச்சுதல்', 'புதுமனை புகுவிழா', 'பால் காய்ச்சுதல்')],
    meal: 'விருந்து',
    timeUntil: 'புதுமனை புகுவிழாவுக்கு இன்னும்', done: 'புதுமனை புகுவிழா இனிதே நிறைவுற்றது ♥', celebrations: 'விழா நிகழ்வுகள்', ofLine: 'புதுமனை புகுவிழா',
    invited: (c) => `${c} அவர்களின் புதுமனை புகுவிழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (_c, w) => `எங்கள் புதிய இல்லத்தின் புதுமனை புகுவிழாவிற்கு (${w}) உங்களைக் குடும்பத்துடன் மகிழ்ச்சியுடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — புதுமனை புகுவிழா அழைப்பிதழ்`, metaShareTitle: (c) => `${c} — புதுமனை புகுவிழா 🏡`,
    message: 'இறையருளால் எங்கள் புதிய இல்லத்தின் புதுமனை புகுவிழாவிற்கு உங்களைக் குடும்பத்துடன் அன்புடன் அழைக்கிறோம்',
  },
  te: {
    names: [n('Gruhapravesam', 'గృహప్రవేశం', 'శుభ గృహప్రవేశం', 'గృహప్రవేశం'), n('Satyanarayana Vratam', 'సత్యనారాయణ వ్రతం', 'శుభ గృహప్రవేశం', 'సత్యనారాయణ వ్రతం')],
    meal: 'విందు',
    timeUntil: 'గృహప్రవేశానికి మిగిలిన సమయం', done: 'గృహప్రవేశం శుభంగా జరిగింది ♥', celebrations: 'గృహప్రవేశ కార్యక్రమాలు', ofLine: 'శుభ గృహప్రవేశం',
    invited: (c) => `${c} గారి నూతన గృహప్రవేశానికి మీకు సాదర ఆహ్వానం`,
    familyLine: (_c, w) => `ఆనందంతో మా నూతన గృహప్రవేశానికి (${w}) మిమ్మల్ని సకుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `${c} — గృహప్రవేశ ఆహ్వానం`, metaShareTitle: (c) => `${c} శుభ గృహప్రవేశం 🏡`,
    message: 'భగవంతుని కృపతో మా నూతన గృహప్రవేశ శుభ సందర్భానికి మీరు సకుటుంబ సమేతంగా విచ్చేయగలరు',
  },
  kn: {
    names: [n('Gruhapravesha', 'ಗೃಹಪ್ರವೇಶ', 'ಶುಭ ಗೃಹಪ್ರವೇಶ', 'ಗೃಹಪ್ರವೇಶ'), n('Vastu Shanti', 'ವಾಸ್ತು ಶಾಂತಿ', 'ವಾಸ್ತು ಶಾಂತಿ', 'ವಾಸ್ತು ಶಾಂತಿ ಪೂಜೆ'), n('Satyanarayana Puje', 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ', 'ಶುಭ ಗೃಹಪ್ರವೇಶ', 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ಗೃಹಪ್ರವೇಶಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ಶುಭ ಗೃಹಪ್ರವೇಶ ಸಂಪನ್ನ ♥', celebrations: 'ಗೃಹಪ್ರವೇಶದ ಕಾರ್ಯಕ್ರಮಗಳು', ofLine: 'ಶುಭ ಗೃಹಪ್ರವೇಶ',
    invited: (c) => `${c} ಅವರ ನೂತನ ಗೃಹಪ್ರವೇಶಕ್ಕೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಆಹ್ವಾನ`,
    familyLine: (_c, w) => `ಸಂತೋಷದಿಂದ ನಮ್ಮ ನೂತನ ಗೃಹಪ್ರವೇಶಕ್ಕೆ (${w}) ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ಗೃಹಪ್ರವೇಶ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ಶುಭ ಗೃಹಪ್ರವೇಶ 🏡`,
    message: 'ದೇವರ ಕೃಪೆಯಿಂದ ನಮ್ಮ ನೂತನ ಗೃಹಪ್ರವೇಶದ ಶುಭ ಸಂದರ್ಭಕ್ಕೆ ತಾವು ಕುಟುಂಬ ಸಮೇತ ಆಗಮಿಸಬೇಕೆಂದು ವಿನಂತಿ',
  },
  ml: {
    names: [n('Grihapravesham', 'ഗൃഹപ്രവേശം', 'ഗൃഹപ്രവേശം', 'ഗൃഹപ്രവേശം'), n('Paalukaachal', 'പാലുകാച്ചൽ', 'പാലുകാച്ചൽ', 'പാലുകാച്ചൽ')],
    meal: 'സദ്യ',
    timeUntil: 'ഗൃഹപ്രവേശത്തിന് ഇനി', done: 'ഗൃഹപ്രവേശം മംഗളമായി നടന്നു ♥', celebrations: 'ചടങ്ങുകൾ', ofLine: 'ഗൃഹപ്രവേശം',
    invited: (c) => `${c} യുടെ പുതിയ വീടിന്റെ ഗൃഹപ്രവേശത്തിന് നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (_c, w) => `ഞങ്ങളുടെ പുതിയ വീടിന്റെ ഗൃഹപ്രവേശത്തിന് (${w}) നിങ്ങളെ കുടുംബസമേതം സന്തോഷത്തോടെ ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — ഗൃഹപ്രവേശ ക്ഷണം`, metaShareTitle: (c) => `${c} — ഗൃഹപ്രവേശം 🏡`,
    message: 'ഈശ്വരാനുഗ്രഹത്താൽ ഞങ്ങളുടെ പുതിയ വീടിന്റെ ഗൃഹപ്രവേശത്തിന് നിങ്ങളെ കുടുംബസമേതം സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു',
  },
  ur: {
    names: [n('Housewarming', 'نئے گھر کی دعوت', 'نئے گھر کی خوشی میں', 'نئے گھر کی دعوت'), n('Griha Pravesh', 'گرہ پرویش', 'شُبھ گرہ پرویش', 'گرہ پرویش')],
    meal: 'ضیافت',
    timeUntil: 'تقریب میں باقی وقت', done: 'نیا گھر مبارک ♥', celebrations: 'تقریبات', ofLine: 'نئے گھر کی خوشی',
    invited: (c) => `${c} کے نئے گھر کی خوشی میں آپ کو دلی دعوت`,
    familyLine: (_c, w) => `خوشی کے ساتھ ہم آپ کو اہلِ خانہ سمیت اپنے نئے گھر کی تقریب (${w}) میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — نئے گھر کی دعوت`, metaShareTitle: (c) => `${c} کا نیا گھر 🏡`,
    message: 'ہمارے نئے گھر کی خوشی میں آپ اہلِ خانہ سمیت تشریف لائیں',
  },
};

/** The functions a new invite for an occasion starts with: the ceremony and a meal (same day). */
export function occasionEvents(occasion: Exclude<Occasion, 'wedding'>, lang: LangCode, eventName: string, date: string) {
  if (occasion === 'engagement') return engagementEvents(lang, eventName, date);
  // A prayer meeting: one gathering, no meal.
  if (occasion === 'shradhanjali') return [{ id: 'ev-prayer', name: eventName, emoji: '🪔', date, time: '16:00', venue: '', mapUrl: '', note: '' }];
  if (occasion === 'godh-bharai' || occasion === 'naamkaran') return [
    { id: 'ev-ceremony', name: eventName, emoji: occasion === 'naamkaran' ? '👶' : '🌸', date, time: '11:00', venue: '', mapUrl: '', note: '' },
    { id: 'ev-meal', name: occasionLang(occasion, lang).meal, emoji: '🍽️', date, time: '13:00', venue: '', mapUrl: '', note: '' },
  ];
  if (occasion === 'birthday' || occasion === 'anniversary') return [
    { id: 'ev-party', name: eventName, emoji: occasion === 'anniversary' ? '💞' : '🎂', date, time: occasion === 'anniversary' ? '19:00' : '18:30', venue: '', mapUrl: '', note: '' },
    { id: 'ev-meal', name: occasionLang(occasion, lang).meal, emoji: '🍽️', date, time: occasion === 'anniversary' ? '20:30' : '20:00', venue: '', mapUrl: '', note: '' },
  ];
  return [
    { id: 'ev-gp', name: eventName, emoji: '🪔', date, time: '09:00', venue: '', mapUrl: '', note: '' },
    { id: 'ev-meal', name: GRIHA_PRAVESH[lang].meal, emoji: '🍽️', date, time: '13:00', venue: '', mapUrl: '', note: '' },
  ];
}
/** The message under the names on a new invite. */
export const occasionMessage = (occasion: Exclude<Occasion, 'wedding'>, lang: LangCode) => occasionLang(occasion, lang).message ?? ENGAGEMENT_MESSAGE;

/*
 * Birthday. The "couple" in these lines is the birthday person's name.
 */
export const BIRTHDAY: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Birthday', 'Birthday', 'Happy Birthday', 'Birthday Party'), n('First birthday', 'First Birthday', 'Happy 1st Birthday', 'First Birthday Party'), n('Shashtipoorthi (60th)', 'Shashtipoorthi', '60th Birthday', 'Shashtipoorthi'), n('Amrit Mahotsav (75th)', 'Amrit Mahotsav', '75th Birthday', 'Amrit Mahotsav'), n('Sathabhishekam (80th)', 'Sathabhishekam', '80th Birthday', 'Sathabhishekam')],
    meal: 'Dinner',
    timeUntil: 'Time until the party', done: 'Thank you for coming ♥', celebrations: 'The celebrations', ofLine: 'The birthday of',
    invited: (c) => `You're invited to ${c}'s birthday`,
    familyLine: (c, w) => `With joy, we invite you and your family to celebrate ${c}'s birthday (${w}).`,
    metaTitle: (c) => `${c} — Birthday Invitation`, metaShareTitle: (c) => `It's ${c}'s birthday 🎂`,
    message: 'Join us for cake, laughter and a lot of love as we celebrate',
  },
  hi: {
    names: [n('Birthday', 'जन्मदिन', 'शुभ जन्मदिन', 'जन्मदिन समारोह'), n('First birthday', 'पहला जन्मदिन', 'पहला जन्मदिन', 'पहला जन्मदिन'), n('60th birthday', '60वाँ जन्मदिन', '60वाँ जन्मदिन', 'जन्मदिन समारोह'), n('Amrit Mahotsav (75th)', 'अमृत महोत्सव', 'अमृत महोत्सव', 'अमृत महोत्सव')],
    meal: 'रात्रि भोज',
    timeUntil: 'जन्मदिन में बाकी समय', done: 'आने के लिए धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'जन्मदिन',
    invited: (c) => `${c} के जन्मदिन में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `हर्ष के साथ हम आपको सपरिवार ${c} के जन्मदिन (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — जन्मदिन निमंत्रण`, metaShareTitle: (c) => `${c} का जन्मदिन 🎂`,
    message: 'केक, हँसी और ढेर सारे प्यार के साथ जश्न मनाने ज़रूर आइए',
  },
  te: {
    names: [n('Puttina Roju', 'పుట్టినరోజు', 'పుట్టినరోజు శుభాకాంక్షలు', 'పుట్టినరోజు వేడుక'), n('First birthday', 'మొదటి పుట్టినరోజు', 'మొదటి పుట్టినరోజు', 'మొదటి పుట్టినరోజు వేడుక'), n('Shashtipoorthi (60th)', 'షష్టిపూర్తి', 'షష్టిపూర్తి మహోత్సవం', 'షష్టిపూర్తి'), n('Sahasra Chandra Darshanam (80th)', 'సహస్ర చంద్ర దర్శనం', 'సహస్ర చంద్ర దర్శనం', 'సహస్ర చంద్ర దర్శనం')],
    meal: 'విందు',
    timeUntil: 'వేడుకకు మిగిలిన సమయం', done: 'వచ్చినందుకు ధన్యవాదాలు ♥', celebrations: 'కార్యక్రమాలు', ofLine: 'పుట్టినరోజు',
    invited: (c) => `${c} గారి పుట్టినరోజు వేడుకకు మీకు సాదర ఆహ్వానం`,
    familyLine: (c, w) => `ఆనందంతో ${c} గారి పుట్టినరోజు వేడుకకు (${w}) మిమ్మల్ని సకుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `${c} — పుట్టినరోజు ఆహ్వానం`, metaShareTitle: (c) => `${c} పుట్టినరోజు 🎂`,
    message: 'ఆత్మీయుల ఆశీస్సులతో జరుపుకునే ఈ వేడుకకు మీరు తప్పక రావాలి',
  },
  bho: {
    names: [n('Janamdin', 'जनमदिन', 'जनमदिन के बधाई', 'जनमदिन समारोह'), n('First birthday', 'पहिला जनमदिन', 'पहिला जनमदिन', 'पहिला जनमदिन')],
    meal: 'भोज',
    timeUntil: 'जनमदिन में बाकी समय', done: 'आवे खातिर धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'जनमदिन',
    invited: (c) => `${c} के जनमदिन में रउआ सादर आमंत्रित बानी`,
    familyLine: (c, w) => `खुसी के साथ हमनी के रउआ के सपरिवार ${c} के जनमदिन (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `${c} — जनमदिन निमंत्रण`, metaShareTitle: (c) => `${c} के जनमदिन 🎂`,
    message: 'केक, हँसी-खुसी आ ढेर सारा प्यार के संगे जश्न मनावे जरूर आईं',
  },
  mr: {
    names: [n('Vadhdivas', 'वाढदिवस', 'वाढदिवसाच्या हार्दिक शुभेच्छा', 'वाढदिवस सोहळा'), n('First birthday', 'पहिला वाढदिवस', 'पहिला वाढदिवस', 'पहिला वाढदिवस'), n('Shashtyabdipurti (60th)', 'षष्ठ्यब्दीपूर्ती', 'षष्ठ्यब्दीपूर्ती सोहळा', 'षष्ठ्यब्दीपूर्ती'), n('Amrit Mahotsav (75th)', 'अमृत महोत्सव', 'अमृत महोत्सव', 'अमृत महोत्सव')],
    meal: 'स्नेहभोजन',
    timeUntil: 'वाढदिवसाला उरलेला वेळ', done: 'आल्याबद्दल धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'वाढदिवस',
    invited: (c) => `${c} यांच्या वाढदिवसाचे आपणास सस्नेह निमंत्रण`,
    familyLine: (c, w) => `आनंदाने आम्ही आपणास सहकुटुंब ${c} यांच्या वाढदिवसासाठी (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — वाढदिवस निमंत्रण`, metaShareTitle: (c) => `${c} यांचा वाढदिवस 🎂`,
    message: 'केक, हसू आणि खूप सारे प्रेम घेऊन हा आनंद साजरा करायला नक्की या',
  },
  gu: {
    names: [n('Janmadivas', 'જન્મદિવસ', 'જન્મદિવસની શુભેચ્છા', 'જન્મદિવસની ઉજવણી'), n('First birthday', 'પહેલો જન્મદિવસ', 'પહેલો જન્મદિવસ', 'પહેલો જન્મદિવસ'), n('Amrut Mahotsav (75th)', 'અમૃત મહોત્સવ', 'અમૃત મહોત્સવ', 'અમૃત મહોત્સવ')],
    meal: 'ભોજન',
    timeUntil: 'જન્મદિવસમાં બાકી સમય', done: 'આવવા બદલ આભાર ♥', celebrations: 'કાર્યક્રમો', ofLine: 'જન્મદિવસ',
    invited: (c) => `${c}ના જન્મદિવસમાં આપને ભાવભર્યું આમંત્રણ`,
    familyLine: (c, w) => `આનંદ સાથે અમે આપને સહપરિવાર ${c}ના જન્મદિવસ (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — જન્મદિવસ આમંત્રણ`, metaShareTitle: (c) => `${c}નો જન્મદિવસ 🎂`,
    message: 'કેક, હાસ્ય અને ખૂબ બધા પ્રેમ સાથે ઉજવણી કરવા જરૂર પધારજો',
  },
  pa: {
    names: [n('Janamdin', 'ਜਨਮਦਿਨ', 'ਜਨਮਦਿਨ ਮੁਬਾਰਕ', 'ਜਨਮਦਿਨ ਦੀ ਪਾਰਟੀ'), n('First birthday', 'ਪਹਿਲਾ ਜਨਮਦਿਨ', 'ਪਹਿਲਾ ਜਨਮਦਿਨ', 'ਪਹਿਲਾ ਜਨਮਦਿਨ')],
    meal: 'ਰਾਤ ਦਾ ਖਾਣਾ',
    timeUntil: 'ਜਨਮਦਿਨ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਆਉਣ ਲਈ ਧੰਨਵਾਦ ♥', celebrations: 'ਸਮਾਗਮ', ofLine: 'ਜਨਮਦਿਨ',
    invited: (c) => `${c} ਦੇ ਜਨਮਦਿਨ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ`,
    familyLine: (c, w) => `ਖੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ${c} ਦੇ ਜਨਮਦਿਨ (${w}) ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਜਨਮਦਿਨ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਦਾ ਜਨਮਦਿਨ 🎂`,
    message: 'ਕੇਕ, ਹਾਸੇ ਅਤੇ ਢੇਰ ਸਾਰੇ ਪਿਆਰ ਨਾਲ ਜਸ਼ਨ ਮਨਾਉਣ ਜ਼ਰੂਰ ਆਓ ਜੀ',
  },
  bn: {
    names: [n('Jonmodin', 'জন্মদিন', 'শুভ জন্মদিন', 'জন্মদিনের অনুষ্ঠান'), n('First birthday', 'প্রথম জন্মদিন', 'প্রথম জন্মদিন', 'প্রথম জন্মদিন')],
    meal: 'নৈশভোজ',
    timeUntil: 'জন্মদিনের বাকি সময়', done: 'আসার জন্য ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচি', ofLine: 'শুভ জন্মদিন',
    invited: (c) => `${c}-এর জন্মদিনে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (c, w) => `আনন্দের সঙ্গে আমরা আপনাকে সপরিবারে ${c}-এর জন্মদিনে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — জন্মদিনের নিমন্ত্রণ`, metaShareTitle: (c) => `${c}-এর জন্মদিন 🎂`,
    message: 'কেক, হাসি আর অনেক ভালোবাসা নিয়ে আনন্দ করতে অবশ্যই আসবেন',
  },
  as: {
    names: [n('Jonmodin', 'জন্মদিন', 'শুভ জন্মদিন', 'জন্মদিনৰ অনুষ্ঠান'), n('First birthday', 'প্ৰথম জন্মদিন', 'প্ৰথম জন্মদিন', 'প্ৰথম জন্মদিন')],
    meal: 'নৈশভোজ',
    timeUntil: 'জন্মদিনলৈ বাকী সময়', done: 'অহাৰ বাবে ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচী', ofLine: 'শুভ জন্মদিন',
    invited: (c) => `${c}ৰ জন্মদিনলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `আনন্দেৰে আমি আপোনাক সপৰিয়ালে ${c}ৰ জন্মদিনলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — জন্মদিনৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ৰ জন্মদিন 🎂`,
    message: 'কেক, হাঁহি আৰু অলেখ মৰমেৰে আনন্দ কৰিবলৈ নিশ্চয় আহিব',
  },
  or: {
    names: [n('Janmadina', 'ଜନ୍ମଦିନ', 'ଶୁଭ ଜନ୍ମଦିନ', 'ଜନ୍ମଦିନ ଉତ୍ସବ'), n('First birthday', 'ପ୍ରଥମ ଜନ୍ମଦିନ', 'ପ୍ରଥମ ଜନ୍ମଦିନ', 'ପ୍ରଥମ ଜନ୍ମଦିନ')],
    meal: 'ରାତ୍ରି ଭୋଜନ',
    timeUntil: 'ଜନ୍ମଦିନକୁ ବାକି ସମୟ', done: 'ଆସିଥିବାରୁ ଧନ୍ୟବାଦ ♥', celebrations: 'କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ଜନ୍ମଦିନ',
    invited: (c) => `${c}ଙ୍କ ଜନ୍ମଦିନକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ${c}ଙ୍କ ଜନ୍ମଦିନକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ଜନ୍ମଦିନ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କ ଜନ୍ମଦିନ 🎂`,
    message: 'କେକ୍, ହସ ଓ ଅନେକ ସ୍ନେହ ସହ ଆନନ୍ଦ କରିବାକୁ ନିଶ୍ଚୟ ଆସନ୍ତୁ',
  },
  ta: {
    names: [n('Piranthanaal', 'பிறந்தநாள்', 'பிறந்தநாள் வாழ்த்துகள்', 'பிறந்தநாள் விழா'), n('First birthday', 'முதல் பிறந்தநாள்', 'முதல் பிறந்தநாள்', 'முதல் பிறந்தநாள் விழா'), n('Manivizha (60th)', 'மணிவிழா', 'மணிவிழா', 'மணிவிழா'), n('Sathabhishekam (80th)', 'சதாபிஷேகம்', 'சதாபிஷேகம்', 'சதாபிஷேகம்')],
    meal: 'விருந்து',
    timeUntil: 'விழாவுக்கு இன்னும்', done: 'வந்தமைக்கு நன்றி ♥', celebrations: 'விழா நிகழ்வுகள்', ofLine: 'பிறந்தநாள் விழா',
    invited: (c) => `${c} அவர்களின் பிறந்தநாள் விழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `${c} அவர்களின் பிறந்தநாள் விழாவிற்கு (${w}) உங்களைக் குடும்பத்துடன் மகிழ்ச்சியுடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — பிறந்தநாள் அழைப்பிதழ்`, metaShareTitle: (c) => `${c} பிறந்தநாள் 🎂`,
    message: 'கேக், சிரிப்பு, நிறைய அன்புடன் கொண்டாட அவசியம் வாருங்கள்',
  },
  kn: {
    names: [n('Huttuhabba', 'ಹುಟ್ಟುಹಬ್ಬ', 'ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು', 'ಹುಟ್ಟುಹಬ್ಬದ ಸಂಭ್ರಮ'), n('First birthday', 'ಮೊದಲ ಹುಟ್ಟುಹಬ್ಬ', 'ಮೊದಲ ಹುಟ್ಟುಹಬ್ಬ', 'ಮೊದಲ ಹುಟ್ಟುಹಬ್ಬ'), n('Shashtyabdapoorthi (60th)', 'ಷಷ್ಟ್ಯಬ್ದಪೂರ್ತಿ', 'ಷಷ್ಟ್ಯಬ್ದಪೂರ್ತಿ', 'ಷಷ್ಟ್ಯಬ್ದಪೂರ್ತಿ')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ಹುಟ್ಟುಹಬ್ಬಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ಬಂದದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು ♥', celebrations: 'ಕಾರ್ಯಕ್ರಮಗಳು', ofLine: 'ಹುಟ್ಟುಹಬ್ಬ',
    invited: (c) => `${c} ಅವರ ಹುಟ್ಟುಹಬ್ಬಕ್ಕೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಸಂತೋಷದಿಂದ ${c} ಅವರ ಹುಟ್ಟುಹಬ್ಬಕ್ಕೆ (${w}) ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ಹುಟ್ಟುಹಬ್ಬದ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ಹುಟ್ಟುಹಬ್ಬ 🎂`,
    message: 'ಕೇಕ್, ನಗು ಮತ್ತು ಸಾಕಷ್ಟು ಪ್ರೀತಿಯೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಲು ಖಂಡಿತ ಬನ್ನಿ',
  },
  ml: {
    names: [n('Piranaal', 'പിറന്നാൾ', 'പിറന്നാൾ ആശംസകൾ', 'പിറന്നാൾ ആഘോഷം'), n('First birthday', 'ഒന്നാം പിറന്നാൾ', 'ഒന്നാം പിറന്നാൾ', 'ഒന്നാം പിറന്നാൾ'), n('Shashtipoorthi (60th)', 'ഷഷ്ടിപൂർത്തി', 'ഷഷ്ടിപൂർത്തി', 'ഷഷ്ടിപൂർത്തി'), n('Sathabhishekam (84th)', 'ശതാഭിഷേകം', 'ശതാഭിഷേകം', 'ശതാഭിഷേകം')],
    meal: 'അത്താഴം',
    timeUntil: 'ആഘോഷത്തിന് ഇനി', done: 'വന്നതിന് നന്ദി ♥', celebrations: 'ചടങ്ങുകൾ', ofLine: 'പിറന്നാൾ',
    invited: (c) => `${c} യുടെ പിറന്നാൾ ആഘോഷത്തിന് നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `${c} യുടെ പിറന്നാൾ ആഘോഷത്തിന് (${w}) നിങ്ങളെ കുടുംബസമേതം സന്തോഷത്തോടെ ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — പിറന്നാൾ ക്ഷണം`, metaShareTitle: (c) => `${c} യുടെ പിറന്നാൾ 🎂`,
    message: 'കേക്കും ചിരിയും ഒരുപാട് സ്നേഹവുമായി ആഘോഷിക്കാൻ തീർച്ചയായും വരണം',
  },
  ur: {
    names: [n('Saalgirah', 'سالگرہ', 'سالگرہ مبارک', 'سالگرہ کی تقریب'), n('First birthday', 'پہلی سالگرہ', 'پہلی سالگرہ', 'پہلی سالگرہ')],
    meal: 'عشائیہ',
    timeUntil: 'سالگرہ میں باقی وقت', done: 'تشریف لانے کا شکریہ ♥', celebrations: 'تقریبات', ofLine: 'سالگرہ',
    invited: (c) => `${c} کی سالگرہ میں آپ کو دلی دعوت`,
    familyLine: (c, w) => `خوشی کے ساتھ ہم آپ کو اہلِ خانہ سمیت ${c} کی سالگرہ (${w}) میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — سالگرہ کی دعوت`, metaShareTitle: (c) => `${c} کی سالگرہ 🎂`,
    message: 'کیک، ہنسی اور ڈھیر سارے پیار کے ساتھ جشن منانے ضرور تشریف لائیں',
  },
};

/*
 * Godh Bharai (baby shower: Seemantham, Valaikaapu, Dohale Jevan, Simant, Sadh…).
 * The "couple" in these lines is the parents-to-be, e.g. "Priya & Rohit".
 */
export const GODH_BHARAI: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Godh Bharai', 'Godh Bharai', 'Godh Bharai', 'Godh Bharai'), n('Baby Shower', 'Baby Shower', 'Baby Shower', 'Baby Shower'), n('Seemantham', 'Seemantham', 'Seemantham', 'Seemantham'), n('Valaikaapu', 'Valaikaapu', 'Valaikaapu', 'Valaikaapu')],
    meal: 'Lunch',
    timeUntil: 'Time until the celebration', done: 'Thank you for your blessings ♥', celebrations: 'The celebrations', ofLine: 'Godh Bharai',
    invited: (c) => `You're invited to the godh bharai of ${c}`,
    familyLine: (c, w) => `With joy, we invite you and your family to the godh bharai of ${c} (${w}), to bless the mother-to-be and the little one on the way.`,
    metaTitle: (c) => `${c} — Godh Bharai Invitation`, metaShareTitle: (c) => `${c} have a little one on the way 🍼`,
    message: 'With joy and the blessings of our elders, we invite you to bless the mother-to-be and the little one on the way',
  },
  hi: {
    names: [n('Godh Bharai', 'गोद भराई', '॥ शुभ गोद भराई ॥', 'गोद भराई'), n('Baby shower', 'बेबी शावर', '॥ शुभ गोद भराई ॥', 'बेबी शावर')],
    meal: 'भोजन',
    timeUntil: 'गोद भराई में बाकी समय', done: 'आपके आशीर्वाद के लिए धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'शुभ गोद भराई',
    invited: (c) => `${c} की गोद भराई में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `हर्ष के साथ हम आपको सपरिवार ${c} की गोद भराई (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — गोद भराई निमंत्रण`, metaShareTitle: (c) => `${c} की गोद भराई 🍼`,
    message: 'नन्हे मेहमान के आने की खुशी में, होने वाली माँ को आशीर्वाद देने अवश्य पधारें',
  },
  bho: {
    names: [n('Godh Bharai', 'गोद भराई', '॥ शुभ गोद भराई ॥', 'गोद भराई'), n('Saadh', 'साध', '॥ शुभ साध ॥', 'साध')],
    meal: 'भोज',
    timeUntil: 'गोद भराई में बाकी समय', done: 'आसीरबाद खातिर धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'शुभ गोद भराई',
    invited: (c) => `${c} के गोद भराई में रउआ सादर आमंत्रित बानी`,
    familyLine: (c, w) => `खुसी के साथ हमनी के रउआ के सपरिवार ${c} के गोद भराई (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `${c} — गोद भराई निमंत्रण`, metaShareTitle: (c) => `${c} के गोद भराई 🍼`,
    message: 'नन्हका मेहमान के आवे के खुसी में, होखे वाली माई के आसीरबाद देवे जरूर आईं',
  },
  mr: {
    names: [n('Dohale Jevan', 'डोहाळे जेवण', '॥ डोहाळे जेवण ॥', 'डोहाळे जेवण'), n('Oti Bharan', 'ओटी भरण', '॥ ओटी भरण ॥', 'ओटी भरण'), n('Baby shower', 'बेबी शॉवर', '॥ डोहाळे जेवण ॥', 'बेबी शॉवर')],
    meal: 'स्नेहभोजन',
    timeUntil: 'सोहळ्याला उरलेला वेळ', done: 'आपल्या आशीर्वादाबद्दल धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'डोहाळे जेवण',
    invited: (c) => `${c} यांच्या डोहाळे जेवणाचे आपणास सस्नेह निमंत्रण`,
    familyLine: (c, w) => `आनंदाने आम्ही आपणास सहकुटुंब ${c} यांच्या डोहाळे जेवणासाठी (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — डोहाळे जेवण निमंत्रण`, metaShareTitle: (c) => `${c} यांचे डोहाळे जेवण 🍼`,
    message: 'छोट्या पाहुण्याच्या आगमनाच्या आनंदात, होणाऱ्या आईला आशीर्वाद देण्यासाठी नक्की या',
  },
  gu: {
    names: [n('Simant', 'સીમંત', '॥ શુભ સીમંત ॥', 'સીમંત સંસ્કાર'), n('Kholo Bharvo', 'ખોળો ભરવો', '॥ શુભ સીમંત ॥', 'ખોળો ભરવાની વિધિ'), n('Baby shower', 'બેબી શાવર', '॥ શુભ સીમંત ॥', 'બેબી શાવર')],
    meal: 'ભોજન',
    timeUntil: 'સીમંતમાં બાકી સમય', done: 'આપના આશીર્વાદ બદલ આભાર ♥', celebrations: 'કાર્યક્રમો', ofLine: 'શુભ સીમંત',
    invited: (c) => `${c}ના સીમંત પ્રસંગે આપને ભાવભર્યું આમંત્રણ`,
    familyLine: (c, w) => `આનંદ સાથે અમે આપને સહપરિવાર ${c}ના સીમંત પ્રસંગ (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — સીમંત આમંત્રણ`, metaShareTitle: (c) => `${c}નો સીમંત પ્રસંગ 🍼`,
    message: 'નાના મહેમાનના આગમનની ખુશીમાં, થનાર માતાને આશીર્વાદ આપવા જરૂર પધારજો',
  },
  pa: {
    names: [n('Godh Bharai', 'ਗੋਦ ਭਰਾਈ', '॥ ਗੋਦ ਭਰਾਈ ॥', 'ਗੋਦ ਭਰਾਈ'), n('Baby shower', 'ਬੇਬੀ ਸ਼ਾਵਰ', '॥ ਗੋਦ ਭਰਾਈ ॥', 'ਬੇਬੀ ਸ਼ਾਵਰ')],
    meal: 'ਭੋਜਨ',
    timeUntil: 'ਸਮਾਗਮ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਆਪ ਜੀ ਦੇ ਅਸ਼ੀਰਵਾਦ ਲਈ ਧੰਨਵਾਦ ♥', celebrations: 'ਸਮਾਗਮ', ofLine: 'ਗੋਦ ਭਰਾਈ',
    invited: (c) => `${c} ਦੀ ਗੋਦ ਭਰਾਈ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ`,
    familyLine: (c, w) => `ਖੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ${c} ਦੀ ਗੋਦ ਭਰਾਈ (${w}) ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਗੋਦ ਭਰਾਈ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਦੀ ਗੋਦ ਭਰਾਈ 🍼`,
    message: 'ਨਿੱਕੇ ਮਹਿਮਾਨ ਦੇ ਆਉਣ ਦੀ ਖੁਸ਼ੀ ਵਿੱਚ, ਹੋਣ ਵਾਲੀ ਮਾਂ ਨੂੰ ਅਸ਼ੀਰਵਾਦ ਦੇਣ ਜ਼ਰੂਰ ਆਓ ਜੀ',
  },
  bn: {
    names: [n('Sadh', 'সাধ', '॥ শুভ সাধ ॥', 'সাধভক্ষণ'), n('Baby shower', 'বেবি শাওয়ার', '॥ শুভ সাধ ॥', 'বেবি শাওয়ার')],
    meal: 'মধ্যাহ্নভোজ',
    timeUntil: 'অনুষ্ঠানের বাকি সময়', done: 'আপনার আশীর্বাদের জন্য ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচি', ofLine: 'শুভ সাধ',
    invited: (c) => `${c}-এর সাধ অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (c, w) => `আনন্দের সঙ্গে আমরা আপনাকে সপরিবারে ${c}-এর সাধ অনুষ্ঠানে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — সাধের নিমন্ত্রণ`, metaShareTitle: (c) => `${c}-এর সাধ 🍼`,
    message: 'ছোট্ট অতিথির আগমনের আনন্দে, হবু মাকে আশীর্বাদ করতে অবশ্যই আসবেন',
  },
  as: {
    names: [n('Xaadh', 'সাধ খুওৱা', '॥ শুভ সাধ ॥', 'সাধ খুওৱা'), n('Baby shower', 'বেবি শাৱাৰ', '॥ শুভ সাধ ॥', 'বেবি শাৱাৰ')],
    meal: 'মধ্যাহ্নভোজ',
    timeUntil: 'অনুষ্ঠানলৈ বাকী সময়', done: 'আশীৰ্বাদৰ বাবে ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচী', ofLine: 'শুভ সাধ',
    invited: (c) => `${c}ৰ সাধ খুওৱা অনুষ্ঠানলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `আনন্দেৰে আমি আপোনাক সপৰিয়ালে ${c}ৰ সাধ খুওৱা অনুষ্ঠানলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — সাধ খুওৱাৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ৰ সাধ খুওৱা 🍼`,
    message: 'সৰু আলহীৰ আগমনৰ আনন্দত, হ’বলগীয়া মাতৃক আশীৰ্বাদ দিবলৈ নিশ্চয় আহিব',
  },
  or: {
    names: [n('Sadha Bhakhyana', 'ସାଧ ଭକ୍ଷଣ', '॥ ଶୁଭ ସାଧ ଭକ୍ଷଣ ॥', 'ସାଧ ଭକ୍ଷଣ'), n('Baby shower', 'ବେବି ସାୱାର', '॥ ଶୁଭ ସାଧ ଭକ୍ଷଣ ॥', 'ବେବି ସାୱାର')],
    meal: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ',
    timeUntil: 'ଉତ୍ସବକୁ ବାକି ସମୟ', done: 'ଆପଣଙ୍କ ଆଶୀର୍ବାଦ ପାଇଁ ଧନ୍ୟବାଦ ♥', celebrations: 'କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ସାଧ ଭକ୍ଷଣ',
    invited: (c) => `${c}ଙ୍କ ସାଧ ଭକ୍ଷଣ ଉତ୍ସବକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ${c}ଙ୍କ ସାଧ ଭକ୍ଷଣ ଉତ୍ସବକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ସାଧ ଭକ୍ଷଣ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କ ସାଧ ଭକ୍ଷଣ 🍼`,
    message: 'ଛୋଟ ଅତିଥିଙ୍କ ଆଗମନର ଖୁସିରେ, ହେବାକୁ ଥିବା ମାଆଙ୍କୁ ଆଶୀର୍ବାଦ ଦେବାକୁ ନିଶ୍ଚୟ ଆସନ୍ତୁ',
  },
  ta: {
    names: [n('Valaikaapu', 'வளைகாப்பு', 'வளைகாப்பு', 'வளைகாப்பு'), n('Seemantham', 'சீமந்தம்', 'சீமந்தம்', 'சீமந்தம்'), n('Baby shower', 'பேபி ஷவர்', 'வளைகாப்பு', 'பேபி ஷவர்')],
    meal: 'விருந்து',
    timeUntil: 'விழாவுக்கு இன்னும்', done: 'உங்கள் ஆசீர்வாதத்திற்கு நன்றி ♥', celebrations: 'விழா நிகழ்வுகள்', ofLine: 'வளைகாப்பு',
    invited: (c) => `${c} அவர்களின் வளைகாப்பு விழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `${c} அவர்களின் வளைகாப்பு விழாவிற்கு (${w}) உங்களைக் குடும்பத்துடன் மகிழ்ச்சியுடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — வளைகாப்பு அழைப்பிதழ்`, metaShareTitle: (c) => `${c} — வளைகாப்பு 🍼`,
    message: 'வரவிருக்கும் குட்டி விருந்தினரின் மகிழ்ச்சியில், தாய்மை அடையவிருப்பவரை ஆசீர்வதிக்க அவசியம் வாருங்கள்',
  },
  te: {
    names: [n('Seemantham', 'సీమంతం', 'శుభ సీమంతం', 'సీమంతం'), n('Baby shower', 'బేబీ షవర్', 'శుభ సీమంతం', 'బేబీ షవర్')],
    meal: 'విందు',
    timeUntil: 'వేడుకకు మిగిలిన సమయం', done: 'మీ ఆశీస్సులకు ధన్యవాదాలు ♥', celebrations: 'కార్యక్రమాలు', ofLine: 'శుభ సీమంతం',
    invited: (c) => `${c} గారి సీమంతం వేడుకకు మీకు సాదర ఆహ్వానం`,
    familyLine: (c, w) => `ఆనందంతో ${c} గారి సీమంతం వేడుకకు (${w}) మిమ్మల్ని సకుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `${c} — సీమంతం ఆహ్వానం`, metaShareTitle: (c) => `${c} సీమంతం 🍼`,
    message: 'రాబోయే చిన్నారి అతిథి సంతోషంలో, కాబోయే అమ్మను ఆశీర్వదించడానికి తప్పక రండి',
  },
  kn: {
    names: [n('Seemantha', 'ಸೀಮಂತ', 'ಶುಭ ಸೀಮಂತ', 'ಸೀಮಂತ'), n('Bale Shastra', 'ಬಳೆಶಾಸ್ತ್ರ', 'ಶುಭ ಸೀಮಂತ', 'ಬಳೆಶಾಸ್ತ್ರ'), n('Baby shower', 'ಬೇಬಿ ಶವರ್', 'ಶುಭ ಸೀಮಂತ', 'ಬೇಬಿ ಶವರ್')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ಸೀಮಂತಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ನಿಮ್ಮ ಆಶೀರ್ವಾದಕ್ಕೆ ಧನ್ಯವಾದಗಳು ♥', celebrations: 'ಕಾರ್ಯಕ್ರಮಗಳು', ofLine: 'ಶುಭ ಸೀಮಂತ',
    invited: (c) => `${c} ಅವರ ಸೀಮಂತಕ್ಕೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಸಂತೋಷದಿಂದ ${c} ಅವರ ಸೀಮಂತಕ್ಕೆ (${w}) ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ಸೀಮಂತ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ಸೀಮಂತ 🍼`,
    message: 'ಬರಲಿರುವ ಪುಟ್ಟ ಅತಿಥಿಯ ಸಂಭ್ರಮದಲ್ಲಿ, ತಾಯಿಯಾಗಲಿರುವವರನ್ನು ಆಶೀರ್ವದಿಸಲು ಖಂಡಿತ ಬನ್ನಿ',
  },
  ml: {
    names: [n('Valakaapu', 'വളകാപ്പ്', 'വളകാപ്പ്', 'വളകാപ്പ്'), n('Seemantham', 'സീമന്തം', 'സീമന്തം', 'സീമന്തം'), n('Baby shower', 'ബേബി ഷവർ', 'വളകാപ്പ്', 'ബേബി ഷവർ')],
    meal: 'സദ്യ',
    timeUntil: 'ചടങ്ങിന് ഇനി', done: 'നിങ്ങളുടെ അനുഗ്രഹത്തിന് നന്ദി ♥', celebrations: 'ചടങ്ങുകൾ', ofLine: 'വളകാപ്പ്',
    invited: (c) => `${c} യുടെ വളകാപ്പ് ചടങ്ങിന് നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `${c} യുടെ വളകാപ്പ് ചടങ്ങിന് (${w}) നിങ്ങളെ കുടുംബസമേതം സന്തോഷത്തോടെ ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — വളകാപ്പ് ക്ഷണം`, metaShareTitle: (c) => `${c} — വളകാപ്പ് 🍼`,
    message: 'വരാനിരിക്കുന്ന കുഞ്ഞതിഥിയുടെ സന്തോഷത്തിൽ, അമ്മയാകാൻ പോകുന്നവളെ അനുഗ്രഹിക്കാൻ തീർച്ചയായും വരണം',
  },
  ur: {
    names: [n('Godh Bharai', 'گود بھرائی', 'گود بھرائی', 'گود بھرائی'), n('Baby shower', 'بےبی شاور', 'گود بھرائی', 'بےبی شاور')],
    meal: 'ضیافت',
    timeUntil: 'تقریب میں باقی وقت', done: 'آپ کی دعاؤں کا شکریہ ♥', celebrations: 'تقریبات', ofLine: 'گود بھرائی',
    invited: (c) => `${c} کی گود بھرائی میں آپ کو دلی دعوت`,
    familyLine: (c, w) => `خوشی کے ساتھ ہم آپ کو اہلِ خانہ سمیت ${c} کی گود بھرائی (${w}) میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — گود بھرائی کی دعوت`, metaShareTitle: (c) => `${c} کی گود بھرائی 🍼`,
    message: 'ننھے مہمان کی آمد کی خوشی میں، ہونے والی ماں کو دعائیں دینے ضرور تشریف لائیں',
  },
};

/*
 * Naamkaran and the baby's other ceremonies (Mundan, Annaprashan, Barasala,
 * Noolukettu, Aqiqah…). The "couple" in these lines is the baby's name; the
 * words say "ceremony" (संस्कार, விழா…) so they fit whichever one it is.
 */
export const NAAMKARAN: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Naamkaran', 'Naming Ceremony', 'Naamkaran', 'Naamkaran Ceremony'), n('Annaprashan', 'First Rice', 'Annaprashan', 'Annaprashan'), n('Mundan', 'Mundan', 'Mundan Ceremony', 'Mundan'), n('Cradle ceremony', 'Cradle Ceremony', 'Cradle Ceremony', 'Cradle Ceremony'), n('Aqiqah', 'Aqiqah', 'Aqiqah', 'Aqiqah')],
    meal: 'Lunch',
    timeUntil: 'Time until the ceremony', done: 'Thank you for your blessings ♥', celebrations: 'The ceremony', ofLine: 'Bless our little one',
    invited: (c) => `You're invited to bless our little one, ${c}`,
    familyLine: (c, w) => `With joy, we invite you and your family to bless our little one, ${c} (${w}).`,
    metaTitle: (c) => `${c} — Ceremony Invitation`, metaShareTitle: (c) => `Come and bless little ${c} 👶`,
    message: 'With joy and gratitude, we invite you to bless our little one',
  },
  hi: {
    names: [n('Naamkaran', 'नामकरण', '॥ शुभ नामकरण ॥', 'नामकरण संस्कार'), n('Annaprashan', 'अन्नप्राशन', '॥ शुभ अन्नप्राशन ॥', 'अन्नप्राशन संस्कार'), n('Mundan', 'मुंडन', '॥ शुभ मुंडन ॥', 'मुंडन संस्कार')],
    meal: 'भोजन',
    timeUntil: 'संस्कार में बाकी समय', done: 'आपके आशीर्वाद के लिए धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'शुभ संस्कार',
    invited: (c) => `${c} के संस्कार समारोह में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `हर्ष के साथ हम आपको सपरिवार हमारे नन्हे ${c} के संस्कार समारोह (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — संस्कार निमंत्रण`, metaShareTitle: (c) => `${c} को आशीर्वाद देने आइए 👶`,
    message: 'हमारे नन्हे-मुन्ने को आशीर्वाद देने, आप सपरिवार अवश्य पधारें',
  },
  bho: {
    names: [n('Naamkaran', 'नामकरण', '॥ शुभ नामकरण ॥', 'नामकरण संस्कार'), n('Barahi', 'बरही', '॥ शुभ बरही ॥', 'बरही'), n('Mundan', 'मुंडन', '॥ शुभ मुंडन ॥', 'मुंडन'), n('Annaprashan', 'अन्नप्रासन', '॥ शुभ अन्नप्रासन ॥', 'अन्नप्रासन')],
    meal: 'भोज',
    timeUntil: 'संस्कार में बाकी समय', done: 'आसीरबाद खातिर धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'शुभ संस्कार',
    invited: (c) => `${c} के संस्कार में रउआ सादर आमंत्रित बानी`,
    familyLine: (c, w) => `खुसी के साथ हमनी के रउआ के सपरिवार अपना ${c} के संस्कार (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `${c} — संस्कार निमंत्रण`, metaShareTitle: (c) => `${c} के आसीरबाद देवे आईं 👶`,
    message: 'हमनी के नन्हका के आसीरबाद देवे, रउआ सपरिवार जरूर आईं',
  },
  mr: {
    names: [n('Barse', 'बारसे', '॥ शुभ बारसे ॥', 'नामकरण सोहळा'), n('Javal', 'जावळ', '॥ जावळ ॥', 'जावळ'), n('Annaprashan', 'अन्नप्राशन', '॥ अन्नप्राशन ॥', 'अन्नप्राशन')],
    meal: 'स्नेहभोजन',
    timeUntil: 'सोहळ्याला उरलेला वेळ', done: 'आपल्या आशीर्वादाबद्दल धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'शुभ सोहळा',
    invited: (c) => `${c} च्या सोहळ्याचे आपणास सस्नेह निमंत्रण`,
    familyLine: (c, w) => `आनंदाने आम्ही आपणास सहकुटुंब आमच्या ${c} च्या सोहळ्यासाठी (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — सोहळा निमंत्रण`, metaShareTitle: (c) => `${c} ला आशीर्वाद द्यायला या 👶`,
    message: 'आमच्या छोट्याला आशीर्वाद देण्यासाठी आपण सहकुटुंब नक्की या',
  },
  gu: {
    names: [n('Naamkaran', 'નામકરણ', '॥ શુભ નામકરણ ॥', 'નામકરણ વિધિ'), n('Chhathi', 'છઠ્ઠી', '॥ શુભ છઠ્ઠી ॥', 'છઠ્ઠી'), n('Mundan', 'મુંડન', '॥ શુભ મુંડન ॥', 'મુંડન'), n('Annaprashan', 'અન્નપ્રાશન', '॥ શુભ અન્નપ્રાશન ॥', 'અન્નપ્રાશન')],
    meal: 'ભોજન',
    timeUntil: 'પ્રસંગમાં બાકી સમય', done: 'આપના આશીર્વાદ બદલ આભાર ♥', celebrations: 'કાર્યક્રમો', ofLine: 'શુભ પ્રસંગ',
    invited: (c) => `${c}ના શુભ પ્રસંગે આપને ભાવભર્યું આમંત્રણ`,
    familyLine: (c, w) => `આનંદ સાથે અમે આપને સહપરિવાર અમારા ${c}ના શુભ પ્રસંગ (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — શુભ પ્રસંગ આમંત્રણ`, metaShareTitle: (c) => `${c}ને આશીર્વાદ આપવા પધારો 👶`,
    message: 'અમારા નાનકડાને આશીર્વાદ આપવા આપ સહપરિવાર જરૂર પધારજો',
  },
  pa: {
    names: [n('Naamkaran', 'ਨਾਮਕਰਨ', '॥ ਸ਼ੁਭ ਨਾਮਕਰਨ ॥', 'ਨਾਮਕਰਨ'), n('Naam sanskar (Gurdwara)', 'ਨਾਮ ਸੰਸਕਾਰ', 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ', 'ਨਾਮ ਸੰਸਕਾਰ'), n('Mundan', 'ਮੁੰਡਨ', '॥ ਸ਼ੁਭ ਮੁੰਡਨ ॥', 'ਮੁੰਡਨ')],
    meal: 'ਭੋਜਨ',
    timeUntil: 'ਸਮਾਗਮ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਆਪ ਜੀ ਦੇ ਅਸ਼ੀਰਵਾਦ ਲਈ ਧੰਨਵਾਦ ♥', celebrations: 'ਸਮਾਗਮ', ofLine: 'ਸ਼ੁਭ ਸਮਾਗਮ',
    invited: (c) => `${c} ਦੇ ਸਮਾਗਮ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ`,
    familyLine: (c, w) => `ਖੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਸਾਡੇ ${c} ਦੇ ਸਮਾਗਮ (${w}) ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਸਮਾਗਮ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਨੂੰ ਅਸ਼ੀਰਵਾਦ ਦੇਣ ਆਓ 👶`,
    message: 'ਸਾਡੇ ਨਿੱਕੇ ਜਿਹੇ ਨੂੰ ਅਸ਼ੀਰਵਾਦ ਦੇਣ ਲਈ ਆਪ ਜੀ ਪਰਿਵਾਰ ਸਮੇਤ ਜ਼ਰੂਰ ਆਓ ਜੀ',
  },
  bn: {
    names: [n('Annaprashan', 'অন্নপ্রাশন', '॥ শুভ অন্নপ্রাশন ॥', 'অন্নপ্রাশন'), n('Mukhe Bhaat', 'মুখেভাত', '॥ শুভ মুখেভাত ॥', 'মুখেভাত'), n('Namkoron', 'নামকরণ', '॥ শুভ নামকরণ ॥', 'নামকরণ')],
    meal: 'মধ্যাহ্নভোজ',
    timeUntil: 'অনুষ্ঠানের বাকি সময়', done: 'আপনার আশীর্বাদের জন্য ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচি', ofLine: 'শুভ অনুষ্ঠান',
    invited: (c) => `${c}-এর শুভ অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (c, w) => `আনন্দের সঙ্গে আমরা আপনাকে সপরিবারে আমাদের ছোট্ট ${c}-এর শুভ অনুষ্ঠানে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — শুভ অনুষ্ঠানের নিমন্ত্রণ`, metaShareTitle: (c) => `${c}-কে আশীর্বাদ করতে আসুন 👶`,
    message: 'আমাদের ছোট্ট সোনাকে আশীর্বাদ করতে সপরিবারে অবশ্যই আসবেন',
  },
  as: {
    names: [n('Naamkoron', 'নামকৰণ', '॥ শুভ নামকৰণ ॥', 'নামকৰণ'), n('Annaprashan', 'অন্নপ্ৰাশন', '॥ শুভ অন্নপ্ৰাশন ॥', 'অন্নপ্ৰাশন')],
    meal: 'মধ্যাহ্নভোজ',
    timeUntil: 'অনুষ্ঠানলৈ বাকী সময়', done: 'আশীৰ্বাদৰ বাবে ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচী', ofLine: 'শুভ অনুষ্ঠান',
    invited: (c) => `${c}ৰ শুভ অনুষ্ঠানলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `আনন্দেৰে আমি আপোনাক সপৰিয়ালে আমাৰ সৰু ${c}ৰ শুভ অনুষ্ঠানলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — শুভ অনুষ্ঠানৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ক আশীৰ্বাদ দিবলৈ আহক 👶`,
    message: 'আমাৰ সৰু সোণটিক আশীৰ্বাদ দিবলৈ সপৰিয়ালে নিশ্চয় আহিব',
  },
  or: {
    names: [n('Namakarana', 'ନାମକରଣ', '॥ ଶୁଭ ନାମକରଣ ॥', 'ନାମକରଣ'), n('Annaprashana', 'ଅନ୍ନପ୍ରାଶନ', '॥ ଶୁଭ ଅନ୍ନପ୍ରାଶନ ॥', 'ଅନ୍ନପ୍ରାଶନ')],
    meal: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ',
    timeUntil: 'ଉତ୍ସବକୁ ବାକି ସମୟ', done: 'ଆପଣଙ୍କ ଆଶୀର୍ବାଦ ପାଇଁ ଧନ୍ୟବାଦ ♥', celebrations: 'କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ଉତ୍ସବ',
    invited: (c) => `${c}ଙ୍କ ଶୁଭ ଉତ୍ସବକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ଆମ ଛୋଟ ${c}ଙ୍କ ଶୁଭ ଉତ୍ସବକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ଶୁଭ ଉତ୍ସବ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କୁ ଆଶୀର୍ବାଦ ଦେବାକୁ ଆସନ୍ତୁ 👶`,
    message: 'ଆମ ଛୋଟ ଧନକୁ ଆଶୀର୍ବାଦ ଦେବାକୁ ସପରିବାର ନିଶ୍ଚୟ ଆସନ୍ତୁ',
  },
  ta: {
    names: [n('Peyar Soottu Vizha', 'பெயர் சூட்டு விழா', 'பெயர் சூட்டு விழா', 'பெயர் சூட்டு விழா'), n('Kaadhu Kuthu', 'காது குத்து', 'காது குத்து விழா', 'காது குத்து'), n('Annaprasanam', 'அன்னப்பிராசனம்', 'அன்னப்பிராசனம்', 'அன்னப்பிராசனம்')],
    meal: 'விருந்து',
    timeUntil: 'விழாவுக்கு இன்னும்', done: 'உங்கள் ஆசீர்வாதத்திற்கு நன்றி ♥', celebrations: 'விழா நிகழ்வுகள்', ofLine: 'சுப விழா',
    invited: (c) => `எங்கள் செல்லம் ${c} விழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `எங்கள் செல்லம் ${c} விழாவிற்கு (${w}) உங்களைக் குடும்பத்துடன் மகிழ்ச்சியுடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — விழா அழைப்பிதழ்`, metaShareTitle: (c) => `${c}-ஐ ஆசீர்வதிக்க வாருங்கள் 👶`,
    message: 'எங்கள் செல்லக் குழந்தையை ஆசீர்வதிக்க குடும்பத்துடன் அவசியம் வாருங்கள்',
  },
  te: {
    names: [n('Barasala', 'బారసాల', 'శుభ బారసాల', 'బారసాల'), n('Namakaranam', 'నామకరణం', 'శుభ నామకరణం', 'నామకరణ మహోత్సవం'), n('Annaprasana', 'అన్నప్రాసన', 'శుభ అన్నప్రాసన', 'అన్నప్రాసన')],
    meal: 'విందు',
    timeUntil: 'వేడుకకు మిగిలిన సమయం', done: 'మీ ఆశీస్సులకు ధన్యవాదాలు ♥', celebrations: 'కార్యక్రమాలు', ofLine: 'శుభ వేడుక',
    invited: (c) => `మా చిన్నారి ${c} వేడుకకు మీకు సాదర ఆహ్వానం`,
    familyLine: (c, w) => `ఆనందంతో మా చిన్నారి ${c} వేడుకకు (${w}) మిమ్మల్ని సకుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `${c} — వేడుక ఆహ్వానం`, metaShareTitle: (c) => `${c}ని ఆశీర్వదించడానికి రండి 👶`,
    message: 'మా చిన్నారిని ఆశీర్వదించడానికి మీరు సకుటుంబ సమేతంగా తప్పక రండి',
  },
  kn: {
    names: [n('Namakarana', 'ನಾಮಕರಣ', 'ಶುಭ ನಾಮಕರಣ', 'ನಾಮಕರಣ'), n('Thottilu Shastra', 'ತೊಟ್ಟಿಲು ಶಾಸ್ತ್ರ', 'ಶುಭ ನಾಮಕರಣ', 'ತೊಟ್ಟಿಲು ಶಾಸ್ತ್ರ'), n('Annaprashana', 'ಅನ್ನಪ್ರಾಶನ', 'ಶುಭ ಅನ್ನಪ್ರಾಶನ', 'ಅನ್ನಪ್ರಾಶನ')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ಸಮಾರಂಭಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ನಿಮ್ಮ ಆಶೀರ್ವಾದಕ್ಕೆ ಧನ್ಯವಾದಗಳು ♥', celebrations: 'ಕಾರ್ಯಕ್ರಮಗಳು', ofLine: 'ಶುಭ ಸಮಾರಂಭ',
    invited: (c) => `ನಮ್ಮ ಪುಟ್ಟ ${c} ಅವರ ಸಮಾರಂಭಕ್ಕೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಸಂತೋಷದಿಂದ ನಮ್ಮ ಪುಟ್ಟ ${c} ಅವರ ಸಮಾರಂಭಕ್ಕೆ (${w}) ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ಸಮಾರಂಭದ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ಅವರನ್ನು ಆಶೀರ್ವದಿಸಲು ಬನ್ನಿ 👶`,
    message: 'ನಮ್ಮ ಪುಟ್ಟ ಕಂದನನ್ನು ಆಶೀರ್ವದಿಸಲು ಕುಟುಂಬ ಸಮೇತ ಖಂಡಿತ ಬನ್ನಿ',
  },
  ml: {
    names: [n('Noolukettu', 'നൂലുകെട്ട്', 'നൂലുകെട്ട്', 'നൂലുകെട്ട്'), n('Choroonu', 'ചോറൂണ്', 'ചോറൂണ്', 'ചോറൂണ്'), n('Peridal', 'പേരിടൽ', 'പേരിടൽ ചടങ്ങ്', 'പേരിടൽ')],
    meal: 'സദ്യ',
    timeUntil: 'ചടങ്ങിന് ഇനി', done: 'നിങ്ങളുടെ അനുഗ്രഹത്തിന് നന്ദി ♥', celebrations: 'ചടങ്ങുകൾ', ofLine: 'ശുഭ ചടങ്ങ്',
    invited: (c) => `ഞങ്ങളുടെ കുഞ്ഞ് ${c} യുടെ ചടങ്ങിന് നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `ഞങ്ങളുടെ കുഞ്ഞ് ${c} യുടെ ചടങ്ങിന് (${w}) നിങ്ങളെ കുടുംബസമേതം സന്തോഷത്തോടെ ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — ചടങ്ങിലേക്ക് ക്ഷണം`, metaShareTitle: (c) => `${c} യെ അനുഗ്രഹിക്കാൻ വരൂ 👶`,
    message: 'ഞങ്ങളുടെ പൊന്നോമനയെ അനുഗ്രഹിക്കാൻ കുടുംബസമേതം തീർച്ചയായും വരണം',
  },
  ur: {
    names: [n('Aqiqah', 'عقیقہ', 'عقیقہ', 'عقیقہ'), n('Naming ceremony', 'نام رکھائی', 'نام رکھائی', 'نام رکھائی'), n('Mundan', 'منڈن', 'منڈن', 'منڈن')],
    meal: 'ضیافت',
    timeUntil: 'تقریب میں باقی وقت', done: 'آپ کی دعاؤں کا شکریہ ♥', celebrations: 'تقریبات', ofLine: 'تقریب',
    invited: (c) => `ہمارے ننھے ${c} کی تقریب میں آپ کو دلی دعوت`,
    familyLine: (c, w) => `خوشی کے ساتھ ہم آپ کو اہلِ خانہ سمیت ہمارے ننھے ${c} کی تقریب (${w}) میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — تقریب کی دعوت`, metaShareTitle: (c) => `${c} کو دعائیں دینے تشریف لائیں 👶`,
    message: 'ہمارے ننھے مہمان کو دعائیں دینے کے لیے اہلِ خانہ سمیت ضرور تشریف لائیں',
  },
};

/*
 * Wedding anniversary (silver, ruby, golden, diamond…). The "couple" is the couple celebrating.
 */
export const ANNIVERSARY: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Anniversary', 'Anniversary', 'Happy Anniversary', 'Anniversary Celebration'), n('Silver Jubilee (25th)', 'Silver Jubilee', '25th Anniversary', 'Silver Jubilee'), n('Ruby (40th)', 'Ruby Anniversary', '40th Anniversary', 'Ruby Anniversary'), n('Golden Jubilee (50th)', 'Golden Jubilee', '50th Anniversary', 'Golden Jubilee'), n('Diamond (60th)', 'Diamond Jubilee', '60th Anniversary', 'Diamond Jubilee')],
    meal: 'Dinner',
    timeUntil: 'Time until the celebration', done: 'Thank you for celebrating with us ♥', celebrations: 'The celebrations', ofLine: 'The anniversary of',
    invited: (c) => `You're invited to celebrate the anniversary of ${c}`,
    familyLine: (c, w) => `With joy, we invite you and your family to celebrate the wedding anniversary of ${c} (${w}).`,
    metaTitle: (c) => `${c} — Anniversary Invitation`, metaShareTitle: (c) => `${c} celebrate their anniversary 💞`,
    message: 'With love and gratitude for the years together, join us as we celebrate',
  },
  hi: {
    names: [n('Anniversary', 'शादी की सालगिरह', 'शुभ विवाह वर्षगांठ', 'सालगिरह समारोह'), n('Silver Jubilee (25th)', 'रजत जयंती', 'विवाह की रजत जयंती', 'रजत जयंती समारोह'), n('Golden Jubilee (50th)', 'स्वर्ण जयंती', 'विवाह की स्वर्ण जयंती', 'स्वर्ण जयंती समारोह')],
    meal: 'रात्रि भोज',
    timeUntil: 'उत्सव में बाकी समय', done: 'साथ मनाने के लिए धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'विवाह वर्षगांठ',
    invited: (c) => `${c} की विवाह वर्षगांठ के उत्सव में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `हर्ष के साथ हम आपको सपरिवार ${c} की विवाह वर्षगांठ (${w}) के उत्सव में आमंत्रित करते हैं।`,
    metaTitle: (c) => `${c} — विवाह वर्षगांठ निमंत्रण`, metaShareTitle: (c) => `${c} की विवाह वर्षगांठ 💞`,
    message: 'साथ बिताए अनमोल वर्षों की खुशी में, इस उत्सव में अवश्य पधारें',
  },
  bho: {
    names: [n('Anniversary', 'बियाह के सालगिरह', 'बियाह के सालगिरह', 'सालगिरह समारोह'), n('Silver Jubilee (25th)', 'रजत जयंती', 'बियाह के रजत जयंती', 'रजत जयंती'), n('Golden Jubilee (50th)', 'स्वर्ण जयंती', 'बियाह के स्वर्ण जयंती', 'स्वर्ण जयंती')],
    meal: 'भोज',
    timeUntil: 'उत्सव में बाकी समय', done: 'संगे मनावे खातिर धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'बियाह के सालगिरह',
    invited: (c) => `${c} के बियाह के सालगिरह में रउआ सादर आमंत्रित बानी`,
    familyLine: (c, w) => `खुसी के साथ हमनी के रउआ के सपरिवार ${c} के बियाह के सालगिरह (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `${c} — सालगिरह निमंत्रण`, metaShareTitle: (c) => `${c} के बियाह के सालगिरह 💞`,
    message: 'संगे बितावल अनमोल बरिसन के खुसी में, एह उत्सव में जरूर आईं',
  },
  mr: {
    names: [n('Lagnacha vadhdivas', 'लग्नाचा वाढदिवस', 'लग्नाच्या वाढदिवसाच्या शुभेच्छा', 'लग्नाचा वाढदिवस सोहळा'), n('Silver Jubilee (25th)', 'रौप्य महोत्सव', 'लग्नाचा रौप्य महोत्सव', 'रौप्य महोत्सव'), n('Golden Jubilee (50th)', 'सुवर्ण महोत्सव', 'लग्नाचा सुवर्ण महोत्सव', 'सुवर्ण महोत्सव')],
    meal: 'स्नेहभोजन',
    timeUntil: 'सोहळ्याला उरलेला वेळ', done: 'सोबत साजरा केल्याबद्दल धन्यवाद ♥', celebrations: 'कार्यक्रम', ofLine: 'लग्नाचा वाढदिवस',
    invited: (c) => `${c} यांच्या लग्नाच्या वाढदिवसाचे आपणास सस्नेह निमंत्रण`,
    familyLine: (c, w) => `आनंदाने आम्ही आपणास सहकुटुंब ${c} यांच्या लग्नाच्या वाढदिवसासाठी (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `${c} — लग्नाचा वाढदिवस निमंत्रण`, metaShareTitle: (c) => `${c} यांचा लग्नाचा वाढदिवस 💞`,
    message: 'सोबतच्या अनमोल वर्षांच्या आनंदात, या सोहळ्याला नक्की या',
  },
  gu: {
    names: [n('Lagnatithi', 'લગ્નતિથિ', 'લગ્નતિથિની શુભેચ્છા', 'લગ્નતિથિની ઉજવણી'), n('Silver Jubilee (25th)', 'રજત જયંતી', 'લગ્નની રજત જયંતી', 'રજત જયંતી'), n('Golden Jubilee (50th)', 'સુવર્ણ જયંતી', 'લગ્નની સુવર્ણ જયંતી', 'સુવર્ણ જયંતી')],
    meal: 'ભોજન',
    timeUntil: 'ઉજવણીમાં બાકી સમય', done: 'સાથે ઉજવવા બદલ આભાર ♥', celebrations: 'કાર્યક્રમો', ofLine: 'લગ્નતિથિ',
    invited: (c) => `${c}ની લગ્નતિથિની ઉજવણીમાં આપને ભાવભર્યું આમંત્રણ`,
    familyLine: (c, w) => `આનંદ સાથે અમે આપને સહપરિવાર ${c}ની લગ્નતિથિની ઉજવણી (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `${c} — લગ્નતિથિ આમંત્રણ`, metaShareTitle: (c) => `${c}ની લગ્નતિથિ 💞`,
    message: 'સાથે વિતાવેલાં અમૂલ્ય વર્ષોની ખુશીમાં, આ ઉજવણીમાં જરૂર પધારજો',
  },
  pa: {
    names: [n('Varhegandh', 'ਵਿਆਹ ਦੀ ਵਰ੍ਹੇਗੰਢ', 'ਵਰ੍ਹੇਗੰਢ ਮੁਬਾਰਕ', 'ਵਰ੍ਹੇਗੰਢ ਦਾ ਜਸ਼ਨ'), n('Silver Jubilee (25th)', 'ਸਿਲਵਰ ਜੁਬਲੀ', 'ਵਿਆਹ ਦੀ ਸਿਲਵਰ ਜੁਬਲੀ', 'ਸਿਲਵਰ ਜੁਬਲੀ'), n('Golden Jubilee (50th)', 'ਗੋਲਡਨ ਜੁਬਲੀ', 'ਵਿਆਹ ਦੀ ਗੋਲਡਨ ਜੁਬਲੀ', 'ਗੋਲਡਨ ਜੁਬਲੀ')],
    meal: 'ਰਾਤ ਦਾ ਖਾਣਾ',
    timeUntil: 'ਜਸ਼ਨ ਵਿੱਚ ਬਾਕੀ ਸਮਾਂ', done: 'ਨਾਲ ਜਸ਼ਨ ਮਨਾਉਣ ਲਈ ਧੰਨਵਾਦ ♥', celebrations: 'ਸਮਾਗਮ', ofLine: 'ਵਿਆਹ ਦੀ ਵਰ੍ਹੇਗੰਢ',
    invited: (c) => `${c} ਦੀ ਵਿਆਹ ਦੀ ਵਰ੍ਹੇਗੰਢ ਦੇ ਜਸ਼ਨ ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ`,
    familyLine: (c, w) => `ਖੁਸ਼ੀ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ${c} ਦੀ ਵਿਆਹ ਦੀ ਵਰ੍ਹੇਗੰਢ (${w}) ਦੇ ਜਸ਼ਨ ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `${c} — ਵਰ੍ਹੇਗੰਢ ਸੱਦਾ`, metaShareTitle: (c) => `${c} ਦੀ ਵਰ੍ਹੇਗੰਢ 💞`,
    message: 'ਇਕੱਠੇ ਬਿਤਾਏ ਅਨਮੋਲ ਸਾਲਾਂ ਦੀ ਖੁਸ਼ੀ ਵਿੱਚ, ਇਸ ਜਸ਼ਨ ਵਿੱਚ ਜ਼ਰੂਰ ਆਓ ਜੀ',
  },
  bn: {
    names: [n('Bibahabarshiki', 'বিবাহবার্ষিকী', 'শুভ বিবাহবার্ষিকী', 'বিবাহবার্ষিকী উদযাপন'), n('Silver Jubilee (25th)', 'রজত জয়ন্তী', 'বিবাহের রজত জয়ন্তী', 'রজত জয়ন্তী'), n('Golden Jubilee (50th)', 'সুবর্ণ জয়ন্তী', 'বিবাহের সুবর্ণ জয়ন্তী', 'সুবর্ণ জয়ন্তী')],
    meal: 'নৈশভোজ',
    timeUntil: 'উদযাপনের বাকি সময়', done: 'একসঙ্গে উদযাপনের জন্য ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচি', ofLine: 'শুভ বিবাহবার্ষিকী',
    invited: (c) => `${c}-এর বিবাহবার্ষিকী উদযাপনে আপনাকে সাদর আমন্ত্রণ`,
    familyLine: (c, w) => `আনন্দের সঙ্গে আমরা আপনাকে সপরিবারে ${c}-এর বিবাহবার্ষিকী উদযাপনে (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `${c} — বিবাহবার্ষিকীর নিমন্ত্রণ`, metaShareTitle: (c) => `${c}-এর বিবাহবার্ষিকী 💞`,
    message: 'একসঙ্গে কাটানো অমূল্য বছরগুলোর আনন্দে, এই উদযাপনে অবশ্যই আসবেন',
  },
  as: {
    names: [n('Bibah barshiki', 'বিবাহ বাৰ্ষিকী', 'শুভ বিবাহ বাৰ্ষিকী', 'বিবাহ বাৰ্ষিকী উদযাপন'), n('Silver Jubilee (25th)', 'ৰজত জয়ন্তী', 'বিবাহৰ ৰজত জয়ন্তী', 'ৰজত জয়ন্তী'), n('Golden Jubilee (50th)', 'সোণালী জয়ন্তী', 'বিবাহৰ সোণালী জয়ন্তী', 'সোণালী জয়ন্তী')],
    meal: 'নৈশভোজ',
    timeUntil: 'উদযাপনলৈ বাকী সময়', done: 'একেলগে উদযাপন কৰাৰ বাবে ধন্যবাদ ♥', celebrations: 'অনুষ্ঠানসূচী', ofLine: 'শুভ বিবাহ বাৰ্ষিকী',
    invited: (c) => `${c}ৰ বিবাহ বাৰ্ষিকী উদযাপনলৈ আপোনাক সাদৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `আনন্দেৰে আমি আপোনাক সপৰিয়ালে ${c}ৰ বিবাহ বাৰ্ষিকী উদযাপনলৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `${c} — বিবাহ বাৰ্ষিকীৰ নিমন্ত্ৰণ`, metaShareTitle: (c) => `${c}ৰ বিবাহ বাৰ্ষিকী 💞`,
    message: 'একেলগে কটোৱা অমূল্য বছৰবোৰৰ আনন্দত, এই উদযাপনলৈ নিশ্চয় আহিব',
  },
  or: {
    names: [n('Bibaha barshiki', 'ବିବାହ ବାର୍ଷିକୀ', 'ଶୁଭ ବିବାହ ବାର୍ଷିକୀ', 'ବିବାହ ବାର୍ଷିକୀ ଉତ୍ସବ'), n('Silver Jubilee (25th)', 'ରଜତ ଜୟନ୍ତୀ', 'ବିବାହର ରଜତ ଜୟନ୍ତୀ', 'ରଜତ ଜୟନ୍ତୀ'), n('Golden Jubilee (50th)', 'ସୁବର୍ଣ୍ଣ ଜୟନ୍ତୀ', 'ବିବାହର ସୁବର୍ଣ୍ଣ ଜୟନ୍ତୀ', 'ସୁବର୍ଣ୍ଣ ଜୟନ୍ତୀ')],
    meal: 'ରାତ୍ରି ଭୋଜନ',
    timeUntil: 'ଉତ୍ସବକୁ ବାକି ସମୟ', done: 'ଏକାଠି ପାଳନ କରିଥିବାରୁ ଧନ୍ୟବାଦ ♥', celebrations: 'କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ଶୁଭ ବିବାହ ବାର୍ଷିକୀ',
    invited: (c) => `${c}ଙ୍କ ବିବାହ ବାର୍ଷିକୀ ଉତ୍ସବକୁ ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଆନନ୍ଦର ସହ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ${c}ଙ୍କ ବିବାହ ବାର୍ଷିକୀ ଉତ୍ସବକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `${c} — ବିବାହ ବାର୍ଷିକୀ ନିମନ୍ତ୍ରଣ`, metaShareTitle: (c) => `${c}ଙ୍କ ବିବାହ ବାର୍ଷିକୀ 💞`,
    message: 'ଏକାଠି ବିତାଇଥିବା ଅମୂଲ୍ୟ ବର୍ଷଗୁଡ଼ିକର ଖୁସିରେ, ଏହି ଉତ୍ସବକୁ ନିଶ୍ଚୟ ଆସନ୍ତୁ',
  },
  ta: {
    names: [n('Thirumana Naal', 'திருமண நாள்', 'திருமண நாள் வாழ்த்துகள்', 'திருமண நாள் விழா'), n('Velli Vizha (25th)', 'வெள்ளி விழா', 'திருமண வெள்ளி விழா', 'வெள்ளி விழா'), n('Pon Vizha (50th)', 'பொன் விழா', 'திருமண பொன் விழா', 'பொன் விழா')],
    meal: 'விருந்து',
    timeUntil: 'விழாவுக்கு இன்னும்', done: 'எங்களுடன் கொண்டாடியதற்கு நன்றி ♥', celebrations: 'விழா நிகழ்வுகள்', ofLine: 'திருமண நாள் விழா',
    invited: (c) => `${c} அவர்களின் திருமண நாள் விழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `${c} அவர்களின் திருமண நாள் விழாவிற்கு (${w}) உங்களைக் குடும்பத்துடன் மகிழ்ச்சியுடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `${c} — திருமண நாள் அழைப்பிதழ்`, metaShareTitle: (c) => `${c} — திருமண நாள் 💞`,
    message: 'இணைந்து வாழ்ந்த இனிய ஆண்டுகளின் மகிழ்ச்சியில், இவ்விழாவிற்கு அவசியம் வாருங்கள்',
  },
  te: {
    names: [n('Pelli Roju', 'పెళ్లి రోజు', 'పెళ్లి రోజు శుభాకాంక్షలు', 'పెళ్లి రోజు వేడుక'), n('Silver Jubilee (25th)', 'రజతోత్సవం', 'వివాహ రజతోత్సవం', 'రజతోత్సవం'), n('Golden Jubilee (50th)', 'స్వర్ణోత్సవం', 'వివాహ స్వర్ణోత్సవం', 'స్వర్ణోత్సవం')],
    meal: 'విందు',
    timeUntil: 'వేడుకకు మిగిలిన సమయం', done: 'మాతో వేడుక చేసుకున్నందుకు ధన్యవాదాలు ♥', celebrations: 'కార్యక్రమాలు', ofLine: 'పెళ్లి రోజు',
    invited: (c) => `${c} గారి పెళ్లి రోజు వేడుకకు మీకు సాదర ఆహ్వానం`,
    familyLine: (c, w) => `ఆనందంతో ${c} గారి పెళ్లి రోజు వేడుకకు (${w}) మిమ్మల్ని సకుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `${c} — పెళ్లి రోజు ఆహ్వానం`, metaShareTitle: (c) => `${c} పెళ్లి రోజు 💞`,
    message: 'కలిసి గడిపిన మధురమైన సంవత్సరాల ఆనందంలో, ఈ వేడుకకు తప్పక రండి',
  },
  kn: {
    names: [n('Vivaha Varshikotsava', 'ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವ', 'ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವದ ಶುಭಾಶಯಗಳು', 'ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವ'), n('Silver Jubilee (25th)', 'ರಜತ ಮಹೋತ್ಸವ', 'ವಿವಾಹ ರಜತ ಮಹೋತ್ಸವ', 'ರಜತ ಮಹೋತ್ಸವ'), n('Golden Jubilee (50th)', 'ಸುವರ್ಣ ಮಹೋತ್ಸವ', 'ವಿವಾಹ ಸುವರ್ಣ ಮಹೋತ್ಸವ', 'ಸುವರ್ಣ ಮಹೋತ್ಸವ')],
    meal: 'ಭೋಜನ',
    timeUntil: 'ಸಂಭ್ರಮಕ್ಕೆ ಉಳಿದ ಸಮಯ', done: 'ನಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು ♥', celebrations: 'ಕಾರ್ಯಕ್ರಮಗಳು', ofLine: 'ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವ',
    invited: (c) => `${c} ಅವರ ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವಕ್ಕೆ ನಿಮಗೆ ಆತ್ಮೀಯ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಸಂತೋಷದಿಂದ ${c} ಅವರ ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವಕ್ಕೆ (${w}) ನಿಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `${c} — ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವ ಆಹ್ವಾನ`, metaShareTitle: (c) => `${c} ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವ 💞`,
    message: 'ಜೊತೆಯಾಗಿ ಕಳೆದ ಅಮೂಲ್ಯ ವರ್ಷಗಳ ಸಂಭ್ರಮದಲ್ಲಿ, ಈ ಸಮಾರಂಭಕ್ಕೆ ಖಂಡಿತ ಬನ್ನಿ',
  },
  ml: {
    names: [n('Vivaha Vaarshikam', 'വിവാഹ വാർഷികം', 'വിവാഹ വാർഷികാശംസകൾ', 'വിവാഹ വാർഷികാഘോഷം'), n('Silver Jubilee (25th)', 'രജത ജൂബിലി', 'വിവാഹ രജത ജൂബിലി', 'രജത ജൂബിലി'), n('Golden Jubilee (50th)', 'സുവർണ ജൂബിലി', 'വിവാഹ സുവർണ ജൂബിലി', 'സുവർണ ജൂബിലി')],
    meal: 'അത്താഴം',
    timeUntil: 'ആഘോഷത്തിന് ഇനി', done: 'ഞങ്ങളോടൊപ്പം ആഘോഷിച്ചതിന് നന്ദി ♥', celebrations: 'ചടങ്ങുകൾ', ofLine: 'വിവാഹ വാർഷികം',
    invited: (c) => `${c} യുടെ വിവാഹ വാർഷികാഘോഷത്തിന് നിങ്ങളെ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `${c} യുടെ വിവാഹ വാർഷികാഘോഷത്തിന് (${w}) നിങ്ങളെ കുടുംബസമേതം സന്തോഷത്തോടെ ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — വിവാഹ വാർഷിക ക്ഷണം`, metaShareTitle: (c) => `${c} — വിവാഹ വാർഷികം 💞`,
    message: 'ഒരുമിച്ച് ചെലവഴിച്ച അമൂല്യ വർഷങ്ങളുടെ സന്തോഷത്തിൽ, ഈ ആഘോഷത്തിന് തീർച്ചയായും വരണം',
  },
  ur: {
    names: [n('Shaadi ki saalgirah', 'شادی کی سالگرہ', 'شادی کی سالگرہ مبارک', 'سالگرہ کی تقریب'), n('Silver Jubilee (25th)', 'سلور جوبلی', 'شادی کی سلور جوبلی', 'سلور جوبلی'), n('Golden Jubilee (50th)', 'گولڈن جوبلی', 'شادی کی گولڈن جوبلی', 'گولڈن جوبلی')],
    meal: 'عشائیہ',
    timeUntil: 'تقریب میں باقی وقت', done: 'ہمارے ساتھ خوشی منانے کا شکریہ ♥', celebrations: 'تقریبات', ofLine: 'شادی کی سالگرہ',
    invited: (c) => `${c} کی شادی کی سالگرہ کی تقریب میں آپ کو دلی دعوت`,
    familyLine: (c, w) => `خوشی کے ساتھ ہم آپ کو اہلِ خانہ سمیت ${c} کی شادی کی سالگرہ (${w}) کی تقریب میں مدعو کرتے ہیں۔`,
    metaTitle: (c) => `${c} — شادی کی سالگرہ کی دعوت`, metaShareTitle: (c) => `${c} کی شادی کی سالگرہ 💞`,
    message: 'ساتھ گزارے انمول برسوں کی خوشی میں، اس تقریب میں ضرور تشریف لائیں',
  },
};

/*
 * Shradhanjali (a prayer meeting in memory: Chautha, Uthamna, Terahvin, Besnu,
 * Antim Ardas, Shraddha, Ninaivanjali, Dua-e-Maghfirat…). Calm words; the "couple"
 * is the name of the person remembered. One function, no meal.
 */
export const SHRADHANJALI: Record<LangCode, OccasionLang> = {
  en: {
    names: [n('Prayer meeting', 'Prayer Meeting', 'In Loving Memory', 'Prayer Meeting'), n('Shradhanjali', 'Shradhanjali', 'In Loving Memory', 'Shradhanjali Sabha'), n('Chautha / Uthamna', 'Chautha', 'In Loving Memory', 'Chautha'), n('Terahvin', 'Terahvin', 'In Loving Memory', 'Terahvin'), n('Barsi (first year)', 'Barsi', 'In Loving Memory', 'Barsi'), n('Memorial service', 'Memorial Service', 'In Loving Memory', 'Memorial Service')],
    meal: '',
    timeUntil: 'Prayer meeting', done: 'Thank you for your presence 🙏', celebrations: 'Prayer meeting', ofLine: 'In loving memory of',
    invited: (c) => `You're invited to the prayer meeting in memory of ${c}`,
    familyLine: (c, w) => `With heavy hearts, we invite you and your family to the prayer meeting in memory of ${c} (${w}).`,
    metaTitle: (c) => `In Loving Memory of ${c}`, metaShareTitle: (c) => `In loving memory of ${c} 🙏`,
    message: 'With heavy hearts, we invite you to join us in prayer for the peace of the departed soul',
  },
  hi: {
    names: [n('Shradhanjali sabha', 'श्रद्धांजलि सभा', '॥ ॐ शांति ॥', 'श्रद्धांजलि सभा'), n('Uthavna', 'उठावना', '॥ ॐ शांति ॥', 'उठावना'), n('Terahvin', 'तेरहवीं', '॥ ॐ शांति ॥', 'तेरहवीं'), n('Rasam Pagdi', 'रस्म पगड़ी', '॥ ॐ शांति ॥', 'रस्म पगड़ी'), n('Barsi', 'बरसी', '॥ ॐ शांति ॥', 'बरसी')],
    meal: '',
    timeUntil: 'प्रार्थना सभा', done: 'उपस्थिति के लिए धन्यवाद 🙏', celebrations: 'प्रार्थना सभा', ofLine: 'स्वर्गीय',
    invited: (c) => `स्वर्गीय ${c} की श्रद्धांजलि सभा में आप सादर आमंत्रित हैं`,
    familyLine: (c, w) => `भारी मन से हम आपको सपरिवार स्वर्गीय ${c} की श्रद्धांजलि सभा (${w}) में आमंत्रित करते हैं।`,
    metaTitle: (c) => `स्वर्गीय ${c} — श्रद्धांजलि सभा`, metaShareTitle: (c) => `स्वर्गीय ${c} को श्रद्धांजलि 🙏`,
    message: 'दिवंगत आत्मा की शांति के लिए प्रार्थना में सम्मिलित होने हेतु आप सादर आमंत्रित हैं',
  },
  bho: {
    names: [n('Shradhanjali sabha', 'श्रद्धांजलि सभा', '॥ ॐ शांति ॥', 'श्रद्धांजलि सभा'), n('Terahi', 'तेरही', '॥ ॐ शांति ॥', 'तेरही'), n('Barkhi', 'बरखी', '॥ ॐ शांति ॥', 'बरखी')],
    meal: '',
    timeUntil: 'प्रार्थना सभा', done: 'आवे खातिर धन्यवाद 🙏', celebrations: 'प्रार्थना सभा', ofLine: 'स्वर्गीय',
    invited: (c) => `स्वर्गीय ${c} के श्रद्धांजलि सभा में रउआ सादर आमंत्रित बानी`,
    familyLine: (c, w) => `भारी मन से हमनी के रउआ के सपरिवार स्वर्गीय ${c} के श्रद्धांजलि सभा (${w}) में नेवता देत बानी।`,
    metaTitle: (c) => `स्वर्गीय ${c} — श्रद्धांजलि सभा`, metaShareTitle: (c) => `स्वर्गीय ${c} के श्रद्धांजलि 🙏`,
    message: 'दिवंगत आत्मा के शांति खातिर प्रार्थना में सामिल होखे खातिर रउआ सादर आमंत्रित बानी',
  },
  mr: {
    names: [n('Shraddhanjali sabha', 'श्रद्धांजली सभा', '॥ ॐ शांती ॥', 'श्रद्धांजली सभा'), n('Terava', 'तेरावा', '॥ ॐ शांती ॥', 'तेरावा'), n('Varshashraddha', 'वर्षश्राद्ध', '॥ ॐ शांती ॥', 'वर्षश्राद्ध')],
    meal: '',
    timeUntil: 'श्रद्धांजली सभा', done: 'उपस्थितीबद्दल धन्यवाद 🙏', celebrations: 'श्रद्धांजली सभा', ofLine: 'कै.',
    invited: (c) => `कै. ${c} यांच्या श्रद्धांजली सभेस आपण उपस्थित राहावे ही विनंती`,
    familyLine: (c, w) => `जड अंतःकरणाने आम्ही आपणास सहकुटुंब कै. ${c} यांच्या श्रद्धांजली सभेस (${w}) आमंत्रित करतो.`,
    metaTitle: (c) => `कै. ${c} — श्रद्धांजली सभा`, metaShareTitle: (c) => `कै. ${c} यांना श्रद्धांजली 🙏`,
    message: 'दिवंगत आत्म्यास शांती लाभो, यासाठीच्या प्रार्थनेत सहभागी व्हावे ही विनंती',
  },
  gu: {
    names: [n('Besnu', 'બેસણું', '॥ ૐ શાંતિ ॥', 'બેસણું'), n('Prarthana sabha', 'પ્રાર્થના સભા', '॥ ૐ શાંતિ ॥', 'પ્રાર્થના સભા'), n('Uthamnu', 'ઉઠમણું', '॥ ૐ શાંતિ ॥', 'ઉઠમણું')],
    meal: '',
    timeUntil: 'પ્રાર્થના સભા', done: 'ઉપસ્થિતિ બદલ આભાર 🙏', celebrations: 'પ્રાર્થના સભા', ofLine: 'સ્વ.',
    invited: (c) => `સ્વ. ${c}ની પ્રાર્થના સભામાં આપ સાદર આમંત્રિત છો`,
    familyLine: (c, w) => `ભારે હૈયે અમે આપને સહપરિવાર સ્વ. ${c}ની પ્રાર્થના સભા (${w})માં આમંત્રિત કરીએ છીએ.`,
    metaTitle: (c) => `સ્વ. ${c} — પ્રાર્થના સભા`, metaShareTitle: (c) => `સ્વ. ${c}ને શ્રદ્ધાંજલિ 🙏`,
    message: 'દિવંગત આત્માની શાંતિ માટેની પ્રાર્થનામાં જોડાવા આપને વિનંતી',
  },
  pa: {
    names: [n('Antim Ardas', 'ਅੰਤਿਮ ਅਰਦਾਸ', 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ', 'ਅੰਤਿਮ ਅਰਦਾਸ'), n('Sehaj Paath da Bhog', 'ਸਹਿਜ ਪਾਠ ਦਾ ਭੋਗ', 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ', 'ਸਹਿਜ ਪਾਠ ਦਾ ਭੋਗ ਅਤੇ ਅੰਤਿਮ ਅਰਦਾਸ'), n('Shardhanjali', 'ਸ਼ਰਧਾਂਜਲੀ ਸਮਾਗਮ', '॥ ਓਮ ਸ਼ਾਂਤੀ ॥', 'ਸ਼ਰਧਾਂਜਲੀ ਸਮਾਗਮ')],
    meal: '',
    timeUntil: 'ਸਮਾਗਮ', done: 'ਹਾਜ਼ਰੀ ਲਈ ਧੰਨਵਾਦ 🙏', celebrations: 'ਸਮਾਗਮ', ofLine: 'ਸਵਰਗੀ',
    invited: (c) => `ਸਵਰਗੀ ${c} ਦੀ ਅੰਤਿਮ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਦੀ ਬੇਨਤੀ ਹੈ`,
    familyLine: (c, w) => `ਭਾਰੇ ਮਨ ਨਾਲ ਅਸੀਂ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਸਵਰਗੀ ${c} ਦੀ ਅੰਤਿਮ ਅਰਦਾਸ (${w}) ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਦੀ ਬੇਨਤੀ ਕਰਦੇ ਹਾਂ।`,
    metaTitle: (c) => `ਸਵਰਗੀ ${c} — ਅੰਤਿਮ ਅਰਦਾਸ`, metaShareTitle: (c) => `ਸਵਰਗੀ ${c} ਨੂੰ ਸ਼ਰਧਾਂਜਲੀ 🙏`,
    message: 'ਵਿਛੜੀ ਆਤਮਾ ਦੀ ਸ਼ਾਂਤੀ ਲਈ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਦੀ ਬੇਨਤੀ ਹੈ',
  },
  bn: {
    names: [n('Shraddha', 'শ্রাদ্ধ', '॥ ওঁ শান্তি ॥', 'শ্রাদ্ধানুষ্ঠান'), n('Smaran sabha', 'স্মরণসভা', '॥ ওঁ শান্তি ॥', 'স্মরণসভা'), n('Niyombhongo', 'নিয়মভঙ্গ', '॥ ওঁ শান্তি ॥', 'নিয়মভঙ্গ')],
    meal: '',
    timeUntil: 'অনুষ্ঠান', done: 'উপস্থিতির জন্য ধন্যবাদ 🙏', celebrations: 'অনুষ্ঠান', ofLine: 'প্রয়াত',
    invited: (c) => `প্রয়াত ${c}-এর স্মরণসভায় আপনাকে সবিনয় আমন্ত্রণ`,
    familyLine: (c, w) => `ভারাক্রান্ত হৃদয়ে আমরা আপনাকে সপরিবারে প্রয়াত ${c}-এর স্মরণসভায় (${w}) আমন্ত্রণ জানাই।`,
    metaTitle: (c) => `প্রয়াত ${c} — স্মরণসভা`, metaShareTitle: (c) => `প্রয়াত ${c}-এর প্রতি শ্রদ্ধাঞ্জলি 🙏`,
    message: 'প্রয়াত আত্মার শান্তি কামনায় প্রার্থনায় যোগ দিতে আপনাকে সবিনয় অনুরোধ',
  },
  as: {
    names: [n('Shraddha', 'শ্ৰাদ্ধ', '॥ ওঁ শান্তি ॥', 'শ্ৰাদ্ধ'), n('Smriti sabha', 'স্মৃতিসভা', '॥ ওঁ শান্তি ॥', 'স্মৃতিসভা')],
    meal: '',
    timeUntil: 'অনুষ্ঠান', done: 'উপস্থিতিৰ বাবে ধন্যবাদ 🙏', celebrations: 'অনুষ্ঠান', ofLine: 'স্বৰ্গীয়',
    invited: (c) => `স্বৰ্গীয় ${c}ৰ স্মৃতিসভালৈ আপোনাক বিনম্ৰ নিমন্ত্ৰণ`,
    familyLine: (c, w) => `গধুৰ হৃদয়েৰে আমি আপোনাক সপৰিয়ালে স্বৰ্গীয় ${c}ৰ স্মৃতিসভালৈ (${w}) নিমন্ত্ৰণ জনাইছোঁ।`,
    metaTitle: (c) => `স্বৰ্গীয় ${c} — স্মৃতিসভা`, metaShareTitle: (c) => `স্বৰ্গীয় ${c}লৈ শ্ৰদ্ধাঞ্জলি 🙏`,
    message: 'পৰলোকগত আত্মাৰ শান্তি কামনাৰে প্ৰাৰ্থনাত যোগ দিবলৈ বিনম্ৰ অনুৰোধ',
  },
  or: {
    names: [n('Shraddha', 'ଶ୍ରାଦ୍ଧ', '॥ ଓଁ ଶାନ୍ତି ॥', 'ଶ୍ରାଦ୍ଧ'), n('Smarana sabha', 'ସ୍ମରଣ ସଭା', '॥ ଓଁ ଶାନ୍ତି ॥', 'ସ୍ମରଣ ସଭା')],
    meal: '',
    timeUntil: 'କାର୍ଯ୍ୟକ୍ରମ', done: 'ଉପସ୍ଥିତି ପାଇଁ ଧନ୍ୟବାଦ 🙏', celebrations: 'କାର୍ଯ୍ୟକ୍ରମ', ofLine: 'ସ୍ୱର୍ଗତ',
    invited: (c) => `ସ୍ୱର୍ଗତ ${c}ଙ୍କ ସ୍ମରଣ ସଭାକୁ ଆପଣଙ୍କୁ ବିନମ୍ର ନିମନ୍ତ୍ରଣ`,
    familyLine: (c, w) => `ଭାରାକ୍ରାନ୍ତ ହୃଦୟରେ ଆମେ ଆପଣଙ୍କୁ ସପରିବାର ସ୍ୱର୍ଗତ ${c}ଙ୍କ ସ୍ମରଣ ସଭାକୁ (${w}) ନିମନ୍ତ୍ରଣ କରୁଛୁ।`,
    metaTitle: (c) => `ସ୍ୱର୍ଗତ ${c} — ସ୍ମରଣ ସଭା`, metaShareTitle: (c) => `ସ୍ୱର୍ଗତ ${c}ଙ୍କୁ ଶ୍ରଦ୍ଧାଞ୍ଜଳି 🙏`,
    message: 'ସ୍ୱର୍ଗତ ଆତ୍ମାର ଶାନ୍ତି କାମନାରେ ପ୍ରାର୍ଥନାରେ ଯୋଗ ଦେବାକୁ ବିନମ୍ର ଅନୁରୋଧ',
  },
  ta: {
    names: [n('Ninaivanjali', 'நினைவஞ்சலி', 'நினைவஞ்சலி', 'நினைவஞ்சலி'), n('Karumathi', 'கருமாதி', 'நினைவஞ்சலி', 'கருமாதி'), n('Thithi', 'திதி', 'நினைவஞ்சலி', 'திதி')],
    meal: '',
    timeUntil: 'நிகழ்வு', done: 'வருகைக்கு நன்றி 🙏', celebrations: 'நிகழ்வு', ofLine: 'அமரர்',
    invited: (c) => `அமரர் ${c} அவர்களின் நினைவஞ்சலி நிகழ்வுக்கு உங்களைப் பணிவுடன் அழைக்கிறோம்`,
    familyLine: (c, w) => `கனத்த இதயத்துடன், அமரர் ${c} அவர்களின் நினைவஞ்சலி நிகழ்வுக்கு (${w}) உங்களைக் குடும்பத்துடன் அழைக்கிறோம்.`,
    metaTitle: (c) => `அமரர் ${c} — நினைவஞ்சலி`, metaShareTitle: (c) => `அமரர் ${c} அவர்களுக்கு நினைவஞ்சலி 🙏`,
    message: 'மறைந்த ஆன்மா சாந்தியடைய பிரார்த்தனையில் கலந்துகொள்ள பணிவுடன் அழைக்கிறோம்',
  },
  te: {
    names: [n('Santapa sabha', 'సంతాప సభ', 'ఓం శాంతి', 'సంతాప సభ'), n('Peddakarma', 'పెద్దకర్మ', 'ఓం శాంతి', 'పెద్దకర్మ'), n('Samvatsarikam', 'సంవత్సరీకం', 'ఓం శాంతి', 'సంవత్సరీకం')],
    meal: '',
    timeUntil: 'కార్యక్రమం', done: 'హాజరైనందుకు ధన్యవాదాలు 🙏', celebrations: 'కార్యక్రమం', ofLine: 'కీ.శే.',
    invited: (c) => `కీ.శే. ${c} గారి సంతాప సభకు మిమ్మల్ని సవినయంగా ఆహ్వానిస్తున్నాము`,
    familyLine: (c, w) => `బరువెక్కిన హృదయంతో కీ.శే. ${c} గారి సంతాప సభకు (${w}) మిమ్మల్ని సకుటుంబంగా ఆహ్వానిస్తున్నాము.`,
    metaTitle: (c) => `కీ.శే. ${c} — సంతాప సభ`, metaShareTitle: (c) => `కీ.శే. ${c} గారికి నివాళి 🙏`,
    message: 'దివంగత ఆత్మకు శాంతి కలగాలని ప్రార్థనలో పాల్గొనవలసిందిగా సవినయ మనవి',
  },
  kn: {
    names: [n('Shraddhanjali sabhe', 'ಶ್ರದ್ಧಾಂಜಲಿ ಸಭೆ', 'ಓಂ ಶಾಂತಿ', 'ಶ್ರದ್ಧಾಂಜಲಿ ಸಭೆ'), n('Vaikunta samaradhane', 'ವೈಕುಂಠ ಸಮಾರಾಧನೆ', 'ಓಂ ಶಾಂತಿ', 'ವೈಕುಂಠ ಸಮಾರಾಧನೆ')],
    meal: '',
    timeUntil: 'ಕಾರ್ಯಕ್ರಮ', done: 'ಹಾಜರಿಗೆ ಧನ್ಯವಾದಗಳು 🙏', celebrations: 'ಕಾರ್ಯಕ್ರಮ', ofLine: 'ದಿ.',
    invited: (c) => `ದಿ. ${c} ಅವರ ಶ್ರದ್ಧಾಂಜಲಿ ಸಭೆಗೆ ತಮಗೆ ವಿನಮ್ರ ಆಹ್ವಾನ`,
    familyLine: (c, w) => `ಭಾರವಾದ ಹೃದಯದಿಂದ ದಿ. ${c} ಅವರ ಶ್ರದ್ಧಾಂಜಲಿ ಸಭೆಗೆ (${w}) ತಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತ ಆಹ್ವಾನಿಸುತ್ತೇವೆ.`,
    metaTitle: (c) => `ದಿ. ${c} — ಶ್ರದ್ಧಾಂಜಲಿ ಸಭೆ`, metaShareTitle: (c) => `ದಿ. ${c} ಅವರಿಗೆ ಶ್ರದ್ಧಾಂಜಲಿ 🙏`,
    message: 'ಅಗಲಿದ ಆತ್ಮಕ್ಕೆ ಶಾಂತಿ ಕೋರುವ ಪ್ರಾರ್ಥನೆಯಲ್ಲಿ ಭಾಗವಹಿಸಬೇಕೆಂದು ವಿನಂತಿ',
  },
  ml: {
    names: [n('Anusmaranam', 'അനുസ്മരണം', 'ഓം ശാന്തി', 'അനുസ്മരണ യോഗം'), n('Sanchayanam', 'സഞ്ചയനം', 'ഓം ശാന്തി', 'സഞ്ചയനം'), n('Prarthana yogam', 'പ്രാർത്ഥനായോഗം', 'ഓം ശാന്തി', 'പ്രാർത്ഥനായോഗം')],
    meal: '',
    timeUntil: 'ചടങ്ങ്', done: 'സാന്നിധ്യത്തിന് നന്ദി 🙏', celebrations: 'ചടങ്ങ്', ofLine: 'സ്നേഹസ്മരണ',
    invited: (c) => `${c} യുടെ അനുസ്മരണ യോഗത്തിലേക്ക് നിങ്ങളെ വിനയപൂർവ്വം ക്ഷണിക്കുന്നു`,
    familyLine: (c, w) => `ഭാരമേറിയ ഹൃദയത്തോടെ ${c} യുടെ അനുസ്മരണ യോഗത്തിലേക്ക് (${w}) നിങ്ങളെ കുടുംബസമേതം ക്ഷണിക്കുന്നു.`,
    metaTitle: (c) => `${c} — അനുസ്മരണം`, metaShareTitle: (c) => `${c} യ്ക്ക് ആദരാഞ്ജലികൾ 🙏`,
    message: 'വിട പറഞ്ഞ ആത്മാവിന്റെ ശാന്തിക്കായുള്ള പ്രാർത്ഥനയിൽ പങ്കുചേരാൻ വിനയപൂർവ്വം ക്ഷണിക്കുന്നു',
  },
  ur: {
    names: [n('Dua-e-Maghfirat', 'دعائے مغفرت', 'انا للہ وانا الیہ راجعون', 'دعائے مغفرت'), n('Qul Khwani', 'قل خوانی', 'انا للہ وانا الیہ راجعون', 'قل خوانی'), n('Chehlum', 'چہلم', 'انا للہ وانا الیہ راجعون', 'چہلم')],
    meal: '',
    timeUntil: 'تقریب', done: 'تشریف آوری کا شکریہ 🤲', celebrations: 'تقریب', ofLine: 'یادِ رفتگاں',
    invited: (c) => `${c} کی دعائے مغفرت میں آپ سے شرکت کی درخواست ہے`,
    familyLine: (c, w) => `بھاری دل کے ساتھ ہم آپ اور آپ کے اہلِ خانہ سے ${c} کی دعائے مغفرت (${w}) میں شرکت کی درخواست کرتے ہیں۔`,
    metaTitle: (c) => `${c} — دعائے مغفرت`, metaShareTitle: (c) => `${c} کے لیے دعائے مغفرت 🤲`,
    message: 'اللہ تعالیٰ مغفرت فرمائے۔ دعا میں شرکت کی درخواست ہے',
  },
};

/** The words for an occasion other than a wedding, in a language. */
export function occasionLang(occasion: Exclude<Occasion, 'wedding'>, lang: LangCode): OccasionLang {
  const all: Record<Exclude<Occasion, 'wedding'>, Record<LangCode, OccasionLang>> = { engagement: ENGAGEMENT, 'griha-pravesh': GRIHA_PRAVESH, birthday: BIRTHDAY, 'godh-bharai': GODH_BHARAI, naamkaran: NAAMKARAN, anniversary: ANNIVERSARY, shradhanjali: SHRADHANJALI };
  return all[occasion][lang];
}
/** The emoji at the end of share messages. */
export const OCCASION_EMOJI: Record<Occasion, string> = { wedding: '💍', engagement: '💍', 'griha-pravesh': '🏡', birthday: '🎂', 'godh-bharai': '🍼', naamkaran: '👶', anniversary: '💞', shradhanjali: '🙏' };

/** Each occasion's words in the dashboard (English): its name, the date and day labels, and the two name fields. */
export const OCCASION_INFO: Record<Occasion, { title: string; note: string; noun: string; people: [string, string]; placeholders: [string, string]; venue: string }> = {
  wedding: { title: 'Wedding', note: 'Shaadi, vivah, nikah, Anand Karaj', noun: 'wedding', people: ["Groom's / partner's name", "Bride's / partner's name"], placeholders: ['Aarav', 'Meera'], venue: 'Main venue' },
  engagement: { title: 'Engagement', note: 'Roka, Sagai, Mangni, ring ceremony', noun: 'engagement', people: ["Groom's / partner's name", "Bride's / partner's name"], placeholders: ['Aarav', 'Meera'], venue: 'Main venue' },
  'griha-pravesh': { title: 'Griha Pravesh', note: 'Housewarming, Vastu Shanti, Gruhapravesam', noun: 'griha pravesh', people: ["Host's name", "Second host's name"], placeholders: ['Rohit', 'Priya'], venue: "New home's address" },
  'godh-bharai': { title: 'Godh Bharai', note: 'Baby shower, Seemantham, Valaikaapu', noun: 'godh bharai', people: ['Mother-to-be’s name', 'Father-to-be’s name'], placeholders: ['Priya', 'Rohit'], venue: 'Venue' },
  naamkaran: { title: 'Naamkaran', note: 'Naming, Mundan, Annaprashan, Barasala', noun: 'ceremony', people: ['Baby’s name', ''], placeholders: ['Aarav', ''], venue: 'Venue' },
  anniversary: { title: 'Anniversary', note: 'Silver, ruby, golden and every year', noun: 'anniversary', people: ["Husband's name", "Wife's name"], placeholders: ['Rajesh', 'Sunita'], venue: 'Venue' },
  shradhanjali: { title: 'Shradhanjali', note: 'Prayer meeting, Chautha, Terahvin, Barsi', noun: 'prayer meeting', people: ['Name of the departed', ''], placeholders: ['Shri Ramesh Sharma', ''], venue: 'Venue' },
  birthday: { title: 'Birthday', note: 'First birthday, 60th, 75th and every year', noun: 'birthday', people: ['Birthday person’s name', ''], placeholders: ['Myra', ''], venue: 'Venue' },
};
/** "Wedding date", "Griha pravesh date"… */
export const dateLabel = (o: Occasion) => `${OCCASION_INFO[o].noun[0].toUpperCase()}${OCCASION_INFO[o].noun.slice(1)} date`;

/** What's pressed into the envelope's wax seal for each occasion. */
export type SealKind = 'initials' | 'rings' | 'kalash' | 'cake' | 'bangles' | 'cradle' | 'hearts' | 'diya';
export const OCCASION_SEAL: Record<Occasion, SealKind> = { wedding: 'initials', engagement: 'rings', 'griha-pravesh': 'kalash', birthday: 'cake', 'godh-bharai': 'bangles', naamkaran: 'cradle', anniversary: 'hearts', shradhanjali: 'diya' };
/** The sample names on demos and previews of an occasion's looks. */
export const DEMO_NAMES: Record<Occasion, [string, string]> = { wedding: ['Ananya', 'Aarav'], engagement: ['Ananya', 'Aarav'], 'griha-pravesh': ['Rohit', 'Priya'], birthday: ['Myra', ''], 'godh-bharai': ['Priya', 'Rohit'], naamkaran: ['Aarav', ''], anniversary: ['Rajesh', 'Sunita'], shradhanjali: ['Shri Ramesh Sharma', ''] };
/** The occasions with looks of their own, in the order they're offered (home page, catalogue, start). */
export const LOOK_OCCASIONS: LookOccasion[] = ['griha-pravesh', 'birthday', 'godh-bharai', 'naamkaran', 'anniversary', 'shradhanjali'];
/** Occasions still to come, by name (shown as "Coming soon"). */
export const COMING_SOON: string[] = [];

/* Calm guest lines for a Shradhanjali, in each language: the reply button, the thank-you, and condolence messages in place of blessings. */
type CalmWords = { joyfullyYes: string; thanksComing: string; messagePlaceholder: string; blessingsTitle: string; withBlessings: string; sendBlessing: string; thanksBlessing: string; blessingInvite: (c: string) => string };
export const CALM_WORDS: Record<LangCode, CalmWords> = {
  en: { joyfullyYes: 'I will attend', thanksComing: 'Thank you. 🙏', messagePlaceholder: 'Our thoughts and prayers are with you.', blessingsTitle: 'Messages of condolence', withBlessings: 'With your prayers', sendBlessing: 'Share a message', thanksBlessing: 'Thank you. Your message has been shared with the family.', blessingInvite: (c) => `A few words in memory of ${c}, or a short video, for the family.` },
  hi: { joyfullyYes: 'मैं उपस्थित रहूँगा/रहूँगी', thanksComing: 'धन्यवाद। 🙏', messagePlaceholder: 'ईश्वर दिवंगत आत्मा को शांति दें।', blessingsTitle: 'श्रद्धांजलि संदेश', withBlessings: 'आपकी प्रार्थनाओं के साथ', sendBlessing: 'संदेश भेजें', thanksBlessing: 'धन्यवाद। आपका संदेश परिवार तक पहुँचा दिया गया है।', blessingInvite: (c) => `${c} की स्मृति में कुछ शब्द या छोटा वीडियो, परिवार के लिए।` },
  bho: { joyfullyYes: 'हम आइब', thanksComing: 'धन्यवाद। 🙏', messagePlaceholder: 'भगवान दिवंगत आत्मा के शांति देस।', blessingsTitle: 'श्रद्धांजलि संदेस', withBlessings: 'रउआ प्रार्थना के संगे', sendBlessing: 'संदेस भेजीं', thanksBlessing: 'धन्यवाद। रउआ संदेस परिवार तक पहुँच गइल।', blessingInvite: (c) => `${c} के इयाद में कुछ बात भा छोट वीडियो, परिवार खातिर।` },
  mr: { joyfullyYes: 'मी उपस्थित राहीन', thanksComing: 'धन्यवाद. 🙏', messagePlaceholder: 'दिवंगत आत्म्यास शांती लाभो.', blessingsTitle: 'श्रद्धांजली संदेश', withBlessings: 'आपल्या प्रार्थनांसह', sendBlessing: 'संदेश पाठवा', thanksBlessing: 'धन्यवाद. आपला संदेश कुटुंबापर्यंत पोहोचवला आहे.', blessingInvite: (c) => `${c} यांच्या स्मृतीत काही शब्द किंवा छोटा व्हिडिओ, कुटुंबासाठी.` },
  gu: { joyfullyYes: 'હું હાજર રહીશ', thanksComing: 'આભાર. 🙏', messagePlaceholder: 'પ્રભુ દિવંગત આત્માને શાંતિ આપે.', blessingsTitle: 'શ્રદ્ધાંજલિ સંદેશ', withBlessings: 'આપની પ્રાર્થનાઓ સાથે', sendBlessing: 'સંદેશ મોકલો', thanksBlessing: 'આભાર. આપનો સંદેશ પરિવાર સુધી પહોંચાડ્યો છે.', blessingInvite: (c) => `${c}ની સ્મૃતિમાં થોડા શબ્દો કે નાનો વીડિયો, પરિવાર માટે.` },
  pa: { joyfullyYes: 'ਮੈਂ ਹਾਜ਼ਰ ਹੋਵਾਂਗਾ/ਗੀ', thanksComing: 'ਧੰਨਵਾਦ। 🙏', messagePlaceholder: 'ਵਾਹਿਗੁਰੂ ਵਿਛੜੀ ਆਤਮਾ ਨੂੰ ਆਪਣੇ ਚਰਨਾਂ ਵਿੱਚ ਨਿਵਾਸ ਬਖਸ਼ਣ।', blessingsTitle: 'ਸ਼ਰਧਾਂਜਲੀ ਸੁਨੇਹੇ', withBlessings: 'ਆਪ ਜੀ ਦੀਆਂ ਅਰਦਾਸਾਂ ਨਾਲ', sendBlessing: 'ਸੁਨੇਹਾ ਭੇਜੋ', thanksBlessing: 'ਧੰਨਵਾਦ। ਆਪ ਜੀ ਦਾ ਸੁਨੇਹਾ ਪਰਿਵਾਰ ਤੱਕ ਪਹੁੰਚਾ ਦਿੱਤਾ ਗਿਆ ਹੈ।', blessingInvite: (c) => `${c} ਦੀ ਯਾਦ ਵਿੱਚ ਕੁਝ ਸ਼ਬਦ ਜਾਂ ਛੋਟਾ ਵੀਡੀਓ, ਪਰਿਵਾਰ ਲਈ।` },
  bn: { joyfullyYes: 'আমি উপস্থিত থাকব', thanksComing: 'ধন্যবাদ। 🙏', messagePlaceholder: 'প্রয়াত আত্মার শান্তি কামনা করি।', blessingsTitle: 'শোকবার্তা', withBlessings: 'আপনার প্রার্থনার সঙ্গে', sendBlessing: 'বার্তা পাঠান', thanksBlessing: 'ধন্যবাদ। আপনার বার্তা পরিবারের কাছে পৌঁছে দেওয়া হয়েছে।', blessingInvite: (c) => `${c}-এর স্মৃতিতে কিছু কথা বা ছোট ভিডিও, পরিবারের জন্য।` },
  as: { joyfullyYes: 'মই উপস্থিত থাকিম', thanksComing: 'ধন্যবাদ। 🙏', messagePlaceholder: 'পৰলোকগত আত্মাৰ চিৰশান্তি কামনা কৰিলোঁ।', blessingsTitle: 'শোকবাৰ্তা', withBlessings: 'আপোনাৰ প্ৰাৰ্থনাৰে', sendBlessing: 'বাৰ্তা পঠিয়াওক', thanksBlessing: 'ধন্যবাদ। আপোনাৰ বাৰ্তা পৰিয়াললৈ পঠিওৱা হৈছে।', blessingInvite: (c) => `${c}ৰ স্মৃতিত কেইষাৰমান কথা বা চুটি ভিডিঅ’, পৰিয়ালৰ বাবে।` },
  or: { joyfullyYes: 'ମୁଁ ଉପସ୍ଥିତ ରହିବି', thanksComing: 'ଧନ୍ୟବାଦ। 🙏', messagePlaceholder: 'ସ୍ୱର୍ଗତ ଆତ୍ମାର ସଦଗତି କାମନା କରୁଛି।', blessingsTitle: 'ଶୋକ ବାର୍ତ୍ତା', withBlessings: 'ଆପଣଙ୍କ ପ୍ରାର୍ଥନା ସହ', sendBlessing: 'ବାର୍ତ୍ତା ପଠାନ୍ତୁ', thanksBlessing: 'ଧନ୍ୟବାଦ। ଆପଣଙ୍କ ବାର୍ତ୍ତା ପରିବାର ପାଖରେ ପହଞ୍ଚାଇ ଦିଆଯାଇଛି।', blessingInvite: (c) => `${c}ଙ୍କ ସ୍ମୃତିରେ କିଛି କଥା ବା ଛୋଟ ଭିଡିଓ, ପରିବାର ପାଇଁ।` },
  ta: { joyfullyYes: 'நான் கலந்துகொள்வேன்', thanksComing: 'நன்றி. 🙏', messagePlaceholder: 'மறைந்த ஆன்மா சாந்தியடைய பிரார்த்திக்கிறோம்.', blessingsTitle: 'இரங்கல் செய்திகள்', withBlessings: 'உங்கள் பிரார்த்தனைகளுடன்', sendBlessing: 'செய்தி அனுப்புங்கள்', thanksBlessing: 'நன்றி. உங்கள் செய்தி குடும்பத்தினரிடம் சேர்க்கப்பட்டது.', blessingInvite: (c) => `${c} அவர்களின் நினைவாக சில வார்த்தைகள் அல்லது சிறு வீடியோ, குடும்பத்தினருக்கு.` },
  te: { joyfullyYes: 'నేను హాజరవుతాను', thanksComing: 'ధన్యవాదాలు. 🙏', messagePlaceholder: 'దివంగత ఆత్మకు శాంతి కలగాలని ప్రార్థిస్తున్నాము.', blessingsTitle: 'సంతాప సందేశాలు', withBlessings: 'మీ ప్రార్థనలతో', sendBlessing: 'సందేశం పంపండి', thanksBlessing: 'ధన్యవాదాలు. మీ సందేశం కుటుంబానికి చేరింది.', blessingInvite: (c) => `${c} గారి జ్ఞాపకంగా కొన్ని మాటలు లేదా చిన్న వీడియో, కుటుంబం కోసం.` },
  kn: { joyfullyYes: 'ನಾನು ಹಾಜರಾಗುತ್ತೇನೆ', thanksComing: 'ಧನ್ಯವಾದಗಳು. 🙏', messagePlaceholder: 'ಅಗಲಿದ ಆತ್ಮಕ್ಕೆ ಶಾಂತಿ ಸಿಗಲಿ.', blessingsTitle: 'ಸಂತಾಪ ಸಂದೇಶಗಳು', withBlessings: 'ನಿಮ್ಮ ಪ್ರಾರ್ಥನೆಗಳೊಂದಿಗೆ', sendBlessing: 'ಸಂದೇಶ ಕಳುಹಿಸಿ', thanksBlessing: 'ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಕುಟುಂಬಕ್ಕೆ ತಲುಪಿಸಲಾಗಿದೆ.', blessingInvite: (c) => `${c} ಅವರ ನೆನಪಿನಲ್ಲಿ ಕೆಲವು ಮಾತುಗಳು ಅಥವಾ ಸಣ್ಣ ವೀಡಿಯೊ, ಕುಟುಂಬಕ್ಕಾಗಿ.` },
  ml: { joyfullyYes: 'ഞാൻ പങ്കെടുക്കും', thanksComing: 'നന്ദി. 🙏', messagePlaceholder: 'വിട പറഞ്ഞ ആത്മാവിന് നിത്യശാന്തി നേരുന്നു.', blessingsTitle: 'അനുശോചന സന്ദേശങ്ങൾ', withBlessings: 'നിങ്ങളുടെ പ്രാർത്ഥനകളോടെ', sendBlessing: 'സന്ദേശം അയയ്ക്കൂ', thanksBlessing: 'നന്ദി. നിങ്ങളുടെ സന്ദേശം കുടുംബത്തെ അറിയിച്ചു.', blessingInvite: (c) => `${c} യുടെ ഓർമ്മയ്ക്കായി കുറച്ച് വാക്കുകൾ അല്ലെങ്കിൽ ഒരു ചെറു വീഡിയോ, കുടുംബത്തിനായി.` },
  ur: { joyfullyYes: 'میں شرکت کروں گا/گی', thanksComing: 'شکریہ۔ 🤲', messagePlaceholder: 'اللہ تعالیٰ مغفرت فرمائے۔', blessingsTitle: 'تعزیتی پیغامات', withBlessings: 'آپ کی دعاؤں کے ساتھ', sendBlessing: 'پیغام بھیجیں', thanksBlessing: 'شکریہ۔ آپ کا پیغام اہلِ خانہ تک پہنچا دیا گیا ہے۔', blessingInvite: (c) => `${c} کی یاد میں چند الفاظ یا مختصر ویڈیو، اہلِ خانہ کے لیے۔` },
};
