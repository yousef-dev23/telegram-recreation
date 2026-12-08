export type Country = {
  iso: string;
  /** Arabic name (Telegram's Arabic localization style). */
  name: string;
  dialCode: string;
  flag: string;
  /** Digit grouping of the national number, e.g. [3, 3, 4] → "555 010 2026". */
  pattern: number[];
  /** Minimum national-number length before Continue is enabled. */
  minLength: number;
  maxLength: number;
};

const raw: Country[] = [
  { iso: 'JO', name: 'الأردن', dialCode: '962', flag: '🇯🇴', pattern: [1, 4, 4], minLength: 9, maxLength: 9 },
  { iso: 'AE', name: 'الإمارات العربية المتحدة', dialCode: '971', flag: '🇦🇪', pattern: [2, 3, 4], minLength: 9, maxLength: 9 },
  { iso: 'DE', name: 'ألمانيا', dialCode: '49', flag: '🇩🇪', pattern: [3, 4, 4], minLength: 10, maxLength: 11 },
  { iso: 'ES', name: 'إسبانيا', dialCode: '34', flag: '🇪🇸', pattern: [3, 3, 3], minLength: 9, maxLength: 9 },
  { iso: 'AU', name: 'أستراليا', dialCode: '61', flag: '🇦🇺', pattern: [3, 3, 3], minLength: 9, maxLength: 9 },
  { iso: 'IT', name: 'إيطاليا', dialCode: '39', flag: '🇮🇹', pattern: [3, 3, 4], minLength: 9, maxLength: 10 },
  { iso: 'BH', name: 'البحرين', dialCode: '973', flag: '🇧🇭', pattern: [4, 4], minLength: 8, maxLength: 8 },
  { iso: 'BR', name: 'البرازيل', dialCode: '55', flag: '🇧🇷', pattern: [2, 5, 4], minLength: 10, maxLength: 11 },
  { iso: 'TR', name: 'تركيا', dialCode: '90', flag: '🇹🇷', pattern: [3, 3, 4], minLength: 10, maxLength: 10 },
  { iso: 'TN', name: 'تونس', dialCode: '216', flag: '🇹🇳', pattern: [2, 3, 3], minLength: 8, maxLength: 8 },
  { iso: 'DZ', name: 'الجزائر', dialCode: '213', flag: '🇩🇿', pattern: [3, 2, 2, 2], minLength: 9, maxLength: 9 },
  { iso: 'SA', name: 'السعودية', dialCode: '966', flag: '🇸🇦', pattern: [2, 3, 4], minLength: 9, maxLength: 9 },
  { iso: 'SD', name: 'السودان', dialCode: '249', flag: '🇸🇩', pattern: [2, 3, 4], minLength: 9, maxLength: 9 },
  { iso: 'SY', name: 'سوريا', dialCode: '963', flag: '🇸🇾', pattern: [3, 3, 3], minLength: 9, maxLength: 9 },
  { iso: 'IQ', name: 'العراق', dialCode: '964', flag: '🇮🇶', pattern: [3, 3, 4], minLength: 10, maxLength: 10 },
  { iso: 'OM', name: 'عُمان', dialCode: '968', flag: '🇴🇲', pattern: [4, 4], minLength: 8, maxLength: 8 },
  { iso: 'FR', name: 'فرنسا', dialCode: '33', flag: '🇫🇷', pattern: [1, 2, 2, 2, 2], minLength: 9, maxLength: 9 },
  { iso: 'PS', name: 'فلسطين', dialCode: '970', flag: '🇵🇸', pattern: [2, 3, 4], minLength: 9, maxLength: 9 },
  { iso: 'QA', name: 'قطر', dialCode: '974', flag: '🇶🇦', pattern: [4, 4], minLength: 8, maxLength: 8 },
  { iso: 'CA', name: 'كندا', dialCode: '1', flag: '🇨🇦', pattern: [3, 3, 4], minLength: 10, maxLength: 10 },
  { iso: 'KW', name: 'الكويت', dialCode: '965', flag: '🇰🇼', pattern: [4, 4], minLength: 8, maxLength: 8 },
  { iso: 'LB', name: 'لبنان', dialCode: '961', flag: '🇱🇧', pattern: [2, 3, 3], minLength: 7, maxLength: 8 },
  { iso: 'LY', name: 'ليبيا', dialCode: '218', flag: '🇱🇾', pattern: [2, 3, 4], minLength: 9, maxLength: 9 },
  { iso: 'EG', name: 'مصر', dialCode: '20', flag: '🇪🇬', pattern: [2, 4, 4], minLength: 10, maxLength: 10 },
  { iso: 'MA', name: 'المغرب', dialCode: '212', flag: '🇲🇦', pattern: [3, 2, 2, 2], minLength: 9, maxLength: 9 },
  { iso: 'GB', name: 'المملكة المتحدة', dialCode: '44', flag: '🇬🇧', pattern: [4, 6], minLength: 10, maxLength: 10 },
  { iso: 'IN', name: 'الهند', dialCode: '91', flag: '🇮🇳', pattern: [5, 5], minLength: 10, maxLength: 10 },
  { iso: 'US', name: 'الولايات المتحدة', dialCode: '1', flag: '🇺🇸', pattern: [3, 3, 4], minLength: 10, maxLength: 10 },
  { iso: 'JP', name: 'اليابان', dialCode: '81', flag: '🇯🇵', pattern: [2, 4, 4], minLength: 10, maxLength: 10 },
  { iso: 'YE', name: 'اليمن', dialCode: '967', flag: '🇾🇪', pattern: [3, 3, 3], minLength: 9, maxLength: 9 },
];

/** Sorted by Arabic name with Arabic collation (Hermes on Android ships Intl); ISO code breaks ties. */
export const COUNTRIES: Country[] = [...raw].sort((a, b) => a.name.localeCompare(b.name, 'ar') || a.iso.localeCompare(b.iso));

export function getCountry(iso: string): Country {
  return COUNTRIES.find((c) => c.iso === iso) ?? COUNTRIES.find((c) => c.iso === 'US')!;
}
