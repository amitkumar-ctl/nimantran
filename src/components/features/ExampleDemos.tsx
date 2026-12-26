import { Check, Mic, Play, Video } from 'lucide-react';

/*
 * Still examples of the shagun register and the blessings book for the
 * feature pages, clearly labelled as examples (the names are made up).
 */

const SHAGUN = [
  { who: 'Verma family', what: 'UPI shagun', amount: '₹5,100', ok: true },
  { who: 'Gupta ji (Lucknow)', what: 'Envelope', amount: '₹2,100', ok: true },
  { who: 'Meena bua', what: 'UPI shagun', amount: '₹1,100', ok: false },
  { who: 'Office friends', what: 'Gift: dinner set', amount: '', ok: true },
  { who: 'Sharma parivar', what: 'Envelope', amount: '₹11,000', ok: true },
];

export function ShagunExample() {
  return (
    <figure className="mx-auto max-w-md">
      <div className="card overflow-hidden">
        <div className="flex items-baseline justify-between bg-maroon-900 px-5 py-4 text-cream">
          <span className="font-display text-xl">Shagun register</span>
          <span className="text-sm text-cream/80">Total confirmed <b className="ml-1 font-display text-2xl text-gold-200">₹18,200</b></span>
        </div>
        <ul className="divide-y divide-line">
          {SHAGUN.map((r) => (
            <li key={r.who} className="flex items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{r.who}</b><span className="text-sm text-muted">{r.what}</span></span>
              {r.amount && <span className="font-semibold text-ink">{r.amount}</span>}
              {r.ok
                ? <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-800"><Check className="h-3.5 w-3.5" /> Received</span>
                : <span className="rounded-full bg-[#fff3d1] px-2 py-0.5 text-xs font-semibold text-[#7a5410]">To check</span>}
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">An example register (the names are made up)</figcaption>
    </figure>
  );
}

const BLESSINGS = [
  { who: 'Dadi ji', kind: 'video', len: '0:48', line: 'Jeete raho, khush raho…' },
  { who: 'Rohan bhaiya', kind: 'voice', len: '0:31', line: 'From Toronto, with all our love' },
  { who: 'Nani', kind: 'voice', len: '0:55', line: 'Sada suhagan raho' },
  { who: 'Priya & Kunal', kind: 'video', len: '0:22', line: 'Can’t wait to dance at the sangeet!' },
];

export function BlessingsExample() {
  return (
    <figure className="mx-auto max-w-md">
      <div className="card p-5">
        <p className="font-display text-xl text-maroon-900">Blessings book</p>
        <ul className="mt-3 space-y-3">
          {BLESSINGS.map((b) => (
            <li key={b.who} className="flex items-center gap-3 rounded-xl border border-line bg-cream/50 p-3">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-maroon text-white">{b.kind === 'video' ? <Video className="h-5 w-5" /> : <Mic className="h-5 w-5" />}</span>
              <span className="min-w-0 flex-1"><b className="block font-semibold text-ink">{b.who}</b><span className="block truncate text-sm text-muted">{b.line}</span></span>
              <span className="inline-flex items-center gap-1 text-sm text-muted"><Play className="h-4 w-4 text-maroon" />{b.len}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">An example blessings book (the names are made up)</figcaption>
    </figure>
  );
}
