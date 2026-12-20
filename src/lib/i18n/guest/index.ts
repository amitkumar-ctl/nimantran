/*
 * The words a guest reads on an invite, in the invite's language and with the
 * invite's tradition (Shagun / Salami / Gifts, Aashirwad / Duas / Blessings).
 *
 * Server code calls `guestText(lang, tradition)`. Client components read the
 * same object from <GuestTextProvider> with `useGuestText()`.
 */
import { getLanguage, inviteLanguage, isLangCode, isTradition, traditionOfCulture, type LangCode, type Tradition } from '@/lib/templates/languages';
import { en, type FaithWords, type GuestDict } from './en';
import { hi } from './hi';
import { bho } from './bho';
import { mr } from './mr';
import { gu } from './gu';
import { pa } from './pa';
import { bn } from './bn';
import { as } from './as';
import { or } from './or';
import { ta } from './ta';
import { te } from './te';
import { kn } from './kn';
import { ml } from './ml';
import { ur } from './ur';

export type { GuestDict, FaithWords };

export const GUEST_DICTS: Record<LangCode, GuestDict> = { en, hi, bho, mr, gu, pa, bn, as, or, ta, te, kn, ml, ur };

export type GuestText = Omit<GuestDict, 'faith'> & {
  /** Words that follow the wedding's tradition. */
  f: FaithWords;
  lang: LangCode;
  tradition: Tradition;
  /** 'rtl' for Urdu. */
  dir: 'ltr' | 'rtl';
  /** "2026-12-10" → "Thursday, 10 December 2026" in this language. */
  longDate: (ymd: string) => string;
  /** "2026-12-10" → "Thu, 10 Dec" in this language. */
  shortDate: (ymd: string) => string;
  /** "2026-12-10" → "Thu · 10 Dec · 2026" in this language. */
  heroDate: (ymd: string) => string;
};

export type FaithVariant = keyof GuestDict['faith'];
export const faithVariant = (t: Tradition): FaithVariant =>
  t === 'muslim' ? 'muslim' : t === 'christian' || t === 'parsi' || t === 'other' ? 'christian' : 'common';

function parts(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return { day: date.getUTCDate(), month: date.getUTCMonth(), year: date.getUTCFullYear(), weekday: date.getUTCDay() };
}

const cache = new Map<string, GuestText>();

export function guestText(lang: LangCode = 'en', tradition: Tradition = 'hindu'): GuestText {
  const key = `${lang}:${tradition}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const d = GUEST_DICTS[lang] ?? en;
  const { faith, ...rest } = d;
  const t: GuestText = {
    ...rest,
    f: faith[faithVariant(tradition)],
    lang,
    tradition,
    dir: lang === 'ur' ? 'rtl' : 'ltr',
    longDate: (ymd) => {
      if (!ymd) return '';
      const p = parts(ymd);
      return d.longDate(d.days[p.weekday], p.day, d.months[p.month], p.year);
    },
    shortDate: (ymd) => {
      if (!ymd) return '';
      const p = parts(ymd);
      return d.shortDate(d.daysShort[p.weekday], p.day, d.monthsShort[p.month]);
    },
    heroDate: (ymd) => {
      if (!ymd) return '';
      const p = parts(ymd);
      return `${d.daysShort[p.weekday]} · ${String(p.day).padStart(2, '0')} ${d.monthsShort[p.month]} · ${p.year}`;
    },
  };
  cache.set(key, t);
  return t;
}

/**
 * A guess at the tradition from the couple's top line, used when neither the
 * invite nor its design says. Returns undefined when nothing matches.
 */
export function traditionFromBlessing(blessing: string): Tradition | undefined {
  const b = blessing.toLowerCase();
  if (/bismillah|بسم|बिस्मिल्लाह|nikah|निकाह|نکاح|ਨਿਕਾਹ|insha|assalam/.test(b)) return 'muslim';
  if (/holy matrimony|grace of god|god's grace|in christ|ദൈവകൃപ|கர்த்தர்|प्रभु यीशु|yesu|jesus/.test(b)) return 'christian';
  if (/ੴ|anand karaj|ਅਨੰਦ ਕਾਰਜ|waheguru|ਵਾਹਿਗੁਰੂ/.test(b)) return 'sikh';
  if (/jinendra|जिनेन्द्र|जिनेंद्र|णमो|navkar/.test(b)) return 'jain';
  if (/buddhaya|बुद्धाय|बुद्धं|namo buddha/.test(b)) return 'buddhist';
  if (/ushta|ushtā|yazdan/.test(b)) return 'parsi';
  if (/together with (our|their) families/.test(b)) return 'other';
  return undefined;
}

type InviteLike = { blessing?: string; guestLang?: string; tradition?: string };
type DesignLike = { lang: string; culture?: string };

/** The language guests see: the couple's choice, else the invite's own language. */
export function guestLangOf(invite: InviteLike, design: DesignLike): LangCode {
  if (isLangCode(invite.guestLang)) return invite.guestLang;
  return inviteLanguage(invite.blessing ?? '', getLanguage(design.lang).code);
}

/** The wedding's tradition: the couple's choice, else what the design or top line implies. */
export function traditionOf(invite: InviteLike, design: DesignLike): Tradition {
  if (isTradition(invite.tradition)) return invite.tradition;
  if (design.culture) return traditionOfCulture(design.culture);
  return traditionFromBlessing(invite.blessing ?? '') ?? 'hindu';
}

export const guestTextFor = (invite: InviteLike, design: DesignLike) => guestText(guestLangOf(invite, design), traditionOf(invite, design));
