/**
 * Arabic RTL text helpers. These rules were verified on a physical Android device.
 *
 * The app root is LTR and only some sections are RTL (`direction: 'rtl'`).
 * On Android, `textAlign: 'left' | 'right'` is resolved relative to the text node's
 * layout direction. Inside an RTL section, `'right'` therefore renders on the physical
 * LEFT. Pick the helper by the direction of the text's PARENT:
 *
 *   Parent is `direction: 'rtl'`   → arText()       (no textAlign; inherits start = right)
 *   Parent is LTR (incl. row-reverse fallback) → arTextInLtr() (textAlign: 'right')
 *
 * Never use `textAlign: 'right'` or a hard-coded `'left'` for Arabic text inside an RTL section.
 */
import type { TextStyle } from 'react-native';

/** Arabic line height is 1.4× the font size (1.35 minimum for dense rows). */
const AR_LINE_HEIGHT = 1.4;

/**
 * Arabic text inside a `direction: 'rtl'` section (chat/contact/settings rows, search pill,
 * RTL cards). No textAlign is set: the text inherits start alignment, which is the right edge there.
 * Verified on device: RTL test row 1d.
 */
export function arText(
  size: number,
  weight: TextStyle['fontWeight'] = '400',
  lineHeightRatio: number = AR_LINE_HEIGHT,
): TextStyle {
  return {
    fontSize: size,
    lineHeight: Math.round(size * lineHeightRatio),
    fontWeight: weight,
    // iOS only; has no effect on Android, where paragraph direction comes from the first strong character.
    writingDirection: 'rtl',
  };
}

/**
 * Arabic text whose parent is LTR: the composer, LTR headers, and rows built with the
 * LTR + `flexDirection: 'row-reverse'` fallback. `textAlign: 'right'` is a real right edge here.
 * Verified on device: RTL test rows 5b and 6d.
 */
export function arTextInLtr(
  size: number,
  weight: TextStyle['fontWeight'] = '400',
  lineHeightRatio: number = AR_LINE_HEIGHT,
): TextStyle {
  return { ...arText(size, weight, lineHeightRatio), textAlign: 'right' };
}

/** Right-to-left mark. Prefix it to Arabic strings that start with Latin text or digits (verified: row 2c). */
export const RLM = '‏';
/**
 * Left-to-right isolate / pop directional isolate. Wrap phone numbers and @usernames (verified: rows 3c, 3e).
 * Ranges such as `2026-2027` render as `2027-2026` after Arabic text. Isolating them should fix that,
 * but it has not been verified on device yet (report R5).
 */
export const LRI = '⁦';
export const PDI = '⁩';

/** `'Telegram هو…'` → RLM + text, so the paragraph is RTL even though it starts with an English word. */
export function rtlParagraph(text: string): string {
  return RLM + text;
}

/** Wraps an LTR run (phone number, @username, `2026-2027`) so it keeps its order inside Arabic text. */
export function ltrIsolate(text: string): string {
  return LRI + text + PDI;
}

/** Digit runs joined by - – — (optionally spaced), e.g. `2026-2027`, `9 – 18`. */
const NUMERIC_RANGE = /\d+(?:\s?[-–—]\s?\d+)+/g;

/**
 * Isolates every numeric range inside a string, for user/seed text shown in RTL rows
 * (`بحث التخرج 2026-2027` → `بحث التخرج ⁦2026-2027⁩`). Other text is unchanged, and an already
 * isolated range is not wrapped twice. Verified on a physical device.
 */
export function isolateNumericRanges(text: string): string {
  return text.replace(NUMERIC_RANGE, (range, offset: number, whole: string) =>
    whole[offset - 1] === LRI ? range : ltrIsolate(range),
  );
}

/**
 * Digit groups that must keep their LTR order inside Arabic text: ranges (`2026-2027`, `9 – 18`)
 * and space-separated numbers such as phone numbers (`+1 202 555 0123`), or a lone `+code`.
 * In an RTL paragraph the spaces between digit groups resolve to RTL, so the groups would be
 * shown in reverse order (RTL test 3b).
 */
const NUMBER_GROUPS = /\+?\d+(?:(?:\s?[-–—]\s?|\s)\d+)+|\+\d+/g;

/**
 * Wraps every number group (see above) with LRI … PDI. Used for chat titles and message previews.
 * A superset of isolateNumericRanges(); single numbers and times (`4`, `5:22`) are left alone,
 * and an already isolated group is not wrapped twice.
 */
export function isolateNumberGroups(text: string): string {
  return text.replace(NUMBER_GROUPS, (group, offset: number, whole: string) =>
    whole[offset - 1] === LRI ? group : ltrIsolate(group),
  );
}

/** Arabic script letters (base block). */
const ARABIC = /[\u0600-\u06FF]/;
/** Latin letters. */
const LATIN = /[A-Za-z\u00C0-\u024F]/;

export function containsArabic(text: string): boolean {
  return ARABIC.test(text);
}

export function containsLatin(text: string): boolean {
  return LATIN.test(text);
}

/** Arabic letters only (no Arabic digits or punctuation), for deciding a paragraph's direction. */
const ARABIC_LETTER = /[ؠ-يٮ-ۓۺ-ۿ]/g;
const LATIN_LETTER = /[A-Za-zÀ-ɏ]/g;

/**
 * Whether text with Arabic in it should be laid out as an RTL paragraph (callers then add an RLM).
 * RTL when the first letter is Arabic, or when Arabic letters are at least as many as Latin ones
 * (`Telegram هو تطبيق مراسلة` stays RTL). An English sentence that only contains an Arabic word
 * (`Meeting at 5, شكرًا`) stays LTR, as Android's first-strong rule and Telegram show it; forcing it RTL
 * moved its comma beside the first English word (device QA 2026-12-05, checklist 9.3).
 */
export function isRtlText(text: string): boolean {
  const arabic = text.match(ARABIC_LETTER)?.length ?? 0;
  if (arabic === 0) return false;
  const first = text.match(/[ؠ-يٮ-ۓۺ-ۿA-Za-zÀ-ɏ]/)?.[0] ?? '';
  if (/[ؠ-يٮ-ۓۺ-ۿ]/.test(first)) return true;
  return arabic >= (text.match(LATIN_LETTER)?.length ?? 0);
}
