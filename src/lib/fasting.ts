/**
 * Improvement 11 (Avanzado), intermittent fasting: a timer for the fasting window the person chooses
 * (14:10, 16:8, 18:6 or their own hours, from 12 to 20). It only counts time: it never changes the
 * calorie goals, and the screen shows a health notice before the first fast.
 */

/** The usual windows, in hours of fasting (14:10, 16:8 and 18:6). */
export const FASTING_PRESETS = [14, 16, 18] as const;
/** The person's own hours: whole hours from 12 to 20. */
export const FASTING_HOURS = { min: 12, max: 20 } as const;
export const DEFAULT_FASTING_HOURS = 16;
/** Bump when the health notice changes, so it is shown (and accepted) again. */
export const FASTING_NOTICE_VERSION = 1;
/** How far back the start can be moved ("I started earlier"): one day. */
export const MAX_START_BACK_MS = 24 * 3600 * 1000;

export type Fast = { id: number; startedAt: number; endedAt: number | null; targetHours: number };

export const isValidFastingHours = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= FASTING_HOURS.min && v <= FASTING_HOURS.max;

/** The stored choice, or 16 when it is missing or out of range. */
export const sanitizeFastingHours = (v: unknown): number => (isValidFastingHours(v) ? v : DEFAULT_FASTING_HOURS);

/** "16:8": hours of fasting and hours left to eat. */
export const windowLabel = (hours: number): string => `${hours}:${24 - hours}`;

export type FastStatus = {
  elapsedMs: number;
  targetMs: number;
  /** Time left to the goal (0 once reached). */
  remainingMs: number;
  /** 0 to 1 (capped). */
  progress: number;
  reached: boolean;
  /** When the goal is (or was) reached, in ms. */
  endsAt: number;
};

/** Where a fast stands at `now` (or at its end, if it already ended). */
export function fastStatus(fast: Pick<Fast, 'startedAt' | 'endedAt' | 'targetHours'>, now: number): FastStatus {
  const until = fast.endedAt ?? now;
  const elapsedMs = Math.max(0, until - fast.startedAt);
  const targetMs = fast.targetHours * 3600 * 1000;
  return {
    elapsedMs,
    targetMs,
    remainingMs: Math.max(0, targetMs - elapsedMs),
    progress: targetMs > 0 ? Math.min(1, elapsedMs / targetMs) : 0,
    reached: elapsedMs >= targetMs,
    endsAt: fast.startedAt + targetMs,
  };
}

/** Whole hours and minutes of a duration (rounded down to the minute). */
export function splitDuration(ms: number): { hours: number; minutes: number } {
  const totalMinutes = Math.floor(Math.max(0, ms) / 60000);
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}

/**
 * A new start time for the running fast ("I started earlier/later"): never in the future, never more
 * than a day back and never before the previous fast ended.
 */
export function clampStart(candidate: number, now: number, previousEnd: number | null): number {
  const earliest = Math.max(now - MAX_START_BACK_MS, previousEnd ?? 0);
  return Math.min(now, Math.max(earliest, candidate));
}
