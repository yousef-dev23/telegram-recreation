import { COUNTRIES, getCountry } from '@/data/countries';
console.log(COUNTRIES.map((c) => c.name).join(' | '));
const ok = COUNTRIES.length === 30 && new Set(COUNTRIES.map((c) => c.iso)).size === 30 && getCountry('US').dialCode === '1' && getCountry('PS').dialCode === '970' && getCountry('JO').dialCode === '962' && getCountry('XX').iso === 'US';
console.log(`COUNTRIES: ${ok ? 'pass' : 'FAIL'} (30 unique, lookups by ISO unchanged)`);
