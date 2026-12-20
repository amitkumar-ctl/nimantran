import { scriptProps } from '@/lib/templates/languages';

const graphemes = (w: string) => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(w)].length;

/**
 * A translated word inside a heading set in a Latin display font: non-Latin
 * text gets its own script font, lang and direction, and loses the letter
 * spacing, capitals and italics that only suit Latin letters.
 *
 * Headings are sized for Latin calligraphy, and one long Tamil or Malayalam
 * word at that size can be wider than a phone. So the size is capped by the
 * invite's width (cqi: the invite is a size container) and the longest word:
 * short words and small labels keep their size, long ones shrink to fit.
 */
export function Say({ text, lang }: { text: string; lang?: string }) {
  const s = scriptProps(text, lang);
  if (s.script === 'latin') return <>{text}</>;
  const longest = Math.max(1, ...text.split(/\s+/).map(graphemes));
  return (
    <span lang={s.lang} dir={s.dir} className={`${s.className} tracking-normal normal-case not-italic`}
      style={{ fontSize: `min(1em, ${Math.round(6000 / longest) / 100}cqi)` }}>
      {text}
    </span>
  );
}
