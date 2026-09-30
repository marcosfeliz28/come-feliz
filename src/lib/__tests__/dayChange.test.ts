/// <reference types="jest" />
import { DAY_CHECK_INTERVAL_MS, msUntilNextDay, watchDayChange } from '../dayChange';

// The suite runs in America/New_York (jest.global-setup.js), which has daylight-saving changes.
afterEach(() => jest.useRealTimers());

describe('msUntilNextDay', () => {
  it('counts to the next local midnight (plus a 1 s margin)', () => {
    const now = new Date(2026, 8, 30, 23, 59, 0);
    expect(msUntilNextDay(now)).toBe(60_000 + 1000);
  });

  it('handles 23- and 25-hour days around daylight-saving changes', () => {
    expect(process.env.TZ).toBe('America/New_York');
    // 2026-03-08: clocks jump from 02:00 to 03:00 (23-hour day).
    expect(msUntilNextDay(new Date(2026, 2, 8, 0, 0, 0))).toBe(23 * 3_600_000 + 1000);
    // 2026-11-01: clocks go back from 02:00 to 01:00 (25-hour day).
    expect(msUntilNextDay(new Date(2026, 10, 1, 0, 0, 0))).toBe(25 * 3_600_000 + 1000);
  });
});

describe('watchDayChange', () => {
  it('fires once at midnight and again the next day, and stops after cleanup', () => {
    jest.useFakeTimers({ now: new Date(2026, 8, 30, 23, 0, 0) });
    const seen: string[] = [];
    const stop = watchDayChange((key) => seen.push(key));
    jest.advanceTimersByTime(59 * 60_000);
    expect(seen).toEqual([]);
    jest.advanceTimersByTime(2 * 60_000);
    expect(seen).toEqual(['2026-10-01']);
    jest.advanceTimersByTime(24 * 3_600_000);
    expect(seen).toEqual(['2026-10-01', '2026-10-02']);
    stop();
    jest.advanceTimersByTime(48 * 3_600_000);
    expect(seen).toHaveLength(2);
  });

  it('notices a date change the timer could not foresee (clock moved by hand)', () => {
    jest.useFakeTimers({ now: new Date(2026, 8, 30, 10, 0, 0) });
    const seen: string[] = [];
    const stop = watchDayChange((key) => seen.push(key));
    jest.setSystemTime(new Date(2026, 9, 5, 10, 0, 0));
    jest.advanceTimersByTime(DAY_CHECK_INTERVAL_MS);
    expect(seen).toEqual(['2026-10-05']);
    stop();
  });
});
