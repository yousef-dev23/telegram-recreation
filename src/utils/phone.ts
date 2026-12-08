import type { Country } from '@/data/countries';

/** Groups national-number digits by the country pattern: "5550102026" → "555 010 2026". */
export function formatNationalNumber(digits: string, pattern: number[]): string {
  const parts: string[] = [];
  let i = 0;
  for (const size of pattern) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return parts.join(' ');
}

/** Full international number, e.g. "+1 555 010 2026". Wrap in ltrIsolate() when embedded in Arabic text. */
export function formatInternational(country: Country, digits: string): string {
  return `+${country.dialCode} ${formatNationalNumber(digits, country.pattern)}`;
}
