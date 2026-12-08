/**
 * Date/time labels for chat previews, date separators and "last seen".
 *
 * - Arabic (default) and English. Western digits in both, matching the reference screenshots
 *   ("5:21 م"). Manual tables instead of `Intl`, because Hermes' Arabic locale data would produce
 *   Arabic-Indic digits and differs between builds.
 * - Calendar comparisons use the device's local time zone.
 * - Returned strings are plain logical text. Numeric-only labels ("5:21 م", "14.11.25") keep their
 *   digit order inside RTL rows; wrap a label in `ltrIsolate()` only where it is embedded in a longer
 *   Arabic sentence together with other numbers.
 */
import type { User } from '@/types/models';

export type TimeLocale = 'ar' | 'en';

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const AR_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const LABELS = {
  ar: {
    today: 'اليوم',
    yesterday: 'أمس',
    am: 'ص',
    pm: 'م',
    online: 'متصل', // Online
    recently: 'آخر ظهور كان قريبًا', // Lately
    lastSeenAt: (time: string) => `آخر ظهور الساعة ${time}`, // LastSeenFormatted + TodayAtFormatted
    lastSeenYesterday: (time: string) => `آخر ظهور أمس الساعة ${time}`,
    lastSeenDate: (date: string) => `آخر ظهور ${date}`,
  },
  en: {
    today: 'Today',
    yesterday: 'Yesterday',
    am: 'AM',
    pm: 'PM',
    online: 'online',
    recently: 'last seen recently',
    lastSeenAt: (time: string) => `last seen at ${time}`,
    lastSeenYesterday: (time: string) => `last seen yesterday at ${time}`,
    lastSeenDate: (date: string) => `last seen ${date}`,
  },
} as const;

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Whole calendar days from `date` to `now` in local time: 0 = same day, 1 = yesterday, -1 = tomorrow. */
export function calendarDaysBetween(date: Date, now: Date): number {
  const a = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((b - a) / 86_400_000);
}

/** "5:21 م" / "5:21 PM" (12-hour, no leading zero on the hour). */
export function formatClock(iso: string, locale: TimeLocale = 'ar'): string {
  const d = new Date(iso);
  const h = d.getHours();
  const suffix = h < 12 ? LABELS[locale].am : LABELS[locale].pm;
  return `${h % 12 === 0 ? 12 : h % 12}:${pad2(d.getMinutes())} ${suffix}`;
}

/** "14 نوفمبر" / "Nov 14"; adds the year as "14.11.25" when it is not the current year. */
function formatShortDate(d: Date, now: Date, locale: TimeLocale): string {
  if (d.getFullYear() !== now.getFullYear()) {
    return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${pad2(d.getFullYear() % 100)}`;
  }
  return locale === 'ar' ? `${d.getDate()} ${AR_MONTHS[d.getMonth()]}` : `${EN_MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

/**
 * Chat-list timestamp, Telegram style: today → clock, yesterday → "أمس", within 6 days → weekday,
 * this year → "14 نوفمبر", older → "14.11.25". Future dates (clock skew) show the clock.
 */
export function formatChatListTime(iso: string, now: Date = new Date(), locale: TimeLocale = 'ar'): string {
  const d = new Date(iso);
  const days = calendarDaysBetween(d, now);
  if (days <= 0) return formatClock(iso, locale);
  if (days === 1) return LABELS[locale].yesterday;
  if (days < 7) return (locale === 'ar' ? AR_WEEKDAYS : EN_WEEKDAYS)[d.getDay()];
  return formatShortDate(d, now, locale);
}

/** Date pill between messages: "اليوم", "أمس", "14 نوفمبر", or "14 نوفمبر 2025" in another year. */
export function formatDateSeparator(iso: string, now: Date = new Date(), locale: TimeLocale = 'ar'): string {
  const d = new Date(iso);
  const days = calendarDaysBetween(d, now);
  if (days === 0) return LABELS[locale].today;
  if (days === 1) return LABELS[locale].yesterday;
  const year = d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : '';
  return locale === 'ar'
    ? `${d.getDate()} ${AR_MONTHS[d.getMonth()]}${year}`
    : `${EN_MONTHS[d.getMonth()]} ${d.getDate()}${year ? `,${year}` : ''}`;
}

/** Header/contact status: "متصل", "آخر ظهور الساعة 8:15 م", "آخر ظهور أمس الساعة …", "آخر ظهور 14 نوفمبر". */
export function formatLastSeen(
  user: Pick<User, 'isOnline' | 'lastSeenAt'>,
  now: Date = new Date(),
  locale: TimeLocale = 'ar',
): string {
  const l = LABELS[locale];
  if (user.isOnline) return l.online;
  if (user.lastSeenAt === null) return l.recently;
  const d = new Date(user.lastSeenAt);
  const days = calendarDaysBetween(d, now);
  if (days <= 0) return l.lastSeenAt(formatClock(user.lastSeenAt, locale));
  if (days === 1) return l.lastSeenYesterday(formatClock(user.lastSeenAt, locale));
  return l.lastSeenDate(formatShortDate(d, now, locale));
}
