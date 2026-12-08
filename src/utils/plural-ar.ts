/**
 * Arabic plural forms, without Intl.PluralRules (Hermes coverage varies).
 * CLDR categories: zero (0), one (1), two (2), few (n % 100 in 3–10), many (n % 100 in 11–99), other.
 */
export type ArabicPluralForms = {
  zero: string;
  one: string;
  two: string;
  few: (n: number) => string;
  many: (n: number) => string;
  other: (n: number) => string;
};

export function pluralAr(n: number, forms: ArabicPluralForms): string {
  if (n === 0) return forms.zero;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  const mod = n % 100;
  if (mod >= 3 && mod <= 10) return forms.few(n);
  if (mod >= 11 && mod <= 99) return forms.many(n);
  return forms.other(n);
}

/** "عضو واحد", "عضوان", "3 أعضاء", "185 عضوًا", "100 عضو". */
export const MEMBERS: ArabicPluralForms = {
  zero: 'لا يوجد أعضاء',
  one: 'عضو واحد',
  two: 'عضوان',
  few: (n) => `${n} أعضاء`,
  many: (n) => `${n} عضوًا`,
  other: (n) => `${n} عضو`,
};

/** "مشترك واحد", "مشتركان", "3 مشتركين", "1248 مشتركًا", "100 مشترك". */
export const SUBSCRIBERS: ArabicPluralForms = {
  zero: 'لا يوجد مشتركون',
  one: 'مشترك واحد',
  two: 'مشتركان',
  few: (n) => `${n} مشتركين`,
  many: (n) => `${n} مشتركًا`,
  other: (n) => `${n} مشترك`,
};
