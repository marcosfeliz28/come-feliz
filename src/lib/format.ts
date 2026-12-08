import { fromDateKey } from './dates';
import type { Locale } from './types';

const intlLocale = (locale: Locale) => (locale === 'es' ? 'es-DO' : 'en-US');

export function formatNumber(n: number, locale: Locale, decimals = 0): string {
  if (!Number.isFinite(n)) return '–';
  return new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(n);
}

/** Narrow no-break space (U+202F): the Spanish percent sign stays next to its number without a full space (DS-074). */
export const PERCENT_SPACE_ES = '\u202F';

/**
 * One percent format for the whole app (DS-074): «50 %» in Spanish, with a narrow no-break space so the sign never wraps to
 * the next line, and «50%» in English. The number goes through formatNumber (thousands and decimal separators of the language).
 */
export function formatPercent(n: number, locale: Locale, decimals = 0): string {
  const value = formatNumber(n, locale, decimals);
  return locale === 'es' ? `${value}${PERCENT_SPACE_ES}%` : `${value}%`;
}

/** e.g. "26 sept" / "Sep 26": a day in a range or a badge, short but unambiguous. */
export function formatDayMonth(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short' }).format(fromDateKey(key));
}

/** e.g. "26 de noviembre" / "November 26": the day and the full month name. */
export function formatDayMonthLong(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'long' }).format(fromDateKey(key));
}

/** e.g. "Noviembre de 2026" / "November 2026" (the month of a 'YYYY-MM-DD' key). */
export function formatMonthYear(key: string, locale: Locale): string {
  const s = new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', year: 'numeric' }).format(fromDateKey(key));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** e.g. "lun" / "Mon". */
export function formatWeekdayShort(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'short' }).format(fromDateKey(key)).replace('.', '');
}

/** e.g. "lunes" / "Monday" (lowercase in Spanish, to go inside a sentence). */
export function formatWeekdayLong(key: string, locale: Locale): string {
  const s = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long' }).format(fromDateKey(key));
  return locale === 'es' ? s.toLowerCase() : s;
}

/** Always with the same decimals («1.0 L», not «1 L»), for amounts shown next to each other. */
export function formatFixed(n: number, locale: Locale, decimals: number): string {
  if (!Number.isFinite(n)) return '–';
  return new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);
}

/** e.g. "martes, 30 de septiembre" / "Tuesday, September 30". */
export function formatDateLong(key: string, locale: Locale): string {
  const s = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' }).format(
    fromDateKey(key),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** formatDateLong inside a sentence: «el miércoles, 9 de diciembre» in Spanish (weekdays are not capitalized there). */
export function formatDateLongInline(key: string, locale: Locale): string {
  const s = formatDateLong(key, locale);
  return locale === 'es' ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

/** The day something is logged for, inside a sentence: «lunes 7 de diciembre» / «Monday, December 7» (L2-01). */
export function formatTargetDay(key: string, locale: Locale): string {
  const s = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' }).format(fromDateKey(key));
  return locale === 'es' ? s.replace(',', '').toLowerCase() : s;
}

/** e.g. "30/09" or "9/30". */
export function formatDateShort(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'numeric' }).format(fromDateKey(key));
}

/** e.g. "30/09/2026". */
/** Day, month and year in words: «7 de diciembre de 2026» / «December 7, 2026» (L3-04). */
export function formatDayMonthYear(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric' }).format(fromDateKey(key));
}

export function formatDateFull(key: string | Date, locale: Locale): string {
  const date = typeof key === 'string' ? fromDateKey(key) : key;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
}

/** The portion of a logged food as the diary shows it: «1 taza», or «1.5 × 1 taza» for any other amount (src/app/meal.tsx). */
export function formatPortion(quantity: number, servingLabel: string, locale: Locale): string {
  return quantity === 1 ? servingLabel : `${formatNumber(quantity, locale, 2)} × ${servingLabel}`;
}

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Whole percentages of some shares that add up to exactly 100 (largest remainder): each share is
 * rounded down, and the points left go to the largest remainders. Shares of zero stay at zero; all
 * zero gives all zero. The rule is written next to every legend that uses it.
 */
export function percentsTo100(values: readonly number[]): number[] {
  const total = values.reduce((s, v) => s + (v > 0 ? v : 0), 0);
  if (total <= 0) return values.map(() => 0);
  const exact = values.map((v) => ((v > 0 ? v : 0) / total) * 100);
  const out = exact.map(Math.floor);
  let left = 100 - out.reduce((s, v) => s + v, 0);
  const order = exact.map((v, i) => ({ i, v, r: v - Math.floor(v) })).filter(({ v }) => v > 0).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i, v } of order) {
    if (left <= 0) break;
    out[i] = Math.floor(v) + 1;
    left -= 1;
  }
  return out;
}
