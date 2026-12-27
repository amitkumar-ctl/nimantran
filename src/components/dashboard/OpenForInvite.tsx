'use client';
import { namesOf, OCCASION_INFO } from '@/lib/occasions';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { BookHeart, HeartHandshake, IdCard, Send, Users } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { PageLink } from '@/components/ui/PageLink';

type Section = { path: 'shagun' | 'blessings' | 'share' | 'cards' | 'guests'; title: string; icon: typeof BookHeart; empty: string };

const SECTIONS: Record<Section['path'], Section> = {
  shagun: { path: 'shagun', title: 'Shagun register', icon: BookHeart, empty: 'Your shagun register starts with your invite. Create it first; shagun guests send from it, and envelopes you record, all land here.' },
  share: { path: 'share', title: 'Share your invite', icon: Send, empty: 'Create your invite first; then you can share it on WhatsApp, as a QR code or as family cards.' },
  cards: { path: 'cards', title: 'Family cards', icon: IdCard, empty: 'Create your invite first; then make a card and a personal link for every family.' },
  guests: { path: 'guests', title: 'Guests', icon: Users, empty: 'Create your invite first; guests’ replies will appear here.' },
  blessings: { path: 'blessings', title: 'Blessings book', icon: HeartHandshake, empty: 'Your blessings book starts with your invite. Create it first; guests send their voice and video blessings from it.' },
};

/** Sends the family to this part of their invite; with several invites (a wedding, a birthday…), lets them pick. */
export function OpenForInvite({ section }: { section: Section['path'] }) {
  const { title, icon: Icon, empty } = SECTIONS[section];
  const router = useRouter();
  const { data: invites, isError, error } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites });
  const only = invites?.length === 1 ? invites[0].id : null;
  useEffect(() => { if (only) router.replace(`/dashboard/invites/${only}/${section}`); }, [only, router, section]);

  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-700" role="alert">{error.message}</p></div>;
  if (!invites || only) return <div className="container-page py-10"><div className="card h-60 animate-pulse" /></div>;
  return (
    <div className="container-page py-10">
      <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><Icon className="h-7 w-7 text-gold" /> {title}</h1>
      {invites.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="text-muted">{empty}</p>
          <PageLink href="/dashboard" className="btn btn-primary mt-4">Create your invite</PageLink>
        </div>
      ) : (
        <ul className="mt-6 space-y-2">
          {invites.map((i) => (
            <li key={i.id}><PageLink href={`/dashboard/invites/${i.id}/${section}`} className="card flex items-center justify-between p-4 hover:border-gold"><span><span className="font-semibold">{namesOf(i.partner1, i.partner2)}</span> <span className="text-sm text-muted">· {OCCASION_INFO[i.occasion].title}</span></span><span className="text-sm text-muted">Open {title.toLowerCase()} →</span></PageLink></li>
          ))}
        </ul>
      )}
    </div>
  );
}
