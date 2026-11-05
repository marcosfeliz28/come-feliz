/// <reference types="jest" />
import { addDays } from '../dates';
import { computeStreak, milestoneMessageKey, milestoneToCelebrate, sanitizeCelebrated } from '../streak';

/** `count` consecutive day keys ending at `end`. */
const run = (end: string, count: number) => Array.from({ length: count }, (_, i) => addDays(end, -i));

describe('logging streak', () => {
  it('is 0 without logged days', () => {
    expect(computeStreak([], '2026-09-30')).toEqual({ days: 0, start: null, loggedToday: false });
  });

  it('counts consecutive local days ending today', () => {
    expect(computeStreak(run('2026-09-30', 5), '2026-09-30')).toEqual({ days: 5, start: '2026-09-26', loggedToday: true });
  });

  it('keeps a streak that reached yesterday while today is still open', () => {
    expect(computeStreak(run('2026-09-29', 4), '2026-09-30')).toEqual({ days: 4, start: '2026-09-26', loggedToday: false });
  });

  it('a missing day ends it; the next streak starts from zero without blame', () => {
    const days = [...run('2026-09-30', 2), ...run('2026-09-26', 10)]; // nothing on the 27th and 28th
    expect(computeStreak(days, '2026-09-30').days).toBe(2);
    expect(computeStreak(run('2026-09-27', 10), '2026-09-30').days).toBe(0);
  });

  it('ignores days after today (clock moved back, or a backup from a phone ahead in time)', () => {
    expect(computeStreak(['2026-10-01', '2026-09-30'], '2026-09-30').days).toBe(1);
  });

  it('crosses daylight-saving changes as one day each (tests run in America/New_York)', () => {
    // 2026-03-08 has 23 hours and 2026-11-01 has 25 in New York.
    expect(computeStreak(run('2026-03-10', 5), '2026-03-10')).toMatchObject({ days: 5, start: '2026-03-06' });
    expect(computeStreak(run('2026-11-03', 5), '2026-11-03')).toMatchObject({ days: 5, start: '2026-10-30' });
  });

  it('is recomputed from the diary, so deleting a past entry or restoring a backup updates it', () => {
    const days = run('2026-09-30', 8);
    expect(computeStreak(days, '2026-09-30').days).toBe(8);
    const withoutSunday = days.filter((d) => d !== '2026-09-27');
    expect(computeStreak(withoutSunday, '2026-09-30').days).toBe(3);
    // Logging the day again later (retroactive edit) gives the whole streak back.
    expect(computeStreak([...withoutSunday, '2026-09-27'], '2026-09-30').days).toBe(8);
  });
});

describe('streak celebrations', () => {
  const streak = (end: string, days: number, today = end) => computeStreak(run(end, days), today);

  it('celebrate only after logging today, once per milestone', () => {
    expect(milestoneToCelebrate(streak('2026-09-29', 3, '2026-09-30'), null)).toBeNull();
    expect(milestoneToCelebrate(streak('2026-09-30', 2), null)).toBeNull();
    expect(milestoneToCelebrate(streak('2026-09-30', 3), null)).toBe(3);
    const last = { start: '2026-09-28', days: 3 };
    expect(milestoneToCelebrate(streak('2026-09-30', 3), last)).toBeNull();
    expect(milestoneToCelebrate(streak('2026-10-01', 4), last)).toBeNull();
    expect(milestoneToCelebrate(streak('2026-10-04', 7), last)).toBe(7);
  });

  it('a jump (past days logged later) celebrates only the highest milestone reached', () => {
    expect(milestoneToCelebrate(streak('2026-09-30', 16), null)).toBe(14);
  });

  it('a streak that grew backwards or merged with an older one repeats no milestone', () => {
    const last = { start: '2026-09-24', days: 7 };
    // A day before the start was logged later: same streak, now 8 days from the 23rd.
    expect(milestoneToCelebrate(streak('2026-09-30', 8), last)).toBeNull();
    // A gap was filled and it joined an older run: 20 days, 14 is new.
    expect(milestoneToCelebrate(streak('2026-09-30', 20), last)).toBe(14);
  });

  it('a new streak after a break celebrates its milestones again', () => {
    const old = { start: '2026-09-01', days: 7 };
    expect(milestoneToCelebrate(streak('2026-09-30', 3), old)).toBe(3);
  });

  it('reads the stored marker defensively', () => {
    expect(sanitizeCelebrated({ start: '2026-09-28', days: 3 })).toEqual({ start: '2026-09-28', days: 3 });
    for (const bad of [null, 'x', { start: '2026-02-30', days: 3 }, { start: '2026-09-28', days: 0 }, { start: '2026-09-28', days: 2.5 }]) {
      expect(sanitizeCelebrated(bad)).toBeNull();
    }
  });

  it('has words for the first milestones and a general message for the rest', () => {
    expect(milestoneMessageKey(7)).toBe('streak.milestone7');
    expect(milestoneMessageKey(100)).toBe('streak.milestoneOther');
  });
});

describe('streak protector (improvement 11)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { computeProtectedStreak, PROTECTOR_EVERY, PROTECTOR_MAX } = require('../streak') as typeof import('../streak');
  const run = (from: string, n: number) => Array.from({ length: n }, (_, i) => {
    const d = new Date(`${from}T12:00:00`);
    d.setDate(d.getDate() + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  it('without a protector, one missed day ends the streak as before', () => {
    const days = [...run('2026-10-01', 5), ...run('2026-10-07', 3)];
    expect(computeProtectedStreak(days, '2026-10-09')).toMatchObject({ days: 3, start: '2026-10-07', protectedDays: [], protectors: 0 });
  });

  it(`${PROTECTOR_EVERY} days in a row earn one; it covers a single missed day and the streak goes on`, () => {
    const days = [...run('2026-10-01', 7), ...run('2026-10-09', 4)]; // 8 October missed
    const s = computeProtectedStreak(days, '2026-10-12');
    expect(s).toMatchObject({ days: 11, start: '2026-10-01', protectedDays: ['2026-10-08'], protectors: 0, loggedToday: true });
  });

  it('two missed days in a row still end it', () => {
    const days = [...run('2026-10-01', 7), ...run('2026-10-10', 2)];
    expect(computeProtectedStreak(days, '2026-10-11')).toMatchObject({ days: 2, start: '2026-10-10', protectedDays: [] });
  });

  it(`at most ${PROTECTOR_MAX} kept; today, not logged yet, is never a missed day`, () => {
    const days = run('2026-09-01', 40);
    const s = computeProtectedStreak(days, '2026-10-11');
    expect(s).toMatchObject({ days: 40, protectors: PROTECTOR_MAX, loggedToday: false });
  });

  it('days after today are ignored', () => {
    expect(computeProtectedStreak(['2026-10-12'], '2026-10-11')).toMatchObject({ days: 0, start: null });
  });
});
