import { Logo } from '@/components/ui/Logo';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { OccasionDeck } from './OccasionDeck';
import { Clapperboard, HandCoins, Languages, MailOpen, Mic, Users } from 'lucide-react';
import { templateCount } from '@/lib/themes';

/** What one invite does, in the family's words. */
const OFFERS = [
  { Icon: Languages, title: 'In their language', line: 'Hindi, Marathi, Tamil, Urdu and 10 more, with the wording your family uses' },
  { Icon: Clapperboard, title: 'A video invite', line: 'Your names, photos, song and every function, ready for WhatsApp Status' },
  { Icon: Users, title: 'Who’s coming, per function', line: 'Guests reply in a tap; you see the headcount for haldi, sangeet, the wedding' },
  { Icon: HandCoins, title: 'Shagun register', line: 'UPI shagun, envelopes and gifts in one list, so you know whom to thank' },
  { Icon: Mic, title: 'Voice & video blessings', line: 'Dadi ji’s blessing from Lucknow, kept for good' },
  { Icon: MailOpen, title: 'A card for every family', line: '“Respected Sharma Parivar”, each with their own link' },
] as const;

/** A real design for each occasion, dealt one by one: what you're signing in to make. (A prayer meeting doesn't belong in this festive deck.) */
const DECK = [
  { theme: 's-banarasi-bhojpuri-purple', label: 'Wedding' },
  { theme: 's-chinar-hindu-autumn', label: 'Engagement' },
  { theme: 's-ank-gujarati-sona', label: 'Birthday' },
  { theme: 's-dwaar-rajasthani-hara', label: 'Griha Pravesh' },
  { theme: 's-roop-modern-ivory', label: 'Godh Bharai' },
  { theme: 's-palna-hindu-peach', label: 'Naamkaran' },
  { theme: 's-jubilee-malayali-chandi', label: 'Anniversary' },
] as const;

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-maroon-900 px-12 py-10 text-cream lg:flex lg:flex-col">
        {/* A warm glow behind the cards, like lamplight. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_42%,rgba(214,170,92,.22),transparent_70%)]" />
        <div className="relative"><Logo light /></div>

        <div className="relative flex flex-1 flex-col items-center justify-center">
          <OccasionDeck cards={DECK.map((c) => ({ label: c.label, card: <ThemeSwatch theme={c.theme} size="lg" /> }))} />

          <div className="mt-[min(1.75rem,2.5dvh)] w-full max-w-xl">
            <p className="text-center font-display text-[clamp(1.6rem,3.2dvh,2.1rem)] leading-tight">
              Not just a card. <span className="font-script text-[1.3em] text-gold-200">The whole celebration.</span>
            </p>
            <ul className="mt-[min(1.25rem,2dvh)] grid grid-cols-2 gap-x-6 gap-y-[min(0.9rem,1.4dvh)]">
              {OFFERS.map(({ Icon, title, line }) => (
                <li key={title} className="flex gap-3">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-gold/15 text-gold-200 ring-1 ring-gold/30"><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-cream">{title}</span>
                    <span className="block text-xs leading-snug text-cream/65">{line}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative mt-4 text-center text-sm text-cream/60">{templateCount()} designs · 14 languages · design and preview free</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="mb-8 lg:hidden"><Logo /></div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
