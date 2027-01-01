'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Loader2, Share2, Users } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { PremiumOffer } from '@/components/premium/Upgrade';

/** In the shagun register: a link family members open to add gifts at the wedding. */
export function HelperLinkPanel({ inviteId, couple }: { inviteId: string; couple: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: queryKeys.giftHelpers(inviteId), queryFn: () => api.giftHelperLink(inviteId) });
  const set = (d: { key: string | null; allowed: boolean }) => qc.setQueryData(queryKeys.giftHelpers(inviteId), d);
  const make = useMutation({ mutationFn: () => api.makeGiftHelperLink(inviteId), onSuccess: set });
  const stop = useMutation({ mutationFn: () => api.stopGiftHelperLink(inviteId), onSuccess: set });
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  if (!data) return null;

  const link = data.key ? `${window.location.origin}/gifts/${data.key}` : '';
  const message = `Please help us note shagun and gifts at ${couple}’s wedding. Open this on your phone and add each envelope as it comes (works even with weak signal): ${link}`;

  return (
    <div className="card mt-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Users className="hidden h-5 w-5 flex-none text-gold sm:block" />
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-semibold">Let family members add gifts at the wedding</p>
          <p className="text-sm text-muted">Cousins at the gift table add envelopes on their own phones. They can only add entries; they can’t see this register.</p>
        </div>
        {!data.allowed ? (
          <button type="button" className="btn btn-outline btn-sm max-sm:w-full" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Get helper link</button>
        ) : !data.key ? (
          <button type="button" className="btn btn-primary btn-sm max-sm:w-full" disabled={make.isPending} onClick={() => make.mutate()}>{make.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create helper link</button>
        ) : null}
      </div>
      {!data.allowed && open && <div className="mt-3"><PremiumOffer inviteId={inviteId} compact minTier={2} reason="Helper links come with the shagun register." /></div>}
      {data.key && (
        <div className="mt-3 rounded-xl bg-cream p-3">
          <p className="truncate text-sm font-semibold">{link}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a className="btn btn-sm bg-[#25D366] text-white" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><Share2 className="h-4 w-4" /> Send on WhatsApp</a>
            <button type="button" className="btn btn-outline btn-sm" onClick={async () => { await navigator.clipboard.writeText(link).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={make.isPending} onClick={() => { if (window.confirm('Make a new link? The old one stops working.')) make.mutate(); }}>New link</button>
            <button type="button" className="btn btn-ghost btn-sm text-red-700" disabled={stop.isPending} onClick={() => stop.mutate()}>Switch off</button>
          </div>
        </div>
      )}
    </div>
  );
}
