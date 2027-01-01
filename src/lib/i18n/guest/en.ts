/*
 * Everything a guest reads on an invite, in English. This is the source for
 * the other languages: each language file has the same keys.
 *
 * Words that differ by faith (Shagun / Salami / Gifts, Aashirwad / Duas /
 * Blessings) are in `faith`: `common` is used for Hindu, Sikh, Jain and
 * Buddhist weddings, `muslim` for Muslim ones, `christian` for Christian,
 * Parsi and other weddings.
 *
 * Functions are used where a sentence wraps a value, so each language can put
 * the value where its grammar needs it.
 */

export type FaithWords = {
  /** Heading of the UPI gift box: "Send Shagun". */
  giftTitle: string;
  /** Button that opens the "I've sent it" form. */
  giftAlready: string;
  /** Heading of that form. */
  giftTell: string;
  /** Its submit button. */
  giftSent: string;
  /** Title of the voice/video blessings section. */
  blessingsTitle: string;
  /** Section title when replies are switched off. */
  withBlessings: string;
  /** Button that opens the recorder. */
  sendBlessing: string;
  /** Shown after a blessing is sent. */
  thanksBlessing: (couple: string) => string;
};

export const en = {
  /** Calendar words, used to write dates in this language (digits stay 0-9). */
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  /** "Thursday, 10 December 2026" from its parts. */
  longDate: (weekday: string, day: number, month: string, year: number) => `${weekday}, ${day} ${month} ${year}`,
  /** "Thu, 10 Dec" */
  shortDate: (weekday: string, day: number, month: string) => `${weekday}, ${day} ${month}`,

  faith: {
    common: {
      giftTitle: 'Send Shagun',
      giftAlready: 'Already sent shagun? Let the couple know →',
      giftTell: 'Let the couple know you sent shagun',
      giftSent: 'I’ve sent shagun',
      blessingsTitle: 'Aashirwad',
      withBlessings: 'With your blessings',
      sendBlessing: 'Send your blessing',
      thanksBlessing: (couple: string) => `Thank you! ${couple} will hear your blessing.`,
    },
    muslim: {
      giftTitle: 'Send Salami',
      giftAlready: 'Already sent your gift? Let the couple know →',
      giftTell: 'Let the couple know you sent a gift',
      giftSent: 'I’ve sent my gift',
      blessingsTitle: 'Duas',
      withBlessings: 'With your duas',
      sendBlessing: 'Send your duas',
      thanksBlessing: (couple: string) => `Thank you! ${couple} will hear your duas.`,
    },
    christian: {
      giftTitle: 'Send a gift',
      giftAlready: 'Already sent a gift? Let the couple know →',
      giftTell: 'Let the couple know you sent a gift',
      giftSent: 'I’ve sent a gift',
      blessingsTitle: 'Blessings',
      withBlessings: 'With your blessings',
      sendBlessing: 'Send your blessing',
      thanksBlessing: (couple: string) => `Thank you! ${couple} will hear your blessing.`,
    },
  } satisfies Record<'common' | 'muslim' | 'christian', FaithWords>,

  // ── Sections ──
  celebrations: 'The Celebrations',
  willYouJoin: 'Will you join us?',
  replyBy: (date: string) => `Please reply by ${date}`,
  scroll: 'Scroll',
  and: 'and',
  /** "With love, for" above the family's name (envelope design) … */
  withLoveFor: 'With love, for',
  /** … or this when the link names nobody. */
  youAndFamily: 'You & your family',

  // ── Functions: map and calendar ──
  map: 'Map',
  openMap: (fn: string) => `Open the ${fn} venue in Google Maps`,
  calendar: 'Calendar',
  saveAllDates: 'Save all dates',
  addToCalendar: (fn: string) => `Add ${fn} to your calendar`,
  addAllToCalendar: 'Add all functions to your calendar',
  googleCalendar: 'Google Calendar',
  androidWeb: 'Android & web',
  appleOutlook: 'Apple / Outlook',
  appleOutlookSub: 'iPhone, Mac, Outlook',
  allFunctionsIcs: 'All functions (.ics)',
  allFunctionsIcsSub: 'iPhone, Google, Outlook, Mac',

  // ── Countdown ──
  cdDays: 'Days',
  cdHours: 'Hrs',
  cdMinutes: 'Min',
  cdSeconds: 'Sec',
  timeUntil: 'Time until the wedding',
  justMarried: 'Just married ♥',
  tomorrow: 'Tomorrow!',
  daysToGo: (n: number) => `${n} days to go`,

  // ── Reply form ──
  loadingReply: 'Loading reply form',
  ownerTitle: 'This is your invitation 👋',
  ownerBody: 'Guests see the reply form here. Hosts can’t reply to their own invite. Track every reply in your guest list.',
  viewGuestList: 'View guest list',
  replyUpdated: 'Your response is updated ✓',
  thanksComing: 'Thank you! See you there 🎉',
  thanksNotComing: 'Thank you for letting us know 🙏',
  alreadyReplied: 'You’ve already responded ✓',
  name: 'Name',
  attending: 'Attending',
  yesPeople: (n: number) => `Yes · ${n} ${n === 1 ? 'person' : 'people'}`,
  no: 'No',
  functions: 'Functions',
  editReply: 'Edit response',
  plansChanged: 'Plans changed? You can update your reply anytime.',
  editingNote: 'Editing your response. Change anything and press “Update my reply”.',
  yourName: 'Your name',
  namePlaceholder: 'e.g. Rohan Sharma',
  attendingQuestion: 'Attending?',
  joyfullyYes: 'Joyfully yes',
  sadlyNo: 'Sadly no',
  numberOfGuests: 'Number of guests',
  people: (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`,
  fewerGuests: 'Fewer guests',
  moreGuests: 'More guests',
  whichFunctions: 'Which functions?',
  dietary: 'Dietary needs',
  dietaryPlaceholder: 'e.g. Jain food for 1 guest',
  optional: '(optional)',
  phone: 'Phone',
  messageForCouple: 'Message for the couple',
  messagePlaceholder: 'Wishing you a lifetime of happiness!',
  sending: 'Sending…',
  sendReply: 'Send my reply 💌',
  updateReply: 'Update my reply',
  cancel: 'Cancel',
  replyPreview: 'Preview: guests fill this in on your invite link.',
  errName: 'Please write your name',
  errPhone: 'Please check the phone number',
  errAmount: 'Please enter the amount in ₹',
  errSend: 'Could not send. Please check your internet and try again.',

  // ── UPI gift box ──
  giftSub: 'From any UPI app, straight to the couple’s account',
  upiId: 'UPI ID',
  copy: 'Copy',
  copied: 'Copied!',
  copyUpiId: (id: string) => `Copy UPI ID ${id}`,
  copyHelp: 'Open GPay, PhonePe or Paytm → Pay → “To UPI ID / number” → paste this ID.',
  copiedHelp: 'Copied! Now open your UPI app → Pay → “To UPI ID” → paste.',
  showQr: 'Show QR',
  hideQr: 'Hide QR',
  openUpiApp: 'Open UPI app',
  qrFor: (id: string) => `UPI QR code for ${id}`,
  onLaptop: 'On a laptop?',
  onLaptopHelp: 'Scan this with your phone’s UPI app.',
  onPhone: 'On this phone?',
  onPhoneHelp: 'Save the QR, then in GPay, PhonePe or Paytm tap Scan → gallery and pick it.',
  saveQr: 'Save QR',
  upiNote: 'Some UPI apps block payment links for safety. If “Open UPI app” doesn’t work, use Copy or the QR.',
  giftPreviewNote: 'After paying, guests can tell you here, and it appears in your guest list.',
  giftOwnerNote: 'Guests can tell you here after sending. You’ll see it in your guest list.',
  toldCouple: (amount: string) => `You told the couple you sent ${amount}. Thank you! 🙏`,
  edit: 'Edit',
  amountSent: 'Amount sent',
  giftNamePlaceholder: 'Sharma family',
  giftMessage: 'Message (optional)',
  giftMessagePlaceholder: 'Best wishes to you both!',
  onlyCoupleSees: 'Only the couple sees this.',

  // ── Voice and video blessings ──
  blessingPreview: 'Guests record a voice or video blessing here.',
  blessingInvite: (couple: string) => `A few words in your own voice, or a short video, for ${couple}.`,
  voice: 'Voice',
  video: 'Video',
  startVoice: 'Start recording your voice',
  startVideo: 'Start recording a video',
  tapToRecord: (sec: number) => `Tap to record, up to ${sec} seconds`,
  chooseFile: 'Or choose a voice note or video from your phone',
  recording: 'Recording',
  stop: 'Stop',
  recordAgain: 'Record again',
  sendBlessingButton: 'Send',
  sendingPercent: (p: number) => `Sending ${p}%`,
  blessingNameLabel: 'Your name',
  blessingNamePlaceholder: 'Sharma Parivar, Kota',
  blessingNameNeeded: 'Please write your name, so the couple knows who it’s from.',
  cantRecord: 'This browser can’t record. Choose a recording from your phone instead.',
  allowMic: 'Please allow the microphone for this page (in your browser’s settings), or choose a recording from your phone.',
  allowCamera: 'Please allow the camera and microphone for this page (in your browser’s settings), or choose a recording from your phone.',
  chooseVoiceOrVideo: 'Please choose a voice note or a video.',
  fileTooLarge: 'That file is too large. Please choose something about a minute long.',
  tooLong: (sec: number) => `Please choose something up to ${sec} seconds long.`,
  recordingTooLarge: 'That recording is too large. Please record a shorter one.',
  sendFailed: 'Could not send. Check your internet and try again.',
  sendAnother: 'Send another',

  // ── Envelope design ──
  /** The music button on an animated invite. */
  playMusic: 'Play music',
  pauseMusic: 'Pause music',
  openInvitation: 'Open the invitation',
  tapToOpen: 'Tap to open',
  sealAgain: 'Seal again',
  navReply: 'Reply',
  navFunctions: 'Functions',

  // ── Headings drawn by particular designs ──
  celebrationsShort: 'Celebrations',
  joinAny: 'Join us for any or all of them',
  presenting: 'presenting',
  nowShowing: 'Now Showing',
  theBigDay: 'The big day',
  releasingSoon: 'Releasing soon',
  bookSeats: 'Book your seats!',
  weds: 'weds',
  weddingCelebrations: 'Wedding celebrations',
  programme: 'The Programme',
  admitFamily: 'Admit your family',
  yourPasses: 'Your passes',
  reserveSeat: 'Reserve your seat',
  theWeddingOf: 'The wedding of',
  kindlyReply: 'Kindly reply',

  // ── Footer on free invites ──
  madeWithLove: (site: string) => `Made with love on ${site}`,
  footerPitch: 'Planning a wedding? Design an invitation website like this one, free, in about 5 minutes.',
  createYourOwn: 'Create your own invite',
  footerFeatures: (designs: string) => `Guest replies · Venue maps · Countdown · UPI gifts · ${designs}+ designs`,

  // ── Link previews (WhatsApp, Google) ──
  /** WhatsApp text from the Share page. */
  shareMessage: (couple: string, link: string) => `You're invited to the wedding of ${couple} 💍\n${link}`,
  /** With the video invite on WhatsApp: the video can't hold a link, so this line points guests to it. */
  videoLinkLine: (reply: boolean): string => (reply ? 'Watch our video invite, then open the link to reply and send your blessings' : 'Watch our video invite, then open the link for all the functions and to send your blessings'),
  /** WhatsApp text for one family (salutation from the language, e.g. "Respected"). */
  familyMessage: ({ salutation, family, couple, date, city, reply, link }: { salutation: string; family: string; couple: string; date: string; city: string; reply: boolean; link: string }) =>
    `${salutation} ${family},\nWith joy, we invite you and your family to the wedding of ${couple} on ${date}${city ? ` in ${city}` : ''}.\n${reply ? 'See all the functions and let us know if you can come' : 'See all the functions and venues'}:\n${link}`,

  /** Under the QR code on a family's card. */
  scanToSee: (reply: boolean): string => (reply ? 'Scan to see all functions and reply' : 'Scan to see all functions and venues'),
  metaTitle: (couple: string) => `${couple} — Wedding Invitation`,
  metaShareTitle: (couple: string) => `${couple} are getting married 💍`,
  metaDescription: (couple: string, date: string, city: string) =>
    `You’re invited to the wedding of ${couple} on ${date}${city ? ` in ${city}` : ''}. See all functions and venues, and let them know if you’re coming.`,
};

export type GuestDict = typeof en;
