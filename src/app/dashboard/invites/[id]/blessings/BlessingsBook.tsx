'use client';
import { calmOccasion, namesOf } from '@/lib/occasions';

import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PremiumOffer, useFeatures } from '@/components/premium/Upgrade';
import { Compass, Download, Eye, EyeOff, HeartHandshake, Mic, Play, Plus, Star, Trash2, Video, X } from 'lucide-react';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { BLESSINGS_TOUR } from '@/components/tour/tours';
import { api, queryKeys } from '@/lib/api-client';
import { Recorder } from '@/components/blessings/Recorder';
import type { BlessingData } from '@/lib/blessings-shared';

/*
 * The couple's blessings book: every voice and video blessing guests sent,
 * private to them. Star favourites, choose which (if any) play on the invite,
 * play them all one after another, download any to keep.
 */

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const fileName = (b: BlessingData) => `${b.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'blessing'}.${b.url.split('.').pop()?.split('?')[0] ?? 'mp4'}`;

export function BlessingsBook({ id }: { id: string }) {
  const qc = useQueryClient();
  const invite = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const has = useFeatures(invite.data);
  const list = useQuery({ queryKey: queryKeys.blessings(id), queryFn: () => api.listBlessings(id), refetchInterval: 60_000 });
  const [filter, setFilter] = useState<'all' | 'fav'>('all');
  const [recording, setRecording] = useState(false);
  const players = useRef(new Map<string, HTMLMediaElement>());

  const refresh = () => qc.invalidateQueries({ queryKey: queryKeys.blessings(id) });
  const update = useMutation({ mutationFn: ({ bid, data }: { bid: string; data: { featured?: boolean; favourite?: boolean } }) => api.updateBlessing(id, bid, data), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (bid: string) => api.deleteBlessing(id, bid), onSuccess: refresh });

  const all = list.data ?? [];
  const shown = filter === 'fav' ? all.filter((b) => b.favourite) : all;
  const minutes = all.reduce((n, b) => n + b.duration, 0);
  const couple = invite.data ? namesOf(invite.data.partner1, invite.data.partner2) : '';
  // A prayer meeting's guests leave messages of condolence, not blessings.
  const calm = !!invite.data && calmOccasion(invite.data.occasion);

  // Play all: oldest first, each one starts when the last ends.
  function playAll() {
    const order = [...shown].reverse().map((b) => players.current.get(b.id)).filter(Boolean) as HTMLMediaElement[];
    order.forEach((el, i) => { el.onended = () => { const next = order[i + 1]; if (next) { next.scrollIntoView({ behavior: 'smooth', block: 'center' }); void next.play(); } }; });
    if (order[0]) { order[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); void order[0].play(); }
  }

  return (
    <div className="container-page py-8 sm:py-10">
      {!list.isPending && <GuidedTour id="blessings" steps={BLESSINGS_TOUR} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><HeartHandshake className="h-7 w-7 text-gold" /> {calm ? 'Messages of condolence' : 'Blessings book'}</h1>
          <p className="mt-1 max-w-2xl text-muted">{calm ? `In memory of ${couple}. Voice and video messages from guests, with their names.` : <>{couple ? `${couple}. ` : ''}Voice and video blessings from your guests, with their names.</>} Only you can see them unless you choose <b>Show on invite</b>.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <TourButton id="blessings"><Compass className="h-4 w-4" /> Tour</TourButton>
          <button type="button" data-tour="bl-play" className="btn btn-outline btn-sm" onClick={playAll} disabled={!shown.length}><Play className="h-4 w-4" /> Play all</button>
          <button type="button" data-tour="bl-record" className="btn btn-primary btn-sm" onClick={() => setRecording((r) => !r)}>{recording ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {recording ? 'Close' : calm ? 'Record a family message' : 'Record a family blessing'}</button>
        </div>
      </div>

      {has && !has.blessings && (
        <div className="mt-4 max-w-2xl">
          <PremiumOffer inviteId={id} minTier={3} reason="Guests can record voice and video blessings from your invite with the Complete package." />
        </div>
      )}
      {invite.data?.blessingsEnabled === false && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">Guests can’t send {calm ? 'messages' : 'blessings'} right now. Turn on <b>{calm ? 'Let guests send messages of condolence' : 'Let guests send blessings'}</b> in the editor.</p>
      )}

      {recording && (
        <div className="mt-6 max-w-lg">
          <p className="mb-2 text-sm text-muted">Record Dadi ji, Nana ji or anyone at home. It plays on your invite for every guest (you can hide it later).</p>
          <Recorder saveUrl={`/api/invites/${id}/blessings`} nameLabel={calm ? 'Whose message is this?' : 'Whose blessing is this?'}
            sentText="Saved, and showing on your invite." onSent={refresh} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full border border-line bg-white p-1" data-tour="bl-filter">
          {(['all', 'fav'] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${filter === f ? 'bg-maroon text-white' : 'text-muted'}`}>
              {f === 'all' ? `All (${all.length})` : `Favourites (${all.filter((b) => b.favourite).length})`}
            </button>
          ))}
        </div>
        {all.length > 0 && <p className="text-sm text-muted">{mmss(minutes)} of {calm ? 'messages' : 'blessings'}</p>}
      </div>

      {list.isPending ? <div className="card mt-4 h-60 animate-pulse" />
        : list.isError ? <p className="card mt-4 p-6 text-red-700" role="alert">{list.error.message}</p>
        : !shown.length ? (
          <div className="card mt-4 p-8 text-center">
            <p className="font-display text-2xl font-semibold text-maroon-900">{filter === 'fav' ? 'No favourites yet' : calm ? 'No messages yet' : 'No blessings yet'}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">{filter === 'fav' ? 'Tap the star to keep one here.' : calm ? 'Guests see “Share a message” on your invite. Their voice and video messages will appear here.' : 'Guests see “Send your blessing” on your invite. Their voice and video blessings will appear here.'}</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((b, i) => (
              <li key={b.id} className="card flex flex-col p-4" data-tour={i === 0 ? 'bl-card' : undefined}>
                <div className="mb-3 flex items-start gap-2">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-maroon text-gold-200">{b.kind === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{b.name}</p>
                    <p className="text-xs text-muted">{b.fromCouple ? (calm ? 'From the family' : 'Family blessing') : 'From a guest'} · {when(b.createdAt)}{b.duration ? ` · ${mmss(b.duration)}` : ''}</p>
                  </div>
                  <button type="button" className={`btn btn-ghost btn-sm px-2 ${b.favourite ? 'text-gold' : 'text-muted'}`} aria-pressed={b.favourite} aria-label={b.favourite ? 'Remove from favourites' : 'Add to favourites'}
                    onClick={() => update.mutate({ bid: b.id, data: { favourite: !b.favourite } })}><Star className="h-5 w-5" fill={b.favourite ? 'currentColor' : 'none'} /></button>
                </div>
                {b.kind === 'video'
                  ? <video ref={(el) => { if (el) players.current.set(b.id, el); else players.current.delete(b.id); }} src={b.url} controls playsInline preload="metadata" className="aspect-[4/3] w-full rounded-xl bg-black object-contain" />
                  : <audio ref={(el) => { if (el) players.current.set(b.id, el); else players.current.delete(b.id); }} src={b.url} controls preload="metadata" className="w-full" />}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <button type="button" className={`btn btn-sm ${b.featured ? 'bg-[#fff3d1] text-[#5c3d06]' : 'btn-outline'}`} aria-pressed={b.featured}
                    onClick={() => update.mutate({ bid: b.id, data: { featured: !b.featured } })}>
                    {b.featured ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />} {b.featured ? 'On the invite' : 'Show on invite'}
                  </button>
                  <a href={b.url} download={fileName(b)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm"><Download className="h-4 w-4" /> Save</a>
                  <button type="button" className="btn btn-ghost btn-sm ml-auto px-2 text-red-700" aria-label={`Delete ${calm ? 'message' : 'blessing'} from ${b.name}`} disabled={remove.isPending}
                    onClick={() => { if (window.confirm(`Delete ${b.name}’s ${calm ? 'message' : 'blessing'}? This can’t be undone.`)) remove.mutate(b.id); }}><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
