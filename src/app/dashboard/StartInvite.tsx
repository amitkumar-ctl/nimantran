'use client';

/*
 * Starting an invite: tradition → community → language → names, date and design.
 * The answers pick the designs shown first, the functions and top line the
 * invite starts with, and the words guests read (Shagun / Salami / Gift…).
 * Each question can be skipped, and everything can be changed in the editor.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Compass, Loader2 } from 'lucide-react';
import { usePlan } from '@/components/premium/Upgrade';
import { api, ApiError, queryKeys } from '@/lib/api-client';
import { createInviteSchema, fieldErrors } from '@/lib/validation';
import { DEFAULT_THEME, searchTemplates, type Theme } from '@/lib/themes';
import { getLanguage, LANGUAGES, scriptProps, type LangCode } from '@/lib/templates/languages';
import { communityLang, TRADITION_CHOICES, type Community, type TraditionChoice } from '@/lib/templates/communities';
import { TemplateBrowser } from '@/components/templates/TemplateBrowser';
import { pastDateErrors, todayIST } from '@/lib/format';
import { GuidedTour, TourButton } from '@/components/tour/GuidedTour';
import { DASHBOARD_TOUR } from '@/components/tour/tours';
import { goToPage } from '@/components/ui/PageLink';

type Step = 'tradition' | 'community' | 'language' | 'details';
const STEPS: { id: Step; name: string }[] = [
  { id: 'tradition', name: 'Tradition' }, { id: 'community', name: 'Community' }, { id: 'language', name: 'Language' }, { id: 'details', name: 'Names & design' },
];
type Answers = { tradition?: TraditionChoice; community?: Community; lang?: LangCode };

/** A language's own name in its own script, e.g. தமிழ். */
function Native({ code, className = '' }: { code: LangCode; className?: string }) {
  const l = getLanguage(code);
  if (code === 'en') return <span className={className}>English</span>;
  const sp = scriptProps(l.native);
  return <span lang={sp.lang} dir={sp.dir} className={`${sp.className} ${className}`}>{l.native}</span>;
}

export function StartInvite({ template }: { template: Theme | null }) {
  // Arriving with a design already picked (Designs page): its tradition is known, go straight to the details.
  const [step, setStepState] = useState<Step>(template ? 'details' : 'tradition');
  const [a, setA] = useState<Answers>({});

  // Each step is a history entry, so the phone's back button goes back a question, not off the page.
  useEffect(() => {
    if (!window.history.state?.startStep) window.history.replaceState({ ...window.history.state, startStep: step }, '');
    const onPop = (e: PopStateEvent) => { if (e.state?.startStep) setStepState(e.state.startStep); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the first step
  }, []);
  const go = (s: Step) => {
    window.history.pushState({ ...window.history.state, startStep: s }, '');
    setStepState(s);
    window.scrollTo({ top: 0 });
  };

  function pickTradition(t: TraditionChoice) {
    if (t.communities.length === 1) {
      const c = t.communities[0];
      setA({ tradition: t, community: c, lang: communityLang(c) });
      go('language');
    } else {
      setA({ tradition: t });
      go('community');
    }
  }
  function pickCommunity(c: Community) {
    setA((x) => ({ ...x, community: c, lang: communityLang(c) }));
    go('language');
  }

  const index = STEPS.findIndex((s) => s.id === step);
  const skippedCommunity = a.tradition?.communities.length === 1;
  const back = () => window.history.back();

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-maroon-900">Start your invite</h1>
          <p className="text-muted">{step === 'details' ? 'Just the basics. You can change everything later.' : 'Three quick questions, so your invite starts with the right designs, functions and words.'}</p>
        </div>
        {step === 'details' && <TourButton id="dashboard"><Compass className="h-4 w-4" /> Tour</TourButton>}
      </div>

      {!template && (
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

      {step === 'tradition' && (
        <Question title="Which tradition is the wedding?" hint="It decides the functions your invite starts with, and words like Shagun or Salami, Aashirwad or Duas.">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {TRADITION_CHOICES.map((t) => (
              <li key={t.id}>
                <ChoiceCard on={a.tradition?.id === t.id} onClick={() => pickTradition(t)} title={t.name} note={t.note} />
              </li>
            ))}
          </ul>
          <SkipLink onClick={() => { setA({}); go('details'); }} />
        </Question>
      )}

      {step === 'community' && a.tradition && (
        <Question title={`Which ${a.tradition.id === 'hindu' ? 'community or region' : 'community'}?`} hint="We’ll show its designs first, with the top line and functions families there use." onBack={back}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {a.tradition.communities.map((c) => {
              const lang = communityLang(c);
              return (
                <li key={`${c.culture}-${c.name}`}>
                  <ChoiceCard on={a.community === c} onClick={() => pickCommunity(c)} title={c.name}
                    native={lang !== 'en' ? <Native code={lang} className="text-base" /> : undefined} note={c.note} />
                </li>
              );
            })}
          </ul>
          <SkipLink onClick={() => { setA((x) => ({ tradition: x.tradition })); go('details'); }} label="Skip, show all designs" />
        </Question>
      )}

      {step === 'language' && a.community && (
        <LanguageStep recommended={communityLang(a.community)} chosen={a.lang} onBack={back}
          onPick={(lang) => { setA((x) => ({ ...x, lang })); go('details'); }} />
      )}

      {step === 'details' && (
        <>
          <GuidedTour id="dashboard" steps={DASHBOARD_TOUR} />
          {a.tradition && (
            <div data-tour="create-choices" className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm">
              <span className="text-muted">Your invite:</span>
              <span className="chip">{a.tradition.name}</span>
              {a.community && <span className="chip">{a.community.name}</span>}
              {a.lang && <span className="chip">Guests read <Native code={a.lang} className="ml-1" /></span>}
              <button type="button" className="ml-auto text-maroon underline underline-offset-2" onClick={() => go('tradition')}>Change</button>
            </div>
          )}
          <CreateInviteCard key={`${template}-${a.community?.culture}-${a.lang}`} template={template} answers={a} />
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

function CreateInviteCard({ template, answers }: { template: Theme | null; answers: Answers }) {
  const qc = useQueryClient();
  const plan = usePlan();
  const culture = answers.community?.culture;
  const [form, setForm] = useState(() => ({
    partner1: '', partner2: '', weddingDate: '',
    // The community's first design, unless one was already picked on the Designs page.
    theme: template ?? ((culture && searchTemplates('', { culture })[0]?.id) as Theme | undefined) ?? DEFAULT_THEME,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const create = useMutation({
    mutationFn: api.createInvite,
    onSuccess: (invite) => {
      qc.invalidateQueries({ queryKey: queryKeys.invites });
      qc.setQueryData(queryKeys.invite(invite.id), invite);
      goToPage(`/dashboard/invites/${invite.id}/edit`); // a new invite goes straight to filling it in; full load: see PageLink
    },
    onError: (err) => setErrors(err instanceof ApiError && err.fields ? err.fields : {}),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = createInviteSchema.safeParse({
      ...form,
      guestLang: answers.lang ?? '',
      tradition: answers.tradition?.id ?? '',
      // Only when the community needs a different top line than its designs (e.g. Gujarati Jain).
      ...(answers.community?.blessing ? { blessing: answers.community.blessing } : {}),
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    const past = pastDateErrors({ weddingDate: parsed.data.weddingDate });
    if (past.weddingDate) return setErrors(past);
    setErrors({});
    create.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-8" noValidate>
      <h2 className="font-display text-3xl font-semibold text-maroon-900">Your names and date ✨</h2>
      <p className="mb-6 text-sm text-muted">You can add every function, venue and your UPI shagun next.{plan?.enabled ? ' Designing and previewing is free; you pay only when you publish it for guests.' : ''}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['partner1', 'partner2'] as const).map((k, i) => (
          <div key={k} data-tour={i === 0 ? 'create-names' : undefined}>
            <label htmlFor={k} className="label">{i === 0 ? "Groom's / partner's name" : "Bride's / partner's name"}</label>
            <input id={k} className="input" value={form[k]} placeholder={i === 0 ? 'Aarav' : 'Meera'} aria-invalid={!!errors[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
            {errors[k] && <p className="mt-1 text-xs text-red-700">{errors[k]}</p>}
          </div>
        ))}
        <div data-tour="create-date">
          <label htmlFor="weddingDate" className="label">Wedding date</label>
          <input id="weddingDate" type="date" className="input" min={todayIST()} value={form.weddingDate} aria-invalid={!!errors.weddingDate}
            onChange={(e) => setForm((f) => ({ ...f, weddingDate: e.target.value }))} />
          {errors.weddingDate && <p className="mt-1 text-xs text-red-700">{errors.weddingDate}</p>}
        </div>
      </div>

      <fieldset className="mt-6" data-tour="create-design">
        <legend className="label">Choose a design</legend>
        <TemplateBrowser
          mode="pick" className="mt-1" selected={form.theme}
          onSelect={(theme) => setForm((f) => ({ ...f, theme }))}
          names={form.partner1 && form.partner2 ? [form.partner1, form.partner2] : undefined}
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

