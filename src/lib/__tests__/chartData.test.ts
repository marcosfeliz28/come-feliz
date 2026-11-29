/// <reference types="jest" />
import { averageOfLogged, axisTicks, dailyBars, rangeTicks, weeklyBars } from '../chartData';

describe('calorie chart data (redesign, PRO01 and PRO02)', () => {
  // The package's synthetic week: 1,190 kcal on each of 7 days (QA data, not a diet).
  const week = ['2026-09-26', '2026-09-27', '2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02'].map((date) => ({ date, kcal: 1190 }));

  it('a bar a day; the average counts the logged days and says how many', () => {
    const bars = dailyBars('2026-09-26', '2026-10-02', week);
    expect(bars).toHaveLength(7);
    expect(averageOfLogged(bars)).toEqual({ value: 1190, days: 7 });
  });

  it('a day without a record has no value: not zero, and it doesn’t lower the average', () => {
    const bars = dailyBars('2026-09-26', '2026-10-02', week.filter((d) => d.date !== '2026-09-29'));
    expect(bars[3]).toEqual({ from: '2026-09-29', to: '2026-09-29', value: null, days: 0 });
    expect(averageOfLogged(bars)).toEqual({ value: 1190, days: 6 });
    // A day logged as 0 kcal (only water, black coffee…) is also not a meal record.
    expect(dailyBars('2026-10-02', '2026-10-02', [{ date: '2026-10-02', kcal: 0 }])[0].value).toBeNull();
  });

  it('only complete days, when chosen', () => {
    const bars = dailyBars('2026-09-26', '2026-10-02', week, new Set(['2026-10-01', '2026-10-02']));
    expect(averageOfLogged(bars)).toEqual({ value: 1190, days: 2 });
  });

  it('90 days: weeks ending today, each the average of its logged days', () => {
    const bars = weeklyBars('2026-07-05', '2026-10-02', [...week, { date: '2026-09-20', kcal: 1500 }, { date: '2026-09-21', kcal: 1700 }]);
    expect(bars[bars.length - 1]).toMatchObject({ from: '2026-09-26', to: '2026-10-02', value: 1190, days: 7 });
    expect(bars[bars.length - 2]).toMatchObject({ from: '2026-09-19', to: '2026-09-25', value: 1600, days: 2 });
    expect(bars.slice(0, -2).every((b) => b.value === null)).toBe(true);
    expect(bars.reduce((s, b) => s + (b.to >= b.from ? 1 : 0), 0)).toBe(13);
    // The overall average is per logged day, not per week.
    expect(averageOfLogged(bars)).toEqual({ value: (7 * 1190 + 1500 + 1700) / 9, days: 9 });
  });

  it('round axis ticks that reach past the highest value', () => {
    expect(axisTicks(2000)).toEqual([0, 1000, 2000]);
    expect(axisTicks(2100)).toEqual([0, 1000, 2000, 3000]);
    expect(axisTicks(1460)).toEqual([0, 500, 1000, 1500]);
    expect(axisTicks(0)).toEqual([0]);
  });
});

describe('weight axis', () => {
  it('two close weigh-ins (78.0 and 78.1 kg) sit in the middle of round ticks', () => {
    const ticks = rangeTicks(78, 78.1);
    expect(ticks[0]).toBeLessThanOrEqual(77.5);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(78.6);
    expect(ticks.length).toBeGreaterThanOrEqual(3);
    expect(ticks.length).toBeLessThanOrEqual(5);
  });

  it('wider ranges get bigger round steps', () => {
    expect(rangeTicks(70, 80)).toEqual([65, 70, 75, 80, 85]);
    expect(rangeTicks(NaN, 1)).toEqual([]);
  });
});

describe('hasNoProgressData (audit L04)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { hasNoProgressData } = require('../chartData') as typeof import('../chartData');
  it('ignores the «only complete» filter: days with kcal but none complete are data, so the filter stays reachable', () => {
    const days = [{ date: '2026-10-01', kcal: 1500 }, { date: '2026-10-02', kcal: 0 }];
    expect(hasNoProgressData(days, 0)).toBe(false);
    // The filtered list is empty, the unfiltered one is not.
    expect(dailyBars('2026-10-01', '2026-10-02', days, new Set(['2026-10-02'])).every((b) => b.value === null)).toBe(true);
  });
  it('is empty only with no kcal days and no weights', () => {
    expect(hasNoProgressData([{ date: '2026-10-02', kcal: 0 }], 0)).toBe(true);
    expect(hasNoProgressData([], 1)).toBe(false);
  });
});
