'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, CloudOff, Loader2, RefreshCw } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { GiftFields } from '@/components/gifts/GiftFields';
import { giftText, isItemMethod, METHOD_LABEL, type GiftMethod } from '@/lib/gifts';
import { fieldErrors, helperGiftsSchema, type HelperGift } from '@/lib/validation';

/*
 * Wedding Gifts Diary, helper page: a cousin at the gift table adds each
 * envelope or gift as it comes. Venue signal is often poor, so every entry is
 * kept on the phone first and sent when possible; the server saves each one
 * once (by its id), so retries never make duplicates.
 */

type Mine = HelperGift & { sent: boolean; at: number };
type Info = { couple: string; weddingDate: string };

const store = (key: string) => ({
  info: `nm_gifts_info_${key}`,
  mine: `nm_gifts_mine_${key}`,
});
const HELPER = 'nm_gifts_helper';

function load<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
const newId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().replace(/-/g, '') : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`).slice(0, 32);

type Status = { kind: 'loading' } | { kind: 'ok'; info: Info } | { kind: 'off'; message: string };

export function HelperEntry({ linkKey }: { linkKey: string }) {
  const keys = store(linkKey);
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [mine, setMine] = useState<Mine[]>([]);
  const [helper, setHelper] = useState('');
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const sendingRef = useRef(false);

  // Restore what this phone already has (also works with no signal).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reading localStorage once after mount */
    setMine(load<Mine[]>(keys.mine, []));
    setHelper(load<string>(HELPER, ''));
    setOnline(navigator.onLine);
    const cached = load<Info | null>(keys.info, null);
    if (cached) setStatus({ kind: 'ok', info: cached });
    /* eslint-enable react-hooks/set-state-in-effect */
    fetch(`/api/gifts/${encodeURIComponent(linkKey)}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (r.ok) { save(keys.info, body); setStatus({ kind: 'ok', info: body as Info }); }
        else if (r.status === 404) { localStorage.removeItem(keys.info); setStatus({ kind: 'off', message: body.message ?? 'This helper link is switched off.' }); }
      })
      .catch(() => { if (!cached) setStatus({ kind: 'off', message: 'No internet right now. Open this link again once you have signal; after that it works offline.' }); });
  }, [linkKey, keys.info, keys.mine]);

  const flush = useCallback(async () => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSyncing(true);
    // One sender at a time across tabs of this phone (the server ignores repeats anyway).
    const run = async () => {
      const pending = load<Mine[]>(keys.mine, []).filter((m) => !m.sent);
      for (let i = 0; i < pending.length; i += 50) {
        const batch = pending.slice(i, i + 50).map(({ clientId, name, amount, method, note, helper: h }) => ({ clientId, name, amount, method, note, helper: h }));
        const r = await fetch(`/api/gifts/${encodeURIComponent(linkKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries: batch }) });
        const body = await r.json().catch(() => ({}));
        if (!r.ok) { setSyncError(body.message ?? 'Could not send yet. Will try again.'); break; }
        const done = new Set<string>(body.saved ?? []);
        const next = load<Mine[]>(keys.mine, []).map((m) => (done.has(m.clientId) ? { ...m, sent: true } : m));
        save(keys.mine, next);
        setMine(next);
        setSyncError('');
      }
    };
    try {
      if (navigator.locks) await navigator.locks.request(`nm-gifts-${linkKey}`, run);
      else await run();
    } catch {
      // Offline or flaky: the entries stay on the phone and go next time.
    } finally {
      sendingRef.current = false;
      setSyncing(false);
    }
  }, [keys.mine, linkKey]);

  // Send whenever signal comes back, the page is reopened, or every 20 s.
  useEffect(() => {
    const up = () => { setOnline(true); void flush(); };
    const down = () => setOnline(false);
    const vis = () => { if (document.visibilityState === 'visible') void flush(); };
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    document.addEventListener('visibilitychange', vis);
    const t = setInterval(() => void flush(), 20_000);
    const first = setTimeout(() => void flush(), 0);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); document.removeEventListener('visibilitychange', vis); clearInterval(t); clearTimeout(first); };
  }, [flush]);

  const add = (entry: Mine) => {
    const next = [entry, ...load<Mine[]>(keys.mine, [])].slice(0, 500);
    save(keys.mine, next);
    setMine(next);
    void flush();
  };

  if (status.kind === 'loading') return <main className="min-h-dvh bg-cream" />;
  if (status.kind === 'off') {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream p-6 text-center">
        <div className="max-w-sm">
          <BrandMark className="mx-auto h-12 w-12" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-maroon-900">Link not available</h1>
          <p className="mt-2 text-muted">{status.message}</p>
        </div>
      </main>
    );
  }

  const pending = mine.filter((m) => !m.sent).length;
  return (
    <main className="min-h-dvh bg-cream pb-28">
      <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-3">
          <BrandMark className="h-9 w-9 flex-none" />
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-semibold text-maroon-900">Gifts for {status.info.couple}</p>
            <p className="text-xs text-muted">Wedding Gifts Diary · helper</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-4 pt-4">
        {!helper ? <HelperName onSave={(n) => { save(HELPER, n); setHelper(n); }} />
          : <QuickEntry helper={helper} onAdd={add} onChangeHelper={() => setHelper('')} />}

        {mine.length > 0 && (
          <section className="mt-6" aria-labelledby="mine-title">
            <h2 id="mine-title" className="mb-2 text-sm font-semibold text-muted">Added on this phone ({mine.length})</h2>
            <ul className="card divide-y divide-line px-4">
              {mine.slice(0, 40).map((m) => (
                <li key={m.clientId} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.name}</p>
                    <p className="text-xs text-muted">{METHOD_LABEL[m.method]}{m.amount > 0 && m.note ? ` · ${m.note}` : ''} · {new Date(m.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</p>
                  </div>
                  <span className="font-semibold text-maroon-900">{giftText(m)}</span>
                  {m.sent ? <Check className="h-4 w-4 text-green-700" aria-label="Saved" /> : <CloudOff className="h-4 w-4 text-amber-700" aria-label="Waiting to send" />}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {(pending > 0 || !online) && (
        <div className="fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-lg items-center gap-2 rounded-xl border border-gold bg-[#fff7e0] px-3 py-2.5 text-sm shadow-lg" role="status">
          <span className="h-2 w-2 flex-none rounded-full bg-amber-500" aria-hidden="true" />
          <span className="flex-1">
            {pending > 0 ? `${pending} ${pending === 1 ? 'entry' : 'entries'} saved on this phone · ` : ''}
            {online ? (syncError || 'sending…') : 'no signal, will send when online'}
          </span>
          {online && pending > 0 && (
            <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => void flush()} disabled={syncing} aria-label="Send now">
              {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </button>
          )}
        </div>
      )}
    </main>
  );
}

function HelperName({ onSave }: { onSave: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <form className="card p-5" onSubmit={(e) => { e.preventDefault(); if (name.trim().length >= 2) onSave(name.trim().slice(0, 40)); }}>
      <h1 className="font-display text-2xl font-semibold text-maroon-900">Helping at the gift table?</h1>
      <p className="mt-1 text-sm text-muted">Add each envelope and gift as it comes. It goes straight into the family’s register, even if the signal drops.</p>
      <label htmlFor="h-me" className="label mt-4">Your name</label>
      <input id="h-me" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rohit (cousin)" autoComplete="name" />
      <button type="submit" className="btn btn-primary mt-3 w-full" disabled={name.trim().length < 2}>Start adding gifts</button>
    </form>
  );
}

function QuickEntry({ helper, onAdd, onChangeHelper }: { helper: string; onAdd: (m: Mine) => void; onChangeHelper: () => void }) {
  const [name, setName] = useState('');
  const [method, setMethod] = useState<GiftMethod>('cash');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [last, setLast] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const entry = { clientId: newId(), name, method, amount: amount || (isItemMethod(method) ? '0' : ''), note, helper };
    const parsed = helperGiftsSchema.safeParse({ entries: [entry] });
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      return setErrors(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k.replace(/^entries\.0\./, ''), v])));
    }
    setErrors({});
    onAdd({ ...parsed.data.entries[0], sent: false, at: Date.now() });
    setLast(`${parsed.data.entries[0].name}: ${giftText(parsed.data.entries[0])}`);
    setName(''); setAmount(''); setNote(''); setMethod('cash'); // most envelopes are cash
    nameRef.current?.focus();
  }

  return (
    <form onSubmit={submit} noValidate className="card p-4">
      <label htmlFor="h-name" className="label">Who gave it</label>
      <input id="h-name" ref={nameRef} className="input" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Sharma Parivar, Kota" aria-invalid={!!errors.name} autoComplete="off" />
      {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name}</p>}
      <div className="mt-3">
        <GiftFields idPrefix="h" method={method} amount={amount} note={note} errors={errors}
          onChange={(p) => { if (p.method) setMethod(p.method); if (p.amount !== undefined) setAmount(p.amount); if (p.note !== undefined) setNote(p.note); }} />
      </div>
      <button type="submit" className="btn btn-primary mt-4 w-full py-3">Save · next</button>
      {last && <p className="mt-2 text-center text-sm text-green-800" role="status"><Check className="inline h-4 w-4" /> Saved {last}</p>}
      <p className="mt-3 text-center text-xs text-muted">Adding as <b>{helper}</b> · <button type="button" className="underline" onClick={onChangeHelper}>change</button></p>
    </form>
  );
}
