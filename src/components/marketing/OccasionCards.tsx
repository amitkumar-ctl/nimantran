/*
 * Home page: what you can make an invite for. Each card that's ready opens
 * "Start your invite" with that occasion already chosen; the rest are marked
 * as coming soon.
 */
import Link from 'next/link';
import { Film, Mail, MapPin, Users, Gift, Languages } from 'lucide-react';

type Ready = {
  id: 'wedding' | 'engagement'; title: string; names: string; native: string;
  text: string; points: string[]; cta: string; seal: 'initials' | 'rings'; wax: string;
};

const READY: Ready[] = [
  {
    id: 'wedding', title: 'Wedding', names: 'Shaadi · Vivah · Nikah · Anand Karaj', native: 'शुभ विवाह',
    text: 'For the whole wedding, from the first function to the last.',
    points: ['Haldi, mehndi, sangeet, pheras, reception: each with its date, venue and map', 'A video with a moment for each function', 'Wording for your tradition: Hindu, Sikh, Muslim, Christian, Jain'],
    cta: 'Make a wedding invite', seal: 'initials', wax: '#9b1b30',
  },
  {
    id: 'engagement', title: 'Engagement', names: 'Roka · Sagai · Mangni · Ring ceremony', native: 'शुभ सगाई',
    text: 'For the day the families make it official.',
    points: ['Called what your family calls it: Roka, Sagai, Sakharpuda, Nischayathartham…', 'A rings seal on every envelope, and rings meeting in the video', 'After the engagement, one tap turns it into your wedding invite'],
    cta: 'Make an engagement invite', seal: 'rings', wax: '#a3264f',
  },
];

const INCLUDED = [
  { icon: Mail, label: 'Envelope for each family' },
  { icon: Film, label: 'Video for WhatsApp' },
  { icon: Users, label: 'Replies and guest count' },
  { icon: MapPin, label: 'Venue maps' },
  { icon: Gift, label: 'Shagun register' },
  { icon: Languages, label: '14 languages' },
];

const SOON = ['Griha Pravesh', 'Birthday', 'Godh Bharai', 'Naamkaran & Mundan', 'Anniversary', 'Shradhanjali'];

function Seal({ kind, wax }: { kind: Ready['seal']; wax: string }) {
  return (
    <span className="relative grid h-24 w-24 shrink-0 place-items-center" aria-hidden="true">
    <svg viewBox="0 0 120 120" className="h-24 w-24 rounded-full bg-cream p-1.5 shadow-lg ring-2 ring-gold/60">
      <path d="M60 6l9 8 12-3 5 11 12 3-1 12 9 9-7 10 4 11-10 6-1 12-12 1-6 10-11-4-11 5-7-10-12-1-1-12-10-6 4-11-7-10 9-9-1-12 12-3 5-11 12 3z" fill={wax} />
      <circle cx="60" cy="60" r="33" fill="none" stroke="#e9c77b" strokeWidth="2" opacity=".8" />
      {kind === 'rings' ? (
        <g fill="none" stroke="#f3d792" strokeWidth="4"><circle cx="50" cy="64" r="15" /><circle cx="70" cy="64" r="15" /><path d="M70 41l4-6 4 6-4 4z" fill="#f3d792" stroke="none" /></g>
      ) : null}
    </svg>
    {/* Initials in the site's display face (SVG text can't use it), pressed into the wax. */}
    {kind === 'initials' && <span className="absolute font-display text-2xl font-semibold text-[#fff1c9] [text-shadow:0_1px_1px_#4a0b16]">A&amp;M</span>}
    </span>
  );
}

export function OccasionCards() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="occasions-title">
      <h2 id="occasions-title" className="text-center font-display text-4xl font-semibold text-maroon-900 sm:text-5xl">What are you inviting for?</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">Pick the occasion. The wording, functions and designs start right for it, in your family’s language.</p>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {READY.map((o) => (
          <Link key={o.id} href={`/signup?next=${encodeURIComponent(`/dashboard?occasion=${o.id}`)}`}
            className="group relative flex flex-col overflow-hidden rounded-3xl border border-gold/40 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon">
            <div className="relative flex items-center gap-5 bg-gradient-to-br from-maroon-900 via-maroon to-[#b0452e] px-6 py-6 text-cream">
              <Seal kind={o.seal} wax={o.wax} />
              <div>
                <p className="font-display text-sm text-gold-200" lang="hi">॥ {o.native} ॥</p>
                <h3 className="font-display text-4xl font-semibold leading-tight">{o.title}</h3>
                <p className="mt-0.5 text-sm text-cream/80">{o.names}</p>
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-[15px] font-semibold text-ink">{o.text}</p>
              <ul className="mt-3 space-y-2 text-[15px] text-ink/80">
                {o.points.map((pt) => <li key={pt} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />{pt}</li>)}
              </ul>
              <span className="btn btn-primary mt-6 self-start group-hover:shadow-lg">{o.cta}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm font-semibold text-maroon-900">Every invite comes with</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink/80">
          {INCLUDED.map(({ icon: Icon, label }) => <li key={label} className="flex items-center gap-2"><Icon className="h-4 w-4 text-gold" />{label}</li>)}
        </ul>
      </div>

      <div className="mt-8 rounded-3xl border border-dashed border-line bg-cream-2/50 p-5 sm:p-6">
        <p className="font-semibold text-maroon-900">Coming soon</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SOON.map((s) => <li key={s} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink/70">{s}</li>)}
        </ul>
      </div>
    </section>
  );
}
