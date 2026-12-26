import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HeroPlanChip, HomePricing } from '@/components/marketing/PlanBits';
import Link from 'next/link';
import { BookHeart, CalendarHeart, Mail, Clapperboard, HeartHandshake, IdCard, IndianRupee, Languages, MapPin, MessageCircleHeart, Music2, Pencil, Share2, Sparkles, Timer, Users } from 'lucide-react';
import { site, absoluteUrl, ogImage } from '@/config/site';
import { FEATURED_IDS, getTemplate, templateCount } from '@/lib/themes';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { OccasionCards } from '@/components/marketing/OccasionCards';
import { InviteMaker } from '@/components/marketing/InviteMaker';
import { Trust } from '@/components/marketing/Trust';
import { Diya, Garland, Petals } from '@/components/marketing/Festive';
import { RevealOnScroll } from '@/components/marketing/RevealOnScroll';
import { JsonLd } from '@/components/marketing/JsonLd';

export const metadata: Metadata = {
  title: { absolute: `Wedding Invitation Website & Video Invite with RSVP | ${site.name}` },
  description: site.description,
  alternates: { canonical: '/' },
  openGraph: { title: `Wedding Invitation Website & Video Invite with RSVP | ${site.name}`, description: site.description, url: '/', images: [ogImage] },
};

const FEATURES = [
  { icon: CalendarHeart, title: 'Every function, one link', text: 'Haldi, mehndi, sangeet, wedding and reception: dates, times and venues in one beautiful page.' },
  { icon: Users, title: 'Guest replies & live guest list', text: 'Guests tell you in one tap if they’re coming (the “RSVP”). See who is coming, headcount per function and dietary needs, and export to Excel.' },
  { icon: MapPin, title: 'Venue maps', text: 'One tap opens Google Maps for each venue, so no more "bhaiya, location bhejo" calls.' },
  { icon: IndianRupee, title: 'UPI shagun', text: 'Relatives who can’t attend can bless you through any UPI app, straight from the invite.' },
  { icon: Timer, title: 'Live countdown', text: 'A countdown to your muhurat builds excitement every time guests open the link.' },
  { icon: Share2, title: 'Made for WhatsApp', text: 'A rich preview card with your names and date appears when you share the link.' },
  { icon: Clapperboard, title: 'Video invite for WhatsApp', text: 'A short film that opens with a diya and your own invite design, with your photos, your song and a moment for each function (a haldi splash, henna drawing itself, seven pheras, fireworks), for WhatsApp Status and chats. Sent with your link so guests can reply.' },
  { icon: Music2, title: 'An envelope that opens', text: 'Guests get a sealed envelope with their family’s name. The wax seal cracks, the card rises and your names write themselves, with falling petals. Add your song for guests to play.' },
  { icon: Languages, title: 'In 14 Indian languages', text: 'Hindi, Bhojpuri, Marathi, Gujarati, Punjabi, Bengali, Assamese, Odia, Tamil, Telugu, Kannada, Malayalam, Urdu and English, with words for every tradition.' },
  { icon: IdCard, title: 'A card for every family', text: 'Each family gets a card with their name and a personal link that greets them, in the language they read.' },
  { icon: BookHeart, title: 'Shagun register', text: 'UPI shagun, cash envelopes and gifts in one register. Cousins at the gift table can add envelopes from their phones.' },
  { icon: HeartHandshake, title: 'Voice & video blessings', text: 'Guests who can’t come record a blessing from the invite. Keep them forever, and play Dadi ji’s blessing for every guest.' },
];

/** What a guest does with the one link, in order. */
const GUEST_STEPS = [
  { icon: Mail, title: 'Open the envelope', text: 'Addressed to their family; the wax seal cracks and your names write themselves.' },
  { icon: CalendarHeart, title: 'See every function', text: 'Haldi to reception, with times and a map for each venue.' },
  { icon: Users, title: 'Reply in a tap', text: 'You see who’s coming to each function, and how many.' },
  { icon: HeartHandshake, title: 'Send blessings', text: 'A voice or video blessing, kept for you in a blessings book.' },
  { icon: IndianRupee, title: 'Give shagun', text: 'Straight to your UPI, if you add it.' },
];

const STEPS = [
  { icon: Pencil, title: 'Add your details', text: 'Names, wedding date and your functions. We pre-fill the usual ceremonies so you just edit.' },
  { icon: Sparkles, title: 'Pick a design', text: 'Royal maroon, marigold, mehndi garden or midnight: switch anytime, see changes live.' },
  { icon: MessageCircleHeart, title: 'Share & see who’s coming', text: 'Publish, send one WhatsApp message to everyone, and watch responses come in.' },
];

const FAQ = [
  { q: 'What is a digital wedding invitation website?', a: 'It is a single web page for your wedding that guests open from a link. It shows your names, every function with date, time and venue, a map link for each venue, a live countdown and a reply form (RSVP) so guests can tell you if they’re coming, and it works on any phone without installing an app.' },
  { q: 'How do I share my wedding invitation on WhatsApp?', a: 'After you publish, tap the WhatsApp button in your dashboard or copy your invite link and paste it into any chat or group. WhatsApp shows a preview card with your names and wedding date.' },
  { q: 'What does RSVP mean?', a: 'RSVP is short for the French “Répondez s’il vous plaît”, which means “please reply”. On a wedding invitation it asks guests to tell you whether they are coming, so you can plan food and seating. On Nimantran guests simply tap “Joyfully yes” or “Sadly no” on your invite.' },
  { q: 'How do guests reply to the invitation?', a: 'Guests open your link, enter their name, choose whether they are attending, how many people are coming and which functions they will join. You see every response instantly in your guest list and can download it as an Excel-compatible CSV file.' },
  { q: 'Can I edit the invitation after sharing it?', a: 'Yes. Change venues, timings or add a function anytime. Everyone who opens the same link sees the latest details, with no need to resend anything.' },
  { q: 'Is my wedding invitation private?', a: 'Your invite is only visible to people who have the link. Invitation pages are hidden from Google and other search engines, and the link contains a random code so it cannot be guessed.' },
  { q: 'How much does it cost?', a: 'Right now, nothing: during our launch offer (till 31 March 2027) you can publish free, with family cards for everyone, the video invite and your own short link, and invites made before it ends stay free for good. After the offer, designing and previewing stay free, and publishing a new invite is a one-time Premium payment for your wedding. See the Pricing page for details.' },
  { q: 'Can guests send shagun online?', a: 'Yes. Add your UPI ID and guests get a “Send Shagun” button that opens Google Pay, PhonePe, Paytm or any UPI app on their phone. Money goes directly to your account; we never touch it.' },
  { q: 'Can I make a video wedding invitation for WhatsApp?', a: 'Yes. Nimantran turns your invite into a short video (24 seconds or more, depending on your functions) in the design you chose, with your photos and a part of your favourite song. It is made on your phone in about half a minute, and you send it on WhatsApp together with your invite link so guests can reply and send blessings.' },
  { q: 'Is the invitation available in Hindi, Tamil and other Indian languages?', a: 'Yes. Guests can read your invite in 14 languages: Hindi, Bhojpuri, Marathi, Gujarati, Punjabi, Bengali, Assamese, Odia, Tamil, Telugu, Kannada, Malayalam, Urdu and English. You can also send each family a link in the language they read, and the words follow your tradition (for example Shagun or Salami, Aashirwad or Duas).' },
  { q: 'How do I keep track of shagun and gifts?', a: 'Every UPI shagun guests report, and every envelope or gift you add, goes into your shagun register with the family’s name. Family helpers can add envelopes from the gift table with a helper link, and you can print the register or download it for Excel.' },
  { q: 'Can guests send blessings?', a: 'Yes. Guests can record a voice or video blessing from your invite. They arrive in your blessings book with their names; you can keep favourites, download them, and choose which ones play on your invite.' },
];

export default function HomePage() {
  return (
    <main>
      <JsonLd
        data={[
          { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: absoluteUrl('/'), logo: absoluteUrl('/brand/nimantran-mark-512.png'), email: site.supportEmail },
          { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: absoluteUrl('/'), inLanguage: 'en-IN' },
          {
            '@context': 'https://schema.org', '@type': 'WebApplication', name: site.name, url: absoluteUrl('/'),
            applicationCategory: 'LifestyleApplication', operatingSystem: 'Any',
            description: site.description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
            inLanguage: ['en', 'hi', 'bho', 'mr', 'gu', 'pa', 'bn', 'as', 'or', 'ta', 'te', 'kn', 'ml', 'ur'],
            featureList: FEATURES.map((f) => f.title),
          },
          {
            '@context': 'https://schema.org', '@type': 'FAQPage',
            mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]}
      />

      <RevealOnScroll />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-gold-200/30 blur-3xl" />
        <Garland />
        <Petals />
        <div className="container-page relative pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-24 lg:pb-20">
          <p className="mb-4 inline-flex animate-fade-up items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-maroon">
            <Diya className="h-4 w-4" /> <Suspense fallback="Ready in 5 minutes"><HeroPlanChip /></Suspense>
          </p>
          <InviteMaker />
        </div>
      </section>

      <OccasionCards />

      {/* ── What guests get from the one link ── */}
      <section className="bg-maroon-900 py-16 text-cream sm:py-20" aria-labelledby="guests-title">
        <div className="container-page">
          <h2 id="guests-title" className="font-display text-4xl font-semibold text-gold-200 sm:text-5xl">One link. Everything your guests need.</h2>
          <p className="mt-3 max-w-2xl text-lg text-cream/80">Send it on WhatsApp once. Each family opens it in their own language and finds all of this.</p>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-5 md:gap-4">
            <span aria-hidden="true" className="absolute top-7 right-[8%] left-[8%] hidden h-px bg-gradient-to-r from-transparent via-gold to-transparent md:block" />
            {GUEST_STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal data-reveal-delay={i * 110} className="relative grid grid-cols-[56px_1fr] items-center gap-x-4 md:block md:text-center">
                <span className="row-span-2 grid h-14 w-14 place-items-center rounded-full border border-gold bg-maroon-900 text-gold-200 md:mx-auto md:mb-4"><Icon className="h-6 w-6" /></span>
                <h3 className="font-display text-2xl font-semibold text-cream">{title}</h3>
                <p className="text-cream/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="container-page py-16 sm:py-20" aria-labelledby="features-title">
        <h2 id="features-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">Everything guests ask you, answered</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted">Replace the PDF card, the location pins and the endless “kab hai, kahan hai?” messages with one link.</p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <div key={title} data-reveal data-reveal-delay={(i % 3) * 110} className="card group p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-cream-2 text-maroon group-hover:animate-wiggle"><Icon className="h-5 w-5" /></span>
              <h3 className="font-display text-2xl font-semibold text-maroon-900">{title}</h3>
              <p className="mt-1 text-[15px] text-ink/75">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="bg-maroon-900 py-16 text-cream sm:py-20" aria-labelledby="how-title">
        <div className="container-page">
          <h2 id="how-title" className="text-center font-display text-4xl font-semibold text-gold-200 sm:text-5xl">How it works</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal data-reveal-delay={i * 150} className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
                <span className="mb-4 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-200 font-display text-xl font-bold text-maroon-900">{i + 1}</span>
                  <Icon className="h-5 w-5 text-gold-200" />
                </span>
                <h3 className="font-display text-2xl font-semibold">{title}</h3>
                <p className="mt-1 text-cream/75">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Templates ── */}
      <section className="container-page py-16 sm:py-20" aria-labelledby="designs-title">
        <h2 id="designs-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">Designs for every ceremony</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{templateCount().toLocaleString('en-IN')}+ designs: traditional, regional, pastel and destination. Search by colour, tradition or motif, and switch anytime, even after sharing.</p>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {FEATURED_IDS.slice(0, 8).map((t, i) => (
            <Link key={t} href={`/templates/${t}`} data-reveal data-reveal-delay={(i % 4) * 90} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
              <ThemeSwatch theme={t} size="lg" />
              <div className="p-4">
                <h3 className="font-display text-xl font-semibold text-maroon-900 group-hover:underline">{getTemplate(t).name}</h3>
                <p className="text-sm text-muted">{getTemplate(t).tagline}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/templates" className="btn btn-outline">Search all {templateCount().toLocaleString('en-IN')} designs</Link>
        </div>
      </section>

      <Suspense fallback={null}><HomePricing /></Suspense>
      <Suspense fallback={null}><Trust /></Suspense>

      {/* ── FAQ ── */}
      <section id="faq" className="container-page max-w-3xl py-16" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">Questions couples ask</h2>
        <div className="mt-10 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} data-reveal className="card group p-5 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl font-semibold text-maroon-900">
                {f.q}
                <span className="text-2xl text-gold transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="container-page">
        <div data-reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-maroon-600 to-maroon-900 px-6 py-16 text-center text-cream sm:px-12">
          <Garland swags={6} className="opacity-90" />
          <Petals count={10} />
          <h2 className="relative mt-4 font-display text-4xl font-semibold text-gold-200 sm:text-5xl">Start your invitation today</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-cream/80">Design it in about five minutes and share it free during our launch offer. Your guests will love it.</p>
          <Link href="/signup" className="btn btn-shine animate-glow relative mt-8 bg-gold-200 px-8 py-4 text-base text-maroon-900 hover:bg-gold">Start designing free</Link>
        </div>
      </section>
    </main>
  );
}
