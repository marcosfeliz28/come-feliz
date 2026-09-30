/**
 * Date helpers for the Dominican Republic (America/Santo_Domingo): UTC-4 all year, no DST.
 * All timestamps are epoch milliseconds.
 */

export const DR_OFFSET_MS = -4 * 60 * 60 * 1000;

function drParts(ms: number): { y: number; m: number; d: number } {
  const local = new Date(ms + DR_OFFSET_MS);
  return { y: local.getUTCFullYear(), m: local.getUTCMonth(), d: local.getUTCDate() };
}

function pad(n: number, width = 2): string {
  return String(n).padStart(width, "0");
}

/** Calendar date in the Dominican Republic as "YYYY-MM-DD". */
export function drDayString(ms: number = Date.now()): string {
  const { y, m, d } = drParts(ms);
  return `${pad(y, 4)}-${pad(m + 1)}-${pad(d)}`;
}

/** "dd/mm/aaaa" in Dominican Republic time. */
export function formatDateDR(ms: number): string {
  const { y, m, d } = drParts(ms);
  return `${pad(d)}/${pad(m + 1)}/${pad(y, 4)}`;
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

/** End of a Dominican calendar day (23:59:59.999 UTC-4) as epoch ms. */
export function endOfDayDR(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day, 23, 59, 59, 999) - DR_OFFSET_MS;
}

/**
 * Adds `months` calendar months to the Dominican date of `baseMs` and returns the end of that day
 * (23:59:59.999 UTC-4). If the target month is shorter, the day is clamped to its last day
 * (Jan 31 + 1 month → Feb 28/29).
 */
export function addMonthsEndOfDayDR(baseMs: number, months: number): number {
  const { y, m, d } = drParts(baseMs);
  const total = m + months;
  const ty = y + Math.floor(total / 12);
  const tm = ((total % 12) + 12) % 12;
  const td = Math.min(d, daysInMonth(ty, tm));
  return endOfDayDR(ty, tm, td);
}

/**
 * New expiry for an extension: counts from the current expiry if it is still in the future,
 * otherwise from now.
 */
export function extendExpiry(currentExpiresAt: number, months: number, now: number = Date.now()): number {
  const base = currentExpiresAt > now ? currentExpiresAt : now;
  return addMonthsEndOfDayDR(base, months);
}

/** UTC hour bucket "YYYY-MM-DDTHH" used for rate limiting. */
export function hourBucket(ms: number = Date.now()): string {
  return new Date(ms).toISOString().slice(0, 13);
}
