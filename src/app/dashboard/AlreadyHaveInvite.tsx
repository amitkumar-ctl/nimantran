'use client';
import { aOccasion, namesOf, OCCASION_INFO, type Occasion } from '@/lib/occasions';

/*
 * Shown when someone asks for a second wedding or engagement invite. Each
 * account has one of each, so we explain that and offer the ways forward: open
 * it, edit it, make an invite for another occasion, or delete it and start
 * again (with a clear second step saying what deleting loses).
 */
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Eye, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { goToPage } from '@/components/ui/PageLink';
import { formatLongDate } from '@/lib/format';
import type { InviteSummary } from '@/lib/types';

export function AlreadyHaveInvite({ invites, occasion, onStartNew, onOtherOccasion, onClose }: {
  /** The account's invites for this occasion. */
  invites: InviteSummary[];
  /** A one-per-account occasion: a wedding or an engagement. */
  occasion: Occasion;
  /** Make an invite for another occasion instead (a birthday, a griha pravesh…). */
  onOtherOccasion: () => void;
  /** The invite was deleted: show the start questions. */
  onStartNew: () => void;
  /** Closed without choosing (✕, Escape, outside). */
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [step, setStep] = useState<'choose' | 'confirm'>('choose');
  const first = useRef<HTMLButtonElement>(null);
  const inv = invites[0];
  const several = invites.length > 1;
  const couple = namesOf(inv.partner1, inv.partner2);
  const kind = OCCASION_INFO[occasion].noun;

  const del = useMutation({
    mutationFn: () => api.deleteInvite(inv.id),
    onSuccess: () => {
      qc.setQueryData<InviteSummary[]>(queryKeys.invites, (list) => list?.filter((i) => i.id !== inv.id));
      qc.removeQueries({ queryKey: queryKeys.invite(inv.id) });
      qc.invalidateQueries({ queryKey: queryKeys.invites });
      onStartNew();
    },
  });

  useEffect(() => { first.current?.focus(); }, [step]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !del.isPending) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, del.isPending]);

  // What deleting loses, said plainly for this invite.
  const losses = [
    inv.published && 'The link you shared stops working for guests.',
    inv.rsvpCount > 0 && `${inv.rsvpCount} guest ${inv.rsvpCount === 1 ? 'reply is' : 'replies are'} deleted.`,
    'Shagun records, blessings and family cards for it are deleted.',
    inv.premium && 'A package was paid for this invite. It does not move to a new invite.',
    inv.customSlug && `Your short link (/${inv.customSlug}) is released.`,
  ].filter(Boolean) as string[];

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[rgba(30,10,6,0.55)] p-4" onClick={() => !del.isPending && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="one-invite-title" className="relative w-full max-w-md animate-pop rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="btn btn-ghost btn-sm absolute top-3 right-3 px-2" aria-label="Close" disabled={del.isPending} onClick={onClose}><X className="h-4 w-4" /></button>

        {step === 'choose' ? (
          <>
            <h2 id="one-invite-title" className="pr-8 font-display text-3xl font-semibold text-maroon-900">You already have {aOccasion(occasion)} invite</h2>
            {several ? (
              <p className="mt-2 text-ink/80">Your account has {invites.length} {kind} invites from before, and new {kind} invites can’t be added. Open the one you’re working on and change anything in it. Invites for other occasions can be made anytime.</p>
            ) : (
              <>
                <p className="mt-2 text-ink/80">Each account has one {kind} invite. You can change its names, date, design and functions anytime, so you don’t need another. Invites for other occasions, like a birthday or a griha pravesh, can be made anytime.</p>
                <div className="mt-4 rounded-xl border border-line bg-cream px-4 py-3">
                  <p className="font-display text-xl font-semibold text-maroon-900">{couple}</p>
                  <p className="text-sm text-muted">{formatLongDate(inv.weddingDate)} · <span className={inv.published ? 'text-green-700' : 'text-amber-700'}>{inv.published ? 'Live' : 'Draft'}</span></p>
                </div>
              </>
            )}

            <div className="mt-5 grid gap-2">
              {several ? (
                <>
                  <button ref={first} type="button" className="btn btn-primary" onClick={onClose}>See my invites</button>
                  <button type="button" className="btn btn-outline" onClick={onOtherOccasion}><Plus className="h-4 w-4" /> Invite for another occasion</button>
                </>
              ) : (
                <>
                  <button ref={first} type="button" className="btn btn-primary" onClick={() => goToPage(`/dashboard/invites/${inv.id}/edit`)}><Pencil className="h-4 w-4" /> Edit my {kind} invite</button>
                  <button type="button" className="btn btn-outline" onClick={() => goToPage(`/dashboard/invites/${inv.id}`)}><Eye className="h-4 w-4" /> View my invite</button>
                  <button type="button" className="btn btn-outline" onClick={onOtherOccasion}><Plus className="h-4 w-4" /> Invite for another occasion</button>
                  <button type="button" className="btn btn-ghost mt-1 text-red-700 hover:bg-red-50" onClick={() => setStep('confirm')}><Trash2 className="h-4 w-4" /> Delete it and start a new one</button>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <h2 id="one-invite-title" className="flex items-center gap-2 pr-8 font-display text-3xl font-semibold text-red-800"><AlertTriangle className="h-6 w-6" /> Delete {couple}?</h2>
            <p className="mt-2 text-ink/80">Then you can start a new invite. This can’t be undone:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink">
              {losses.map((l) => <li key={l}>{l}</li>)}
            </ul>
            {del.isError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{del.error.message}</p>}
            <div className="mt-5 grid gap-2">
              <button ref={first} type="button" className="btn btn-primary" disabled={del.isPending} onClick={() => setStep('choose')}>Keep my invite</button>
              <button type="button" className="btn bg-red-700 text-white hover:bg-red-800" disabled={del.isPending} onClick={() => del.mutate()}>
                {del.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Yes, delete and start new
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
