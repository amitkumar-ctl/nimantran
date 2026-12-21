import type { TourStep } from './GuidedTour';

/* What each tour says. Targets match data-tour="…" attributes on the pages.
   Steps whose element isn't on the page are skipped automatically (e.g. the
   QR code and sharing steps only appear once an invite is published). */

export const DASHBOARD_TOUR: TourStep[] = [
  {
    title: 'Welcome to Nimantran 🎉',
    body: <>Let’s take a one-minute tour. You’ll have a beautiful invitation website, with guest replies, maps, calendar reminders and shagun, ready to share on WhatsApp in about five minutes.</>,
  },
  { target: 'create-choices', title: 'Your tradition and language', body: <>The designs below are from your community, and your invite will start with its functions and top line. Guests will read buttons and dates in the language you chose. Change any of it here, or later in the editor.</> },
  { target: 'create-names', title: 'Start with your names', body: <>They appear on the invite in elegant lettering, and in the WhatsApp preview card when you share the link.</> },
  { target: 'create-date', title: 'Pick the wedding date', body: <>Choose today or any day after. It powers the live countdown, and we pre-fill haldi, mehndi, sangeet and the other functions around it. You can change them all later.</> },
  { target: 'create-design', title: 'Choose from thousands of designs', body: <>Search by colour (“red”, “pastel”, “lal”), tradition (“nikah”, “south indian”) or motif (“lotus”, “peacock”). The previews show <b>your</b> names. You can switch designs anytime, even after sharing.</> },
  { target: 'create-submit', title: 'Create your invite', body: <>This opens the editor, where you add venues, maps, guest replies and UPI shagun. Designing is free, and nothing is public until you publish. Each account has one invite, which you can change anytime.</> },
  { target: 'tour-replay', title: 'Need a refresher?', body: <>Replay this tour anytime from here. Happy planning! 💐</> },
];

export const EDITOR_TOUR: TourStep[] = [
  {
    title: 'Your invitation editor ✨',
    body: <>Everything you change shows up instantly in the live preview. Your guests see nothing until you press <b>Publish</b>. Here’s a quick look around.</>,
  },
  { target: 'ed-couple', tab: 'edit', title: 'Names, blessing & message', body: <>Change the top line (e.g. “॥ शुभ विवाह ॥”, “Nikah Mubarak”) and the invitation message to match your family’s style.</> },
  { target: 'ed-day', tab: 'edit', title: 'Date, muhurat & venue', body: <>The muhurat time drives the live countdown guests see. Dates start from today, so past days can’t be picked by mistake.</> },
  { target: 'ed-design', tab: 'edit', title: 'Your language, your look', body: <>Pick your language (Hindi, Tamil, Bengali, Urdu and more) and a look: a palace at night, a sealed envelope, a Bollywood poster, a temple kolam… Tap any design to try it on your invite. You can change it even after sharing; the link stays the same.</> },
  { target: 'ed-language', tab: 'edit', title: 'Words your guests understand', body: <>Choose the language for the buttons, reply form and dates guests see (14 Indian languages, including Bhojpuri and Urdu), and your tradition, so the invite says Shagun, Salami or Gifts, and Aashirwad, Duas or Blessings.</> },
  { target: 'ed-animation', tab: 'edit', title: 'Animation & music', body: <>With Premium, guests open your invite with a short animation and falling petals, and your own song if you add one. From here you can also make a <b>video invite</b> with your photos, for WhatsApp.</> },
  { target: 'ed-functions', tab: 'edit', title: 'Every function, in order', body: <>Add haldi, mehndi, sangeet, wedding and reception, each with its own date, time, venue and Google Maps link. Write times like “7:30 PM” so guests’ calendars get the exact time.</> },
  { target: 'ed-rsvp', tab: 'edit', title: 'Replies & UPI shagun', body: <>Choose whether guests should reply at all (switch it off to send just the card). Set a “reply by” date (on or before the wedding), and add your UPI ID. Guests can copy it or scan its QR to send shagun, then tap “I’ve sent shagun” so it shows up in your <b>shagun register</b>.</> },
  { target: 'ed-preview', tab: 'preview', title: 'Live preview', body: <>This is exactly what guests will see on their phones. Scroll it to check every section.</> },
  { target: 'ed-calendar', tab: 'preview', title: 'Guests can save your dates', body: <>Every function has a <b>Calendar</b> button, plus <b>Save all dates</b>. Guests add your functions to Google Calendar, iPhone or Outlook, with a reminder the day before.</> },
  { target: 'ed-save', title: 'Save your draft', body: <>Saves your changes without publishing, so you can come back anytime.</> },
  { target: 'ed-publish', title: 'Publish when you’re ready', body: <>Publishing makes your link live for guests (with a one-time Premium payment, when payments are on). Until then, only you can see it.</> },
  { target: 'ed-done', title: 'Done editing?', body: <>This saves your changes and takes you back to <b>My invite</b>, where you see the invite the way guests will.</> },
  { target: 'nav-share', title: 'Share it from here', body: <>Your link for WhatsApp, and a <b>QR code</b> for printed cards.</> },
  { target: 'nav-cards', title: 'A card for every family', body: <>Add the families you’re inviting. Each gets a card with their name and a personal link that greets them by name, ready to send on WhatsApp.</> },
  { target: 'nav-guests', title: 'Who’s coming', body: <>Every reply, the headcount for each function, and food preferences.</> },
  { target: 'nav-shagun', title: 'Shagun register', body: <>UPI shagun guests report, cash envelopes and gifts, all in one place. Family helpers can add envelopes at the wedding.</> },
  { target: 'nav-blessings', title: 'Blessings', body: <>Voice and video blessings from your guests, with their names. Private to you unless you show one on the invite.</> },
  { target: 'ed-delete', tab: 'edit', title: 'Delete if you need to', body: <>Created this invite by mistake? Delete it here. It asks you to confirm first, and removes the invite and its guest replies for good.</> },
  { target: 'tour-replay', title: 'That’s it! 🎊', body: <>Replay this tour anytime from here. Now make it yours!</> },
];

export const GUESTS_TOUR: TourStep[] = [
  {
    title: 'Your guest list & shagun 💌',
    body: <>Every guest reply lands here, with the shagun each guest sent, and the page refreshes itself every minute. Here’s a quick look around.</>,
  },
  { target: 'gl-counts', title: 'Who’s coming', body: <><b>Attending</b> shows how many replies said yes and how many <b>people</b> that is (families often reply once for everyone). <b>Can’t come</b> and <b>Responses</b> sit alongside.</> },
  { target: 'gl-shagun-total', title: 'Shagun register', body: <>The total you’ve confirmed. Tap it to open your <b>shagun register</b>: guests’ “I’ve sent shagun” reports to check against your bank app, envelopes and gifts, and a helper link for the cousins at the gift table.</> },
  { target: 'gl-per-function', title: 'Headcount per function', body: <>How many people are coming to each function: just what your caterer and venue need.</> },
  { target: 'gl-guests', title: 'Every reply, with shagun', body: <>Names, headcount, functions, food preferences and messages. The <b>Shagun</b> column shows ✓ received or • to check, and <b>+ Add</b> records shagun for that guest.</> },
  { target: 'gl-record', title: 'Cash envelopes & gifts', body: <>Got a lifafa at the reception, or shagun from someone who never replied online? <b>Record shagun</b> keeps everything in one register.</> },
  { target: 'gl-download', title: 'Download for Excel', body: <>The guest list (with a shagun column and total people coming) and the shagun register both download as spreadsheets.</> },
  { target: 'tour-replay', title: 'All set! 🎉', body: <>Replay this tour anytime from here.</> },
];
