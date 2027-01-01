'use client';
import { calmOccasion, namesOf, OCCASION_INFO } from '@/lib/occasions';

import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PremiumOffer, useFeatures } from '@/components/premium/Upgrade';
import Link from 'next/link';
import { BookHeart, Check, ChevronDown, Compass, Download, Loader2, Pencil, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { SHAGUN_TOUR } from '@/components/tour/tours';
import { api, queryKeys, type ShagunInput } from '@/lib/api-client';
import { GiftFields } from '@/components/gifts/GiftFields';
import { HelperLinkPanel } from '@/components/gifts/HelperLinkPanel';
import { giftText, inr, isItemMethod, METHOD_LABEL, type GiftMethod } from '@/lib/gifts';
import { familyKey, nameMatches } from '@/lib/names';
import { fieldErrors, shagunEntrySchema } from '@/lib/validation';
import type { RsvpData, ShagunData } from '@/lib/types';

/*
 * Shagun register: everything the couple received at their wedding. Entries
 * come from guests ("I've sent shagun" on the invite, to check against the
 * bank app), from family helpers at the gift table, and from the couple.
 * Grouped by family, searchable in English or Hindi, printable.
 */

type Family = { key: string; name: string; entries: ShagunData[]; total: number };

function group(entries: ShagunData[]): Family[] {
  const map = new Map<string, Family>();
  for (const e of entries) {
    const key = familyKey(e.name) || e.name.toLowerCase();
    const f = map.get(key) ?? { key, name: e.name, entries: [], total: 0 };
    f.entries.push(e);
    if (e.confirmed) f.total += e.amount;
    map.set(key, f);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'en-IN'));
}

const who = (e: ShagunData) => (e.source === 'guest' ? 'Reported by guest' : e.source === 'helper' ? `Added by ${e.addedBy || 'a family helper'}` : 'Added by you');
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function ShagunBook({ id }: { id: string }) {
  const params = useSearchParams();
  const invite = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const has = useFeatures(invite.data);
  const shagun = useQuery({ queryKey: queryKeys.shagun(id), queryFn: () => api.listShagun(id), refetchInterval: 60_000 });
  const rsvps = useQuery({ queryKey: queryKeys.rsvps(id), queryFn: () => api.listRsvps(id) });
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  // "+ Add" on a guest-list row arrives here as ?name=…&rsvp=…
  const [form, setForm] = useState<{ entry?: ShagunData; name?: string; rsvpId?: string | null } | null>(() =>
    params.get('name') ? { name: params.get('name') ?? '', rsvpId: params.get('rsvp') } : null);

  const entries = useMemo(() => shagun.data ?? [], [shagun.data]);
  const families = useMemo(() => group(entries), [entries]);
  const shown = useMemo(() => families.filter((f) => !q.trim() || f.entries.some((e) => nameMatches(q, e.name))), [families, q]);
  const toCheck = entries.filter((e) => !e.confirmed);
  const stats = {
    received: entries.filter((e) => e.confirmed).reduce((n, e) => n + e.amount, 0),
    toCheck: toCheck.reduce((n, e) => n + e.amount, 0),
    items: entries.filter((e) => e.confirmed && e.amount === 0).length,
  };
  const couple = invite.data ? namesOf(invite.data.partner1, invite.data.partner2) : '';
  // "Aarav & Meera’s wedding", "Myra’s birthday", "Rohit & Priya’s griha pravesh"…
  const whose = couple && invite.data ? `${couple}’s ${OCCASION_INFO[invite.data.occasion].noun}` : '';

  // A prayer meeting has no shagun: the invite doesn't ask for it, so there is nothing to record.
  if (invite.data && calmOccasion(invite.data.occasion)) {
    return (
      <div className="container-page py-8 sm:py-10">
        <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><BookHeart className="h-7 w-7 text-gold" /> Shagun register</h1>
        <p className="card mt-6 max-w-2xl p-6 text-muted">A prayer meeting invite doesn’t ask for shagun, so there is no register for it. Guests’ messages are in <Link href={`/dashboard/invites/${id}/blessings`} className="text-maroon underline underline-offset-2">Messages of condolence</Link>.</p>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="print:hidden">
        {!shagun.isPending && <GuidedTour id="shagun" steps={SHAGUN_TOUR} />}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><BookHeart className="h-7 w-7 text-gold" /> Shagun register</h1>
            <p className="mt-1 max-w-2xl text-muted">{whose ? `${whose[0].toUpperCase()}${whose.slice(1)}. ` : ''}Every envelope, UPI shagun and gift you receive, in one place. UPI goes straight to your bank, so tick guests’ reports once you see them in your bank app.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TourButton id="shagun"><Compass className="h-4 w-4" /> Tour</TourButton>
            <div className="flex flex-wrap gap-2" data-tour="sr-export">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()} disabled={!entries.length}><Printer className="h-4 w-4" /> Print</button>
              <a href={`/api/invites/${id}/shagun?format=csv`} download className="btn btn-outline btn-sm"><Download className="h-4 w-4" /> Excel (CSV)</a>
            </div>
            <button type="button" data-tour="sr-add" className="btn btn-primary btn-sm" onClick={() => setForm({})}><Plus className="h-4 w-4" /> Add shagun</button>
          </div>
        </div>
        {has && !has.shagun && (
          <div className="mt-4 max-w-2xl">
            <PremiumOffer inviteId={id} minTier={2} reason="Guests can send shagun from your invite, and helpers can add envelopes, with the Plus and Complete packages." />
          </div>
        )}

        {form && (
          <EntryForm key={form.entry?.id ?? `new-${form.name ?? ''}`} inviteId={id} entry={form.entry} initialName={form.name} initialRsvp={form.rsvpId ?? null}
            families={families} rsvps={rsvps.data ?? []} onDone={() => setForm(null)} />
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" data-tour="sr-stats">
          <Stat label="Received" value={shagun.isPending ? '–' : inr(stats.received)} dark />
          <Stat label="To check" value={shagun.isPending ? '–' : inr(stats.toCheck)} note={toCheck.length ? `${toCheck.length} from guests` : undefined} />
          <Stat label="Gifts" value={String(stats.items)} note="gold, silver, items" />
          <Stat label="Families" value={String(families.length)} />
        </div>

        <div data-tour="sr-helper"><HelperLinkPanel inviteId={id} couple={couple || 'the'} /></div>

        {toCheck.length > 0 && (
          <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {toCheck.length} shagun {toCheck.length === 1 ? 'report' : 'reports'} from guests to check ({inr(stats.toCheck)}). Look in your bank or UPI app and tap <b>Received</b>.
          </p>
        )}

        <div className="relative mt-5" data-tour="sr-search">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input pl-10" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a family: verma, शर्मा, Kota…" aria-label="Search the register" />
        </div>

        {shagun.isPending ? <div className="card mt-4 h-60 animate-pulse" />
          : shagun.isError ? <p className="card mt-4 p-6 text-red-700" role="alert">{shagun.error.message}</p>
          : !families.length ? (
            <div className="card mt-4 p-8 text-center">
              <p className="font-display text-2xl font-semibold text-maroon-900">Nothing recorded yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">When guests tap “I’ve sent shagun” on your invite, it appears here. Add envelopes and gifts with <b>Add shagun</b>, or send a helper link to the cousins at the gift table.</p>
            </div>
          ) : !shown.length ? <p className="card mt-4 p-6 text-center text-muted">No family matches “{q}”.</p>
          : (
            <ul className="mt-4 space-y-2">
              {shown.map((f) => (
                <FamilyRow key={f.key} inviteId={id} family={f} open={open === f.key || shown.length === 1 || f.entries.some((e) => !e.confirmed)}
                  onToggle={() => setOpen(open === f.key ? null : f.key)}
                  onAdd={() => setForm({ name: f.name })} onEdit={(e) => setForm({ entry: e })} />
              ))}
            </ul>
          )}
      </div>

      <PrintRegister couple={whose} families={families} total={stats.received} />
    </div>
  );
}

function Stat({ label, value, note, dark = false }: { label: string; value: string; note?: string; dark?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${dark ? 'bg-maroon-900 text-gold-200' : 'card'}`}>
      <p className={`text-xs font-semibold tracking-wide uppercase ${dark ? 'text-gold-200/80' : 'text-muted'}`}>{label}</p>
      <p className={`font-display text-3xl font-semibold ${dark ? 'text-white' : 'text-maroon-900'}`}>{value}</p>
      {note && <p className={`text-xs ${dark ? 'text-gold-200/80' : 'text-muted'}`}>{note}</p>}
    </div>
  );
}

function FamilyRow({ inviteId, family: f, open, onToggle, onAdd, onEdit }: {
  inviteId: string; family: Family; open: boolean; onToggle: () => void; onAdd: () => void; onEdit: (e: ShagunData) => void;
}) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: queryKeys.shagun(inviteId) });
  const confirm = useMutation({ mutationFn: ({ id, v }: { id: string; v: boolean }) => api.updateShagun(inviteId, id, { confirmed: v }), onSuccess: refresh });
  const del = useMutation({ mutationFn: (id: string) => api.deleteShagun(inviteId, id), onSuccess: refresh });
  const unchecked = f.entries.filter((e) => !e.confirmed).length;
  const gifts = f.entries.filter((e) => e.confirmed && e.amount === 0);
  return (
    <li className={`card overflow-hidden ${unchecked ? 'border-amber-200' : ''}`}>
      <button type="button" className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={open} onClick={onToggle}>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">{f.name}</span>
          <span className="block text-xs text-muted">
            {f.entries.length} {f.entries.length === 1 ? 'entry' : 'entries'}
            {gifts.length > 0 && ` · ${gifts.map((g) => g.note || METHOD_LABEL[g.method]).join(', ')}`}
            {unchecked > 0 && <span className="ml-1 rounded bg-amber-100 px-1 text-amber-900">{unchecked} to check</span>}
          </span>
        </span>
        {f.total > 0 && <span className="font-display text-xl font-semibold text-maroon-900">{inr(f.total)}</span>}
        <ChevronDown className={`h-5 w-5 flex-none text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-line px-4 pt-1 pb-4">
          <ul className="divide-y divide-line">
            {f.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                <div className="min-w-40 flex-1">
                  <p className="font-semibold">{giftText(e)}{e.amount > 0 && e.note ? <span className="font-normal text-muted"> · {e.note}</span> : null}</p>
                  <p className="text-xs text-muted">{METHOD_LABEL[e.method]} · {who(e)} · {when(e.createdAt)}{e.name !== f.name && <> · as “{e.name}”</>}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${e.confirmed ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{e.confirmed ? 'Received' : 'To check'}</span>
                <span className="flex gap-1">
                  {!e.confirmed ? (
                    <button type="button" className="btn btn-sm bg-green-700 text-white hover:bg-green-800" disabled={confirm.isPending} onClick={() => confirm.mutate({ id: e.id, v: true })}><Check className="h-3.5 w-3.5" /> Received</button>
                  ) : e.source === 'guest' ? (
                    <button type="button" className="btn btn-ghost btn-sm" title="Mark as not received" disabled={confirm.isPending} onClick={() => confirm.mutate({ id: e.id, v: false })}>Undo</button>
                  ) : null}
                  <button type="button" className="btn btn-ghost btn-sm px-2" aria-label={`Edit entry from ${e.name}`} onClick={() => onEdit(e)}><Pencil className="h-4 w-4" /></button>
                  <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" aria-label={`Delete entry from ${e.name}`} disabled={del.isPending}
                    onClick={() => { if (window.confirm(`Delete ${giftText(e)} from ${e.name}?`)) del.mutate(e.id); }}><Trash2 className="h-4 w-4" /></button>
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-outline btn-sm mt-2" onClick={onAdd}><Plus className="h-4 w-4" /> Add more from {f.name}</button>
        </div>
      )}
    </li>
  );
}

function EntryForm({ inviteId, entry, initialName = '', initialRsvp, families, rsvps, onDone }: {
  inviteId: string; entry?: ShagunData; initialName?: string; initialRsvp: string | null; families: Family[]; rsvps: RsvpData[]; onDone: () => void;
}) {
  const qc = useQueryClient();
  const [f, setF] = useState<{ name: string; method: GiftMethod; amount: string; note: string }>({
    name: entry?.name ?? initialName, method: entry?.method ?? 'cash', amount: entry?.amount ? String(entry.amount) : '', note: entry?.note ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: (data: ShagunInput) => (entry ? api.updateShagun(inviteId, entry.id, data) : api.addShagun(inviteId, data)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.shagun(inviteId) }); onDone(); },
  });
  // Already in the register under this family: shown so the same envelope isn't added twice.
  const already = useMemo(() => {
    if (entry || f.name.trim().length < 2) return null;
    const key = familyKey(f.name);
    return families.find((x) => x.key === key) ?? null;
  }, [entry, f.name, families]);

  function submit(e: FormEvent) {
    e.preventDefault();
    // Link to the guest's reply when the name is exactly theirs (shows in the guest list's Shagun column).
    const rsvpId = entry ? entry.rsvpId : initialRsvp ?? rsvps.find((r) => r.name.trim().toLowerCase() === f.name.trim().toLowerCase())?.id ?? null;
    const parsed = shagunEntrySchema.safeParse({ ...f, amount: f.amount || (isItemMethod(f.method) ? '0' : ''), rsvpId });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    save.mutate(parsed.data as ShagunInput);
  }

  const names = [...new Set([...rsvps.map((r) => r.name), ...families.map((x) => x.name)])];
  return (
    <form onSubmit={submit} noValidate className="card mt-6 border-gold/60 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-2xl font-semibold text-maroon-900">{entry ? 'Edit entry' : 'Add shagun or gift'}</p>
        <button type="button" className="btn btn-ghost btn-sm px-2" aria-label="Close" onClick={onDone}><X className="h-4 w-4" /></button>
      </div>
      <div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
        <div>
          <label htmlFor="s-name" className="label">From whom</label>
          <input id="s-name" className="input" list="s-names" value={f.name} maxLength={80} autoComplete="off" placeholder="Sharma Parivar, Kota"
            onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!errors.name} autoFocus={!entry} />
          <datalist id="s-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
          {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name}</p>}
          {already && (
            <p className="mt-2 rounded-xl border border-gold bg-[#fff7e0] px-3 py-2 text-sm" role="status">
              Already recorded from <b>{already.name}</b>: {already.entries.map(giftText).join(', ')}. Add this only if it’s another envelope or gift.
            </p>
          )}
        </div>
        <div>
          <GiftFields idPrefix="s" method={f.method} amount={f.amount} note={f.note} errors={errors} onChange={(p) => setF({ ...f, ...p })} />
        </div>
      </div>
      {save.isError && <p className="mt-3 text-sm text-red-700" role="alert">{save.error.message}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {entry ? 'Save changes' : 'Add to register'}</button>
        <button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

/** Printed register: the familiar notebook layout. */
function PrintRegister({ couple, families, total }: { couple: string; families: Family[]; total: number }) {
  return (
    <div className="hidden print:block">
      <h1 className="font-display text-3xl font-semibold">Shagun register</h1>
      <p className="mb-4 text-sm">{couple ? `${couple} · ` : ''}Total received {inr(total)}</p>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b-2 border-black text-left">
            <th className="py-1 pr-2">#</th><th className="pr-2">From</th><th className="pr-2">How</th><th className="pr-2">Amount / gift</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {families.flatMap((f) => f.entries).map((e, n) => (
            <tr key={e.id} className="border-b border-black/20 align-top">
              <td className="py-1 pr-2">{n + 1}</td>
              <td className="pr-2 font-semibold">{e.name}</td>
              <td className="pr-2">{METHOD_LABEL[e.method]}</td>
              <td className="pr-2">{giftText(e)}{e.amount > 0 && e.note ? ` (${e.note})` : ''}</td>
              <td>{e.confirmed ? 'Received' : 'To check'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
