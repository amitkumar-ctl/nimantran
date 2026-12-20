import { scriptProps } from '@/lib/templates/languages';

/**
 * A translated word inside a heading set in a Latin display font: non-Latin
 * text gets its own script font, lang and direction, and loses the letter
 * spacing, capitals and italics that only suit Latin letters.
 */
export function Say({ text, lang }: { text: string; lang?: string }) {
  const s = scriptProps(text, lang);
  if (s.script === 'latin') return <>{text}</>;
  return <span lang={s.lang} dir={s.dir} className={`${s.className} tracking-normal normal-case not-italic`}>{text}</span>;
}
