'use client';

/*
 * The home page's live invite maker: a couple types their names and picks a
 * language and a look, and the phone beside it becomes their invite, the
 * real design in that language. Until they touch anything the look changes
 * by itself every few seconds, so visitors see the range. First of all they
 * pick the occasion (wedding or engagement), which changes the invite's
 * wording and functions. "Make this my invite" starts sign-up with that
 * design and occasion chosen.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { InviteView } from '@/components/invite/InviteView';
import { OccasionPicker } from './OccasionPicker';
import { sampleInvite } from '@/lib/sample';
import { getTemplate } from '@/lib/themes';
import { LANGUAGES, type LangCode } from '@/lib/templates/languages';
import { getStyle } from '@/lib/templates/styles';
import { calmOccasion, COMING_SOON, LOOK_OCCASIONS, OCCASION_INFO, occasionEvents, occasionLang, occasionMessage, singleName, type Occasion } from '@/lib/occasions';

/** What the maker can make now, and what's coming. */
const SHORT: Record<Occasion, string> = { wedding: 'Shaadi · Nikah', engagement: 'Roka · Sagai', 'griha-pravesh': 'New home', birthday: '1st to 75th', 'godh-bharai': 'Baby shower', naamkaran: 'Naming, first rice', anniversary: 'Silver to golden', shradhanjali: 'Prayer meeting' };
const OCCASIONS: { id: Occasion; label: string; note: string }[] = (['wedding', 'engagement', ...LOOK_OCCASIONS] as Occasion[]).map((id) => ({ id, label: OCCASION_INFO[id].title, note: SHORT[id] }));
const SOON = COMING_SOON;
/** The heading and lede for each occasion. */
const WORDS: Record<Occasion, { what: string; lede: string }> = {
  wedding: { what: 'Your wedding invite', lede: 'Type your names, pick the language your family reads and a look you love. That’s your invite, with every function, RSVP, maps, shagun and a video invite, shared in one WhatsApp message.' },
  shradhanjali: { what: 'Your shradhanjali invite', lede: 'A calm, respectful invitation for a prayer meeting, Chautha, Terahvin, Besnu or Barsi, in your family’s language, with the time, the place and a map. No music, no animation.' },
  anniversary: { what: 'Your anniversary invite', lede: 'A 25th, a 50th or any year: type the couple’s names, pick your family’s language and a look with lovebirds, the years in silver or gold, or two framed portraits.' },
  naamkaran: { what: 'Your naamkaran invite', lede: 'Naamkaran, Barasala, Annaprashan, Mundan or Aqiqah: type the baby’s name, pick your family’s language and a look with a cradle, tiny footprints or a silver bowl of kheer.' },
  'godh-bharai': { what: 'Your godh bharai invite', lede: 'Godh Bharai, Seemantham, Valaikaapu or Dohale Jevan: type the parents-to-be’s names, pick your family’s language and a painted scene of the two of you.' },
  birthday: { what: 'Your birthday invite', lede: 'Type the name, pick your family’s language and a look: balloons for a first birthday, a cake, or gold for a 60th. The party, the venue and a map, shared in one WhatsApp message.' },
  'griha-pravesh': { what: 'Your griha pravesh invite', lede: 'Type your names, pick your family’s language and a look made for a new home. The puja, the meal, the address and a map, shared in one WhatsApp message.' },
  engagement: { what: 'Your engagement invite', lede: 'Roka, Sagai, Mangni or Ring ceremony: type your names, pick your family’s language and a look you love. After the engagement, the same invite becomes your wedding invite.' },
};

/** The heading and lede before an occasion is picked: the page opens for every occasion, not just weddings. */
const ANY_WORDS = { what: 'Your invite', lede: 'Wedding, birthday, griha pravesh, godh bharai or any family occasion: type the names, pick the language your family reads and a look you love. RSVP, maps, shagun and a video invite, shared in one WhatsApp message.' };

/** The tradition whose wording goes with each language. */
const CULTURE: Record<LangCode, string> = {
  en: 'modern', hi: 'hindu', bho: 'bhojpuri', mr: 'marathi', gu: 'gujarati', pa: 'punjabi', bn: 'bengali',
  as: 'assamese', or: 'odia', ta: 'tamil', te: 'telugu', kn: 'kannada', ml: 'malayali', ur: 'muslim',
};
type LookChoice = { look: string; palette: string };
/** The looks on offer: wedding looks (engagements too), or the looks made for an occasion. */
const WEDDING_LOOKS: LookChoice[] = [
  { look: 'sheesh', palette: 'teal' }, { look: 'banarasi', palette: 'purple' }, { look: 'chinar', palette: 'autumn' },
  { look: 'haveli', palette: 'sandstone' }, { look: 'rajwada', palette: 'maroon' }, { look: 'bagh', palette: 'blush' },
  { look: 'rangmahal', palette: 'ivory' }, { look: 'qandeel', palette: 'ivory' }, { look: 'baori', palette: 'ivory' }, { look: 'gulshan', palette: 'ivory' }, { look: 'bower', palette: 'ivory' },
];
const LOOKS_FOR: Record<Occasion, LookChoice[]> = {
  wedding: WEDDING_LOOKS,
  engagement: [{ look: 'savedate', palette: 'safed' }, { look: 'santorini', palette: 'ivory' }, { look: 'riad', palette: 'ivory' }, { look: 'hanok', palette: 'ivory' }, { look: 'kente', palette: 'ivory' }, { look: 'midsummer', palette: 'ivory' }, { look: 'izhaar', palette: 'ivory' }, { look: 'angoothi', palette: 'ivory' }, ...WEDDING_LOOKS],
  shradhanjali: [{ look: 'jyoti', palette: 'raat' }, { look: 'tiranga', palette: 'ivory' }, { look: 'pushpanjali', palette: 'shwet' }, { look: 'smriti', palette: 'ivory' }, { look: 'jyoti', palette: 'neela' }, { look: 'pushpanjali', palette: 'grey' }, { look: 'smriti', palette: 'sage' }],
  anniversary: [{ look: 'tota', palette: 'aam' }, { look: 'jubilee', palette: 'sona' }, { look: 'yaadein', palette: 'chandan' }, { look: 'tota', palette: 'gulabi' }, { look: 'jubilee', palette: 'chandi' }, { look: 'yaadein', palette: 'gulabi' }],
  naamkaran: [{ look: 'palna', palette: 'aasmaan' }, { look: 'kadam', palette: 'kumkum' }, { look: 'katori', palette: 'neela' }, { look: 'palna', palette: 'gulabi' }, { look: 'kadam', palette: 'hara' }, { look: 'katori', palette: 'lal' }],
  'godh-bharai': [{ look: 'chanda', palette: 'lavender' }, { look: 'kumbh', palette: 'ivory' }, { look: 'rangoli', palette: 'rani' }, { look: 'gubbara', palette: 'aasmani' }, { look: 'kangan', palette: 'hara' }, { look: 'phoolmala', palette: 'gulabi' }, { look: 'roop', palette: 'ivory' }, { look: 'dulaar', palette: 'maroon' }, { look: 'kanchi', palette: 'maroon' }, { look: 'komal', palette: 'rani' },
    { look: 'saanjh', palette: 'ivory' }, { look: 'noor', palette: 'rani' }, { look: 'mallige', palette: 'rani' }, { look: 'jashan', palette: 'rani' },
    { look: 'kaanch', palette: 'ivory' }, { look: 'kutumb', palette: 'maroon' }, { look: 'parivaar', palette: 'ivory' }, { look: 'sitara', palette: 'ivory' }, { look: 'jodi', palette: 'plum' }, { look: 'mehrab', palette: 'ivory' }, { look: 'hariyali', palette: 'hara' },
    { look: 'sahil', palette: 'ivory' }, { look: 'ghanti', palette: 'rani' }, { look: 'neelam', palette: 'navy' }, { look: 'gulaab', palette: 'ivory' },
    { look: 'chandni', palette: 'ivory' }, { look: 'utsav', palette: 'maroon' }],
  birthday: [{ look: 'mombatti', palette: 'ivory' }, { look: 'tortai', palette: 'ivory' }, { look: 'ank', palette: 'sona' }, { look: 'dino', palette: 'hara' }, { look: 'gubbare', palette: 'mela' }, { look: 'jungle', palette: 'jungle' }, { look: 'akshar', palette: 'gulabi' }, { look: 'mithaas', palette: 'vanilla' }, { look: 'khilone', palette: 'gulabi' }, { look: 'pari', palette: 'gulabi' }, { look: 'dost', palette: 'jungle' }, { look: 'swarna', palette: 'maroon' }, { look: 'polaroid', palette: 'safed' }, { look: 'shaam', palette: 'ivory' }],
  'griha-pravesh': [{ look: 'dehleez', palette: 'ivory' }, { look: 'deepmala', palette: 'ivory' }, { look: 'genda', palette: 'genda' }, { look: 'sweethome', palette: 'pastel' }, { look: 'katha', palette: 'ivory' }, { look: 'vandana', palette: 'sona' }, { look: 'dwaar', palette: 'haldi' }, { look: 'mangal', palette: 'kesar' }, { look: 'aangan', palette: 'terracotta' }, { look: 'dwaar', palette: 'neel' }, { look: 'mangal', palette: 'gulabi' }, { look: 'aangan', palette: 'neela' }],
};
const QUICK_LANGS: LangCode[] = ['hi', 'en', 'ta', 'bn', 'gu', 'pa', 'mr', 'te'];
const EVERY_MS = 3600;

/** The design id for a look in a language's tradition (or the look's modern version where that tradition isn't offered). */
function themeFor(looks: LookChoice[], i: number, lang: LangCode) {
  const { look, palette } = looks[i % looks.length];
  const id = `s-${look}-${CULTURE[lang]}-${palette}`;
  return getTemplate(id).id === id ? id : `s-${look}-modern-${palette}`;
}

export function InviteMaker() {
  const [occasion, setOccasion] = useState<Occasion>('wedding');
  const [picked, setPicked] = useState(false);
  const words = picked ? WORDS[occasion] : ANY_WORDS;
  const [p1, setP1] = useState('Ananya');
  const [p2, setP2] = useState('Aarav');
  // Whether the visitor typed names (the ones shown at first are only samples).
  const [namesTyped, setNamesTyped] = useState(false);
  const [lang, setLang] = useState<LangCode>('hi');
  // A birthday's age ('' = the look's own sample age).
  const [age, setAge] = useState('');
  const [look, setLook] = useState(0);
  const [touched, setTouched] = useState(false);

  // Show the range until the visitor picks something.
  useEffect(() => {
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!document.hidden) setLook((n) => n + 1); }, EVERY_MS);
    return () => clearInterval(t);
  }, [touched]);

  const looks = LOOKS_FOR[occasion];
  const at = look % looks.length;
  const theme = themeFor(looks, at, lang);
  const invite = useMemo(() => {
    const base = { ...sampleInvite(theme), partner1: p1.trim() || 'Ananya', partner2: singleName(occasion) ? '' : p2.trim() || 'Aarav', guestLang: lang };
    if (occasion === 'wedding') return { ...base, occasion };
    const turning = occasion === 'birthday' && age.trim() ? { age: Math.max(0, Math.min(125, Math.round(Number(age)))) } : {};
    // Another occasion: the language's usual name for it on top, its ceremony and a meal.
    const name = occasionLang(occasion, lang).names[0];
    return { ...base, ...turning, occasion, blessing: name.top, message: occasionMessage(occasion, lang), events: occasionEvents(occasion, lang, name.event, base.weddingDate) };
  }, [theme, p1, p2, lang, occasion, age]);
  const design = getTemplate(theme);
  // The occasion is chosen here, so Start your invite skips that question.
  // The names (and age) typed here go along, so the next page doesn't ask for them again; the sample names don't.
  const carry = new URLSearchParams({ template: theme, occasion });
  if (namesTyped && p1.trim()) carry.set('p1', p1.trim());
  if (namesTyped && !singleName(occasion) && p2.trim()) carry.set('p2', p2.trim());
  if (occasion === 'birthday' && age.trim()) carry.set('age', age.trim());
  const start = `/signup?next=${encodeURIComponent(`/dashboard?${carry}`)}`;
  const touch = () => setTouched(true);

  return (
    // data-calm: the hero's petals and garland step back for a prayer meeting (see globals.css).
    <div data-calm={calmOccasion(occasion) || undefined}>
    {/* The occasion first, across the full width: it changes everything below. */}
    <div className="mb-8 animate-fade-up">
      <OccasionPicker choices={OCCASIONS} value={occasion} onChange={(o) => { setOccasion(o); setPicked(true); setLook(0); touch(); }} />
      {SOON.length > 0 && <p className="mt-2 text-xs text-muted">Coming soon: {SOON.join(', ')}</p>}
    </div>
    {/* Phones: heading, then the invite, then the form (so it's seen changing). Wide screens: the invite beside both. */}
    <div className="grid gap-8 [grid-template-areas:'head'_'phone'_'form'] lg:grid-cols-[1.05fr_1fr] lg:gap-x-10 lg:gap-y-0 lg:[grid-template-areas:'head_phone'_'form_phone']">
      <div className="animate-fade-up [grid-area:head]">
        <h1 className="font-display text-5xl font-semibold leading-[1.04] text-maroon-900 sm:text-6xl">
          {words.what}, <span className="block font-script font-normal text-gold">in their language,</span> ready in minutes
        </h1>
        <p className="mt-5 max-w-xl text-lg text-ink/80">{words.lede}</p>
      </div>

      <div className="card max-w-xl self-start p-5 [grid-area:form] lg:mt-7" onPointerDown={touch} onKeyDown={touch}>
          <p id="maker-names" className="text-sm font-semibold text-muted">{occasion === 'birthday' ? 'Whose birthday' : occasion === 'naamkaran' ? 'Baby’s name' : occasion === 'shradhanjali' ? 'In memory of' : 'Your names'}</p>
          <div className={`mt-1.5 grid items-center gap-2.5 ${occasion === 'birthday' ? 'grid-cols-[1fr_auto]' : singleName(occasion) ? 'grid-cols-1' : 'grid-cols-[1fr_auto_1fr]'}`} role="group" aria-labelledby="maker-names">
            <input value={p1} onChange={(e) => { setP1(e.target.value); setNamesTyped(true); }} maxLength={24} aria-label="First name" className="input" />
            {/* A birthday: the age they're turning, drawn big on the invite. */}
            {occasion === 'birthday' && (
              <label className="flex items-center gap-2 text-sm font-semibold text-muted">Turning
                <input type="number" inputMode="numeric" min={0} max={125} value={age} placeholder="1" onChange={(e) => setAge(e.target.value)} aria-label="Turning (age)"
                  className="input w-20 text-center font-display text-2xl font-semibold text-maroon-900" />
              </label>
            )}
            {/* A birthday has one name. */}
            {!singleName(occasion) && <>
              <span className="font-script text-3xl text-gold" aria-hidden="true">&amp;</span>
              <input value={p2} onChange={(e) => { setP2(e.target.value); setNamesTyped(true); }} maxLength={24} aria-label="Second name" className="input" />
            </>}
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
            {looks.map((l, i) => {
              const t = getTemplate(themeFor(looks, i, lang));
              const style = getStyle(l.look);
              // A look offered twice (in two colours) is told apart by its colour's name.
              const twice = looks.filter((x) => x.look === l.look).length > 1;
              return (
                <Chip key={`${l.look}-${l.palette}`} on={at === i} onClick={() => setLook(i)}>
                  <span className="mr-1.5 inline-block h-3 w-3 rounded-full align-[-1px] ring-1 ring-black/10" style={{ background: t.colors.heroVia }} aria-hidden="true" />
                  {style?.name}{twice && <span className="font-normal opacity-75"> · {style?.palettes.find((p) => p.id === l.palette)?.name}</span>}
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
            <div key={`${theme}-${occasion}`} className="h-[470px] animate-crossfade overflow-hidden rounded-[1.6rem] bg-white sm:h-[640px] sm:rounded-[1.8rem]">
              <InviteView framed invite={invite} />
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm font-semibold text-maroon-900" aria-live="polite">
          {design.name}
        </p>
      </div>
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
