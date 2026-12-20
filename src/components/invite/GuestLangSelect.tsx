'use client';

import { getLanguage, LANGUAGES, type LangCode } from '@/lib/templates/languages';

/**
 * Pick the language a link's guests read. '' means the invite's own language
 * (shown as the first option, e.g. "Invite's language: Hindi").
 */
export function GuestLangSelect({ value, onChange, inviteLang, id, className = 'input', label }: {
  value: string; onChange: (lang: string) => void; inviteLang: LangCode;
  id?: string; className?: string; label?: string;
}) {
  return (
    <select id={id} aria-label={label} className={className} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Invite’s language: {getLanguage(inviteLang).name}</option>
      {LANGUAGES.filter((l) => l.code !== inviteLang).map((l) => (
        <option key={l.code} value={l.code}>{l.code === 'en' ? 'English' : `${l.name} · ${l.native}`}</option>
      ))}
    </select>
  );
}
