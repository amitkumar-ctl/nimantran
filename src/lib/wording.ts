/*
 * Wedding invitation wording in each Indian language, for the wording pages
 * (/wedding-invitation-wording/<language>). Every language gets a formal
 * card from the parents, a short warm version, a WhatsApp message and the
 * names of its usual functions, each with what it says in English. The
 * reply and welcome lines come from the invites' own wording (lib/i18n).
 *
 * `{date}` is replaced with the sample wedding date written in that language.
 */
import type { LangCode } from '@/lib/templates/languages';

export type WordingSample = { label: string; text: string; meaning: string };
export type LanguageWording = {
  lang: LangCode;
  /** Path segment: /wedding-invitation-wording/<slug>. */
  slug: string;
  name: string;
  /** What people call the card in that language, for the title: "lagna patrika". */
  cardName: string;
  intro: string;
  samples: WordingSample[];
  /** The usual functions: [in the language, in English]. */
  functions: [string, string][];
};

export const WORDING: LanguageWording[] = [
  {
    lang: 'bho', slug: 'bhojpuri', name: 'Bhojpuri', cardName: 'biyah card',
    intro: 'Bhojpuri cards often open with a blessing to Ganesh ji and invite the whole family in a warm, homely tone. Many families print the formal part in Hindi and add a Bhojpuri line for warmth; both work.',
    samples: [
      { label: 'From the parents', text: '॥ श्री गणेशाय नमः ॥\n\nशुभ बियाह\n\nश्रीमती एवं श्री रमेश सिंह\nअपना सुपुत्र अभिषेक\nआ खुशबू के शुभ बियाह के पावन अवसर पर\nरउआ सपरिवार सादर नेवतल बानी।\n\nतारीख: {date}\nजगह: ज्ञान भवन लॉन्स, पटना', meaning: 'Mrs & Mr Ramesh Singh invite you and your family to the wedding of their son Abhishek and Khushboo.' },
      { label: 'Short & warm', text: '॥ शुभ बियाह ॥\n\nदू गो दिल के पवित्र बंधन के गवाह बने खातिर\nरउआ सभे के पधारे के निहोरा बा।\n\nअभिषेक संग खुशबू', meaning: 'Please come and witness the sacred bond of two hearts: Abhishek with Khushboo.' },
      { label: 'WhatsApp message', text: 'प्रणाम 🙏\nअभिषेक आ खुशबू के बियाह ({date}, पटना) में रउआ सपरिवार सादर नेवतल बानी।\nसगरी कार्यक्रम आ जगह एह लिंक पर देखीं आ बताईं कि रउआ आवत बानी:\n[राउर इनवाइट लिंक]', meaning: 'You and your family are invited to Abhishek and Khushboo’s wedding. See every function and venue at this link, and tell us you’re coming.' },
    ],
    functions: [['तिलक', 'Tilak'], ['हल्दी', 'Haldi'], ['मटकोर', 'Matkor'], ['बारात', 'Baraat'], ['बियाह', 'Wedding']],
  },
  {
    lang: 'mr', slug: 'marathi', name: 'Marathi', cardName: 'lagna patrika',
    intro: 'A Marathi lagna patrika traditionally names the groom as “चि.” and the bride as “चि. सौ. कां.”, gives the muhurta, and ends with a humble request to bless the couple. “सहकुटुंब सहपरिवार” invites the whole family.',
    samples: [
      { label: 'From the parents', text: '॥ श्री गणेशाय नमः ॥\n\nशुभ विवाह\n\nश्री. व सौ. सुरेश देशमुख\nयांचे चिरंजीव चि. आदित्य\nयांचा शुभविवाह\nचि. सौ. कां. सायली\nहिच्याशी करण्याचे योजिले आहे.\n\nतरी या मंगलप्रसंगी आपण सहकुटुंब सहपरिवार उपस्थित राहून\nवधू-वरांना शुभाशीर्वाद द्यावेत, ही नम्र विनंती.\n\nमुहूर्त: {date}\nस्थळ: रॉयल लॉन्स, पुणे', meaning: 'Shri & Sau. Suresh Deshmukh have arranged the wedding of their son Aditya with Sayali, and humbly request you and your family to come and bless the couple.' },
      { label: 'Short & warm', text: '॥ शुभमंगल सावधान ॥\n\nआमच्या आयुष्यातील नव्या प्रवासाची सुरुवात\nआपल्या आशीर्वादाने व्हावी, म्हणून\nसहकुटुंब सहपरिवार आग्रहाचे निमंत्रण.\n\nआदित्य ♥ सायली', meaning: 'So that our new journey begins with your blessings, a warm invitation to you and your whole family.' },
      { label: 'WhatsApp message', text: 'नमस्कार 🙏\nआदित्य आणि सायली यांच्या शुभविवाहाचे ({date}, पुणे) सहकुटुंब सहपरिवार आग्रहाचे निमंत्रण.\nसर्व कार्यक्रम आणि ठिकाणे या लिंकवर पाहा आणि आपण येणार असल्याचे कळवा:\n[आपली निमंत्रण लिंक]', meaning: 'A warm invitation to Aditya and Sayali’s wedding for you and your family. See all functions and venues at this link and let us know you’re coming.' },
    ],
    functions: [['साखरपुडा', 'Engagement'], ['हळद', 'Haldi'], ['मेहंदी', 'Mehndi'], ['संगीत', 'Sangeet'], ['लग्न', 'Wedding'], ['स्वागत समारंभ', 'Reception']],
  },
  {
    lang: 'gu', slug: 'gujarati', name: 'Gujarati', cardName: 'kankotri',
    intro: 'A Gujarati kankotri opens with Ganesh ji, says the wedding “has been fixed” (નિરધાર્યા છે) and invites everyone “with heartfelt love” (ભાવભર્યું આમંત્રણ). Many families add Mandap Muhurat and Garba as separate functions.',
    samples: [
      { label: 'From the parents', text: '॥ શ્રી ગણેશાય નમઃ ॥\n\nશુભ લગ્ન\n\nશ્રીમતી તથા શ્રી મહેશભાઈ પટેલ\nના સુપુત્ર ચિ. યશ\nના શુભ લગ્ન\nચિ. ખુશી\nસાથે નિરધાર્યા છે.\n\nઆ શુભ પ્રસંગે આપ સૌને સહકુટુંબ પધારવા ભાવભર્યું આમંત્રણ છે.\n\nતારીખ: {date}\nસ્થળ: કોર્ટયાર્ડ લૉન્સ, અમદાવાદ', meaning: 'The wedding of Mrs & Mr Maheshbhai Patel’s son Yash with Khushi has been fixed. You and your family are lovingly invited.' },
      { label: 'Short & warm', text: '॥ શુભ લગ્ન ॥\n\nબે હૃદયના પવિત્ર બંધનના સાક્ષી બનવા\nઆપ સૌને સહકુટુંબ ભાવભર્યું આમંત્રણ.\n\nયશ ♥ ખુશી', meaning: 'To witness the sacred bond of two hearts, a heartfelt invitation to you and your family.' },
      { label: 'WhatsApp message', text: 'જય શ્રી કૃષ્ણ 🙏\nયશ અને ખુશીના શુભ લગ્ન ({date}, અમદાવાદ) પ્રસંગે આપ સૌને સહકુટુંબ ભાવભર્યું આમંત્રણ.\nબધા પ્રસંગો અને સ્થળ આ લિંક પર જુઓ અને જણાવો કે આપ પધારશો:\n[આપની આમંત્રણ લિંક]', meaning: 'A heartfelt invitation to Yash and Khushi’s wedding. See every function and venue at this link and let us know you’ll come.' },
    ],
    functions: [['ગણેશ સ્થાપના', 'Ganesh Sthapana'], ['મંડપ મુહૂર્ત', 'Mandap Muhurat'], ['પીઠી', 'Pithi (Haldi)'], ['મહેંદી', 'Mehndi'], ['ગરબા', 'Garba'], ['લગ્ન', 'Wedding']],
  },
  {
    lang: 'pa', slug: 'punjabi', name: 'Punjabi', cardName: 'viah da card',
    intro: 'Sikh wedding cards usually open with “ੴ ਸਤਿ ਨਾਮੁ” and name the Anand Karaj. “ਪਰਿਵਾਰ ਸਮੇਤ ਸਨਿਮਰ ਸੱਦਾ” is a respectful invitation to the whole family.',
    samples: [
      { label: 'From the parents', text: 'ੴ ਸਤਿ ਨਾਮੁ\n\nਸ਼ੁਭ ਵਿਆਹ\n\nਸ੍ਰੀਮਤੀ ਅਤੇ ਸ. ਹਰਜੀਤ ਸਿੰਘ\nਆਪਣੇ ਸਪੁੱਤਰ ਜਸਕਰਨ\nਅਤੇ ਹਰਲੀਨ ਦੇ ਅਨੰਦ ਕਾਰਜ ਦੇ ਸ਼ੁਭ ਮੌਕੇ ਤੇ\nਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਸਨਿਮਰ ਸੱਦਾ ਦਿੰਦੇ ਹਨ।\n\nਮਿਤੀ: {date}\nਸਥਾਨ: ਹਯਾਤ ਰੀਜੈਂਸੀ, ਅੰਮ੍ਰਿਤਸਰ', meaning: 'Mrs & S. Harjeet Singh respectfully invite you and your family to the Anand Karaj of their son Jaskaran and Harleen.' },
      { label: 'Short & warm', text: 'ਅਨੰਦ ਕਾਰਜ\n\nਦੋ ਦਿਲਾਂ ਦੇ ਪਵਿੱਤਰ ਮਿਲਾਪ ਦੀ ਖ਼ੁਸ਼ੀ ਵਿੱਚ\nਸ਼ਾਮਲ ਹੋਣ ਲਈ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ।\n\nਜਸਕਰਨ ♥ ਹਰਲੀਨ', meaning: 'A warm invitation to join the joy of two hearts’ sacred union.' },
      { label: 'WhatsApp message', text: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ 🙏\nਜਸਕਰਨ ਅਤੇ ਹਰਲੀਨ ਦੇ ਵਿਆਹ ({date}, ਅੰਮ੍ਰਿਤਸਰ) ਵਿੱਚ ਆਪ ਜੀ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਸਨਿਮਰ ਸੱਦਾ ਹੈ।\nਸਾਰੇ ਸਮਾਗਮ ਅਤੇ ਥਾਵਾਂ ਇਸ ਲਿੰਕ ਤੇ ਵੇਖੋ ਅਤੇ ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਆ ਰਹੇ ਹੋ:\n[ਤੁਹਾਡਾ ਸੱਦਾ ਲਿੰਕ]', meaning: 'You and your family are respectfully invited to Jaskaran and Harleen’s wedding. See all functions and places at this link and tell us you’re coming.' },
    ],
    functions: [['ਰੋਕਾ', 'Roka'], ['ਸ਼ਗਨ', 'Shagun'], ['ਮਹਿੰਦੀ', 'Mehndi'], ['ਜਾਗੋ', 'Jaggo'], ['ਅਨੰਦ ਕਾਰਜ', 'Anand Karaj'], ['ਰਿਸੈਪਸ਼ਨ', 'Reception']],
  },
  {
    lang: 'bn', slug: 'bengali', name: 'Bengali', cardName: 'biyer card',
    intro: 'Bengali cards traditionally open with “শ্রী শ্রী প্রজাপতয়ে নমঃ”, use the formal sadhu bhasha (“অনুষ্ঠিত হইবে”), call the groom “কল্যাণীয়” and the bride “কল্যাণীয়া”, and sign off with the hosts’ names after “বিনীত”.',
    samples: [
      { label: 'From the parents', text: 'শ্রী শ্রী প্রজাপতয়ে নমঃ\n\nশুভ বিবাহ\n\nআমাদের পুত্র কল্যাণীয় সৌরভের সহিত\nকল্যাণীয়া প্রিয়াঙ্কার শুভ বিবাহ অনুষ্ঠিত হইবে।\nএই শুভ অনুষ্ঠানে সপরিবারে আপনার উপস্থিতি একান্ত কাম্য।\n\nবিনীত\nশ্রী প্রবীর ও শ্রীমতী রুমা মুখার্জী\n\nতারিখ: {date}\nস্থান: আইটিসি রয়্যাল বেঙ্গল, কলকাতা', meaning: 'The wedding of our son Sourav with Priyanka will take place. Your presence with your family is warmly desired. — Prabir & Ruma Mukherjee' },
      { label: 'Short & warm', text: 'শুভ বিবাহ\n\nদুটি হৃদয়ের নতুন পথচলার সাক্ষী হতে\nসপরিবারে আপনাদের সাদর আমন্ত্রণ।\n\nসৌরভ ♥ প্রিয়াঙ্কা', meaning: 'A warm invitation to you and your family to witness two hearts begin a new journey.' },
      { label: 'WhatsApp message', text: 'নমস্কার 🙏\nসৌরভ ও প্রিয়াঙ্কার বিয়েতে ({date}, কলকাতা) সপরিবারে আপনাদের সাদর আমন্ত্রণ।\nসব অনুষ্ঠান ও ঠিকানা এই লিংকে দেখুন এবং জানান আপনি আসছেন কি না:\n[আপনার নিমন্ত্রণ লিংক]', meaning: 'A warm invitation to Sourav and Priyanka’s wedding. See every function and address at this link and let us know if you’re coming.' },
    ],
    functions: [['আশীর্বাদ', 'Ashirbad'], ['আইবুড়ো ভাত', 'Aiburo Bhaat'], ['গায়ে হলুদ', 'Gaye Holud'], ['বিয়ে', 'Wedding'], ['বৌভাত', 'Boubhat']],
  },
  {
    lang: 'as', slug: 'assamese', name: 'Assamese', cardName: 'biya nimantran',
    intro: 'Assamese cards keep a gentle, formal tone: the wedding “will take place” (অনুষ্ঠিত হ’ব) and the family is invited “with respect” (সাদৰ নিমন্ত্ৰণ), signed by the hosts as নিমন্ত্ৰক.',
    samples: [
      { label: 'From the parents', text: 'শুভ বিবাহ\n\nআমাৰ পুত্ৰ শ্ৰীমান ভাস্কৰৰ সৈতে\nকুমাৰী নীলাক্ষীৰ শুভ বিবাহ অনুষ্ঠিত হ’ব।\nএই শুভ অনুষ্ঠানলৈ আপোনাক সপৰিয়ালে সাদৰ নিমন্ত্ৰণ জনালোঁ।\n\nনিমন্ত্ৰক\nশ্ৰী দিলীপ আৰু শ্ৰীমতী মীনা বৰুৱা\n\nতাৰিখ: {date}\nস্থান: ৰেডিছন ব্লু, গুৱাহাটী', meaning: 'The wedding of our son Bhaskar with Nilakshi will take place. We respectfully invite you and your family. — Dilip & Meena Baruah' },
      { label: 'Short & warm', text: 'শুভ বিবাহ\n\nদুটি হৃদয়ৰ নতুন যাত্ৰাৰ সাক্ষী হ’বলৈ\nসপৰিয়ালে সাদৰ নিমন্ত্ৰণ।\n\nভাস্কৰ ♥ নীলাক্ষী', meaning: 'A respectful invitation to you and your family to witness two hearts’ new journey.' },
      { label: 'WhatsApp message', text: 'নমস্কাৰ 🙏\nভাস্কৰ আৰু নীলাক্ষীৰ বিয়ালৈ ({date}, গুৱাহাটী) আপোনাক সপৰিয়ালে সাদৰ নিমন্ত্ৰণ।\nসকলো অনুষ্ঠান আৰু স্থান এই লিংকত চাওক আৰু আপুনি আহিব নে নাই জনাওক:\n[আপোনাৰ নিমন্ত্ৰণ লিংক]', meaning: 'A respectful invitation to Bhaskar and Nilakshi’s wedding. See all functions and venues at this link and tell us if you’ll come.' },
    ],
    functions: [['জোৰোণ', 'Juroon'], ['পানী তোলা', 'Pani Tola'], ['বিয়া', 'Wedding'], ['ৰিচেপশ্যন', 'Reception']],
  },
  {
    lang: 'or', slug: 'odia', name: 'Odia', cardName: 'bibaha nimantrana',
    intro: 'Odia cards often begin with “ଶ୍ରୀ ଜଗନ୍ନାଥ ସହାୟ” and invite the family “ସପରିବାର ସାଦର ନିମନ୍ତ୍ରଣ”, with the hosts signing as ନିମନ୍ତ୍ରଣକାରୀ.',
    samples: [
      { label: 'From the parents', text: 'ଶ୍ରୀ ଜଗନ୍ନାଥ ସହାୟ\n\nଶୁଭ ବିବାହ\n\nଆମ ପୁତ୍ର ଶ୍ରୀମାନ ଆଶୁତୋଷଙ୍କ ସହିତ\nକୁମାରୀ ଶ୍ରଦ୍ଧାଙ୍କ ଶୁଭ ବିବାହ ଅନୁଷ୍ଠିତ ହେବ।\nଏହି ଶୁଭ ଅବସରରେ ଆପଣଙ୍କୁ ସପରିବାର ସାଦର ନିମନ୍ତ୍ରଣ।\n\nନିମନ୍ତ୍ରଣକାରୀ\nଶ୍ରୀ ପ୍ରଦୀପ ଓ ଶ୍ରୀମତୀ ସୁଜାତା ମହାପାତ୍ର\n\nତାରିଖ: {date}\nସ୍ଥାନ: ମେଫେୟାର ଲାଗୁନ, ଭୁବନେଶ୍ୱର', meaning: 'The wedding of our son Ashutosh with Sradha will take place. On this happy occasion you and your family are warmly invited. — Pradeep & Sujata Mohapatra' },
      { label: 'Short & warm', text: 'ଶୁଭ ବିବାହ\n\nଦୁଇଟି ହୃଦୟର ନୂଆ ଯାତ୍ରାର ସାକ୍ଷୀ ହେବା ପାଇଁ\nସପରିବାର ସାଦର ନିମନ୍ତ୍ରଣ।\n\nଆଶୁତୋଷ ♥ ଶ୍ରଦ୍ଧା', meaning: 'A warm invitation to you and your family to witness two hearts’ new journey.' },
      { label: 'WhatsApp message', text: 'ନମସ୍କାର 🙏\nଆଶୁତୋଷ ଓ ଶ୍ରଦ୍ଧାଙ୍କ ବିବାହରେ ({date}, ଭୁବନେଶ୍ୱର) ଆପଣଙ୍କୁ ସପରିବାର ସାଦର ନିମନ୍ତ୍ରଣ।\nସମସ୍ତ କାର୍ଯ୍ୟକ୍ରମ ଓ ସ୍ଥାନ ଏହି ଲିଙ୍କରେ ଦେଖନ୍ତୁ ଓ ଜଣାନ୍ତୁ ଆପଣ ଆସୁଛନ୍ତି କି ନାହିଁ:\n[ଆପଣଙ୍କ ନିମନ୍ତ୍ରଣ ଲିଙ୍କ]', meaning: 'A warm invitation to Ashutosh and Sradha’s wedding. See all functions and venues at this link and tell us if you’re coming.' },
    ],
    functions: [['ନିର୍ବନ୍ଧ', 'Nirbandha (engagement)'], ['ହଳଦୀ', 'Haldi'], ['ମେହେନ୍ଦି', 'Mehndi'], ['ବାହାଘର', 'Wedding'], ['ରିସେପସନ', 'Reception']],
  },
  {
    lang: 'ta', slug: 'tamil', name: 'Tamil', cardName: 'thirumana pathirikai',
    intro: 'A Tamil thirumana pathirikai names the auspicious day (“நிகழும் மங்களகரமான … அன்று”), calls the groom “செல்வன்” and the bride “செல்வி”, and asks guests to come with their family and bless the couple.',
    samples: [
      { label: 'From the parents', text: 'சுப முகூர்த்தம்\n\nதிருமண அழைப்பிதழ்\n\nநிகழும் மங்களகரமான {date} அன்று\nதிரு. ரமேஷ் – திருமதி. கீதா தம்பதியரின் மகன்\nசெல்வன் அர்ஜுன் அவர்களுக்கும்\nசெல்வி லட்சுமி அவர்களுக்கும்\nதிருமணம் நடைபெற இருப்பதால்\nதாங்கள் குடும்பத்துடன் வருகை தந்து\nமணமக்களை வாழ்த்த அன்புடன் அழைக்கிறோம்.\n\nஇடம்: ஸ்ரீ கல்யாண மண்டபம், சென்னை', meaning: 'On this auspicious day, the wedding of Ramesh and Geetha’s son Arjun with Lakshmi takes place. We lovingly invite you and your family to come and bless the couple.' },
      { label: 'Short & warm', text: 'சுப முகூர்த்தம்\n\nஎங்கள் வாழ்வின் புதிய பயணத்தின் தொடக்கத்தில்\nஉங்கள் ஆசீர்வாதம் வேண்டி\nதங்களை குடும்பத்துடன் அன்புடன் அழைக்கிறோம்.\n\nஅர்ஜுன் ♥ லட்சுமி', meaning: 'Seeking your blessings as our new journey begins, we lovingly invite you and your family.' },
      { label: 'WhatsApp message', text: 'வணக்கம் 🙏\nஅர்ஜுன் – லட்சுமி திருமணத்திற்கு ({date}, சென்னை) தங்களை குடும்பத்துடன் அன்புடன் அழைக்கிறோம்.\nஎல்லா நிகழ்ச்சிகளையும் இடங்களையும் இந்த இணைப்பில் பார்த்து, நீங்கள் வருவதைத் தெரிவியுங்கள்:\n[உங்கள் அழைப்பிதழ் இணைப்பு]', meaning: 'We lovingly invite you and your family to Arjun and Lakshmi’s wedding. See all functions and venues at this link and let us know you’re coming.' },
    ],
    functions: [['நிச்சயதார்த்தம்', 'Engagement'], ['மெஹந்தி', 'Mehndi'], ['சங்கீத்', 'Sangeet'], ['முகூர்த்தம்', 'Muhurtham (wedding)'], ['வரவேற்பு', 'Reception']],
  },
  {
    lang: 'te', slug: 'telugu', name: 'Telugu', cardName: 'pelli patrika',
    intro: 'A Telugu pelli patrika (shubhalekha) opens with “శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు”, calls the groom “చి.” and the bride “చి. ల. సౌ.”, and invites guests “సకుటుంబ సపరివార సమేతంగా” to bless the couple.',
    samples: [
      { label: 'From the parents', text: 'శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు\n\nశుభ వివాహ ఆహ్వానం\n\nశ్రీ రవి – శ్రీమతి పద్మ దంపతుల కుమారుడు\nచి. సాయి కి\nచి. ల. సౌ. కీర్తి తో\n{date} న వివాహం జరుగుటకు నిశ్చయించడమైనది.\nఈ శుభ కార్యానికి మీరు సకుటుంబ సపరివార సమేతంగా విచ్చేసి\nవధూవరులను ఆశీర్వదించవలసిందిగా కోరుతున్నాము.\n\nవేదిక: ఎన్ కన్వెన్షన్, హైదరాబాద్', meaning: 'The wedding of Ravi and Padma’s son Sai with Keerthi has been fixed. We request you to come with your whole family and bless the couple.' },
      { label: 'Short & warm', text: 'శుభ వివాహం\n\nమా జీవితంలో కొత్త ప్రయాణానికి\nమీ ఆశీస్సులు కోరుతూ\nసకుటుంబ సపరివార సమేతంగా ఆహ్వానిస్తున్నాము.\n\nసాయి ♥ కీర్తి', meaning: 'Seeking your blessings for our new journey, we invite you with your whole family.' },
      { label: 'WhatsApp message', text: 'నమస్కారం 🙏\nసాయి – కీర్తి వివాహానికి ({date}, హైదరాబాద్) మిమ్మల్ని సకుటుంబంగా ఆహ్వానిస్తున్నాము.\nఅన్ని కార్యక్రమాలు, వేదికలు ఈ లింక్‌లో చూసి, మీరు వస్తున్నారో లేదో తెలియజేయండి:\n[మీ ఆహ్వాన లింక్]', meaning: 'We invite you and your family to Sai and Keerthi’s wedding. See all functions and venues at this link and let us know if you’re coming.' },
    ],
    functions: [['నిశ్చితార్థం', 'Engagement'], ['పెళ్లికూతురు వేడుక', 'Pellikuthuru'], ['మెహందీ', 'Mehndi'], ['సంగీత్', 'Sangeet'], ['వివాహం', 'Wedding'], ['రిసెప్షన్', 'Reception']],
  },
  {
    lang: 'kn', slug: 'kannada', name: 'Kannada', cardName: 'maduve amantrana patrike',
    intro: 'Kannada cards open with Ganesh ji or “ಶುಭ ವಿವಾಹ”, name the muhurtha, and request guests to come “ಸಕುಟುಂಬ ಸಮೇತರಾಗಿ” and bless the couple.',
    samples: [
      { label: 'From the parents', text: '॥ ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ॥\n\nಶುಭ ವಿವಾಹ\n\nಶ್ರೀ ಮಂಜುನಾಥ್ ಮತ್ತು ಶ್ರೀಮತಿ ಸುಮಾ ಅವರ ಪುತ್ರ\nಚಿ. ಪ್ರಜ್ವಲ್\nಮತ್ತು\nಚಿ. ಸೌ. ಅನನ್ಯ\nಅವರ ವಿವಾಹವು {date} ರಂದು ನಡೆಯಲಿದೆ.\nಈ ಶುಭ ಸಂದರ್ಭದಲ್ಲಿ ತಾವು ಸಕುಟುಂಬ ಸಮೇತರಾಗಿ ಆಗಮಿಸಿ\nವಧೂವರರನ್ನು ಆಶೀರ್ವದಿಸಬೇಕಾಗಿ ವಿನಂತಿ.\n\nಸ್ಥಳ: ಪ್ಯಾಲೇಸ್ ಗ್ರೌಂಡ್ಸ್, ಬೆಂಗಳೂರು', meaning: 'The wedding of Manjunath and Suma’s son Prajwal and Ananya takes place on this day. We request you to come with your family and bless the couple.' },
      { label: 'Short & warm', text: 'ಶುಭ ವಿವಾಹ\n\nನಮ್ಮ ಬದುಕಿನ ಹೊಸ ಪಯಣದ ಆರಂಭಕ್ಕೆ\nನಿಮ್ಮ ಆಶೀರ್ವಾದ ಬೇಕು.\nತಮಗೆ ಸಕುಟುಂಬ ಸಮೇತ ಆದರದ ಆಹ್ವಾನ.\n\nಪ್ರಜ್ವಲ್ ♥ ಅನನ್ಯ', meaning: 'We need your blessings as our new journey begins. A respectful invitation to you and your family.' },
      { label: 'WhatsApp message', text: 'ನಮಸ್ಕಾರ 🙏\nಪ್ರಜ್ವಲ್ ಮತ್ತು ಅನನ್ಯ ಅವರ ವಿವಾಹಕ್ಕೆ ({date}, ಬೆಂಗಳೂರು) ತಮಗೆ ಸಕುಟುಂಬ ಸಮೇತ ಆದರದ ಆಹ್ವಾನ.\nಎಲ್ಲ ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಸ್ಥಳಗಳನ್ನು ಈ ಲಿಂಕ್‌ನಲ್ಲಿ ನೋಡಿ, ನೀವು ಬರುತ್ತೀರಾ ಎಂದು ತಿಳಿಸಿ:\n[ನಿಮ್ಮ ಆಹ್ವಾನ ಲಿಂಕ್]', meaning: 'A respectful invitation to Prajwal and Ananya’s wedding. See all functions and venues at this link and tell us if you’re coming.' },
    ],
    functions: [['ನಿಶ್ಚಿತಾರ್ಥ', 'Engagement'], ['ಅರಿಶಿನ ಶಾಸ್ತ್ರ', 'Haldi'], ['ಮೆಹಂದಿ', 'Mehndi'], ['ಮುಹೂರ್ತ', 'Muhurtha (wedding)'], ['ಆರತಕ್ಷತೆ', 'Reception']],
  },
  {
    lang: 'ml', slug: 'malayalam', name: 'Malayalam', cardName: 'kalyana kshanakathu',
    intro: 'Malayalam cards usually say the parents are “happy to share” that the wedding has been fixed (“തീരുമാനിച്ചിരിക്കുന്ന വിവരം സന്തോഷപൂർവ്വം അറിയിക്കുന്നു”) and lovingly ask guests to come with their family.',
    samples: [
      { label: 'From the parents', text: 'ശുഭവിവാഹം\n\nവിവാഹ ക്ഷണം\n\nശ്രീ. സുരേഷ് – ശ്രീമതി. ലത ദമ്പതികളുടെ മകൻ\nവിഷ്ണുവും\nഗൗരിയും തമ്മിലുള്ള വിവാഹം\n{date} ന് നടത്തുവാൻ തീരുമാനിച്ചിരിക്കുന്ന വിവരം\nസന്തോഷപൂർവ്വം അറിയിക്കുന്നു.\nഈ ശുഭമുഹൂർത്തത്തിൽ കുടുംബസമേതം പങ്കെടുത്ത്\nവധൂവരന്മാരെ അനുഗ്രഹിക്കണമെന്ന് സ്നേഹപൂർവ്വം അഭ്യർത്ഥിക്കുന്നു.\n\nവേദി: ബോൾഗാട്ടി പാലസ്, കൊച്ചി', meaning: 'We are happy to share that the wedding of Suresh and Latha’s son Vishnu and Gauri has been fixed. We lovingly request you to come with your family and bless the couple.' },
      { label: 'Short & warm', text: 'ശുഭവിവാഹം\n\nഞങ്ങളുടെ ജീവിതത്തിലെ പുതിയ യാത്രയുടെ തുടക്കത്തിൽ\nനിങ്ങളുടെ അനുഗ്രഹം വേണം.\nകുടുംബസമേതം സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു.\n\nവിഷ്ണു ♥ ഗൗരി', meaning: 'We need your blessings as our new journey begins. We lovingly invite you with your family.' },
      { label: 'WhatsApp message', text: 'നമസ്കാരം 🙏\nവിഷ്ണുവിന്റെയും ഗൗരിയുടെയും വിവാഹത്തിന് ({date}, കൊച്ചി) കുടുംബസമേതം സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു.\nഎല്ലാ ചടങ്ങുകളും സ്ഥലങ്ങളും ഈ ലിങ്കിൽ കണ്ട്, നിങ്ങൾ വരുമോ എന്ന് അറിയിക്കുക:\n[നിങ്ങളുടെ ക്ഷണ ലിങ്ക്]', meaning: 'We lovingly invite you and your family to Vishnu and Gauri’s wedding. See all functions and venues at this link and let us know if you’ll come.' },
    ],
    functions: [['വിവാഹനിശ്ചയം', 'Engagement'], ['മൈലാഞ്ചി', 'Mehndi'], ['ഹൽദി', 'Haldi'], ['താലികെട്ട്', 'Thalikettu (wedding)'], ['റിസപ്ഷൻ', 'Reception']],
  },
  {
    lang: 'ur', slug: 'urdu', name: 'Urdu', cardName: 'shaadi card',
    intro: 'Urdu wedding cards open with “بسم اللہ”, say the nikah “has been fixed” (طے پایا ہے) and request guests to attend “مع اہل و عیال” and bless the couple with their duas.',
    samples: [
      { label: 'From the parents', text: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ\n\nدعوتِ نکاح\n\nجناب سلیم احمد صاحب\nاپنے صاحبزادے عزیزم ارمان\nکا نکاح عزیزہ زویا کے ساتھ طے پایا ہے۔\n\nآپ سے گزارش ہے کہ اس پُرمسرت موقع پر\nمع اہل و عیال شرکت فرما کر\nدولہا دلہن کو اپنی دعاؤں سے نوازیں۔\n\nتاریخ: {date}\nمقام: تاج فلک نما، حیدرآباد', meaning: 'The nikah of Janab Saleem Ahmed’s son Arman with Zoya has been fixed. Please attend with your family and bless the couple with your duas.' },
      { label: 'Short & warm', text: 'نکاح مبارک\n\nدو دلوں کے نئے سفر کی شروعات پر\nآپ کی دعاؤں کے طلبگار ہیں۔\nآپ کی شرکت باعثِ مسرت ہوگی۔\n\nارمان ♥ زویا', meaning: 'As two hearts begin a new journey, we seek your duas. Your presence will bring us joy.' },
      { label: 'WhatsApp message', text: 'السلام علیکم\nارمان اور زویا کے نکاح ({date}، حیدرآباد) میں آپ کو مع اہل و عیال شرکت کی دعوت ہے۔\nتمام تقریبات اور مقامات اس لنک پر دیکھیں اور بتائیں کہ آپ تشریف لا رہے ہیں:\n[آپ کا دعوت نامہ لنک]', meaning: 'You and your family are invited to Arman and Zoya’s nikah. See all functions and venues at this link and let us know you’re coming.' },
    ],
    functions: [['مایوں', 'Mayun'], ['مہندی', 'Mehndi'], ['نکاح', 'Nikah'], ['رخصتی', 'Rukhsati'], ['ولیمہ', 'Walima']],
  },
];

export const wordingBySlug = (slug: string) => WORDING.find((w) => w.slug === slug);
