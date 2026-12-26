'use client';

/*
 * The home page's live invite maker: a couple types their names and picks a
 * language and a look, and the phone beside it becomes their invite, the
 * real design in that language. Until they touch anything the look changes
 * by itself every few seconds, so visitors see the range. "Make this my
 * invite" starts sign-up with that design chosen.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { InviteView } from '@/components/invite/InviteView';
import { sampleInvite } from '@/lib/sample';
import { getTemplate } from '@/lib/themes';
import { LANGUAGES, type LangCode } from '@/lib/templates/languages';
import { getStyle } from '@/lib/templates/styles';

/** The tradition whose wording goes with each language. */
const CULTURE: Record<LangCode, string> = {
  en: 'modern', hi: 'hindu', bho: 'bhojpuri', mr: 'marathi', gu: 'gujarati', pa: 'punjabi', bn: 'bengali',
  as: 'assamese', or: 'odia', ta: 'tamil', te: 'telugu', kn: 'kannada', ml: 'malayali', ur: 'muslim',
};
/** The looks on offer, each with its first colourway. */
const LOOKS = [
  { look: 'sheesh', palette: 'teal' }, { look: 'banarasi', palette: 'purple' }, { look: 'chinar', palette: 'autumn' },
  { look: 'haveli', palette: 'sandstone' }, { look: 'rajwada', palette: 'maroon' }, { look: 'bagh', palette: 'blush' },
] as const;
const QUICK_LANGS: LangCode[] = ['hi', 'en', 'ta', 'bn', 'gu', 'pa', 'mr', 'te'];
const EVERY_MS = 3600;

/** The design id for a look in a language's tradition (or the look's modern version where that tradition isn't offered). */
function themeFor(i: number, lang: LangCode) {
  const { look, palette } = LOOKS[i];
  const id = `s-${look}-${CULTURE[lang]}-${palette}`;
  return getTemplate(id).id === id ? id : `s-${look}-modern-${palette}`;
}

export function InviteMaker() {
  const [p1, setP1] = useState('Ananya');
  const [p2, setP2] = useState('Aarav');
  const [lang, setLang] = useState<LangCode>('hi');
  const [look, setLook] = useState(0);
  const [touched, setTouched] = useState(false);

  // Show the range until the visitor picks something.
  useEffect(() => {
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!document.hidden) setLook((n) => (n + 1) % LOOKS.length); }, EVERY_MS);
    return () => clearInterval(t);
  }, [touched]);

  const theme = themeFor(look, lang);
  const invite = useMemo(() => ({
    ...sampleInvite(theme),
    partner1: p1.trim() || 'Ananya', partner2: p2.trim() || 'Aarav', guestLang: lang,
  }), [theme, p1, p2, lang]);
  const design = getTemplate(theme);
  // This is the wedding invite maker, so the occasion is known: Start your invite skips that question.
  const start = `/signup?next=${encodeURIComponent(`/dashboard?template=${theme}&occasion=wedding`)}`;
  const touch = () => setTouched(true);

  return (
    // Phones: heading, then the invite, then the form (so it's seen changing). Wide screens: the invite beside both.
    <div className="grid gap-8 [grid-template-areas:'head'_'phone'_'form'] lg:grid-cols-[1.05fr_1fr] lg:gap-x-10 lg:gap-y-0 lg:[grid-template-areas:'head_phone'_'form_phone']">
      <div className="animate-fade-up [grid-area:head]">
        <h1 className="font-display text-5xl font-semibold leading-[1.04] text-maroon-900 sm:text-6xl lg:text-7xl">
          Your wedding invite, <span className="block font-script font-normal text-gold">in their language,</span> ready in minutes
        </h1>
        <p className="mt-5 max-w-xl text-lg text-ink/80">
          Type your names, pick the language your family reads and a look you love. That’s your invite, with every function,
          RSVP, maps, shagun and a video invite, shared in one WhatsApp message.
        </p>
      </div>

      <div className="card max-w-xl self-start p-5 [grid-area:form] lg:mt-7" onPointerDown={touch} onKeyDown={touch}>
          <p id="maker-names" className="text-sm font-semibold text-muted">Your names</p>
          <div className="mt-1.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5" role="group" aria-labelledby="maker-names">
            <input value={p1} onChange={(e) => setP1(e.target.value)} maxLength={24} aria-label="First name" className="input" />
            <span className="font-script text-3xl text-gold" aria-hidden="true">&amp;</span>
            <input value={p2} onChange={(e) => setP2(e.target.value)} maxLength={24} aria-label="Second name" className="input" />
          </div>

          <p id="maker-lang" className="mt-4 text-sm font-semibold text-muted">Language</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="maker-lang">
            {QUICK_LANGS.map((code) => (
              <Chip key={code} on={lang === code} onClick={() => setLang(code)}>{LANGUAGES.find((l) => l.code === code)!.native}</Chip>
            ))}
            <select value={QUICK_LANGS.includes(lang) ? '' : lang} onChange={(e) => e.target.value && setLang(e.target.value as LangCode)} aria-label="More languages"
              className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink">
              <option value="">More…</option>
              {LANGUAGES.filter((l) => !QUICK_LANGS.includes(l.code)).map((l) => <option key={l.code} value={l.code}>{l.native} ({l.name})</option>)}
            </select>
          </div>

          <p id="maker-look" className="mt-4 text-sm font-semibold text-muted">Look</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="maker-look">
            {LOOKS.map((l, i) => {
              const t = getTemplate(themeFor(i, lang));
              return (
                <Chip key={l.look} on={look === i} onClick={() => setLook(i)}>
                  <span className="mr-1.5 inline-block h-3 w-3 rounded-full align-[-1px] ring-1 ring-black/10" style={{ background: t.colors.heroVia }} aria-hidden="true" />
                  {getStyle(l.look)?.name}
                </Chip>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={start} className="btn btn-primary btn-shine px-6 py-3.5">Make this my invite</Link>
            <Link href="/templates" className="btn btn-outline px-6 py-3.5">See all designs</Link>
          </div>
          <p className="mt-3 text-sm text-muted">Free to design · No app for guests · Edit anytime</p>
      </div>

      <div className="relative self-center [grid-area:phone]">
        <div className="animate-float">
          <div className="mx-auto w-[240px] overflow-hidden rounded-[2.2rem] border-[9px] border-ink bg-ink shadow-2xl sm:w-[330px] sm:rounded-[2.4rem] sm:border-[10px]" aria-hidden="true" inert>
            <div key={theme} className="h-[470px] animate-crossfade overflow-hidden rounded-[1.6rem] bg-white sm:h-[640px] sm:rounded-[1.8rem]">
              <InviteView framed invite={invite} />
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm font-semibold text-maroon-900" aria-live="polite">
          {design.name}
        </p>
      </div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${on ? 'border-maroon bg-maroon text-white' : 'border-line bg-white text-ink hover:border-gold'}`}>
      {children}
    </button>
  );
}
