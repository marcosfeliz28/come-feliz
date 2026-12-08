/// <reference types="jest" />
/*
 * The 28-day challenge's rest timer (60 s, «+15 s» up to 5 minutes, counted from the clock) and the
 * summary at the end (days, meals and sets done, best streak; shown after day 28 or once it is done).
 */
import { dayTarget, GUIDE_DAYS, guideDay, mealTarget, setTarget } from '../guideExample';
import { formatRest, guideSummary, REST_MAX, REST_SECONDS, REST_STEP, restExtended, restLeft, retoWeights, showSummary } from '../guideProgress';

describe('rest timer', () => {
  it('counts whole seconds left from the clock, never below zero', () => {
    const start = 1_000_000;
    const endsAt = start + REST_SECONDS * 1000;
    expect(restLeft(endsAt, start)).toBe(60);
    expect(restLeft(endsAt, start + 500)).toBe(60);
    expect(restLeft(endsAt, start + 59_001)).toBe(1);
    expect(restLeft(endsAt, start + 60_000)).toBe(0);
    // The phone slept through the rest: it is over, not negative.
    expect(restLeft(endsAt, start + 3_600_000)).toBe(0);
  });

  it('«+15 s» adds to what is left, or to now if it already ended, up to 5 minutes from now', () => {
    const now = 1_000_000;
    expect(restExtended(now + 20_000, now)).toBe(now + 20_000 + REST_STEP * 1000);
    expect(restExtended(now - 5_000, now)).toBe(now + REST_STEP * 1000);
    expect(restExtended(now + 295_000, now)).toBe(now + REST_MAX * 1000);
  });

  it('shows minutes and seconds', () => {
    expect(formatRest(60)).toBe('1:00');
    expect(formatRest(75)).toBe('1:15');
    expect(formatRest(9)).toBe('0:09');
    expect(formatRest(0)).toBe('0:00');
    expect(formatRest(-3)).toBe('0:00');
  });
});

describe('summary at the end of the 28 days', () => {
  const allMarks = (goal: 'cut' | 'bulk') => {
    const marks: Record<string, { done: boolean }> = {};
    for (let day = 1; day <= GUIDE_DAYS; day++) {
      const plan = guideDay(goal, day);
      plan.meals.forEach((m) => (marks[mealTarget(day, m.meal)] = { done: true }));
      plan.routine.forEach((item, index) => {
        for (let set = 1; set <= item.sets; set++) marks[setTarget(day, index, set)] = { done: true };
      });
      marks[dayTarget(day)] = { done: true };
    }
    return marks;
  };

  it('nothing marked: zeros against the full plan', () => {
    const s = guideSummary('cut', {});
    expect(s.daysDone).toBe(0);
    expect(s.mealsDone).toBe(0);
    expect(s.setsDone).toBe(0);
    expect(s.bestStreak).toBe(0);
    expect(s.mealsTotal).toBe(GUIDE_DAYS * 4);
    expect(s.setsTotal).toBeGreaterThan(0);
  });

  it('everything marked: everything done and a 28-day streak', () => {
    const s = guideSummary('bulk', allMarks('bulk'));
    expect(s).toEqual({ daysDone: 28, mealsDone: s.mealsTotal, mealsTotal: s.mealsTotal, setsDone: s.setsTotal, setsTotal: s.setsTotal, bestStreak: 28 });
  });

  it('the best streak is the longest run of days done; an unmarked day or «not done» breaks it', () => {
    const marks: Record<string, { done: boolean }> = {};
    for (const day of [1, 2, 3, 5, 6, 7, 8, 9, 11]) marks[dayTarget(day)] = { done: true };
    marks[dayTarget(10)] = { done: false };
    const s = guideSummary('cut', marks);
    expect(s.daysDone).toBe(9);
    expect(s.bestStreak).toBe(5);
  });

  it('counts only marks that are done, and ignores other keys', () => {
    const marks = { [mealTarget(1, 'breakfast')]: { done: true }, [mealTarget(1, 'lunch')]: { done: false }, [setTarget(2, 0, 1)]: { done: true }, 'day:99': { done: true }, foo: { done: true } };
    const s = guideSummary('cut', marks);
    expect([s.mealsDone, s.setsDone, s.daysDone]).toEqual([1, 1, 0]);
  });

  it('shows after day 28, or once day 28 is done', () => {
    expect(showSummary(21, {})).toBe(false);
    expect(showSummary(28, {})).toBe(false);
    expect(showSummary(29, {})).toBe(true);
    expect(showSummary(28, { [dayTarget(28)]: { done: true } })).toBe(true);
    expect(showSummary(21, { [dayTarget(21)]: { done: true } })).toBe(false);
    expect(showSummary(5, { [dayTarget(27)]: { done: true } })).toBe(false);
  });
});

describe('retoWeights (L3-23)', () => {
  it('the first and last weight logged from day 1 to day 28, only when both exist on different days', () => {
    const rows = [
      { date: '2026-11-30', kg: 81 },
      { date: '2026-12-02', kg: 80 },
      { date: '2026-12-20', kg: 79 },
      { date: '2026-12-28', kg: 78.5 },
      { date: '2027-01-05', kg: 77 },
    ];
    // Day 1 = 1 Dec, day 28 = 28 Dec.
    expect(retoWeights(rows, '2026-12-01')).toEqual({ first: { date: '2026-12-02', kg: 80 }, last: { date: '2026-12-28', kg: 78.5 } });
    expect(retoWeights([{ date: '2026-12-02', kg: 80 }], '2026-12-01')).toBeNull();
    expect(retoWeights([], '2026-12-01')).toBeNull();
  });
});
