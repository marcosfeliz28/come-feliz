/// <reference types="jest" />
import { buildDays, compareStats, isOnTarget, periodStats, previousWeek, rollingPeriods, weeklyAchievements } from '../periods';
import { RATE_MIN_WEIGH_INS, STABLE_KG_PER_WEEK, trendDirection, weeklyRate, weightTrend } from '../trend';
import type { Goals } from '../types';

const goals: Goals = { kcal: 2000, protein: 200, carbs: 115, fat: 60, waterMl: 2500, custom: false };

describe('weight trend (improvement 1)', () => {
  it('starts at the first weigh-in and moves 10 % of the way per day towards each new one', () => {
    const t = weightTrend([
      { date: '2026-09-02', kg: 81 },
      { date: '2026-09-01', kg: 80 },
    ]);
    expect(t.map((p) => p.date)).toEqual(['2026-09-01', '2026-09-02']);
    expect(t[0].trend).toBe(80);
    expect(t[1].trend).toBe(80.1);
  });

  it('a gap of several days counts for more than one day', () => {
    const oneDay = weightTrend([{ date: '2026-09-01', kg: 80 }, { date: '2026-09-02', kg: 78 }]);
    const fiveDays = weightTrend([{ date: '2026-09-01', kg: 80 }, { date: '2026-09-06', kg: 78 }]);
    expect(oneDay[1].trend).toBe(79.8);
    expect(fiveDays[1].trend).toBeCloseTo(80 - 2 * (1 - 0.9 ** 5), 2);
  });

  it('smooths a noisy daily weight: the trend moves much less than the scale', () => {
    const noisy = Array.from({ length: 28 }, (_, i) => ({
      date: `2026-09-${String(i + 1).padStart(2, '0')}`,
      // Losing 0.5 kg a week, with ±0.8 kg of water noise.
      kg: 85 - (0.5 / 7) * i + (i % 2 === 0 ? 0.8 : -0.8),
    }));
    const t = weightTrend(noisy);
    const jumps = t.slice(1).map((p, i) => Math.abs(p.trend - t[i].trend));
    expect(Math.max(...jumps)).toBeLessThan(0.3);
    const rate = weeklyRate(t, '2026-09-28')!;
    expect(rate).toBeLessThan(0);
    expect(trendDirection(rate)).toBe('down');
  });

  it('needs enough weigh-ins over at least a week to give a rate', () => {
    const two = weightTrend([{ date: '2026-09-20', kg: 80 }, { date: '2026-09-28', kg: 79 }]);
    expect(RATE_MIN_WEIGH_INS).toBe(3);
    expect(weeklyRate(two, '2026-09-28')).toBeNull();
    const close = weightTrend([{ date: '2026-09-26', kg: 80 }, { date: '2026-09-27', kg: 79.8 }, { date: '2026-09-28', kg: 79.6 }]);
    expect(weeklyRate(close, '2026-09-28')).toBeNull();
    const old = weightTrend([{ date: '2026-08-01', kg: 80 }, { date: '2026-08-05', kg: 79 }, { date: '2026-08-10', kg: 78 }]);
    expect(weeklyRate(old, '2026-09-28')).toBeNull();
    expect(weightTrend([])).toEqual([]);
  });

  it('stable under 0.1 kg a week either way', () => {
    expect(STABLE_KG_PER_WEEK).toBe(0.1);
    expect(trendDirection(-0.05)).toBe('stable');
    expect(trendDirection(0.09)).toBe('stable');
    expect(trendDirection(0.1)).toBe('up');
    expect(trendDirection(-0.4)).toBe('down');
  });
});

describe('periods: weekly summary (6) and comparisons (38)', () => {
  it('the previous week is Monday to Sunday, whatever day it is today', () => {
    // 2026-10-01 is a Thursday.
    expect(previousWeek('2026-10-01')).toEqual({ from: '2026-09-21', to: '2026-09-27' });
    expect(previousWeek('2026-09-28')).toEqual({ from: '2026-09-21', to: '2026-09-27' }); // Monday
    expect(previousWeek('2026-10-04')).toEqual({ from: '2026-09-21', to: '2026-09-27' }); // Sunday
  });

  it('rolling periods: the last N days and the N before', () => {
    expect(rollingPeriods('2026-10-01', 7)).toEqual({
      current: { from: '2026-09-25', to: '2026-10-01' },
      previous: { from: '2026-09-18', to: '2026-09-24' },
    });
  });

  it('counts logged, complete, on-target, protein and water days, and averages over logged days only', () => {
    const days = buildDays(
      '2026-09-21',
      '2026-09-27',
      [
        { date: '2026-09-21', kcal: 2000, protein: 200, carbs: 100, fat: 60 },
        { date: '2026-09-22', kcal: 1500, protein: 150, carbs: 80, fat: 50 },
        { date: '2026-09-24', kcal: 2500, protein: 185, carbs: 200, fat: 90 },
      ],
      [{ date: '2026-09-21', ml: 2500 }, { date: '2026-09-22', ml: 1000 }],
      ['2026-09-21', '2026-09-24'],
    );
    expect(days).toHaveLength(7);
    const trend = weightTrend([{ date: '2026-09-21', kg: 80 }, { date: '2026-09-27', kg: 79 }]);
    const s = periodStats(days, goals, trend);
    expect(s).toMatchObject({ days: 7, logged: 3, complete: 2, onTarget: 1, proteinDays: 2, waterDays: 1 });
    expect(s.avg).toEqual({ kcal: 2000, protein: 535 / 3, carbs: 380 / 3, fat: 200 / 3 });
    expect(s.avgWaterMl).toBe(1750);
    expect(s.weightChange).toBeCloseTo(trend[1].trend - 80, 2);
    expect(isOnTarget(1600, 2000)).toBe(true);
    expect(isOnTarget(1599, 2000)).toBe(false);
    expect(isOnTarget(2101, 2000)).toBe(false);
  });

  it('an empty week has no averages and nothing to celebrate', () => {
    const s = periodStats(buildDays('2026-09-21', '2026-09-27', [], [], []), goals, []);
    expect(s).toMatchObject({ logged: 0, avg: null, avgWaterMl: null, weightChange: null });
    expect(weeklyAchievements(s)).toEqual([]);
  });

  it('achievements need most of the week (5 of 7) and never reward eating more', () => {
    const full = buildDays(
      '2026-09-21',
      '2026-09-27',
      Array.from({ length: 7 }, (_, i) => ({ date: `2026-09-2${i + 1}`, kcal: 1900, protein: 195, carbs: 110, fat: 55 })),
      Array.from({ length: 7 }, (_, i) => ({ date: `2026-09-2${i + 1}`, ml: 2600 })),
      Array.from({ length: 7 }, (_, i) => `2026-09-2${i + 1}`),
    );
    expect(weeklyAchievements(periodStats(full, goals, []))).toEqual(['allLogged', 'allComplete', 'mostOnTarget', 'proteinMost', 'waterMost']);
    const overeating = full.map((d) => ({ ...d, kcal: 3500 }));
    expect(weeklyAchievements(periodStats(overeating, goals, []))).not.toContain('mostOnTarget');
  });

  it('compares averages; a side without data gives no difference', () => {
    const a = periodStats(buildDays('2026-09-25', '2026-10-01', [{ date: '2026-09-25', kcal: 1800, protein: 190, carbs: 100, fat: 50 }], [], []), goals, []);
    const b = periodStats(buildDays('2026-09-18', '2026-09-24', [{ date: '2026-09-18', kcal: 2100, protein: 170, carbs: 150, fat: 70 }], [], []), goals, []);
    expect(compareStats(a, b)).toMatchObject({ kcal: -300, protein: 20, carbs: -50, fat: -20, logged: 0, waterMl: null, weightChange: null });
    const empty = periodStats(buildDays('2026-09-11', '2026-09-17', [], [], []), goals, []);
    expect(compareStats(a, empty).kcal).toBeNull();
  });
});
