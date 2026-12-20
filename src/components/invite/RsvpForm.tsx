'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus, Check, Loader2, Pencil, Users } from 'lucide-react';
import { rsvpSchema, fieldErrors, type RsvpInput } from '@/lib/validation';
import { PageLink } from '@/components/ui/PageLink';
import { useGuestText } from '@/lib/i18n/guest/context';
import type { GuestText } from '@/lib/i18n/guest';

/** Field errors in the guest's language (the schema's messages are English). */
const localErrors = (fields: Record<string, string>, t: GuestText) =>
  Object.fromEntries(Object.keys(fields).map((k) => [k, k === 'name' ? t.errName : k === 'phone' ? t.errPhone : t.errSend]));

type Props = { slug: string; events: string[]; preview?: boolean };
type SavedRsvp = Omit<RsvpInput, 'website'> & { updatedAt: string };
type MyShagun = { name: string; amount: number; message: string; confirmed: boolean };
export type MyRsvp = { isOwner: boolean; inviteId?: string; rsvp: SavedRsvp | null; shagun?: MyShagun | null };

const endpoint = (slug: string) => `/api/public/invites/${slug}/rsvp`;
/** Shared with the shagun box: one request tells both who this visitor is. */
export const myRsvpKey = (slug: string) => ['my-rsvp', slug] as const;

export async function fetchMyRsvp(slug: string): Promise<MyRsvp> {
  const res = await fetch(endpoint(slug), { cache: 'no-store' });
  if (!res.ok) return { isOwner: false, rsvp: null }; // fall back to a fresh form
  return res.json();
}

async function submitRsvp(slug: string, data: RsvpInput): Promise<{ updated: boolean }> {
  const res = await fetch(endpoint(slug), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.message ?? 'Could not send your reply'), { fields: body.fields });
  return body;
}

/**
 * RSVP area of the invite. Decides what this visitor sees:
 *  - the host (logged in as the invite's owner): a note + link to the guest list
 *  - a guest who already replied on this device: their reply + "Edit response"
 *  - everyone else: the RSVP form
 */
export function RsvpForm({ slug, events, preview = false }: Props) {
  if (preview) return <RsvpFields slug={slug} events={events} preview initial={blank(events)} onSaved={() => {}} />;
  return <LiveRsvp slug={slug} events={events} />;
}

const blank = (events: string[]): RsvpInput => ({
  name: '', phone: '', attending: true, guests: 1, events, dietary: '', message: '', website: '',
});

function LiveRsvp({ slug, events }: { slug: string; events: string[] }) {
  const qc = useQueryClient();
  const { data, isPending } = useQuery({ queryKey: myRsvpKey(slug), queryFn: () => fetchMyRsvp(slug), retry: false });
  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState<'new' | 'updated' | null>(null);
  const t = useGuestText();

  if (isPending) return <div className="card h-72 animate-pulse" aria-busy="true" aria-label={t.loadingReply} />;

  if (data?.isOwner) {
    return (
      <div className="card p-6 text-center sm:p-8" role="note" lang={t.lang} dir={t.dir}>
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-cream-2 text-inv-primary"><Users className="h-7 w-7" /></div>
        <p className="font-display text-2xl font-semibold text-inv-heading">{t.ownerTitle}</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{t.ownerBody}</p>
        <PageLink href={`/dashboard/invites/${data.inviteId}/guests`} className="btn btn-primary mt-5">{t.viewGuestList}</PageLink>
      </div>
    );
  }

  const saved = data?.rsvp ?? null;
  if (saved && !editing) {
    return <RsvpSummary rsvp={saved} justSaved={justSaved} onEdit={() => { setJustSaved(null); setEditing(true); }} />;
  }

  return (
    <RsvpFields
      key={saved?.updatedAt ?? 'new'}
      slug={slug}
      events={events}
      initial={saved ? { ...saved, website: '' } : blank(events)}
      isUpdate={!!saved}
      onCancel={saved ? () => setEditing(false) : undefined}
      onSaved={(sent, updated) => {
        qc.setQueryData<MyRsvp>(myRsvpKey(slug), (old) => ({ ...old, isOwner: false, rsvp: { ...sent, updatedAt: new Date().toISOString() } }));
        setJustSaved(updated ? 'updated' : 'new');
        setEditing(false);
      }}
    />
  );
}

function RsvpSummary({ rsvp, justSaved, onEdit }: { rsvp: SavedRsvp; justSaved: 'new' | 'updated' | null; onEdit: () => void }) {
  const t = useGuestText();
  const title = justSaved === 'updated'
    ? t.replyUpdated
    : justSaved === 'new'
      ? (rsvp.attending ? t.thanksComing : t.thanksNotComing)
      : t.alreadyReplied;
  return (
    <div className="card animate-fade-up p-6 text-center sm:p-8" role="status" lang={t.lang} dir={t.dir}>
      <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-cream-2 text-inv-primary"><Check className="h-7 w-7" /></div>
      <p className="font-display text-2xl font-semibold text-inv-heading">{title}</p>
      <dl className="mx-auto mt-4 max-w-xs space-y-1 text-left text-sm">
        <div className="flex justify-between gap-3"><dt className="text-muted">{t.name}</dt><dd className="font-semibold">{rsvp.name}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">{t.attending}</dt><dd className="font-semibold">{rsvp.attending ? t.yesPeople(rsvp.guests) : t.no}</dd></div>
        {rsvp.attending && rsvp.events.length > 0 && (
          <div className="flex justify-between gap-3"><dt className="text-muted">{t.functions}</dt><dd className="text-right font-semibold">{rsvp.events.join(', ')}</dd></div>
        )}
      </dl>
      <button type="button" onClick={onEdit} className="btn btn-outline mt-5"><Pencil className="h-4 w-4" /> {t.editReply}</button>
      <p className="mt-2 text-xs text-muted">{t.plansChanged}</p>
    </div>
  );
}

type FieldsProps = {
  slug: string;
  events: string[];
  initial: RsvpInput;
  preview?: boolean;
  isUpdate?: boolean;
  onCancel?: () => void;
  onSaved: (sent: Omit<RsvpInput, 'website'>, updated: boolean) => void;
};

function RsvpFields({ slug, events, initial, preview = false, isUpdate = false, onCancel, onSaved }: FieldsProps) {
  const [form, setForm] = useState<RsvpInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const t = useGuestText();

  const mutation = useMutation({
    mutationFn: (data: RsvpInput) => submitRsvp(slug, data),
    onSuccess: (res, sent) => {
      const { website: _w, ...rest } = sent;
      void _w;
      onSaved({ ...rest, guests: rest.attending ? rest.guests : 1, events: rest.attending ? rest.events : [] }, res.updated);
    },
    onError: (err: Error & { fields?: Record<string, string> }) => setErrors(localErrors(err.fields ?? {}, t)),
  });

  const set = <K extends keyof RsvpInput>(k: K, v: RsvpInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggleEvent = (name: string) =>
    set('events', form.events.includes(name) ? form.events.filter((e) => e !== name) : [...form.events, name]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (preview) return;
    const parsed = rsvpSchema.safeParse(form);
    if (!parsed.success) return setErrors(localErrors(fieldErrors(parsed.error), t));
    setErrors({});
    mutation.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-5 sm:p-6" noValidate lang={t.lang} dir={t.dir}>
      {isUpdate && <p className="rounded-lg bg-cream-2 px-3 py-2 text-sm text-inv-heading">{t.editingNote}</p>}
      <div>
        <label htmlFor="rsvp-name" className="label">{t.yourName}</label>
        <input id="rsvp-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} placeholder={t.namePlaceholder} />
        {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name}</p>}
      </div>

      <fieldset>
        <legend className="label">{t.attendingQuestion}</legend>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((v) => (
            <button key={String(v)} type="button" onClick={() => set('attending', v)} aria-pressed={form.attending === v}
              className={`btn ${form.attending === v ? 'bg-inv-primary text-white' : 'btn-outline'}`}>
              {v ? t.joyfullyYes : t.sadlyNo}
            </button>
          ))}
        </div>
      </fieldset>

      {form.attending && (
        <>
          <div>
            <span className="label" id="guests-label">{t.numberOfGuests}</span>
            <div className="flex items-center justify-between rounded-xl border border-line bg-white py-1.5 pr-1.5 pl-3.5" aria-labelledby="guests-label">
              <span className="text-[15px]">{t.people(form.guests)}</span>
              <span className="flex gap-1.5">
                <button type="button" className="grid h-9 w-9 place-items-center rounded-lg bg-cream-2 text-inv-primary disabled:opacity-40" onClick={() => set('guests', Math.max(1, form.guests - 1))} disabled={form.guests <= 1} aria-label={t.fewerGuests}><Minus className="h-4 w-4" /></button>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-lg bg-cream-2 text-inv-primary disabled:opacity-40" onClick={() => set('guests', Math.min(20, form.guests + 1))} disabled={form.guests >= 20} aria-label={t.moreGuests}><Plus className="h-4 w-4" /></button>
              </span>
            </div>
          </div>

          {events.length > 0 && (
            <fieldset>
              <legend className="label">{t.whichFunctions}</legend>
              <div className="flex flex-wrap gap-2">
                {events.map((ev) => {
                  const on = form.events.includes(ev);
                  return (
                    <button key={ev} type="button" onClick={() => toggleEvent(ev)} aria-pressed={on} className={`chip ${on ? 'chip-on' : 'bg-white'}`}>
                      {on && <Check className="h-3.5 w-3.5" />} {ev}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div>
            <label htmlFor="rsvp-diet" className="label">{t.dietary} <span className="normal-case tracking-normal opacity-70">{t.optional}</span></label>
            <input id="rsvp-diet" className="input" value={form.dietary} onChange={(e) => set('dietary', e.target.value)} placeholder={t.dietaryPlaceholder} />
          </div>
        </>
      )}

      <div>
        <label htmlFor="rsvp-phone" className="label">{t.phone} <span className="normal-case tracking-normal opacity-70">{t.optional}</span></label>
        <input id="rsvp-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} placeholder="+91 98xxxxxx10" dir="ltr" />
        {errors.phone && <p className="mt-1 text-xs text-red-700">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="rsvp-msg" className="label">{t.messageForCouple} <span className="normal-case tracking-normal opacity-70">{t.optional}</span></label>
        <textarea id="rsvp-msg" rows={2} className="input resize-none" value={form.message} onChange={(e) => set('message', e.target.value)} placeholder={t.messagePlaceholder} />
      </div>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={(e) => set('website', e.target.value)} />

      {mutation.isError && !Object.keys(errors).length && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{t.errSend}</p>
      )}

      <button type="submit" disabled={mutation.isPending || preview} className="btn w-full bg-inv-primary py-3.5 text-[15px] text-white shadow-lg">
        {mutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> {t.sending}</> : isUpdate ? t.updateReply : t.sendReply}
      </button>
      {onCancel && <button type="button" onClick={onCancel} className="btn btn-ghost w-full">{t.cancel}</button>}
      {preview && <p className="text-center text-xs text-muted">{t.replyPreview}</p>}
    </form>
  );
}
