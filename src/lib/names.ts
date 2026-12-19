// Matching people's names in the Wedding Gifts Diary, in English or Hindi
// (and other Indian scripts typed the same way): "verma" finds "वर्मा जी".
// Shared by browser and server, no outside services.

// Devanagari → rough Latin. Enough for matching names, not for display.
const VOWELS: Record<string, string> = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri' };
const MATRAS: Record<string, string> = { 'ा': 'aa', 'ि': 'i', 'ी': 'ii', 'ु': 'u', 'ू': 'uu', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ृ': 'ri', 'ॅ': 'e', 'ॉ': 'o' };
const CONS: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'क़': 'k', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y',
};
const HALANT = '्';
const NUKTA = '़';

function devanagariToLatin(s: string) {
  const chars = [...s.normalize('NFC')];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    if (chars[i + 1] === NUKTA) { ch += NUKTA; i++; }
    if (CONS[ch]) {
      out += CONS[ch];
      const next = chars[i + 1];
      if (next === HALANT) { i++; continue; }
      if (next && MATRAS[next]) { out += MATRAS[next]; i++; continue; }
      // Inherent "a", dropped at the end of a word (राम → ram).
      const end = !next || !/[\u0900-\u097F]/.test(next) || next === 'ं' || next === 'ँ';
      if (!end) out += 'a';
    } else if (VOWELS[ch]) out += VOWELS[ch];
    else if (MATRAS[ch]) out += MATRAS[ch];
    else if (ch === 'ं' || ch === 'ँ') out += 'n';
    else if (ch === 'ः') out += 'h';
    else if (/[\u0900-\u097F]/.test(ch)) continue; // other signs
    else out += ch;
  }
  return out;
}

// Words that say how you address someone, not who they are.
const FILLER = new Set(['ji', 'jee', 'shri', 'sri', 'shree', 'shrimati', 'shrimti', 'smt', 'mr', 'mrs', 'ms', 'dr', 'sahab', 'saheb', 'sahib', 'parivar', 'pariwar', 'family', 'and', 'ki', 'ka', 'ke', 'the', 'n', 'aur', 'evam']);

/** Smooth out common spelling differences: aa/a, ee/i, w/v, double letters. */
const soften = (w: string) => w.replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/w/g, 'v').replace(/(.)\1+/g, '$1');

/** Lower-case Latin words of a name, honorifics and "family" removed. */
function words(name: string) {
  return devanagariToLatin(name)
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .map(soften)
    .filter((w) => w && !FILLER.has(w));
}


/**
 * Key that groups entries for the same family: "Sharma Parivar, Kota",
 * "sharma family kota" and "शर्मा परिवार, कोटा" all give "sharma kota".
 */
export const personKey = (name: string) => words(name).join(' ');

/** Consonant outline of a word, so "verma" and "वर्मा" (varma) still meet. */
const outline = (w: string) => w[0] + w.slice(1).replace(/[aeiouy]/g, '').replace(/h/g, '');

/** Does this search (any script, any order of words) match the name? */
export function nameMatches(query: string, name: string) {
  const q = words(query);
  if (!q.length) return true;
  const n = words(name);
  return q.every((qw) => n.some((nw) => nw.startsWith(qw) || (qw.length >= 3 && outline(nw).startsWith(outline(qw)))));
}

/**
 * Key for showing entries together as one family in the diary. Uses the
 * consonant outline so "Verma ji, Indore" and "वर्मा जी, इंदौर" land together,
 * but only for names long enough (name + place or full name) that two
 * different families are unlikely to share it; short names group by spelling.
 */
export function familyKey(name: string) {
  const w = words(name);
  const loose = w.map(outline).join(' ');
  return w.length >= 2 && loose.replace(/ /g, '').length >= 6 ? `~${loose}` : w.join(' ');
}
