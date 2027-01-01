'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { InvitePhotoField } from '@/components/dashboard/InvitePhotoField';
import { Check, ChevronDown, ChevronUp, Compass, Eye, Loader2, Pencil, Plus, Rocket, Trash2 } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { useEditorStore } from '@/stores/editor-store';
import { fieldErrors, inviteContentSchema } from '@/lib/validation';
import { pastDateErrors, todayIST } from '@/lib/format';
import { EVENT_PRESETS } from '@/lib/sample';
import { TemplateBrowser } from '@/components/templates/TemplateBrowser';
import type { InviteData } from '@/lib/types';
import { InviteView } from '@/components/invite/InviteView';
import { RsvpForm } from '@/components/invite/RsvpForm';
import { Shagun } from '@/components/invite/Shagun';
import { goToPage, PageLink } from '@/components/ui/PageLink';
import { DeleteInvite } from '@/components/invite/DeleteInvite';
import { getTemplate } from '@/lib/themes';
import { paintingOf } from '@/lib/templates/paintings';
import { BLESSING_SUGGESTIONS, DEFAULT_BLESSINGS, getLanguage, LANGUAGES, TRADITIONS } from '@/lib/templates/languages';
import { guestLangOf, traditionOf } from '@/lib/i18n/guest';
import { SongPicker } from '@/components/video/SongPicker';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { EDITOR_TOUR } from '@/components/tour/tours';
import { LinkSection } from '@/components/premium/LinkSection';
import { calmOccasion, OCCASION_INFO, occasionLang, occasionOf, OCCASIONS, singleName, namesOf } from '@/lib/occasions';
import type { LangCode } from '@/lib/templates/languages';
import { BlessingsOnInvite } from '@/components/blessings/BlessingsOnInvite';
import { startingPrice, UpgradeButton, useCanShare, useFeatures, usePlan } from '@/components/premium/Upgrade';
import { rupees } from '@/lib/payments/plan';

/** Just the editable fields (drops id, slug, published, updatedAt). */
const contentOf = (d: InviteData) =>
  Object.fromEntries(Object.keys(inviteContentSchema.shape).map((k) => [k, d[k as keyof InviteData]]));

// Site origin for share links, read without a setState-in-effect.

/** Each occasion's top lines in every language, once each (weddings use BLESSING_SUGGESTIONS). */
const LANG_CODES = LANGUAGES.map((l) => l.code as LangCode);
const OCCASION_TOPS = Object.fromEntries(OCCASIONS.filter((o) => o !== 'wedding').map((o) => [o,
  [...new Map(LANG_CODES.flatMap((lang) => occasionLang(o, lang).names.map((n) => [n.top, { text: n.top, lang }] as const))).values()]]));
/** The top line's placeholder for each occasion. */
const TOP_PLACEHOLDER = { wedding: '॥ शुभ विवाह ॥', engagement: '॥ शुभ सगाई ॥', 'griha-pravesh': '॥ शुभ गृह प्रवेश ॥', birthday: 'Happy Birthday', 'godh-bharai': '॥ शुभ गोद भराई ॥', naamkaran: '॥ शुभ नामकरण ॥', anniversary: 'Happy Anniversary', shradhanjali: '॥ ॐ शांति ॥' } as const;

export function InviteEditor({ id }: { id: string }) {
  const qc = useQueryClient();
  const { data, isPending, isError, error } = useQuery({ queryKey: queryKeys.invite(id), queryFn: () => api.getInvite(id) });
  const { draft, dirty, load, markSaved } = useEditorStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  // From the Video invite page's "Change design": Done goes back there.
  const fromVideo = useSearchParams().get('from') === 'video';

  // Load server data into the draft (only when switching invites, so a
  // background refetch never wipes unsaved typing).
  useEffect(() => {
    if (data && useEditorStore.getState().draft?.id !== data.id) load(data);
  }, [data, load]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    // Read at leave time: Done saves and then leaves in the same tick, before this effect re-runs.
    const h = (e: BeforeUnloadEvent) => { if (useEditorStore.getState().dirty) e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  // Links like /edit#design open at that section once the form is on the page.
  const hasDraft = !!draft;
  useEffect(() => {
    if (hasDraft && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hasDraft]);

  const save = useMutation({
    mutationFn: (extra: { published?: boolean }) => {
      const parsed = inviteContentSchema.safeParse(contentOf(draft!));
      if (!parsed.success) {
        setErrors(fieldErrors(parsed.error));
        throw new Error('Please fix the highlighted fields');
      }
      // Same rule as the server: dates you change can't be in the past.
      const past = pastDateErrors(parsed.data, data);
      if (Object.keys(past).length) {
        setErrors(past);
        throw new Error('Please pick today or a later date for the highlighted dates');
      }
      setErrors({});
      return api.updateInvite(id, { ...parsed.data, ...extra });
    },
    onSuccess: (invite) => {
      markSaved(invite);
      qc.setQueryData(queryKeys.invite(id), invite);
      qc.invalidateQueries({ queryKey: queryKeys.invites });
    },
  });

  if (isPending || (!draft && !isError)) return <div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>;
  if (isError) return <div className="container-page py-10"><p className="card p-6 text-red-800">{error.message}</p></div>;
  if (!draft) return null;

  return (
    <div className="pb-24 lg:pb-10">
      <EditorTopBar draft={draft} dirty={dirty} saving={save.isPending} onSave={(extra) => save.mutate(extra)} saveError={save.isError ? save.error.message : ''}
        toVideo={fromVideo}
        onDone={() => {
          const back = () => goToPage(fromVideo ? `/dashboard/invites/${id}/video` : `/dashboard/invites/${id}`);
          if (dirty) save.mutate({}, { onSuccess: back }); else back();
        }} />
      {/* First time in the editor: a short guided tour of every feature. */}
      <GuidedTour id="editor" steps={EDITOR_TOUR} />

      {/* Mobile tabs */}
      <div className="container-page mt-4 grid grid-cols-2 gap-2 lg:hidden" role="tablist">
        {(['edit', 'preview'] as const).map((t) => (
          <button key={t} role="tab" data-tour-tab={t} aria-selected={tab === t} onClick={() => setTab(t)}
            className={`btn ${tab === t ? 'bg-maroon text-white' : 'btn-outline'}`}>
            {t === 'edit' ? <><Pencil className="h-4 w-4" /> Edit</> : <><Eye className="h-4 w-4" /> Preview</>}
          </button>
        ))}
      </div>

      <div className="container-page mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className={tab === 'edit' ? 'block' : 'hidden lg:block'}>
          <EditorForm errors={errors} />
        </div>
        <div className={tab === 'preview' ? 'block' : 'hidden lg:block'}>
          <div className="lg:sticky lg:top-24">
            <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted">Live preview</p>
            <div data-tour="ed-preview" className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[2.2rem] border-[10px] border-ink bg-ink shadow-2xl">
              <div className="h-[72vh] max-h-[760px] overflow-y-auto rounded-[1.6rem] bg-white">
                <InviteView
                  framed
                  invite={draft}
                  rsvpSlot={<RsvpForm preview slug={draft.slug} events={draft.events.map((e) => e.name)} />}
                  shagunSlot={<Shagun upiId={draft.upiId} upiName={draft.upiName} couple={namesOf(draft.partner1, draft.partner2)} preview />}
                  blessingsSlot={<BlessingsOnInvite slug={draft.slug} couple={namesOf(draft.partner1, draft.partner2)} preview />}
                />
                <PreviewFooter invite={draft} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Editor's own bar: just the invite's state and Save / Publish. Sharing,
 * guests, shagun and blessings live in the main menu.
 */
function EditorTopBar({ draft, dirty, saving, onSave, onDone, saveError, toVideo }: {
  draft: InviteData; dirty: boolean; saving: boolean; onSave: (extra: { published?: boolean }) => void; onDone: () => void; saveError: string; toVideo: boolean;
}) {
  const shareable = useCanShare(draft);
  const plan = usePlan();

  return (
    <div className="border-b border-line bg-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-semibold text-maroon-900">{namesOf(draft.partner1, draft.partner2)}</p>
            <p className="text-xs text-muted">
              <span className={draft.published ? 'text-green-700' : 'text-amber-700'}>{draft.published ? '● Live' : '● Draft'}</span>
              {dirty ? ' · Unsaved changes' : ' · All changes saved'}
              {draft.published && !dirty && <> · <PageLink href={`/dashboard/invites/${draft.id}/share`} className="font-semibold text-maroon underline underline-offset-2">Share it</PageLink></>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TourButton id="editor"><Compass className="h-4 w-4" /> <span className="hidden sm:inline">Tour</span></TourButton>
          <button type="button" data-tour="ed-save" className="btn btn-outline btn-sm" disabled={!dirty || saving} onClick={() => onSave({})}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
          </button>
          {!draft.published && shareable === false ? (
            // Unpaid: publishing is what a package buys. Pays, then saves and publishes.
            <span data-tour="ed-publish" className="inline-flex">
              <UpgradeButton inviteId={draft.id} className="btn btn-primary btn-sm" onPaid={() => onSave({ published: true })}>
                Publish · from {rupees(startingPrice(plan, draft.occasion))}
              </UpgradeButton>
            </span>
          ) : !draft.published ? (
            <button type="button" data-tour="ed-publish" className="btn btn-primary btn-sm" disabled={saving} onClick={() => onSave({ published: true })}>
              <Rocket className="h-4 w-4" /> Publish
            </button>
          ) : (
            <button type="button" data-tour="ed-publish" className="btn btn-ghost btn-sm" disabled={saving} onClick={() => onSave({ published: false })}>Unpublish</button>
          )}
          {/* Back to the preview of My invite; saves first so nothing typed is lost. */}
          <button type="button" data-tour="ed-done" className="btn btn-outline btn-sm" disabled={saving} onClick={onDone}>
            <Check className="h-4 w-4" /> {toVideo ? (dirty ? 'Save & back to video' : 'Back to video') : dirty ? 'Save & done' : 'Done'}
          </button>
        </div>
      </div>
      {saveError && <p className="container-page pb-3 text-sm text-red-700" role="alert">{saveError}</p>}
    </div>
  );
}

function Section({ id, title, hint, tour, children }: { id?: string; title: string; hint?: string; tour?: string; children: React.ReactNode }) {
  return (
    <section id={id} data-tour={tour} className="card scroll-mt-4 p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold text-maroon-900">{title}</h2>
      {hint && <p className="mb-4 text-sm text-muted">{hint}</p>}
      <div className={hint ? '' : 'mt-4'}>{children}</div>
    </section>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

/** The photo on the invite (saved at once, not with the draft). Says so if it couldn't be saved while the invite was made. */
function CoverPhoto() {
  const { draft, patchSaved } = useEditorStore();
  const qc = useQueryClient();
  const retry = useSearchParams().get('photo') === 'retry';
  if (!draft) return null;
  return (
    <div>
      {retry && !draft.photos.cover && <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">Your invite is made, but the photo couldn’t be saved. Please add it again here.</p>}
      <InvitePhotoField invite={draft}
        note={occasionOf(draft) === 'birthday' ? 'Photo designs show it in the shape of the number, a frame or a polaroid. Guests who open your invite will see it.'
          : calmOccasion(occasionOf(draft)) ? 'A portrait to remember them by, in its frame. Guests who open the invite will see it.'
          : 'Designs with a photo show it in their frame. Guests who open your invite will see it.'}
        onSaved={(saved) => { qc.setQueryData(queryKeys.invite(draft.id), saved); patchSaved({ photos: saved.photos }); }} />
    </div>
  );
}

/** The Premium animated opening, and the couple's song (saved at once, not with the draft). */
function AnimationFields() {
  const { draft, update, patchSaved } = useEditorStore();
  const qc = useQueryClient();
  if (!draft) return null;
  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream/50 p-3.5">
        <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-maroon" checked={draft.animated !== false} onChange={(e) => update({ animated: e.target.checked })} />
        <span>
          <span className="block font-semibold text-ink">Animated opening</span>
          <span className="block text-sm text-muted">{draft.premium ? 'Guests see it when they open your link.' : 'Guests see it once your invite is published.'} Open your live invite to watch it.</span>
        </span>
      </label>
      <div>
        <p className="label">Music (optional)</p>
        <SongPicker inv={draft} onSaved={(saved) => { qc.setQueryData(queryKeys.invite(draft.id), saved); patchSaved({ song: saved.song }); }} />
      </div>
      <p className="text-sm"><PageLink href={`/dashboard/invites/${draft.id}/video?from=edit`} className="font-semibold text-maroon underline underline-offset-2">Make a video invite</PageLink> <span className="text-muted">with your photos and this song, for WhatsApp.</span></p>
    </div>
  );
}

/** "Language guests see" and "Tradition", each with an automatic choice that follows the design. */
function LanguageFields() {
  const { draft, update } = useEditorStore();
  if (!draft) return null;
  const design = getTemplate(draft.theme);
  const autoLang = getLanguage(guestLangOf({ ...draft, guestLang: '' }, design));
  const autoTradition = TRADITIONS.find((x) => x.id === traditionOf({ ...draft, tradition: '' }, design))!;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="guestLang" label="Language guests see">
        <select id="guestLang" className="input" value={draft.guestLang ?? ''} onChange={(e) => update({ guestLang: e.target.value as InviteData['guestLang'] })}>
          <option value="">Same as the invite ({autoLang.name})</option>
          {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}{l.code === 'en' ? '' : ` · ${l.native}`}</option>)}
        </select>
      </Field>
      <Field id="tradition" label="Tradition">
        <select id="tradition" className="input" value={draft.tradition ?? ''} onChange={(e) => update({ tradition: e.target.value as InviteData['tradition'] })}>
          <option value="">From the design ({autoTradition.name})</option>
          {TRADITIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </Field>
    </div>
  );
}

function EditorForm({ errors }: { errors: Record<string, string> }) {
  const { draft, update, updateEvent, addEvent, removeEvent, moveEvent } = useEditorStore();
  if (!draft) return null;
  const today = todayIST(); // date pickers start from today (India time)
  const text = (k: keyof InviteData) => ({
    id: k, className: 'input', value: String(draft[k] ?? ''), 'aria-invalid': !!errors[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update({ [k]: e.target.value } as Partial<InviteData>),
  });

  return (
    <div className="space-y-5">
      {/* The packages, or (with Plus or Complete) the short link. */}
      <LinkSection invite={draft} />

      <Section title={occasionOf(draft) === 'griha-pravesh' ? 'The hosts' : occasionOf(draft) === 'birthday' ? 'Whose birthday' : occasionOf(draft) === 'naamkaran' ? 'The baby' : occasionOf(draft) === 'shradhanjali' ? 'In memory of' : 'The couple'} tour="ed-couple">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="partner1" label={occasionOf(draft) === 'griha-pravesh' ? 'Host 1' : singleName(occasionOf(draft)) ? 'Name' : 'Partner 1'} error={errors.partner1}><input {...text('partner1')} /></Field>
          {occasionOf(draft) === 'birthday' ? (
            // A birthday: one name, and the age they're turning (drawn big on the birthday looks).
            <Field id="age" label="Turning (shown big on the invite)" error={errors.age}>
              <input id="age" type="number" inputMode="numeric" min={0} max={125} className="input" value={draft.age ?? ''}
                onChange={(e) => update({ age: e.target.value === '' ? null : Math.max(0, Math.min(125, Math.round(Number(e.target.value)))) })} />
            </Field>
          ) : singleName(occasionOf(draft)) ? null : <>{occasionOf(draft) === 'anniversary' && (
            <Field id="age" label="Years together" error={errors.age}>
              <input id="age" type="number" inputMode="numeric" min={0} max={125} className="input" value={draft.age ?? ''}
                onChange={(e) => update({ age: e.target.value === '' ? null : Math.max(0, Math.min(125, Math.round(Number(e.target.value)))) })} />
            </Field>
          )}<Field id="partner2" label={occasionOf(draft) === 'griha-pravesh' ? 'Host 2' : 'Partner 2'} error={errors.partner2}><input {...text('partner2')} /></Field></>}
          <Field id="blessing" label="Blessing (top line)">
            {/* Any language: suggestions in every script, or type your own. */}
            <input {...text('blessing')} dir="auto" list="blessing-options" placeholder={TOP_PLACEHOLDER[occasionOf(draft)]} />
            <datalist id="blessing-options">
              {(occasionOf(draft) === 'wedding' ? BLESSING_SUGGESTIONS : OCCASION_TOPS[occasionOf(draft)]).map((b) => <option key={b.text} value={b.text}>{getLanguage(b.lang).name}</option>)}
            </datalist>
            <p className="mt-1 text-xs text-muted">Pick one in your language from the list, or type your own.</p>
          </Field>
          <div className="sm:col-span-2">
            <Field id="message" label="Invitation message"><textarea {...text('message')} rows={2} className="input resize-none" /></Field>
          </div>
          {/* The photo on the invite: every occasion but a wedding (its couple's photos are in the video invite),
              and not with a painted design, whose picture is the whole scene. */}
          {occasionOf(draft) !== 'wedding' && !paintingOf(getTemplate(draft.theme).layout) && <div className="sm:col-span-2"><CoverPhoto /></div>}
        </div>
      </Section>

      <Section title={`${OCCASION_INFO[occasionOf(draft)].title} day`} tour="ed-day">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="weddingDate" label="Date" error={errors.weddingDate}><input type="date" min={today} {...text('weddingDate')} /></Field>
          <Field id="weddingTime" label="Muhurat / time (for countdown)" error={errors.weddingTime}><input type="time" {...text('weddingTime')} /></Field>
          <Field id="venue" label={OCCASION_INFO[occasionOf(draft)].venue}><input {...text('venue')} placeholder="The Leela Palace, Jaipur" /></Field>
          <Field id="city" label="City"><input {...text('city')} placeholder="Jaipur" /></Field>
        </div>
      </Section>

      <Section id="design" title="Design" tour="ed-design">
        <TemplateBrowser mode="pick" pageSize={8} occasion={occasionOf(draft)} selected={draft.theme} onSelect={(theme) => update({
          theme,
          // Swap the top line to the new design's language, unless the couple wrote their own.
          ...(!draft.blessing.trim() || DEFAULT_BLESSINGS.has(draft.blessing.trim()) ? { blessing: getTemplate(theme).sample.blessing } : {}),
        })} names={[draft.partner1 || 'A', singleName(occasionOf(draft)) ? '' : draft.partner2 || 'B']} />
      </Section>

      <Section title="Language & tradition" tour="ed-language" hint="Buttons, forms and dates on your invite appear in this language, and words like Shagun or Aashirwad follow your tradition.">
        <LanguageFields />
      </Section>

      {/* A Shradhanjali opens calmly, with no animation or music. */}
      {!calmOccasion(occasionOf(draft)) && (
        <Section title="Animation & music" tour="ed-animation" hint="Once published: guests open your invite with a short animation and falling petals, and your song if you add one (they can pause it). The same song plays in your video invite.">
          <AnimationFields />
        </Section>
      )}

      <Section title="Functions" tour="ed-functions" hint="Add every ceremony. Guests can choose which ones they'll attend.">
        <ol className="space-y-3">
          {draft.events.map((ev, i) => (
            <li key={ev.id} className="rounded-xl border border-line bg-cream/50 p-4">
              <div className="mb-3 flex items-center gap-2">
                <input aria-label="Emoji" className="input w-14 px-2 text-center text-lg" value={ev.emoji} onChange={(e) => updateEvent(ev.id, { emoji: e.target.value })} />
                <input aria-label="Function name" className="input font-semibold" value={ev.name} onChange={(e) => updateEvent(ev.id, { name: e.target.value })} />
                <div className="flex flex-none">
                  <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => moveEvent(ev.id, -1)} disabled={i === 0} aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
                  <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => moveEvent(ev.id, 1)} disabled={i === draft.events.length - 1} aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
                  <button type="button" className="btn btn-ghost btn-sm px-2 text-red-700" onClick={() => removeEvent(ev.id)} aria-label={`Remove ${ev.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id={`d-${ev.id}`} label="Date" error={errors[`events.${i}.date`]}>
                  <input id={`d-${ev.id}`} type="date" min={today} className="input" value={ev.date} aria-invalid={!!errors[`events.${i}.date`]} onChange={(e) => updateEvent(ev.id, { date: e.target.value })} />
                </Field>
                <Field id={`t-${ev.id}`} label="Time">
                  <input id={`t-${ev.id}`} className="input" value={ev.time} placeholder="7:30 PM" onChange={(e) => updateEvent(ev.id, { time: e.target.value })} />
                </Field>
                <Field id={`v-${ev.id}`} label="Venue">
                  <input id={`v-${ev.id}`} className="input" value={ev.venue} placeholder="Grand Ballroom" onChange={(e) => updateEvent(ev.id, { venue: e.target.value })} />
                </Field>
                <Field id={`m-${ev.id}`} label="Google Maps link (optional)" error={errors[`events.${i}.mapUrl`]}>
                  <input id={`m-${ev.id}`} className="input" value={ev.mapUrl} placeholder="https://maps.app.goo.gl/…" onChange={(e) => updateEvent(ev.id, { mapUrl: e.target.value })} />
                </Field>
                <div className="sm:col-span-2">
                  <Field id={`n-${ev.id}`} label="Note (optional)">
                    <input id={`n-${ev.id}`} className="input" value={ev.note} placeholder="Dress code: yellow" onChange={(e) => updateEvent(ev.id, { note: e.target.value })} />
                  </Field>
                </div>
              </div>
            </li>
          ))}
        </ol>
        {draft.events.length < 10 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {EVENT_PRESETS.filter((p) => !draft.events.some((e) => e.name === p.name)).map((p) => (
              <button key={p.name} type="button" className="chip bg-white hover:border-gold"
                onClick={() => addEvent({ ...p, date: draft.weddingDate, time: '', venue: '', mapUrl: '', note: '' })}>
                <Plus className="h-3.5 w-3.5" /> {p.emoji} {p.name}
              </button>
            ))}
            <button type="button" className="chip bg-white hover:border-gold"
              onClick={() => addEvent({ name: 'New function', emoji: '✨', date: draft.weddingDate, time: '', venue: '', mapUrl: '', note: '' })}>
              <Plus className="h-3.5 w-3.5" /> Custom
            </button>
          </div>
        )}
      </Section>

      <Section title={calmOccasion(occasionOf(draft)) ? 'Guest replies' : 'Guest replies & shagun'} tour="ed-rsvp">
        {/* Aashirwad: voice and video blessings from guests. */}
        <label className="mb-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream/50 p-3.5">
          <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-maroon" checked={draft.blessingsEnabled !== false} onChange={(e) => update({ blessingsEnabled: e.target.checked })} />
          <span>
            {calmOccasion(occasionOf(draft)) ? <>
              <span className="block font-semibold text-ink">Let guests send messages of condolence</span>
              <span className="block text-sm text-muted">Guests record a few words or a short video for the family, with their name. Only you see them, under <b>Messages</b> in the menu, unless you choose to show one on the invite.</span>
            </> : <>
              <span className="block font-semibold text-ink">Let guests send blessings (Aashirwad)</span>
              <span className="block text-sm text-muted">Guests record a short voice or video blessing with their name. Only you see them, under <b>Blessings</b> in the menu, unless you choose to show one on the invite.</span>
            </>}
          </span>
        </label>
        {/* Some families only want to send a beautiful card, without asking anyone to reply. */}
        <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream/50 p-3.5">
          <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-maroon" checked={draft.rsvpEnabled !== false} onChange={(e) => update({ rsvpEnabled: e.target.checked })} />
          <span>
            <span className="block font-semibold text-ink">Ask guests to reply (RSVP)</span>
            <span className="block text-sm text-muted">{draft.rsvpEnabled !== false
              ? 'Guests tell you if they’re coming, how many people and for which functions.'
              : 'Off: your invite is just the card, with functions and maps. No reply form.'}</span>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {draft.rsvpEnabled !== false && (
            <>
              <Field id="rsvpDeadline" label="Ask guests to reply by (optional)" error={errors.rsvpDeadline}><input type="date" min={today} max={draft.weddingDate || undefined} {...text('rsvpDeadline')} /></Field>
              <div className="hidden sm:block" />
            </>
          )}
          {!calmOccasion(occasionOf(draft)) && <>
            <Field id="upiId" label="UPI ID for shagun (optional)" error={errors.upiId}><input {...text('upiId')} placeholder="name@okhdfcbank" autoCapitalize="none" /></Field>
            <Field id="upiName" label="Name shown in UPI app"><input {...text('upiName')} placeholder="Aarav Sharma" /></Field>
          </>}
        </div>
        <p className="mt-3 rounded-xl bg-cream px-3 py-2.5 text-xs leading-relaxed text-muted">
          <b className="text-ink">Tips:</b> write the name exactly as your bank shows it, so guests can see they’re paying the right person.
          Guests can always pay by copying your UPI ID or scanning its QR code. One-tap “Open UPI app” links are often blocked for personal
          UPI IDs, but work with a free business UPI ID (Google Pay for Business, PhonePe Business, Paytm for Business).
        </p>
      </Section>

      <section data-tour="ed-delete" className="rounded-2xl border border-red-100 bg-white/60 p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-maroon-900">Delete invite</h2>
        <p className="mb-3 text-sm text-muted">Created by mistake? Remove this invite and its guest replies for good.</p>
        <DeleteInvite
          id={draft.id}
          published={draft.published}
          variant="section"
          onDeleted={() => {
            // Nothing left to save: clear the "unsaved changes" guard before leaving.
            useEditorStore.setState({ dirty: false });
            setTimeout(() => goToPage('/dashboard'), 0);
          }}
        />
      </section>
    </div>
  );
}

/** Bottom of the editor preview: what guests will (or won't yet) see there. */
function PreviewFooter({ invite }: { invite: InviteData }) {
  const plan = usePlan();
  const shareable = useCanShare(invite);
  const has = useFeatures(invite);
  if (!plan?.enabled || !has || has.noBrand) return null;
  return (
    <div className="bg-maroon-900 px-5 py-6 text-center text-cream">
      {shareable ? (
        <>
          <p className="font-display text-lg text-gold-200">“Made with love on Nimantran”</p>
          <p className="mt-1 text-xs text-cream/75">Guests see this footer. The Plus and Complete packages remove it.</p>
        </>
      ) : (
        <>
          <p className="font-display text-lg text-gold-200">Preview: only you can see this</p>
          <p className="mx-auto mt-1 max-w-[260px] text-xs text-cream/75">Guests can open your invite once you choose a package (from {rupees(startingPrice(plan, invite.occasion))}, once for this invite).</p>
        </>
      )}
    </div>
  );
}
