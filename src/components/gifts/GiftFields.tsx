'use client';

import { METHOD_LABEL, QUICK_AMOUNTS, inr, isItemMethod, type GiftMethod } from '@/lib/gifts';

const ORDER: GiftMethod[] = ['cash', 'upi', 'gold', 'silver', 'gift', 'other'];

/** "What was given": method chips, quick amounts and a note. Shared by the diary and the helper page. */
export function GiftFields({ method, amount, note, onChange, errors = {}, idPrefix }: {
  method: GiftMethod; amount: string; note: string;
  onChange: (patch: Partial<{ method: GiftMethod; amount: string; note: string }>) => void;
  errors?: Record<string, string>; idPrefix: string;
}) {
  const item = isItemMethod(method);
  return (
    <>
      <fieldset>
        <legend className="label">What</legend>
        <div className="flex flex-wrap gap-1.5">
          {ORDER.map((m) => (
            <button key={m} type="button" aria-pressed={method === m} onClick={() => onChange({ method: m })}
              className={`rounded-full border px-3 py-1.5 text-sm ${method === m ? 'border-gold bg-[#f3e3b8] font-semibold text-maroon-900' : 'border-line bg-white'}`}>
              {METHOD_LABEL[m]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-3">
        <label htmlFor={`${idPrefix}-amount`} className="label">Amount{item && <span className="font-normal normal-case"> (optional for {METHOD_LABEL[method].toLowerCase()})</span>}</label>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_AMOUNTS.map((a) => (
            <button key={a} type="button" aria-pressed={amount === String(a)} onClick={() => onChange({ amount: String(a) })}
              className={`rounded-full border px-3 py-1.5 text-sm ${amount === String(a) ? 'border-gold bg-[#f3e3b8] font-semibold text-maroon-900' : 'border-line bg-white'}`}>
              {inr(a)}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">₹</span>
          <input id={`${idPrefix}-amount`} className="input pl-8" inputMode="numeric" value={amount} placeholder={item ? 'Leave empty if you don’t know' : '1100'}
            onChange={(e) => onChange({ amount: e.target.value.replace(/[^\d]/g, '') })} aria-invalid={!!errors.amount} />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-700">{errors.amount}</p>}
      </div>
      <div className="mt-3">
        <label htmlFor={`${idPrefix}-note`} className="label">{item ? 'What was it?' : 'Note (optional)'}</label>
        <input id={`${idPrefix}-note`} className="input" value={note} maxLength={200} placeholder={item ? 'Silver glass set, gold chain…' : 'Envelope at the reception…'}
          onChange={(e) => onChange({ note: e.target.value })} />
      </div>
    </>
  );
}
