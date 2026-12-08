import { getCalendars } from 'expo-localization';

/*
 * Wall-clock times in the phone's CURRENT time zone, for reminders (QA 54 step 11, QA 52 «Medios»).
 *
 * After a time-zone change with the app alive, Hermes keeps using the UTC offset of the zone the process started in for
 * every local-time Date method (`new Date(y, m, d, h, min)`, getHours, getTimezoneOffset). The reminders were planned
 * again on foreground with those methods, so they stayed one hour off until the app was restarted. The plan itself is
 * still computed with local Date fields (src/lib/reminderPlan.ts and the other sources); this module moves each planned
 * wall-clock time to the same wall-clock time in the zone the phone reports NOW:
 *  - the zone comes from the native side on every call (expo-localization's getCalendars(): Android reads
 *    Calendar.getInstance().timeZone, which ActivityThread resets on ACTION_TIMEZONE_CHANGED), with Intl as fallback;
 *  - the zone's offset at an instant comes from Intl.DateTimeFormat with an EXPLICIT timeZone (tz data, not the cached
 *    default).
 * When the engine's offset already matches (no change, or after a restart) nothing moves.
 */

/** The phone's current IANA time zone (e.g. America/Santo_Domingo), read fresh; 'UTC' when it cannot be known. */
export function currentTimeZone(): string {
  try {
    const zone = getCalendars?.()?.[0]?.timeZone;
    if (typeof zone === 'string' && zone.length > 0) return zone;
  } catch {
    /* Not available (web without Intl calendars, tests): fall back to Intl. */
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(zone: string): Intl.DateTimeFormat {
  let f = formatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(zone, f);
  }
  return f;
}

/** Minutes to add to UTC to get the wall clock of `zone` at `at` (UTC−4 → −240); null if the zone cannot be read. */
export function zoneOffsetMinutes(zone: string, at: Date): number | null {
  try {
    const parts: Record<string, number> = {};
    for (const p of formatterFor(zone).formatToParts(at)) {
      if (p.type !== 'literal') parts[p.type] = Number(p.value);
    }
    const { year, month, day, second } = parts;
    const hour = parts.hour === 24 ? 0 : parts.hour;
    const minute = parts.minute;
    if (![year, month, day, hour, minute, second].every(Number.isFinite)) return null;
    const asUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    const wholeSecond = Math.floor(at.getTime() / 1000) * 1000;
    return Math.round((asUtc - wholeSecond) / 60000);
  } catch {
    return null;
  }
}

/**
 * The instant that shows, in `zone`, the wall-clock time `at` shows through the engine's local Date methods. Identity when
 * the two agree or the zone cannot be read. A time that does not exist in `zone` (the hour skipped when DST starts) lands
 * one hour later, after the jump; one that exists twice (when DST ends) on one of its two instants.
 */
export function toZoneWallClock(at: Date, zone: string): Date {
  const engineOffset = -at.getTimezoneOffset();
  const wall = at.getTime() + engineOffset * 60000; // the wall-clock fields, written as if they were UTC
  const first = zoneOffsetMinutes(zone, at);
  if (first === null) return at;
  let guess = wall - first * 60000;
  const second = zoneOffsetMinutes(zone, new Date(guess));
  if (second === null) return at;
  if (second !== first) {
    const retry = wall - second * 60000;
    const third = zoneOffsetMinutes(zone, new Date(retry));
    // In the DST gap neither offset reproduces the wall clock: keep the later instant (the time after the jump).
    guess = third === second ? retry : Math.max(guess, retry);
  }
  return guess === at.getTime() ? at : new Date(guess);
}
