'use client';

import { useEffect, useState } from 'react';
import { Heart, Mic, Video } from 'lucide-react';
import { Recorder } from './Recorder';
import { useGuestName } from '@/components/invite/styles/GuestName';
import type { BlessingData } from '@/lib/blessings-shared';
import { useGuestText } from '@/lib/i18n/guest/context';

/*
 * On the invite: blessings the couple chose to share (often an elder's), and
 * a way for the guest to send their own voice or video blessing.
 */
export function BlessingsOnInvite({ slug, couple, preview = false }: { slug: string; couple: string; preview?: boolean }) {
  const guest = useGuestName();
  const t = useGuestText();
  const [shared, setShared] = useState<BlessingData[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (preview) return;
    let alive = true;
    fetch(`/api/public/invites/${encodeURIComponent(slug)}/blessings`)
      .then((r) => (r.ok ? r.json() : { blessings: [] }))
      .then((d) => { if (alive) setShared(d.blessings ?? []); })
      .catch(() => {});
    return () => { alive = false; };
  }, [slug, preview]);

  return (
    <div lang={t.lang} dir={t.dir}>
      {shared.length > 0 && (
        <ul className="mb-6 space-y-3">
          {shared.map((b) => (
            <li key={b.id} className="rounded-2xl bg-white/85 p-3 text-left text-ink shadow-sm">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                {b.kind === 'video' ? <Video className="h-4 w-4 text-inv-primary" /> : <Mic className="h-4 w-4 text-inv-primary" />} {b.name}
              </p>
              {b.kind === 'video'
                ? <video src={b.url} controls playsInline preload="metadata" className="aspect-[4/3] w-full rounded-xl bg-black object-contain" />
                : <audio src={b.url} controls preload="none" className="w-full" />}
            </li>
          ))}
        </ul>
      )}
      {!open ? (
        <div className="text-center">
          <button type="button" className="btn btn-primary" disabled={preview} onClick={() => setOpen(true)}>
            <Heart className="h-4 w-4" /> {t.f.sendBlessing}
          </button>
          <p className="mt-2 text-sm opacity-75">{preview ? t.blessingPreview : t.blessingInvite(couple)}</p>
        </div>
      ) : (
        <Recorder saveUrl={`/api/public/invites/${encodeURIComponent(slug)}/blessings`}
          defaultName={guest ?? ''} sentText={t.f.thanksBlessing(couple)} />
      )}
    </div>
  );
}
