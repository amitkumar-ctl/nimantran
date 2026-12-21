'use client';

import { useState, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clapperboard, Copy, ExternalLink, Loader2, Rocket, Send, Share2 } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { PageLink } from '@/components/ui/PageLink';
import { QrCodeButton } from '@/components/invite/QrCodeButton';
import { LinkSection } from '@/components/premium/LinkSection';
import { UpgradeButton, useCanShare, usePlan } from '@/components/premium/Upgrade';
import { getTemplate } from '@/lib/themes';
import { langSharePath } from '@/lib/links';
import { guestLangOf, guestText } from '@/lib/i18n/guest';
import { getLanguage } from '@/lib/templates/languages';
import { GuestLangSelect } from '@/components/invite/GuestLangSelect';
import { rupees } from '@/lib/payments/plan';
import { useEditorStore } from '@/stores/editor-store';

const noSubscribe = () => () => {};
const useOrigin = () => useSyncExternalStore(noSubscribe, () => window.location.origin, () => '');

/** Everything for sending the invite out: the link, WhatsApp, QR code, family cards, short link. */
export function ShareHub({ id }: { id: string }) {
  const qc = useQueryClient();
  const origin = useOrigin();
  const plan = usePlan();
  const { data: inv, isPending, isError, error } = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const shareable = useCanShare(inv);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState('');
  const publish = useMutation({
    mutationFn: () => api.updateInvite(id, { published: true }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.invite(id), updated);
      qc.invalidateQueries({ queryKey: queryKeys.invites });
      if (useEditorStore.getState().draft?.id === id) useEditorStore.getState().patchSaved({ published: true });
    },
  });

  if (isPending) return <div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-700" role="alert">{error.message}</p></div>;

  const couple = `${inv.partner1} & ${inv.partner2}`;
  const inviteLang = guestLangOf(inv, getTemplate(inv.theme));
  const link = `${origin}${langSharePath(inv, lang)}`;
  // The WhatsApp message is in the same language as the link.
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(guestText(getLanguage(lang || inviteLang).code).shareMessage(couple, link))}`;
  const copy = async () => { await navigator.clipboard.writeText(link).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1800); };

  return (
    <div className="container-page max-w-3xl py-8 sm:py-10">
      <h1 className="flex items-center gap-2 font-display text-4xl font-semibold text-maroon-900"><Send className="h-7 w-7 text-gold" /> Share your invite</h1>
      <p className="mt-1 text-muted">{couple}. One link for everyone, on WhatsApp or as a QR code on printed cards. For a personal card per family, use <b>Family cards</b>.</p>

      {!inv.published ? (
        <section className="mt-6 rounded-2xl border-2 border-gold bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold text-maroon-900">Publish your invite first</h2>
          <p className="mt-1 text-ink/80">Your invite is a draft that only you can see. Publish it to get your link, the WhatsApp button and a QR code for printed cards.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {shareable === false ? (
              <UpgradeButton inviteId={id} className="btn btn-primary">Publish · {plan ? rupees(plan.price) : ''}</UpgradeButton>
            ) : (
              <button type="button" className="btn btn-primary" disabled={publish.isPending || shareable === undefined} onClick={() => publish.mutate()}>
                {publish.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />} Publish
              </button>
            )}
            <PageLink href={`/dashboard/invites/${id}`} className="text-sm font-semibold text-maroon underline underline-offset-2">Check it in My invite first</PageLink>
          </div>
          {publish.isError && <p className="mt-3 text-sm text-red-700" role="alert">{publish.error.message}</p>}
        </section>
      ) : (
        <>
          <section className="card mt-6 p-5 sm:p-6" aria-labelledby="link-title" data-tour="sh-link">
            <h2 id="link-title" className="font-display text-2xl font-semibold text-maroon-900">One link for everyone</h2>
            <p className="mt-1 text-sm text-muted">WhatsApp shows a preview card with your names and date. Edit your invite anytime; the link stays the same.</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5" data-tour="sh-lang">
              <label htmlFor="share-lang" className="text-sm font-semibold text-ink">Guests read</label>
              <GuestLangSelect id="share-lang" value={lang} onChange={(l) => { setLang(l); setCopied(false); }} inviteLang={inviteLang} className="input w-auto py-2" />
              <p className="w-full text-xs text-muted">
                {lang
                  ? <>This link shows buttons, the reply form and dates in {getLanguage(lang).name}. Your names and everything you wrote stay as they are.</>
                  : <>Sending to guests who read another language? Pick it for a link in that language.</>}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream px-3.5 py-3">
              <span className="min-w-0 flex-1 truncate font-semibold text-ink">{link.replace(/^https?:\/\//, '')}</span>
              <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm px-2" aria-label="Open your invite"><ExternalLink className="h-4 w-4" /></a>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white"><Share2 className="h-4 w-4" /> Send on WhatsApp</a>
              <button type="button" className="btn btn-outline" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy link'}</button>
              <QrCodeButton link={link} slug={inv.slug} names={couple} colour={getTemplate(inv.theme).colors.heading} />
            </div>
            <p className="mt-2 text-xs text-muted">Printing cards? The QR code opens your invite when scanned, and always shows your latest changes.</p>
          </section>

        </>
      )}

      {/* A video of the invite for WhatsApp chats and Status. */}
      <section className="card mt-4 flex flex-wrap items-center gap-4 p-5 sm:p-6" aria-labelledby="video-title">
        <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-cream text-maroon"><Clapperboard className="h-6 w-6" /></span>
        <div className="min-w-0 flex-1">
          <h2 id="video-title" className="font-display text-2xl font-semibold text-maroon-900">Video invite</h2>
          <p className="text-sm text-muted">A 24-second video with your photos and music, for WhatsApp chats and your Status.</p>
        </div>
        <PageLink href={`/dashboard/invites/${id}/video`} className="btn btn-outline">Make your video</PageLink>
      </section>

      {/* Premium: your own short link (or the offer, for invites shared free before payments). */}
      {inv.published && <div className="mt-4"><LinkSection invite={inv} /></div>}
    </div>
  );
}
