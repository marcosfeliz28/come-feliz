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

/** e.g. "martes, 30 de septiembre" / "Tuesday, September 30". */
export function formatDateLong(key: string, locale: Locale): string {
  const s = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' }).format(
    fromDateKey(key),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** e.g. "30/09" or "9/30". */
export function formatDateShort(key: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'numeric' }).format(fromDateKey(key));
}

/** e.g. "30/09/2026". */
export function formatDateFull(key: string | Date, locale: Locale): string {
  const date = typeof key === 'string' ? fromDateKey(key) : key;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
}

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
