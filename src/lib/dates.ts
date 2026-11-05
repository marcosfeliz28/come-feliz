/** Local-calendar date helpers. Dates are stored as 'YYYY-MM-DD' in the device's time zone. */

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

/** Parses 'YYYY-MM-DD' as local midnight. */
export function fromDateKey(key: string): Date {
  const [y = NaN, m = NaN, d = NaN] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Whole days from `a` to `b` (b - a). */
export function daysBetween(a: string, b: string): number {
  const ms = fromDateKey(b).getTime() - fromDateKey(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** The `count` date keys ending at `end` (inclusive), oldest first. */
export function lastNDays(end: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(end, i - count + 1));
}

export function isValidDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && toDateKey(fromDateKey(key)) === key;
}

/**
 * A date from a link or a screen parameter: a valid 'YYYY-MM-DD', or today. A bad one is never
 * stored (it would make every later backup impossible to restore) nor shown (it would throw).
 */
export function dateParam(value: unknown, now?: Date): string {
  return typeof value === 'string' && isValidDateKey(value) ? value : todayKey(now);
}
