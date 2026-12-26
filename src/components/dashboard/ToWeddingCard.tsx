'use client';

/*
 * For an engagement invite: after the engagement, turn it into the wedding
 * invite in one step. It's the same invite, so its link, family cards, shagun
 * and blessings stay; the top line and functions become the wedding's, and
 * replies start fresh (the engagement's are kept, marked as such).
 */
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Sparkles } from 'lucide-react';
import { api, ApiError, queryKeys } from '@/lib/api-client';
import { todayIST } from '@/lib/format';
import type { InviteData } from '@/lib/types';

export function ToWeddingCard({ inv }: { inv: InviteData }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const go = useMutation({
    mutationFn: () => api.toWedding(inv.id, date),
    onSuccess: (invite) => { qc.setQueryData(queryKeys.invite(inv.id), invite); qc.invalidateQueries({ queryKey: queryKeys.invites }); setOpen(false); },
  });
  return (
    <section className="card mt-6 p-5" aria-labelledby="tw-title">
      <h2 id="tw-title" className="flex items-center gap-2 font-display text-2xl font-semibold text-maroon-900"><Sparkles className="h-5 w-5 text-gold" /> Next, the wedding</h2>
      <p className="mt-1 text-sm text-muted">After the engagement, turn this into your wedding invite. Your link, family cards, shagun and blessings stay. The top line and functions change to the wedding’s for you to edit, and replies start fresh for the wedding.</p>
      {open ? (
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (date) go.mutate(); }}>
          <label className="block text-sm font-semibold text-ink">Wedding date
            <input type="date" className="input mt-1 font-normal" min={todayIST()} value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <button type="submit" className="btn btn-primary" disabled={!date || go.isPending}>{go.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Turn into wedding invite</button>
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          {go.isError && <p className="w-full text-sm text-red-700" role="alert">{go.error instanceof ApiError ? go.error.message : 'Couldn’t change it. Please try again.'}</p>}
        </form>
      ) : (
        <button type="button" className="btn btn-outline mt-3" onClick={() => setOpen(true)}>Turn into wedding invite</button>
      )}
    </section>
  );
}
