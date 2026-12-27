/*
 * The words on each feature's own page (see components/features/FeaturePage).
 * Written for the searches couples make ("wedding video invitation", "shagun
 * register"…), and kept to what the feature really does.
 */

export type FeatureSlug = 'video-invitation' | 'animated-wedding-invitation' | 'shagun-register' | 'wedding-blessings' | 'engagement-invitation' | 'griha-pravesh-invitation' | 'birthday-invitation' | 'godh-bharai-invitation' | 'naamkaran-invitation';

type Feature = {
  /** Short name, for links and breadcrumbs. */
  name: string;
  title: string; description: string;
  h1: string; lede: string; cta: string;
  steps: { title: string; text: string }[];
  getTitle: string; points: string[];
  faq: { q: string; a: string }[];
  closing: string;
};

export const FEATURES: Record<FeatureSlug, Feature> = {
  'video-invitation': {
    name: 'Video invitation',
    title: 'Wedding Video Invitation for WhatsApp, in Minutes',
    description: 'Make a wedding video invitation for WhatsApp from your own invite design: your photos and song, every function with its date and venue, in 14 Indian languages. Ready in about a minute.',
    h1: 'Wedding video invitation for WhatsApp',
    lede: 'A short film made from your own invite design: a diya lights, your names write themselves in gold, your photos arrive, and every function gets its own moment, with its date, time and venue. Ready to send in about a minute.',
    cta: 'Make your video invite',
    steps: [
      { title: 'Make your invite', text: 'Pick a design and add your functions, dates and venues, in the language your family reads.' },
      { title: 'Add photos and a song', text: 'Add your photos, pick a song from your phone and choose the part to use. It loops through the video.' },
      { title: 'Make it and send it', text: 'The video is made in your browser in about a minute. Send it on WhatsApp with your invite link, so guests can reply.' },
    ],
    getTitle: 'What’s in your video',
    points: [
      'It opens with your own invite design, so the video and the invite match',
      'A moment for each function: a turmeric splash for haldi, henna drawing itself, seven pheras, fireworks for the reception',
      'Your photos in gold rings as your names are written; without photos, your names are written larger',
      'Your song, the part you choose, looping to the end',
      'Names, dates and venues spelt exactly as you typed them, in 14 Indian languages',
      'A 9:16 MP4 for WhatsApp Status, chats and Instagram, from 24 seconds to a minute',
    ],
    faq: [
      { q: 'How long is the video?', a: 'About 24 seconds for one or two functions, a few seconds more for each extra function, and never more than a minute, so it fits WhatsApp Status.' },
      { q: 'Can I use my own song?', a: 'Yes. Pick a song from your phone and choose which part to use (5 to 24 seconds). It loops through the video and fades at the end.' },
      { q: 'Which languages does it support?', a: 'All 14 invite languages, including Hindi, Bhojpuri, Marathi, Gujarati, Punjabi, Bengali, Assamese, Odia, Tamil, Telugu, Kannada, Malayalam, Urdu and English. The text is drawn from your invite, so nothing is misspelt.' },
      { q: 'What if I change a date or venue?', a: 'Edit your invite and make the video again. It takes about a minute, and your invite link stays the same.' },
      { q: 'Do my guests need an app?', a: 'No. They watch the video in WhatsApp and open your invite link in their phone’s browser.' },
    ],
    closing: 'Your invite, as a film, in about a minute.',
  },
  'animated-wedding-invitation': {
    name: 'Animated invitation',
    title: 'Animated Wedding Invitation That Opens Like an Envelope',
    description: 'An animated wedding invitation website: guests open a sealed envelope with their family’s name, the wax seal cracks and your names write themselves. 5,900+ designs, 14 languages, RSVP and maps.',
    h1: 'An animated wedding invitation that opens like an envelope',
    lede: 'Each family gets a sealed envelope with their own name on it. When they tap the wax seal, it cracks, the card rises, your names write themselves in gold and petals fall as your invite appears.',
    cta: 'Make your animated invite',
    steps: [
      { title: 'Choose a design', text: 'Pick from thousands of designs. Many move on their own: mirror work that glints, chinar leaves that drift, brocade that weaves itself.' },
      { title: 'Add your family list', text: 'Make a card for each family. Their name goes on the envelope and on their personal link.' },
      { title: 'Share on WhatsApp', text: 'Guests open the envelope in their phone’s browser, no app needed, and can reply right away.' },
    ],
    getTitle: 'What guests see',
    points: [
      'A sealed envelope in your design’s colours, with their family’s name on it',
      'A wax seal pressed with your initials, which cracks in two when they tap it',
      'The card rises and your names write themselves in gold',
      'Falling petals as your invite appears',
      'No music starting by surprise: guests can play your song with one tap if you add one',
      'Every function with its time and a map, replies in a tap, and shagun by UPI',
    ],
    faq: [
      { q: 'Does music play automatically?', a: 'No. Nothing plays by surprise. If you add a song, guests see a small music button and can play it if they like.' },
      { q: 'Does it work on every phone?', a: 'Yes. It opens in any modern phone browser from a WhatsApp link, with no app to install. Phones set to reduce motion get the invite without the animation.' },
      { q: 'Can I turn the animation off?', a: 'Yes. In the editor, under Animation & music, you can switch it off and guests go straight to your invite.' },
      { q: 'Can each family see their own name?', a: 'Yes. Make a family card for each family and send them their personal link. Their name appears on the envelope and on the invite.' },
    ],
    closing: 'Give every family an invite they’ll open twice.',
  },
  'shagun-register': {
    name: 'Shagun register',
    title: 'Shagun Register: UPI Shagun, Envelopes and Gifts in One Place',
    description: 'Keep track of wedding shagun: UPI shagun guests send, cash envelopes and gifts, in one register with each family’s name. Family helpers can add envelopes at the gift table. Print it or download it for Excel.',
    h1: 'Shagun register: every shagun and gift in one place',
    lede: 'UPI shagun guests send from your invite, the envelopes handed over at the wedding and every gift, all in one register with each family’s name, so you know exactly who to thank.',
    cta: 'Start your shagun register',
    steps: [
      { title: 'Add your UPI ID', text: 'Guests see it on your invite. They can copy it or scan its QR code and send shagun straight to your account.' },
      { title: 'Guests tell you', text: 'After paying, a guest taps “I’ve sent shagun”, and it appears in your register with their name and amount, for you to check against your bank app.' },
      { title: 'Add envelopes and gifts', text: 'Record cash envelopes and gifts yourself, or give a cousin at the gift table a helper link to add them from their phone.' },
    ],
    getTitle: 'What you get',
    points: [
      'UPI shagun, cash envelopes and gifts in one list, with each family’s name',
      'Money goes straight to your UPI: Nimantran never touches it',
      'A tick for each shagun you’ve confirmed in your bank app',
      'A helper link for family at the gift table, with no login',
      'The total at a glance, alongside your guest replies',
      'Print it, or download it for Excel to plan your thank-yous',
    ],
    faq: [
      { q: 'Does Nimantran handle the money?', a: 'No. Guests pay straight to your own UPI ID. We never see or hold the money; the register only records what was given.' },
      { q: 'How do I know a UPI shagun really arrived?', a: 'Each report shows “to check” until you confirm it against your bank app and mark it received.' },
      { q: 'Can family help at the wedding?', a: 'Yes. Share a helper link with someone at the gift table. They can add envelopes and gifts from their phone without logging in, and you can turn the link off anytime.' },
      { q: 'Who can see the register?', a: 'Only you, and anyone you give a helper link to. Guests never see who gave what.' },
    ],
    closing: 'Know who gave what, and thank everyone properly.',
  },
  'wedding-blessings': {
    name: 'Wedding blessings',
    title: 'Wedding Blessings: Voice and Video Wishes from Every Guest',
    description: 'Collect voice and video blessings from your wedding guests, right from your invite. Each comes with their name, stays private to you, and is kept in your blessings book to play and save.',
    h1: 'Voice and video blessings from every guest',
    lede: 'Your guests record a blessing right from your invite, by voice or on video, up to a minute each. They come to you with their names and stay in your blessings book, to play together and keep.',
    cta: 'Collect your blessings',
    steps: [
      { title: 'Share your invite', text: 'Blessings are on by default: guests find a button on your invite to send one.' },
      { title: 'Guests record', text: 'They record their voice or a video on their phone, up to a minute, and send it with their name.' },
      { title: 'Keep them forever', text: 'Every blessing lands in your blessings book. Play them one after another, save any to your phone, and show your favourites on the invite.' },
    ],
    getTitle: 'Your blessings book',
    points: [
      'Voice and video blessings, each with the guest’s name',
      'Private to you unless you choose to show one on your invite',
      'Play them all, one after another, like a film of wishes',
      'Save any blessing to your phone to keep',
      'Perfect for grandparents and relatives who can’t travel',
      'No app for guests: they record in their phone’s browser',
    ],
    faq: [
      { q: 'Who can see the blessings?', a: 'Only you. A blessing appears on your invite only if you choose to show it there.' },
      { q: 'How long can a blessing be?', a: 'Up to about a minute, by voice or on video.' },
      { q: 'Can I keep them after the wedding?', a: 'Yes. Save any blessing to your phone from your blessings book.' },
      { q: 'Can I switch blessings off?', a: 'Yes. Turn them off in the editor and the button disappears from your invite.' },
    ],
    closing: 'Keep every wish, in the voices you love.',
  },
  'engagement-invitation': {
    name: 'Engagement invitation',
    title: 'Engagement, Roka & Sagai Invitation Online, in 14 Languages',
    description: 'Make an online engagement invitation for your Roka, Sagai, Mangni, Nischayathartham or Sakharpuda, in 14 Indian languages. A sealed envelope with rings, a video for WhatsApp, RSVP and maps. Later it becomes your wedding invite.',
    h1: 'Engagement, Roka and Sagai invitations',
    lede: 'An invitation for your engagement, called what your family calls it: Roka, Sagai, Mangni, Sakharpuda, Nischayathartham, Ashirbad or Ring ceremony. Each family gets a sealed envelope pressed with a pair of rings, and after the engagement the same invite, with the same link, becomes your wedding invite.',
    cta: 'Make your engagement invite',
    steps: [
      { title: 'Choose Engagement', text: 'Start your invite, choose Engagement, then your tradition and the language your family reads.' },
      { title: 'Pick what you call it', text: 'Roka, Sagai, Mangni, Tilak, Chunni chadhai, Gol dhana and more. The name goes on top of the invite and on the ceremony.' },
      { title: 'Send it on WhatsApp', text: 'Make a card for each family and share their links, or make a short video for WhatsApp Status. Guests reply on the invite.' },
    ],
    getTitle: 'What you get',
    points: [
      'The ceremony and an optional lunch or dinner, each with its time and venue; add more if you like',
      'Wording in 14 Indian languages, with the name your community uses',
      'A wax seal pressed with rings on every family’s envelope',
      'A video for WhatsApp where two gold rings meet in a burst of light',
      'Replies, guest counts and a map to the venue',
      'After the engagement, one tap turns it into your wedding invite: the link and family cards stay',
    ],
    faq: [
      { q: 'Is it the same as a wedding invite?', a: 'It uses the same designs, but the words are for an engagement: the top line, the countdown, the share message and what guests see when they open it.' },
      { q: 'Can I call it Roka or Sagai instead of engagement?', a: 'Yes. You choose the name your family uses, in your language. In the editor you can change the top line and the function names to any words you like.' },
      { q: 'What happens after the engagement?', a: 'On your invite’s page, choose “Turn into wedding invite” and pick the wedding date. The invite gets the wedding functions for your tradition to edit, and keeps its link, family cards, shagun register and blessings. Replies start fresh, so guests answer again for the wedding.' },
      { q: 'Does it cost the same as a wedding invite?', a: 'Yes. Engagement invites have the same plan and price as wedding invites, and any offer on wedding invites applies to them too.' },
    ],
    closing: 'Start with the engagement. Keep it for the wedding.',
  },
  'griha-pravesh-invitation': {
    name: 'Griha Pravesh invitation',
    title: 'Griha Pravesh Invitation Online, in 14 Indian Languages',
    description: 'Make a griha pravesh (housewarming) invitation online: designs made for a new home, wording in 14 Indian languages, the puja and lunch times, a map to your new address, replies and a video for WhatsApp.',
    h1: 'Griha Pravesh invitations',
    lede: 'An invitation for your new home, called what your family calls it: Griha Pravesh, Vastu Shanti, Gruhapravesh, Pudhumanai Puguvizha, Gruhapravesam or Paalukaachal. Designs drawn for a housewarming, with a map so guests find the new address.',
    cta: 'Make your griha pravesh invite',
    steps: [
      { title: 'Choose Griha Pravesh', text: 'Start your invite, choose Griha Pravesh, then your tradition and the language your family reads.' },
      { title: 'Pick what you call it', text: 'Griha Pravesh, Vastu Shanti, Satyanarayan Katha, Paal Kaaichal and more. The name goes on top of the invite and on the puja.' },
      { title: 'Add the new address', text: 'Add your new home’s address and a map pin, then share the invite on WhatsApp. Guests reply on the invite.' },
    ],
    getTitle: 'What you get',
    points: [
      'Three looks drawn for a new home: a doorway with a toran, a brass kalash on a lotus, and a courtyard rangoli that draws itself',
      'The puja and the lunch, each with its time; add a havan, a katha or a dinner if you like',
      'Wording in 14 Indian languages, with the name your family uses',
      'A map to your new home, so nobody gets lost on the way',
      'A kalash pressed into the wax seal on every family’s envelope',
      'A video for WhatsApp where the doorway glows and a row of diyas lights up',
    ],
    faq: [
      { q: 'Can I call it Vastu Shanti or Housewarming instead?', a: 'Yes. You choose the name your family uses, in your language. In the editor you can change the top line and the function names to any words you like.' },
      { q: 'Can guests find our new home?', a: 'Add the address and a Google Maps link for each function. Guests get a Map button that opens directions on their phone.' },
      { q: 'Can I add a katha, havan or dinner?', a: 'Yes. Your invite starts with the puja and a lunch; add as many functions as you like, each with its own time.' },
      { q: 'Does it cost the same as a wedding invite?', a: 'Yes. Griha Pravesh invites have the same plan and price as wedding invites, and any offer on wedding invites applies to them too.' },
    ],
    closing: 'Welcome everyone to your new home.',
  },
  'birthday-invitation': {
    name: 'Birthday invitation',
    title: 'Birthday Invitation Online: 1st Birthday to 75th, in 14 Languages',
    description: 'Make a birthday invitation online: balloons for a first birthday, a cake for any age, or gold for a 60th Shashtipoorthi or 75th Amrit Mahotsav. Wording in 14 Indian languages, replies, a map and a video for WhatsApp.',
    h1: 'Birthday invitations',
    lede: 'An invitation for a birthday at any age: a first birthday with balloons, a cake with flickering candles, or the age in gold for a 60th Shashtipoorthi, a 75th Amrit Mahotsav or an 80th. In the language your family reads, with replies and a map.',
    cta: 'Make your birthday invite',
    steps: [
      { title: 'Choose Birthday', text: 'Start your invite, choose Birthday, then your tradition and the language your family reads.' },
      { title: 'Pick what you call it', text: 'Birthday, First birthday, Shashtipoorthi, Manivizha, Amrit Mahotsav and more. Add the age they’re turning, and it’s drawn big on the invite.' },
      { title: 'Send it on WhatsApp', text: 'Make a card for each family and share their links, or make a short video for WhatsApp Status. Guests reply on the invite.' },
    ],
    getTitle: 'What you get',
    points: [
      'Three looks drawn for birthdays: balloons and bunting, a three-tier cake, and the age in gold inside a marigold garland',
      'The age they’re turning, drawn as a foil balloon, a flag on the cake or tall gold numerals',
      'The party and a dinner, each with its time; add a puja or a lunch if you like',
      'Wording in 14 Indian languages, with the name your family uses',
      'A cake pressed into the wax seal on every family’s envelope',
      'A video for WhatsApp where the candles glow and confetti bursts',
    ],
    faq: [
      { q: 'Can I make an invite for a 60th or 75th birthday?', a: 'Yes. Choose Shashtipoorthi, Manivizha, Amrit Mahotsav or Sathabhishekam, add the age, and pick the gold Swarna look, made for milestone birthdays.' },
      { q: 'Is the age shown on the invite?', a: 'If you add it, yes: as a big balloon, on a flag on the cake, or in gold numerals. Leave it empty and the invite shows just the name.' },
      { q: 'Can I add more than one function?', a: 'Yes. Your invite starts with the party and a dinner; add a puja, a cake cutting or a lunch, each with its own time and venue.' },
      { q: 'Does it cost the same as a wedding invite?', a: 'Yes. Birthday invites have the same plan and price as wedding invites, and any offer on wedding invites applies to them too.' },
    ],
    closing: 'A party worth coming to starts with the invite.',
  },
  'godh-bharai-invitation': {
    name: 'Godh Bharai invitation',
    title: 'Godh Bharai & Baby Shower Invitation Online, in 14 Languages',
    description: 'Make a godh bharai or baby shower invitation online: Seemantham, Valaikaapu, Dohale Jevan, Simant or Sadh, in 14 Indian languages. Designs with bangles, a flower swing or a lullaby moon, with replies, a map and a video for WhatsApp.',
    h1: 'Godh Bharai and baby shower invitations',
    lede: 'An invitation to bless the mother-to-be, called what your family calls it: Godh Bharai, Seemantham, Valaikaapu, Dohale Jevan, Simant, Sadh or Baby Shower. Designs drawn for the day, in the language your family reads.',
    cta: 'Make your godh bharai invite',
    steps: [
      { title: 'Choose Godh Bharai', text: 'Start your invite, choose Godh Bharai, then your tradition and the language your family reads.' },
      { title: 'Pick what you call it', text: 'Godh Bharai, Seemantham, Valaikaapu, Dohale Jevan, Simant, Sadh or Baby Shower. The name goes on top of the invite and on the ceremony.' },
      { title: 'Send it on WhatsApp', text: 'Make a card for each family and share their links, or make a short video for WhatsApp Status. Guests reply on the invite.' },
    ],
    getTitle: 'What you get',
    points: [
      'Three looks drawn for the day: glass bangles fanned like a rainbow, a flower swing, and a lullaby moon with twinkling stars',
      'The ceremony and a lunch, each with its time; add more functions if you like',
      'Wording in 14 Indian languages, with the name your family uses',
      'Bangles pressed into the wax seal on every family’s envelope',
      'A video for WhatsApp where glass bangles drop onto a stack',
      'Replies, guest counts and a map to the venue',
    ],
    faq: [
      { q: 'Can I call it Seemantham or Valaikaapu?', a: 'Yes. You choose the name your family uses, in your language. In the editor you can change the top line and the function names to any words you like.' },
      { q: 'Whose names go on the invite?', a: 'The parents-to-be: the mother-to-be first, then the father-to-be. You can change the wording of the message under the names.' },
      { q: 'Can I add more than one function?', a: 'Yes. Your invite starts with the ceremony and a lunch; add a mehndi, a puja or a dinner, each with its own time and venue.' },
      { q: 'Does it cost the same as a wedding invite?', a: 'Yes. Godh Bharai invites have the same plan and price as wedding invites, and any offer on wedding invites applies to them too.' },
    ],
    closing: 'Bless the mother-to-be, together.',
  },
  'naamkaran-invitation': {
    name: 'Naamkaran invitation',
    title: 'Naamkaran, Annaprashan & Mundan Invitation Online, in 14 Languages',
    description: 'Make a naamkaran (naming ceremony), annaprashan or mundan invitation online: Barasala, Barse, Mukhe Bhaat, Noolukettu, Choroonu or Aqiqah, in 14 Indian languages. Designs with a cradle, tiny footprints or a silver bowl of kheer.',
    h1: 'Naamkaran, Annaprashan and Mundan invitations',
    lede: 'An invitation to bless your little one, called what your family calls it: Naamkaran, Barasala, Barse, Peyar Soottu Vizha, Noolukettu, Annaprashan, Mukhe Bhaat, Choroonu, Mundan or Aqiqah. Designs drawn for a baby, in the language your family reads.',
    cta: 'Make your naamkaran invite',
    steps: [
      { title: 'Choose Naamkaran', text: 'Start your invite, choose Naamkaran, then your tradition and the language your family reads.' },
      { title: 'Pick the ceremony', text: 'Naamkaran, Annaprashan, Mundan, Barasala, Noolukettu, Aqiqah and more. The name goes on top of the invite and on the ceremony.' },
      { title: 'Send it on WhatsApp', text: 'Make a card for each family and share their links, or make a short video for WhatsApp Status. Guests reply on the invite.' },
    ],
    getTitle: 'What you get',
    points: [
      'Three looks drawn for a baby: a flower-hung cradle with dangling toys, tiny kumkum footprints, and a silver bowl of kheer on a banana leaf',
      'The baby’s name, big on the invite',
      'The ceremony and a lunch, each with its time; add a havan or a dinner if you like',
      'Wording in 14 Indian languages, with the name your family uses',
      'A cradle pressed into the wax seal on every family’s envelope',
      'A video for WhatsApp where little stars drift into the cradle',
    ],
    faq: [
      { q: 'Can I use it for an Annaprashan or Mundan?', a: 'Yes. Pick Annaprashan, Mundan or your region’s name for the ceremony. The guest wording says “ceremony” in each language, so it fits whichever one it is.' },
      { q: 'What if we haven’t announced the name yet?', a: 'Write “Baby of Priya & Rohit” or “our little one” as the name, and change it in the editor after the ceremony.' },
      { q: 'Can I add more than one function?', a: 'Yes. Your invite starts with the ceremony and a lunch; add a havan, a katha or a dinner, each with its own time and venue.' },
      { q: 'Does it cost the same as a wedding invite?', a: 'Yes. Naamkaran invites have the same plan and price as wedding invites, and any offer on wedding invites applies to them too.' },
    ],
    closing: 'Welcome your little one, with everyone’s blessings.',
  },
};
