import { useEffect, useState } from 'react';

/**
 * The current time, refreshed every `intervalMs` while `running` (and right away whenever `resetKey`
 * changes, e.g. a new fast). Nothing ticks while it isn't running.
 */
export function useNow(intervalMs: number, running: boolean, resetKey?: unknown): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    if (!running) return () => clearTimeout(first);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs, running, resetKey]);
  return now;
}
