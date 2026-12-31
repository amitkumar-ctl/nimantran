import { Logo } from '@/components/ui/Logo';
import { ThemeSwatch } from '@/components/invite/ThemeSwatch';
import { OccasionDeck } from './OccasionDeck';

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

          <div className="mt-[min(2rem,3dvh)] max-w-md text-center">
            <p className="font-script text-4xl leading-tight text-gold-200 xl:text-5xl">Every occasion,</p>
            <p className="font-display text-3xl">one beautiful link.</p>
            <p className="mt-3 text-cream/75">Weddings, birthdays, griha pravesh, godh bharai and more. Every function, guest reply and shagun, shared in one WhatsApp message.</p>
          </div>
        </div>

        <p className="relative text-center text-sm text-cream/55">Free to design. No app needed for guests.</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="mb-8 lg:hidden"><Logo /></div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
