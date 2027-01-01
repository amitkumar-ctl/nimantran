'use client';

/*
 * Starting an invite: occasion → tradition → community → language → (for an
 * engagement: what the family calls it) → names, date and design.
 * The answers pick the designs shown first, the functions and top line the
 * invite starts with, and the words guests read (Shagun / Salami / Gift…).
 * Each question can be skipped, and everything can be changed in the editor.
 * Back goes to the previous question and clears the answer given there; on
 * the first question it leaves the page.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Compass, Loader2 } from 'lucide-react';
import { startingPrice, usePlan } from '@/components/premium/Upgrade';
import { rupees } from '@/lib/payments/plan';
import { api, ApiError, queryKeys } from '@/lib/api-client';
import { createInviteSchema, fieldErrors } from '@/lib/validation';
import { DEFAULT_THEME, getTemplate, searchTemplates, type Theme } from '@/lib/themes';
import { getLanguage, LANGUAGES, scriptProps, type LangCode } from '@/lib/templates/languages';
import { calmOccasion, dateLabel, LOOK_OCCASIONS, OCCASION_INFO, occasionLang, singleName, type EngagementName, type Occasion } from '@/lib/occasions';
import { firstDesign, forOccasion, getTemplate as templateOf } from '@/lib/themes';
import { paintingOf } from '@/lib/templates/paintings';
import { communityLang, TRADITION_CHOICES, type Community, type TraditionChoice } from '@/lib/templates/communities';
import { TemplateBrowser } from '@/components/templates/TemplateBrowser';
import { pastDateErrors, todayIST } from '@/lib/format';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { DASHBOARD_TOUR } from '@/components/tour/tours';
import { goToPage, PageLink } from '@/components/ui/PageLink';
import { InvitePhotoField, type DraftPhoto } from '@/components/dashboard/InvitePhotoField';

type Step = 'occasion' | 'tradition' | 'community' | 'language' | 'name' | 'details';
const ALL_STEPS: { id: Step; name: string }[] = [
  { id: 'occasion', name: 'Occasion' }, { id: 'tradition', name: 'Tradition' }, { id: 'community', name: 'Community' },
  { id: 'language', name: 'Language' }, { id: 'name', name: 'Its name' }, { id: 'details', name: 'Names & design' },
];
type Answers = { occasion?: Occasion; tradition?: TraditionChoice; community?: Community; lang?: LangCode; name?: EngagementName };

/** Going back to a step clears its answer and every later one. */
function undoFrom(step: Step, a: Answers): Answers {
  switch (step) {
    case 'occasion': return {};
    case 'tradition': return { occasion: a.occasion };
    case 'community': return { occasion: a.occasion, tradition: a.tradition };
    case 'language': return { occasion: a.occasion, tradition: a.tradition, community: a.community };
    case 'name': return { ...a, name: undefined };
    default: return a;
  }
}

/** What's on offer now, and what's coming. */
const OCCASION_CHOICES = (['wedding', 'engagement', ...LOOK_OCCASIONS] as Occasion[]).map((id) => ({ id, title: OCCASION_INFO[id].title, note: OCCASION_INFO[id].note }));
const COMING: readonly (readonly [string, string])[] = [];

/** Whether an occasion has designs for a tradition (Griha Pravesh, for one, isn't offered for Nikah). */
const designsFor = new Map<string, boolean>();
function hasDesigns(culture: string, occasion: Occasion = 'wedding') {
  if (occasion === 'wedding' || occasion === 'engagement') return true;
  const k = `${occasion}:${culture}`;
  if (!designsFor.has(k)) designsFor.set(k, searchTemplates('', { culture, occasion }).length > 0);
  return designsFor.get(k)!;
}

/** lang, dir and font for a word in any script. */
function scriptAttrs(text: string) {
  const sp = scriptProps(text);
  return { lang: sp.lang, dir: sp.dir, className: sp.className };
}

/** A language's own name in its own script, e.g. தமிழ். */
function Native({ code, className = '' }: { code: LangCode; className?: string }) {
  const l = getLanguage(code);
  if (code === 'en') return <span className={className}>English</span>;
  const sp = scriptProps(l.native);
  return <span lang={sp.lang} dir={sp.dir} className={`${sp.className} ${className}`}>{l.native}</span>;
}

/** The first question: the occasion, unless it was chosen already (a home page card). */
function firstStep(template: Theme | null, occasion: Occasion | null): Step {
  if (!occasion) return 'occasion';
  // With a design picked too, its tradition is known: straight to the occasion's name (Roka, Vastu Shanti…), or the details.
  if (template) return occasion !== 'wedding' ? 'name' : 'details';
  return 'tradition';
}

type Prefill = { partner1?: string; partner2?: string; age?: string };

export function StartInvite({ template, occasion = null, made = {}, prefill = {} }: {
  template: Theme | null; occasion?: Occasion | null;
  /** Names (and age) already typed on the home page. */
  prefill?: Prefill;
  /** The wedding / engagement invite this account already has (one of each per account): shown as made, with a link. */
  made?: Partial<Record<Occasion, string>>;
}) {
  // Arriving with a design already picked (Designs page): its tradition is known, so after the occasion go to the details.
  const first = firstStep(template, occasion);
  const [step, setStepState] = useState<Step>(first);
  const [a, setA] = useState<Answers>(occasion ? { occasion } : {});

  // Each step is a history entry, so the phone's back button goes back a question, not off the page.
  useEffect(() => {
    if (!window.history.state?.startStep) window.history.replaceState({ ...window.history.state, startStep: step }, '');
    // Back (the button or the phone's): show that question again, without the answer given there.
    const onPop = (e: PopStateEvent) => { const s = e.state?.startStep as Step | undefined; if (s) { setStepState(s); setA((x) => undoFrom(s, x)); } };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the first step
  }, []);
  const go = (s: Step) => {
    window.history.pushState({ ...window.history.state, startStep: s }, '');
    setStepState(s);
    window.scrollTo({ top: 0 });
  };

  // Occasions other than weddings ask what the family calls it (Roka, Vastu Shanti…).
  const named = !!a.occasion && a.occasion !== 'wedding';
  /** After the language (or skipping ahead): the occasion's name, else the details. */
  const afterLanguage = (): Step => (named ? 'name' : 'details');
  function pickOccasion(o: Occasion) {
    setA({ occasion: o });
    go(template ? (o !== 'wedding' ? 'name' : 'details') : 'tradition');
  }
  function pickTradition(t: TraditionChoice) {
    if (t.communities.length === 1) {
      const c = t.communities[0];
      setA((x) => ({ occasion: x.occasion, tradition: t, community: c, lang: communityLang(c) }));
      go('language');
    } else {
      setA((x) => ({ occasion: x.occasion, tradition: t }));
      go('community');
    }
  }
  function pickCommunity(c: Community) {
    setA((x) => ({ ...x, community: c, lang: communityLang(c) }));
    go('language');
  }

  const STEPS = ALL_STEPS.filter((s) => (s.id !== 'name' || named) && (s.id !== 'occasion' || !occasion) && (!template || ['occasion', 'name', 'details'].includes(s.id)));
  const index = STEPS.findIndex((s) => s.id === step);
  const skippedCommunity = a.tradition?.communities.length === 1;
  // On the first question, Back leaves the page (to wherever the visitor came from, else home).
  const leave = () => (window.history.length > 1 ? window.history.back() : goToPage('/'));
  const back = step === first ? leave : () => window.history.back();
  // The engagement's name is suggested in the guests' language (the design's, if they skipped ahead).
  const nameLang: LangCode = a.lang ?? (template ? getLanguage(getTemplate(template).lang).code : 'en');

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-maroon-900">Start your invite</h1>
          <p className="text-muted">{step === 'details' ? 'Just the basics. You can change everything later.' : 'A few quick questions, so your invite starts with the right designs, functions and words.'}</p>
        </div>
        {step === 'details' && <TourButton id="dashboard"><Compass className="h-4 w-4" /> Tour</TourButton>}
      </div>

      {STEPS.length > 2 && (
        <ol className="mb-6 flex flex-wrap gap-x-3 gap-y-2 text-sm sm:gap-x-5" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s.id} aria-current={s.id === step ? 'step' : undefined}
              className={`flex items-center gap-1.5 ${s.id === step ? 'font-semibold text-maroon-900' : i < index ? 'text-ink' : 'text-muted'} ${s.id === 'community' && skippedCommunity ? 'line-through opacity-60' : ''}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${s.id === step ? 'bg-maroon text-white' : i < index ? 'bg-gold/30 text-maroon-900' : 'border border-line'}`}>
                {i < index ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={s.id === step ? '' : 'hidden sm:inline'}>{s.name}</span>
            </li>
          ))}
        </ol>
      )}

      {step === 'occasion' && (
        <Question title="What are you inviting for?" hint="It decides the wording, the functions your invite starts with and the designs we show first." onBack={leave}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {OCCASION_CHOICES.map((o) => (
              <li key={o.id}>
                {made[o.id] ? (
                  <PageLink href={`/dashboard/invites/${made[o.id]}`}
                    className="flex h-full w-full flex-col items-start rounded-2xl border-2 border-dashed border-line bg-white/60 p-4 text-left transition hover:border-gold">
                    <span className="mb-1.5 flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800"><Check className="h-3 w-3" /> You have one</span>
                    <span className="font-display text-xl leading-tight font-semibold text-maroon-900">{o.title}</span>
                    <span className="mt-1 text-xs text-muted">One per account. <span className="text-maroon underline underline-offset-2">Open it</span></span>
                  </PageLink>
                ) : <ChoiceCard on={a.occasion === o.id} onClick={() => pickOccasion(o.id)} title={o.title} note={o.note} />}
              </li>
            ))}
            {COMING.map(([title, note]) => (
              <li key={title} className="relative flex h-full flex-col items-start rounded-2xl border-2 border-dashed border-line bg-white/60 p-4 opacity-70">
                <span className="mb-1.5 rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-muted">Coming soon</span>
                <span className="font-display text-xl leading-tight font-semibold text-maroon-900">{title}</span>
                <span className="mt-1 text-xs text-muted">{note}</span>
              </li>
            ))}
          </ul>
        </Question>
      )}

      {step === 'tradition' && (
        <Question title={`Which tradition is the ${named ? 'family' : 'wedding'}?`} hint="It decides the functions your invite starts with, and words like Shagun or Salami, Aashirwad or Duas." onBack={back}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {TRADITION_CHOICES.filter((t) => t.communities.some((c) => hasDesigns(c.culture, a.occasion))).map((t) => (
              <li key={t.id}>
                <ChoiceCard on={a.tradition?.id === t.id} onClick={() => pickTradition(t)} title={t.name} note={named ? undefined : t.note} />
              </li>
            ))}
          </ul>
          <SkipLink onClick={() => { setA((x) => ({ occasion: x.occasion })); go(afterLanguage()); }} />
        </Question>
      )}

      {step === 'community' && a.tradition && (
        <Question title={`Which ${a.tradition.id === 'hindu' ? 'community or region' : 'community'}?`} hint="We’ll show its designs first, with the top line and functions families there use." onBack={back}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {a.tradition.communities.filter((c) => hasDesigns(c.culture, a.occasion)).map((c) => {
              const lang = communityLang(c);
              return (
                <li key={`${c.culture}-${c.name}`}>
                  <ChoiceCard on={a.community === c} onClick={() => pickCommunity(c)} title={c.name}
                    native={lang !== 'en' ? <Native code={lang} className="text-base" /> : undefined} note={c.note} />
                </li>
              );
            })}
          </ul>
          <SkipLink onClick={() => { setA((x) => ({ occasion: x.occasion, tradition: x.tradition })); go(afterLanguage()); }} label="Skip, show all designs" />
        </Question>
      )}

      {step === 'language' && a.community && (
        <LanguageStep recommended={communityLang(a.community)} chosen={a.lang} onBack={back}
          onPick={(lang) => { setA((x) => ({ ...x, lang })); go(afterLanguage()); }} />
      )}

      {step === 'name' && (
        <Question title="What does your family call it?" hint="It becomes your invite’s top line and its first function. You can change both later." onBack={back}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {a.occasion && a.occasion !== 'wedding' && [...occasionLang(a.occasion, nameLang).names, ...(nameLang === 'en' ? [] : occasionLang(a.occasion, 'en').names.slice(0, 1))].map((nm) => (
              <li key={`${nm.label}-${nm.top}`}>
                <ChoiceCard on={a.name === nm} onClick={() => { setA((x) => ({ ...x, name: nm })); go('details'); }} title={nm.label}
                  native={nm.native !== nm.label ? <span {...scriptAttrs(nm.native)}>{nm.native}</span> : undefined} note={nm.top !== nm.native && nm.top !== nm.label ? nm.top : undefined} />
              </li>
            ))}
          </ul>
        </Question>
      )}

      {step === 'details' && (
        <>
          <GuidedTour id="dashboard" steps={DASHBOARD_TOUR} />
          {(a.tradition || named) && (
            <div data-tour="create-choices" className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm">
              <span className="text-muted">Your invite:</span>
              {named && a.occasion && <span className="chip">{OCCASION_INFO[a.occasion].title}{a.name ? <>: <span {...scriptAttrs(a.name.native)} className={`ml-1 ${scriptAttrs(a.name.native).className}`}>{a.name.native}</span></> : ''}</span>}
              {a.tradition && <span className="chip">{a.tradition.name}</span>}
              {a.community && <span className="chip">{a.community.name}</span>}
              {a.lang && <span className="chip">Guests read <Native code={a.lang} className="ml-1" /></span>}
              <button type="button" className="ml-auto text-maroon underline underline-offset-2" onClick={() => { setA(occasion ? { occasion } : {}); go(first); }}>Change</button>
            </div>
          )}
          <CreateInviteCard prefill={prefill} key={`${template}-${a.occasion}-${a.community?.culture}-${a.lang}-${a.name?.top}`} template={template} answers={a} />
        </>
      )}
    </div>
  );
}

function Question({ title, hint, onBack, children }: { title: string; hint: string; onBack?: () => void; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-8" aria-labelledby="start-q">
      {onBack && <button type="button" className="btn btn-ghost btn-sm -ml-2 mb-2" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Back</button>}
      <h2 id="start-q" className="font-display text-3xl font-semibold text-maroon-900">{title}</h2>
      <p className="mt-1 mb-6 max-w-2xl text-sm text-muted">{hint}</p>
      {children}
    </section>
  );
}

function ChoiceCard({ title, note, native, on, onClick, badge }: { title: string; note?: string; native?: React.ReactNode; on: boolean; onClick: () => void; badge?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`flex h-full w-full flex-col items-start rounded-2xl border-2 bg-white p-4 text-left transition hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon ${on ? 'border-maroon' : 'border-line'}`}>
      {badge && <span className="mb-1.5 rounded-full bg-[#fff3d1] px-2 py-0.5 text-[11px] font-semibold text-[#7a5410]">{badge}</span>}
      <span className="font-display text-xl leading-tight font-semibold text-maroon-900">{title}</span>
      {native && <span className="mt-0.5 text-maroon-900/80">{native}</span>}
      {note && <span className="mt-1 text-xs text-muted">{note}</span>}
    </button>
  );
}

function SkipLink({ onClick, label = 'Skip these questions' }: { onClick: () => void; label?: string }) {
  return <button type="button" className="mt-6 text-sm text-muted underline underline-offset-2 hover:text-ink" onClick={onClick}>{label}</button>;
}

function LanguageStep({ recommended, chosen, onPick, onBack }: { recommended: LangCode; chosen?: LangCode; onPick: (l: LangCode) => void; onBack: () => void }) {
  const main = [...new Set<LangCode>([recommended, 'en', 'hi'])];
  const [more, setMore] = useState(!!chosen && !main.includes(chosen));
  return (
    <Question title="Which language should your guests read?" onBack={onBack}
      hint="For the buttons, the reply form, dates and the shagun box on your invite. Your names and everything you write stay exactly as you type them.">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {main.map((code) => (
          <li key={code}>
            <ChoiceCard on={chosen === code} onClick={() => onPick(code)} badge={code === recommended ? 'Suggested' : undefined}
              title={getLanguage(code).name} native={code !== 'en' ? <Native code={code} className="text-lg" /> : undefined}
              note={code === 'en' ? 'Good for guests from many states' : undefined} />
          </li>
        ))}
      </ul>
      {more ? (
        <div className="mt-5">
          <p className="label">Other languages</p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.filter((l) => !main.includes(l.code)).map((l) => (
              <button key={l.code} type="button" aria-pressed={chosen === l.code} onClick={() => onPick(l.code)}
                className={`chip bg-white hover:border-gold ${chosen === l.code ? 'border-maroon' : ''}`}>
                <Native code={l.code} /> <span className="text-xs text-muted">{l.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button type="button" className="mt-5 text-sm text-maroon underline underline-offset-2" onClick={() => setMore(true)}>Another language</button>
      )}
    </Question>
  );
}

/**
 * The design a new invite starts with: the one picked on the Designs page if it suits the occasion,
 * else the community's first design for the occasion, else the occasion's first design in the picked design's language.
 */
function startTheme(template: Theme | null, culture: string | undefined, occasion: Occasion): Theme {
  if (template && forOccasion(templateOf(template), occasion)) return template;
  if (occasion === 'wedding' || occasion === 'engagement') return (culture && searchTemplates('', { culture })[0]?.id) || DEFAULT_THEME;
  return firstDesign(occasion, culture ? { culture } : template ? { lang: templateOf(template).lang } : {}) ?? DEFAULT_THEME;
}

/**
 * "Turning": the age a birthday is for, shown big on the invite (a foil balloon,
 * gold numerals, a photo in the number's shape). A big number with − and +,
 * and the ages people choose most, a tap away. Empty means no age.
 */
const COMMON_AGES = [1, 2, 3, 5, 10, 16, 18, 21, 25, 30, 40, 50, 60, 75];
function AgePicker({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const n = value.trim() ? Number(value) : null;
  const step = (d: number) => onChange(String(Math.min(125, Math.max(0, (n ?? (d > 0 ? 0 : 2)) + d))));
  return (
    <div>
      <label htmlFor="age" className="label">Turning <span className="font-normal normal-case text-muted">how old? Shown big on the invite</span></label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-2xl border border-line bg-white p-1">
          <button type="button" className="btn btn-ghost h-11 w-11 p-0 text-xl" aria-label="One year younger" onClick={() => step(-1)} disabled={n === 0}>−</button>
          <input id="age" type="number" inputMode="numeric" min={0} max={125} placeholder="—" value={value} aria-invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
            className="w-20 border-0 bg-transparent text-center font-display text-4xl font-semibold text-maroon-900 [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none" />
          <button type="button" className="btn btn-ghost h-11 w-11 p-0 text-xl" aria-label="One year older" onClick={() => step(1)}>+</button>
        </div>
        <ul className="flex flex-wrap gap-1.5" aria-label="Common ages">
          {COMMON_AGES.map((a) => (
            <li key={a}><button type="button" aria-pressed={n === a} onClick={() => onChange(String(a))}
              className={`h-9 min-w-9 rounded-full border px-2.5 text-sm font-semibold transition ${n === a ? 'border-maroon bg-maroon text-white' : 'border-line bg-white text-ink hover:border-gold'}`}>{a}</button></li>
          ))}
        </ul>
      </div>
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : <p className="mt-1 text-xs text-muted">As a balloon, in gold, or as the shape of the photo. Leave it empty for no age.</p>}
    </div>
  );
}

function CreateInviteCard({ template, answers, prefill = {} }: { template: Theme | null; answers: Answers; prefill?: Prefill }) {
  const qc = useQueryClient();
  const plan = usePlan();
  const culture = answers.community?.culture;
  const [form, setForm] = useState(() => ({
    partner1: prefill.partner1 ?? '', partner2: prefill.partner2 ?? '', weddingDate: '', age: prefill.age ?? '',
    // The community's first design, unless one was already picked on the Designs page.
    theme: startTheme(template, culture, answers.occasion ?? 'wedding'),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The photo on the invite, held here until the invite exists, then saved with it.
  const [photo, setPhoto] = useState<DraftPhoto | null>(null);

  const create = useMutation({
    mutationFn: async (data: Parameters<typeof api.createInvite>[0]) => {
      const invite = await api.createInvite(data);
      if (!photo || (answers.occasion ?? 'wedding') === 'wedding' || paintingOf(templateOf(data.theme).layout)) return { invite, photoFailed: false };
      // A photo that can't be saved doesn't stop the invite: the editor says so, and it can be added there.
      try { return { invite: await api.uploadPhoto(invite.id, 'cover', photo.crop, photo.file), photoFailed: false }; }
      catch { return { invite, photoFailed: true }; }
    },
    onSuccess: ({ invite, photoFailed }) => {
      qc.invalidateQueries({ queryKey: queryKeys.invites });
      qc.setQueryData(queryKeys.invite(invite.id), invite);
      goToPage(`/dashboard/invites/${invite.id}/edit${photoFailed ? '?photo=retry' : ''}`); // a new invite goes straight to filling it in; full load: see PageLink
    },
    onError: (err) => setErrors(err instanceof ApiError && err.fields ? err.fields : {}),
  });

  /** Show what's missing: scroll to the first field with a problem and put the cursor in it. */
  function showErrors(errs: Record<string, string>) {
    // The date's message names the occasion ("Pick the godh bharai date"), not always the wedding.
    if (errs.weddingDate && /wedding date/i.test(errs.weddingDate) && (answers.occasion ?? 'wedding') !== 'wedding') errs = { ...errs, weddingDate: `Pick the ${dateLabel(answers.occasion ?? 'wedding').toLowerCase()}` };
    setErrors(errs);
    const first = ['partner1', 'partner2', 'age', 'weddingDate'].find((k) => errs[k]);
    if (!first) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(first);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const occ = answers.occasion ?? 'wedding';
    const parsed = createInviteSchema.safeParse({
      ...form,
      // A birthday: one name, and the age they're turning (optional).
      partner2: singleName(occ) ? '' : form.partner2,
      age: (occ === 'birthday' || occ === 'anniversary') && form.age.trim() ? Number(form.age) : null,
      guestLang: answers.lang ?? '',
      tradition: answers.tradition?.id ?? '',
      occasion: answers.occasion ?? 'wedding',
      // Another occasion: the name the family chose is its top line and first function.
      ...(answers.occasion && answers.occasion !== 'wedding' && answers.name ? { blessing: answers.name.top, eventName: answers.name.event } : {}),
      // A wedding: only when the community needs a different top line than its designs (e.g. Gujarati Jain).
      ...((answers.occasion ?? 'wedding') === 'wedding' && answers.community?.blessing ? { blessing: answers.community.blessing } : {}),
    });
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));
    if (!singleName(occ) && !parsed.data.partner2) return showErrors({ partner2: 'Name is required' });
    const past = pastDateErrors({ weddingDate: parsed.data.weddingDate });
    if (past.weddingDate) return showErrors(past);
    setErrors({});
    create.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-8" noValidate>
      <h2 className="font-display text-3xl font-semibold text-maroon-900">{calmOccasion(answers.occasion ?? 'wedding') ? 'Name and date' : singleName(answers.occasion ?? 'wedding') ? 'Name and date ✨' : 'Your names and date ✨'}</h2>
      <p className="mb-6 text-sm text-muted">{calmOccasion(answers.occasion ?? 'wedding') ? 'You can add the venue, the time and a map next.' : 'You can add every function, venue and your UPI shagun next.'}{plan?.enabled ? (calmOccasion(answers.occasion ?? 'wedding')
        ? ' A prayer meeting invite is free to publish.'
        : ` Designing and previewing is free. To share it with guests you pick a package, from ${rupees(startingPrice(plan, answers.occasion ?? 'wedding'))} once, video invite included.`) : ''}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(singleName(answers.occasion ?? 'wedding') ? ['partner1'] as const : ['partner1', 'partner2'] as const).map((k, i) => (
          <div key={k} data-tour={i === 0 ? 'create-names' : undefined}>
            <label htmlFor={k} className="label">{OCCASION_INFO[answers.occasion ?? 'wedding'].people[i]}</label>
            <input id={k} className="input" value={form[k]} placeholder={OCCASION_INFO[answers.occasion ?? 'wedding'].placeholders[i]} aria-invalid={!!errors[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
            {errors[k] && <p className="mt-1 text-xs text-red-700">{errors[k]}</p>}
          </div>
        ))}
        {answers.occasion === 'birthday' && (
          <div className="sm:col-span-2">
            <AgePicker value={form.age} error={errors.age} onChange={(age) => setForm((f) => ({ ...f, age }))} />
          </div>
        )}
        {answers.occasion === 'anniversary' && (
          <div>
            <label htmlFor="age" className="label">Years together <span className="font-normal normal-case text-muted">optional</span></label>
            <input id="age" type="number" inputMode="numeric" min={0} max={125} className="input" value={form.age} placeholder={answers.occasion === 'anniversary' ? '25' : '1'} aria-invalid={!!errors.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))} />
            {errors.age ? <p className="mt-1 text-xs text-red-700">{errors.age}</p> : <p className="mt-1 text-xs text-muted">{answers.occasion === 'anniversary' ? 'Shown big on the invite, in silver or gold.' : 'Shown big on the invite, like a balloon or gold numerals.'}</p>}
          </div>
        )}
        <div data-tour="create-date">
          <label htmlFor="weddingDate" className="label">{dateLabel(answers.occasion ?? 'wedding')}</label>
          <input id="weddingDate" type="date" className="input" min={todayIST()} value={form.weddingDate} aria-invalid={!!errors.weddingDate}
            onChange={(e) => setForm((f) => ({ ...f, weddingDate: e.target.value }))} />
          {errors.weddingDate && <p className="mt-1 text-xs text-red-700">{errors.weddingDate}</p>}
        </div>
        {/* The photo on the invite: every occasion but a wedding (whose couple's photos are for the video),
            and not with a painted design, whose picture is the whole scene. */}
        {(answers.occasion ?? 'wedding') !== 'wedding' && !paintingOf(templateOf(form.theme).layout) && (
          <div className="sm:col-span-2">
            <InvitePhotoField draft={photo} onDraft={setPhoto}
              note={answers.occasion === 'birthday' ? 'Optional. Photo designs show it in the shape of the number, a frame or a polaroid; guests who open your invite will see it.'
                : calmOccasion(answers.occasion ?? 'wedding') ? 'Optional. A portrait to remember them by, shown in its frame; guests who open the invite will see it.'
                : 'Optional. Photo designs show it in their frame; guests who open your invite will see it.'} />
          </div>
        )}
      </div>

      <fieldset className="mt-6" data-tour="create-design">
        <legend className="label">Choose a design</legend>
        <TemplateBrowser
          mode="pick" className="mt-1" selected={form.theme}
          onSelect={(theme) => setForm((f) => ({ ...f, theme }))} occasion={answers.occasion ?? 'wedding'}
          names={form.partner1 && (form.partner2 || singleName(answers.occasion ?? 'wedding')) ? [form.partner1, singleName(answers.occasion ?? 'wedding') ? '' : form.partner2] : undefined}
          initialFilters={culture && !template ? { culture } : undefined}
          cultureLabel={answers.community && answers.tradition ? communityLabel(answers.tradition, answers.community) : undefined}
        />
      </fieldset>

      {create.isError && !Object.keys(errors).length && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{create.error.message}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" data-tour="create-submit" className="btn btn-primary" disabled={create.isPending}>
          {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create invite
        </button>
      </div>
    </form>
  );
}

/** "Tamil Christian", "Bengali Muslim", "Gujarati Jain"; just "Tamil" for Hindu weddings. */
function communityLabel(t: TraditionChoice, c: Community) {
  if (t.id === 'hindu' || t.id === 'sikh' || t.id === 'parsi' || t.id === 'other') return c.name;
  if (/^(in english|hindi)$/i.test(c.name)) return t.name;
  return `${c.name} ${t.name}`;
}

