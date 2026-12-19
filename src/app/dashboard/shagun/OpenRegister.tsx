'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { BookHeart } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { PageLink } from '@/components/ui/PageLink';

/** Sends the couple to their invite's shagun register; with several invites (older accounts), lets them pick. */
export function OpenRegister() {
  const router = useRouter();
  const { data: invites, isError, error } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites });
  const only = invites?.length === 1 ? invites[0].id : null;
  useEffect(() => { if (only) router.replace(`/dashboard/invites/${only}/shagun`); }, [only, router]);

  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-700" role="alert">{error.message}</p></div>;
  if (!invites || only) return <div className="container-page py-10"><div className="card h-60 animate-pulse" /></div>;
  return (
    <div className="container-page py-10">
      <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><BookHeart className="h-7 w-7 text-gold" /> Shagun register</h1>
      {invites.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="text-muted">Your shagun register starts with your invite. Create it first; shagun guests send from it, and envelopes you record, all land here.</p>
          <PageLink href="/dashboard" className="btn btn-primary mt-4">Create your invite</PageLink>
        </div>
      ) : (
        <ul className="mt-6 space-y-2">
          {invites.map((i) => (
            <li key={i.id}><PageLink href={`/dashboard/invites/${i.id}/shagun`} className="card flex items-center justify-between p-4 hover:border-gold"><span className="font-semibold">{i.partner1} &amp; {i.partner2}</span><span className="text-sm text-muted">Open register →</span></PageLink></li>
          ))}
        </ul>
      )}
    </div>
  );
}
