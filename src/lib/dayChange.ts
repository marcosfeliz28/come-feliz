import { useEffect, useRef } from 'react';

import { todayKey } from './dates';

/** A small margin after midnight, so the new date is certain when the timer fires. */
const AFTER_MIDNIGHT_MS = 1000;
/** Low-frequency check that also catches clock or time-zone changes the timer can't foresee. */
export const DAY_CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Milliseconds until the next local midnight. Built from calendar fields (not by adding 24 h), so
 * days of 23 or 25 hours around daylight-saving changes are handled.
 */
export function msUntilNextDay(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime()) + AFTER_MIDNIGHT_MS;
}

/**
 * Calls `onDayChange(newKey)` when the local date changes while this is running: a timeout at the
 * next midnight plus a check every few minutes. Returns a cleanup function.
 * (Coming back from the background is handled separately with useForeground.)
 */
export function watchDayChange(onDayChange: (key: string) => void): () => void {
  let current = todayKey();
  let timeout: ReturnType<typeof setTimeout> | null = null;
  const check = () => {
    const key = todayKey();
    if (key !== current) {
      current = key;
      onDayChange(key);
    }
  };
  const schedule = () => {
    timeout = setTimeout(() => {
      check();
      schedule();
    }, msUntilNextDay());
  };
  schedule();
  const interval = setInterval(check, DAY_CHECK_INTERVAL_MS);
  return () => {
    if (timeout) clearTimeout(timeout);
    clearInterval(interval);
  };
}

/** React hook form of `watchDayChange`; the latest callback is always used. */
export function useDayChange(onDayChange: (key: string) => void) {
  const callback = useRef(onDayChange);
  useEffect(() => {
    callback.current = onDayChange;
  });
  useEffect(() => watchDayChange((key) => callback.current(key)), []);
}
