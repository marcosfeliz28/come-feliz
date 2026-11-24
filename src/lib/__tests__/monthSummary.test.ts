import type { HabitsState } from '../habits';
import { monthWindow, summarizeMonth, type MonthInput } from '../monthSummary';
import type { Win } from '../wins';

describe('which month «Tu mes» shows', () => {
  it('shows the current month', () => {
    expect(monthWindow('2026-11-24')).toEqual({ from: '2026-11-01', to: '2026-11-30', month: '2026-11' });
    expect(monthWindow('2026-11-04')).toEqual({ from: '2026-11-01', to: '2026-11-30', month: '2026-11' });
  });

  it('shows the previous month in its first three days', () => {
    expect(monthWindow('2026-11-01')).toEqual({ from: '2026-10-01', to: '2026-10-31', month: '2026-10' });
    expect(monthWindow('2026-11-03')).toEqual({ from: '2026-10-01', to: '2026-10-31', month: '2026-10' });
  });

  it('goes back across a year, and knows leap years', () => {
    expect(monthWindow('2027-01-02')).toEqual({ from: '2026-12-01', to: '2026-12-31', month: '2026-12' });
    expect(monthWindow('2028-03-03')).toEqual({ from: '2028-02-01', to: '2028-02-29', month: '2028-02' });
    expect(monthWindow('2027-02-10')).toEqual({ from: '2027-02-01', to: '2027-02-28', month: '2027-02' });
  });
});

const win = (id: string, date: string): Win => ({ id, kind: 'sleep', date });

function input(over: Partial<MonthInput> = {}): MonthInput {
  const habits: HabitsState = {
    habits: [{ id: 'a', name: 'Vegetales' }, { id: 'b', preset: 'water' }],
    done: {
      '2026-11-01': ['a', 'b'],
      '2026-11-02': ['a', 'zzz'], // a habit that no longer exists is not counted
      '2026-10-31': ['a'], // previous month
    },
  };
  return {
    window: monthWindow('2026-11-24'),
    loggedDays: ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-02', '2026-10-31', '2026-12-01'],
    dailyKcal: [
      { date: '2026-11-01', kcal: 2000 },
      { date: '2026-11-02', kcal: 1800 },
      { date: '2026-11-10', kcal: 2200 },
      { date: '2026-10-31', kcal: 5000 },
    ],
    water: [
      { date: '2026-11-01', ml: 2500 },
      { date: '2026-11-02', ml: 1000 },
      { date: '2026-10-31', ml: 3000 },
    ],
    waterGoalMl: 2000,
    wins: [win('w1', '2026-11-05'), win('w2', '2026-10-30')],
    habits,
    showNumbers: true,
    ...over,
  };
}

describe('summary of the month', () => {
  it('counts only the days, streak, water, wins and habits of the month', () => {
    const s = summarizeMonth(input());
    expect(s).toEqual({
      month: '2026-11',
      daysLogged: 4, // 11-01, 11-02, 11-03, 11-10 (no duplicates, no other months)
      longestStreak: 3, // 11-01 to 11-03
      waterGoalDays: 1, // only 11-01 reached 2000 ml in November
      wins: 1,
      habitTicks: 3, // a and b on the 1st, a on the 2nd
      avgKcal: 2000, // (2000 + 1800 + 2200) / 3
    });
  });

  it('leaves out the average of calories when the numbers are hidden', () => {
    expect(summarizeMonth(input({ showNumbers: false })).avgKcal).toBeNull();
  });

  it('gives no average when no logged day has calories', () => {
    expect(summarizeMonth(input({ loggedDays: [], dailyKcal: [] })).avgKcal).toBeNull();
  });

  it('is all zeros for an empty month', () => {
    const s = summarizeMonth(input({ loggedDays: [], dailyKcal: [], water: [], wins: [], habits: { habits: [], done: {} } }));
    expect(s).toEqual({ month: '2026-11', daysLogged: 0, longestStreak: 0, waterGoalDays: 0, wins: 0, habitTicks: 0, avgKcal: null });
  });

  it('counts no water day without a goal', () => {
    expect(summarizeMonth(input({ waterGoalMl: 0 })).waterGoalDays).toBe(0);
  });
});
