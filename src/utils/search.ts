/**
 * Search normalization for Arabic and English.
 * Case-insensitive for Latin, and tolerant of common Arabic spelling variants so that
 * "احمد" finds "أحمد" and "ليلي" finds "ليلى". Digits are compared as Western digits.
 *
 * Deliberately avoids `String.prototype.normalize` and `Intl`, whose coverage differs between
 * Hermes builds; plain character maps behave the same everywhere.
 */

/** Tashkeel (harakat, tanween, shadda, sukun), superscript alef and tatweel. */
const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
/** Directional marks (RLM, LRM, isolates) that UI helpers may have added. */
const BIDI_MARKS = /[‎‏⁦-⁩؜]/g;

const CHAR_MAP: Record<string, string> = {
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا',
  'ى': 'ي', 'ئ': 'ي',
  'ؤ': 'و',
  'ة': 'ه',
  // Arabic-Indic and Extended Arabic-Indic digits → Western.
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};
const CHAR_PATTERN = new RegExp(`[${Object.keys(CHAR_MAP).join('')}]`, 'g');

/** Lowercased, mark-free, variant-folded, whitespace-collapsed form used for matching. */
export function normalizeForSearch(text: string): string {
  return text
    .replace(BIDI_MARKS, '')
    .replace(ARABIC_MARKS, '')
    .replace(CHAR_PATTERN, (ch) => CHAR_MAP[ch] ?? ch)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when `text` contains the already-normalized query. An empty query matches nothing. */
export function matchesQuery(text: string | undefined, normalizedQuery: string): boolean {
  if (!text || !normalizedQuery) return false;
  return normalizeForSearch(text).includes(normalizedQuery);
}

/**
 * Where the normalized query occurs in the RAW text, as [start, end) indices into `text`, for
 * highlighting. Walks the text with the same folding as normalizeForSearch, so "ليلي" highlights
 * "ليلى" and marks inside the match are included. `null` when there is no match.
 */
export function findMatchRange(text: string, normalizedQuery: string): [number, number] | null {
  if (!normalizedQuery) return null;
  let folded = '';
  const rawIndex: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (isMark(ch)) continue;
    let out = (CHAR_MAP[ch] ?? ch).toLowerCase();
    if (/\s/.test(out)) {
      if (folded.length === 0 || folded.endsWith(' ')) continue;
      out = ' ';
    }
    for (const c of out) {
      folded += c;
      rawIndex.push(i);
    }
  }
  const at = folded.indexOf(normalizedQuery);
  if (at < 0) return null;
  const start = rawIndex[at];
  let end = rawIndex[at + normalizedQuery.length - 1] + 1;
  while (end < text.length && isMark(text[end]) && !/\s/.test(text[end])) end++;
  return [start, end];
}

const ONE_ARABIC_MARK = new RegExp(ARABIC_MARKS.source);
const ONE_BIDI_MARK = new RegExp(BIDI_MARKS.source);

function isMark(ch: string): boolean {
  return ONE_ARABIC_MARK.test(ch) || ONE_BIDI_MARK.test(ch);
}
