/// <reference types="jest" />
/*
 * Smart reminders (improvement 27): a meal's reminder is skipped on a day that meal is logged, and
 * water reminders stop once the day's goal is reached. Times in the phone's own time zone.
 */
import { MEAL_DAYS, planReminders, WATER_DAYS, WATER_HOURS } from '../reminderPlan';

const off = { enabled: false, hour: 0, minute: 0 };
const settings = {
  breakfast: { enabled: true, hour: 8, minute: 0 },
  lunch: { enabled: true, hour: 12, minute: 30 },
  dinner: off,
  water: { enabled: false },
};
const now = new Date(2026, 9, 2, 10, 0); // 2 October 2026, 10:00 local
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

describe('smart reminders', () => {
  it('meal reminders for the coming days, never in the past', () => {
    const plan = planReminders({ settings, now, loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    const breakfasts = plan.filter((p) => p.kind === 'breakfast');
    // Today's 8:00 already passed: tomorrow and the following days.
    expect(breakfasts).toHaveLength(MEAL_DAYS - 1);
    expect(key(breakfasts[0].at)).toBe('2026-10-03');
    expect(breakfasts[0].at.getHours()).toBe(8);
    const lunches = plan.filter((p) => p.kind === 'lunch');
    expect(lunches).toHaveLength(MEAL_DAYS);
    expect(key(lunches[0].at)).toBe('2026-10-02');
    expect(lunches[0].at.getMinutes()).toBe(30);
    expect(plan.every((p) => p.at > now)).toBe(true);
  });

  it('a meal already logged that day gets no reminder', () => {
    const plan = planReminders({ settings, now, loggedMeals: { '2026-10-02': ['lunch', 'snack'] }, waterMl: {}, waterGoalMl: 2000 });
    expect(plan.some((p) => p.kind === 'lunch' && key(p.at) === '2026-10-02')).toBe(false);
    expect(plan.some((p) => p.kind === 'lunch' && key(p.at) === '2026-10-03')).toBe(true);
  });

  it('water every 2 hours until the day’s goal is reached', () => {
    const water = { ...settings, breakfast: off, lunch: off, water: { enabled: true } };
    const plan = planReminders({ settings: water, now, loggedMeals: {}, waterMl: { '2026-10-02': 1250 }, waterGoalMl: 2000 });
    // Today after 10:00 (12, 14, 16, 18, 20) and the next days in full.
    expect(plan).toHaveLength(5 + WATER_HOURS.length * (WATER_DAYS - 1));
    const reached = planReminders({ settings: water, now, loggedMeals: {}, waterMl: { '2026-10-02': 2000 }, waterGoalMl: 2000 });
    expect(reached.some((p) => key(p.at) === '2026-10-02')).toBe(false);
    expect(reached).toHaveLength(WATER_HOURS.length * (WATER_DAYS - 1));
  });

  it('nothing when everything is off; at most 64 when everything is on (iOS keeps 64)', () => {
    expect(planReminders({ settings: { breakfast: off, lunch: off, dinner: off, water: { enabled: false } }, now, loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 })).toEqual([]);
    const all = { breakfast: { enabled: true, hour: 23, minute: 0 }, lunch: { enabled: true, hour: 23, minute: 30 }, dinner: { enabled: true, hour: 23, minute: 45 }, water: { enabled: true } };
    const plan = planReminders({ settings: all, now: new Date(2026, 9, 2, 0, 5), loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(plan.length).toBeLessThanOrEqual(64);
    // Sorted by time.
    expect(plan.map((p) => p.at.getTime())).toEqual([...plan.map((p) => p.at.getTime())].sort((a, b) => a - b));
  });

  it('crosses a month end without skipping or repeating a day', () => {
    const late = new Date(2026, 9, 28, 20, 0);
    const plan = planReminders({ settings: { ...settings, lunch: off }, now: late, loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(plan.map((p) => key(p.at))).toEqual(['2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06']);
  });
});
