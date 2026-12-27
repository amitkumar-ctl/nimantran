'use client';
import { namesOf } from '@/lib/occasions';

/*
 * Asks a couple whose invite is live how Nimantran is working for them.
 * The review is emailed to the team; it's shown on the website only if
 * they tick the box (and the team adds it). Once sent or dismissed, it
 * doesn't ask again on this device.
 */
import { useState, useSyncExternalStore } from 'react';
import { Loader2, Star, X } from 'lucide-react';
import { api, ApiError } from '@/lib/api-client';
import type { InviteData } from '@/lib/types';

const KEY = 'nm_review_v1';
const subscribe = (cb: () => void) => { window.addEventListener('storage', cb); return () => window.removeEventListener('storage', cb); };

export function ReviewCard({ inv }: { inv: InviteData }) {
  const done = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) !== null, () => true);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [names, setNames] = useState(namesOf(inv.partner1, inv.partner2));
  const [city, setCity] = useState(inv.city ?? '');
  const [mayShow, setMayShow] = useState(true);
  const [state, setState] = useState<{ sending?: boolean; error?: string; sent?: boolean }>({});
  const close = (v: string) => { localStorage.setItem(KEY, v); window.dispatchEvent(new StorageEvent('storage')); };

  if (state.sent) {
    return (
      <section className="card mt-6 p-5 text-center" aria-live="polite">
        <p className="font-display text-2xl text-maroon-900">Thank you! 🙏</p>
        <p className="mt-1 text-sm text-muted">Your words help other couples find us.</p>
      </section>
    );
  }
  if (done) return null;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setState({ error: 'Choose how many stars.' });
    setState({ sending: true });
    try {
      await api.sendReview({ rating, text, names, city, mayShow, inviteId: inv.id });
      localStorage.setItem(KEY, 'sent');
      setState({ sent: true });
    } catch (err) {
      setState({ error: err instanceof ApiError ? err.message : 'Couldn’t send it. Please try again.' });
    }
  }

  return (
    <section className="card relative mt-6 p-5" aria-labelledby="rv-title">
      <button type="button" onClick={() => close('later')} className="absolute top-3 right-3 rounded-full p-1.5 text-muted hover:bg-cream" aria-label="Not now"><X className="h-4 w-4" /></button>
      <h2 id="rv-title" className="font-display text-2xl font-semibold text-maroon-900">How is Nimantran working for you?</h2>
      <p className="mt-1 text-sm text-muted">A few honest words help other couples decide. It takes a minute.</p>
      <form onSubmit={send} className="mt-3 space-y-3">
        <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="rounded p-0.5 text-gold">
              <Star className={`h-7 w-7 ${n <= rating ? 'fill-current' : 'opacity-40'}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <label className="block text-sm font-semibold text-ink">What did you like, or what was missing?
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={800} className="input mt-1 font-normal" required minLength={10} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold text-ink">Your names<input value={names} onChange={(e) => setNames(e.target.value)} maxLength={80} className="input mt-1 font-normal" required /></label>
          <label className="block text-sm font-semibold text-ink">City<input value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} className="input mt-1 font-normal" /></label>
        </div>
        <label className="flex items-start gap-2 text-sm text-ink">
          <input type="checkbox" checked={mayShow} onChange={(e) => setMayShow(e.target.checked)} className="mt-1" />
          You may show this review on the Nimantran website, with our names and city.
        </label>
        {state.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
        <button type="submit" className="btn btn-primary" disabled={state.sending}>{state.sending && <Loader2 className="h-4 w-4 animate-spin" />} Send review</button>
      </form>
    </section>
  );
}
