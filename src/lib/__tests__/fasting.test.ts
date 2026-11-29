/// <reference types="jest" />
import { clampStart, fastStatus, MAX_START_BACK_MS, sanitizeFastingHours, splitDuration, windowLabel } from '../fasting';
import { proteinByMeal, sanitizeProteinSplit, splitTotal, stepMeal, suggestSplit } from '../proteinSplit';

const H = 3600 * 1000;

describe('fasting (improvement 11)', () => {
  it('windows: 14:10, 16:8, 18:6 and own hours from 12 to 20', () => {
    expect([14, 16, 18].map(windowLabel)).toEqual(['14:10', '16:8', '18:6']);
    expect(sanitizeFastingHours(13)).toBe(13);
    expect(sanitizeFastingHours(20)).toBe(20);
    for (const bad of [11, 21, 16.5, '16', null]) expect(sanitizeFastingHours(bad)).toBe(16);
  });

  it('a running fast: time done, time left and when it ends', () => {
    const start = Date.UTC(2026, 9, 1, 22, 0);
    const s = fastStatus({ startedAt: start, endedAt: null, targetHours: 16 }, start + 10 * H + 30 * 60000);
    expect(splitDuration(s.elapsedMs)).toEqual({ hours: 10, minutes: 30 });
    expect(splitDuration(s.remainingMs)).toEqual({ hours: 5, minutes: 30 });
    expect(s.reached).toBe(false);
    expect(s.endsAt).toBe(start + 16 * H);
    expect(s.progress).toBeCloseTo(10.5 / 16);
  });

  it('past the goal: reached, nothing left, progress capped; an ended fast stops counting', () => {
    const start = 1_000_000;
    const s = fastStatus({ startedAt: start, endedAt: null, targetHours: 14 }, start + 15 * H);
    expect(s).toMatchObject({ reached: true, remainingMs: 0, progress: 1 });
    const ended = fastStatus({ startedAt: start, endedAt: start + 12 * H, targetHours: 16 }, start + 40 * H);
    expect(splitDuration(ended.elapsedMs)).toEqual({ hours: 12, minutes: 0 });
    expect(ended.reached).toBe(false);
  });

  it('moving the start: not in the future, not more than a day back, not before the last fast ended', () => {
    const now = 100 * H;
    expect(clampStart(now + H, now, null)).toBe(now);
    expect(clampStart(now - 30 * H, now, null)).toBe(now - MAX_START_BACK_MS);
    expect(clampStart(now - 5 * H, now, now - 2 * H)).toBe(now - 2 * H);
    expect(clampStart(now - H, now, null)).toBe(now - H);
  });
});

describe('protein per meal (improvement 19)', () => {
  it('ideas from the daily goal, in steps of 5 g', () => {
    expect(suggestSplit('balanced', 180)).toEqual({ breakfast: 45, lunch: 60, dinner: 55, snack: 20 });
    expect(suggestSplit('even', 150)).toEqual({ breakfast: 50, lunch: 50, dinner: 50, snack: 0 });
    // Audit L08: the suggestion adds up to the goal (rounded to 5 g), never above it.
    for (const kind of ['balanced', 'even', 'biggerLunch'] as const) {
      for (const goal of [60, 85, 100, 105, 133, 150, 180, 241]) {
        expect(splitTotal(suggestSplit(kind, goal))).toBe(Math.round(goal / 5) * 5);
      }
    }
    // Audit E06: «repartir igual» keeps the total (100 g used to give 35+35+35 = 105).
    expect(suggestSplit('even', 100)).toEqual({ breakfast: 35, lunch: 35, dinner: 30, snack: 0 });
    expect(splitTotal(suggestSplit('even', 100))).toBe(100);
    expect(splitTotal(suggestSplit('even', 101))).toBe(100);
    expect(splitTotal(suggestSplit('even', 150))).toBe(150);
    expect(suggestSplit('biggerLunch', 120)).toEqual({ breakfast: 25, lunch: 55, dinner: 30, snack: 10 });
  });

  it('the person moves any meal freely, between 0 and 300 g', () => {
    const s = { breakfast: 5, lunch: 300, dinner: 40, snack: 0 };
    expect(stepMeal(s, 'breakfast', -10).breakfast).toBe(0);
    expect(stepMeal(s, 'lunch', 5).lunch).toBe(300);
    expect(splitTotal(stepMeal(s, 'dinner', 5))).toBe(350);
  });

  it('stored values are checked; an empty split means off', () => {
    expect(sanitizeProteinSplit({ breakfast: 30, lunch: 50, dinner: 40, snack: 10 })).toEqual({ breakfast: 30, lunch: 50, dinner: 40, snack: 10 });
    expect(sanitizeProteinSplit({ breakfast: 30, lunch: 50, dinner: 40 })).toBeNull();
    expect(sanitizeProteinSplit({ breakfast: -1, lunch: 50, dinner: 40, snack: 0 })).toBeNull();
    expect(sanitizeProteinSplit({ breakfast: 0, lunch: 0, dinner: 0, snack: 0 })).toBeNull();
    expect(sanitizeProteinSplit('x')).toBeNull();
  });

  it('protein logged in each meal', () => {
    expect(proteinByMeal([{ meal: 'lunch', protein: 25 }, { meal: 'lunch', protein: 7 }, { meal: 'dinner', protein: 3 }])).toEqual({ breakfast: 0, lunch: 32, dinner: 3, snack: 0 });
  });
});
