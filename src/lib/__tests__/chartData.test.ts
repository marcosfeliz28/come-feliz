import { dailyBars, weeklyBars, averageOfLogged, axisTicks, rangeTicks, hasNoProgressData, type DayKcal } from '../chartData';

describe('chartData', () => {
  const sampleLogged: readonly DayKcal[] = [
    { date: '2026-01-01', kcal: 2000 },
    { date: '2026-01-02', kcal: 1800 },
    { date: '2026-01-04', kcal: 2200 },
    { date: '2026-01-05', kcal: 0 }, // not logged
    { date: '2026-01-06', kcal: 2100 },
  ];

  describe('dailyBars', () => {
    it('returns array of correct length', () => {
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged);
      expect(bars).toHaveLength(7);
    });

    it('returns correct value for logged days', () => {
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged);
      const bar1 = bars.find(b => b.from === '2026-01-01');
      expect(bar1?.value).toBe(2000);
      expect(bar1?.days).toBe(1);
    });

    it('returns null for missing days', () => {
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged);
      const bar3 = bars.find(b => b.from === '2026-01-03');
      expect(bar3?.value).toBeNull();
      expect(bar3?.days).toBe(0);
    });

    it('returns 0 days for kcal=0', () => {
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged);
      const bar5 = bars.find(b => b.from === '2026-01-05');
      expect(bar5?.value).toBeNull();
      expect(bar5?.days).toBe(0);
    });

    it('filters by only set', () => {
      const only = new Set(['2026-01-01', '2026-01-02']);
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged, only);
      const bar1 = bars.find(b => b.from === '2026-01-01');
      const bar4 = bars.find(b => b.from === '2026-01-04');
      expect(bar1?.value).toBe(2000);
      expect(bar4?.value).toBeNull(); // filtered out
    });
  });

  describe('weeklyBars', () => {
    it('returns weekly averages', () => {
      const bars = weeklyBars('2026-01-01', '2026-01-14', sampleLogged);
      expect(bars.length).toBeGreaterThan(0);
      // Each bar should have from/to, value, days
      for (const bar of bars) {
        expect(bar).toHaveProperty('from');
        expect(bar).toHaveProperty('to');
        expect(bar).toHaveProperty('value');
        expect(bar).toHaveProperty('days');
      }
    });

    it('averages only logged days', () => {
      const bars = weeklyBars('2026-01-01', '2026-01-07', sampleLogged);
      // Week has days 1,2,4,6 logged (2000, 1800, 2200, 2100)
      // Average = (2000+1800+2200+2100)/4 = 2025
      const week = bars[0];
      expect(week.value).toBeCloseTo(2025);
      expect(week.days).toBe(4);
    });
  });

  describe('averageOfLogged', () => {
    it('returns correct average and days', () => {
      const bars = dailyBars('2026-01-01', '2026-01-07', sampleLogged);
      const avg = averageOfLogged(bars);
      expect(avg.value).toBeCloseTo(2025); // (2000+1800+2200+2100)/4
      expect(avg.days).toBe(4);
    });

    it('returns null value when no bars have value', () => {
      const emptyBars = [
        { from: '2026-01-01', to: '2026-01-01', value: null, days: 0 },
        { from: '2026-01-02', to: '2026-01-02', value: null, days: 0 },
      ];
      const avg = averageOfLogged(emptyBars);
      expect(avg.value).toBeNull();
      expect(avg.days).toBe(0);
    });
  });

  describe('axisTicks', () => {
    it('returns [0] for non-positive max', () => {
      expect(axisTicks(0)).toEqual([0]);
      expect(axisTicks(-10)).toEqual([0]);
    });

    it('returns ascending ticks starting at 0', () => {
      const ticks = axisTicks(100);
      expect(ticks[0]).toBe(0);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(100);
      for (let i = 1; i < ticks.length; i++) {
        expect(ticks[i]).toBeGreaterThan(ticks[i - 1]);
      }
    });

    it('uses round steps (1, 2, 2.5, 5, 10 times power of 10)', () => {
      const ticks = axisTicks(100);
      const steps = ticks.slice(1).map((t, i) => t - ticks[i]);
      // All steps should be the same (or very close due to rounding)
      expect(new Set(steps).size).toBeLessThanOrEqual(2);
    });
  });

  describe('rangeTicks', () => {
    it('returns empty array for non-finite min/max', () => {
      expect(rangeTicks(NaN, 10)).toEqual([]);
      expect(rangeTicks(10, Infinity)).toEqual([]);
    });

    it('returns ticks around the range', () => {
      const ticks = rangeTicks(70, 80);
      expect(ticks.length).toBeGreaterThan(0);
      expect(ticks[0]).toBeLessThanOrEqual(70);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(80);
    });
  });

  describe('hasNoProgressData', () => {
    it('returns true when no weight and no kcal', () => {
      expect(hasNoProgressData([{ date: '2026-01-01', kcal: 0 }], 0)).toBe(true);
    });

    it('returns false when weight exists', () => {
      expect(hasNoProgressData([{ date: '2026-01-01', kcal: 0 }], 5)).toBe(false);
    });

    it('returns false when kcal > 0 exists', () => {
      expect(hasNoProgressData([{ date: '2026-01-01', kcal: 2000 }], 0)).toBe(false);
    });
  });
});