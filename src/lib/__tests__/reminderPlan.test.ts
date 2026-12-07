/// <reference types="jest" />
/*
 * Smart reminders (improvement 27): a meal's reminder is skipped on a day that meal is logged, and
 * water reminders stop once the day's goal is reached. Times in the phone's own time zone.
 */
import { DEFAULT_REMINDERS } from '../../store/app';
import { inQuietHours, MEAL_DAYS, planReminders, SUPPLEMENT_DAYS, WATER_DAYS, WATER_HOURS, waterHours } from '../reminderPlan';
import { sanitizeReminders } from '../validate';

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
  // Redesign of 2 October 2026 (REC01): days of the week, water frequency and rest time.
  it('only on the chosen days of the week', () => {
    // 2 October 2026 is a Friday (5); keep Saturday and Sunday only.
    const plan = planReminders({ settings: { ...settings, days: [0, 6] }, now, loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.every((p) => p.at.getDay() === 0 || p.at.getDay() === 6)).toBe(true);
  });

  it('water every 3 hours: 10, 13, 16 and 19', () => {
    expect(waterHours(2)).toEqual(WATER_HOURS);
    expect(waterHours(3)).toEqual([10, 13, 16, 19]);
    const water = { ...settings, breakfast: off, lunch: off, water: { enabled: true, everyHours: 3 as const } };
    const plan = planReminders({ settings: water, now: new Date(2026, 9, 2, 7, 0), loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(plan).toHaveLength(4 * WATER_DAYS);
  });

  it('nothing goes off in the rest time, also when it crosses midnight', () => {
    const night = { enabled: true, start: 22 * 60, end: 7 * 60 };
    expect(inQuietHours(23 * 60, night)).toBe(true);
    expect(inQuietHours(6 * 60 + 45, night)).toBe(true);
    expect(inQuietHours(7 * 60, night)).toBe(false);
    expect(inQuietHours(12 * 60, night)).toBe(false);
    expect(inQuietHours(23 * 60, { ...night, enabled: false })).toBe(false);
    const nap = { enabled: true, start: 13 * 60, end: 15 * 60 };
    const all = { breakfast: { enabled: true, hour: 6, minute: 30 }, lunch: { enabled: true, hour: 12, minute: 30 }, dinner: off, water: { enabled: true } };
    const plan = planReminders({ settings: { ...all, quiet: nap }, now: new Date(2026, 9, 2, 0, 5), loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(plan.some((p) => p.kind === 'water' && p.at.getHours() === 14)).toBe(false);
    expect(plan.some((p) => p.kind === 'lunch')).toBe(true);
    const early = planReminders({ settings: { ...all, quiet: night }, now: new Date(2026, 9, 2, 0, 5), loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 });
    expect(early.some((p) => p.kind === 'breakfast')).toBe(false);
  });

  it('settings saved before the redesign keep working, and bad values fall back', () => {
    const old = sanitizeReminders({ lunch: { enabled: true, hour: 13, minute: 0 }, water: { enabled: true } }, DEFAULT_REMINDERS);
    expect(old.water).toEqual({ enabled: true, everyHours: 2 });
    expect(old.quiet).toEqual(DEFAULT_REMINDERS.quiet);
    expect(old.days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    const bad = sanitizeReminders({ days: [], quiet: { enabled: true, start: 1441, end: 7 }, water: { enabled: true, everyHours: 1 } }, DEFAULT_REMINDERS);
    expect(bad.days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(bad.quiet).toEqual({ enabled: true, start: DEFAULT_REMINDERS.quiet.start, end: DEFAULT_REMINDERS.quiet.end });
    expect(bad.water.everyHours).toBe(2);
    expect(sanitizeReminders({ days: [6, 1, 1, 9, 2.5] }, DEFAULT_REMINDERS).days).toEqual([1, 6]);
  });
});

describe('return message without guilt (improvement 14)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { comebackAt, COMEBACK_DAYS, COMEBACK_HOUR } = require('../reminderPlan') as typeof import('../reminderPlan');
  it(`one notice ${COMEBACK_DAYS} days after the last logged day, at ${COMEBACK_HOUR}:00`, () => {
    const at = comebackAt('2026-11-05', new Date(2026, 10, 5, 12));
    expect(at).toEqual(new Date(2026, 10, 8, COMEBACK_HOUR, 0, 0, 0));
  });
  it('nothing if that moment is past, or if nothing was ever logged', () => {
    expect(comebackAt('2026-11-01', new Date(2026, 10, 5, 12))).toBeNull();
    expect(comebackAt(null, new Date(2026, 10, 5, 12))).toBeNull();
  });
  it('never inside the rest time, and a day without reminders moves it to the next day that has them', () => {
    const now = new Date(2026, 10, 5, 12);
    // 8 November 2026 is a Sunday.
    expect(comebackAt('2026-11-05', now, { quiet: { enabled: true, start: 18 * 60, end: 23 * 60 } })).toBeNull();
    expect(comebackAt('2026-11-05', now, { quiet: { enabled: false, start: 18 * 60, end: 23 * 60 } })).toEqual(new Date(2026, 10, 8, COMEBACK_HOUR, 0, 0, 0));
    expect(comebackAt('2026-11-05', now, { days: [1, 2, 3, 4, 5] })).toEqual(new Date(2026, 10, 9, COMEBACK_HOUR, 0, 0, 0));
    expect(comebackAt('2026-11-05', now, { days: [0, 1, 2, 3, 4, 5, 6] })).toEqual(new Date(2026, 10, 8, COMEBACK_HOUR, 0, 0, 0));
  });
});

describe('daylight saving time (the tests run in America/New_York)', () => {
  const breakfastOnly = { ...settings, lunch: off };
  const hours = (from: Date) => planReminders({ settings: breakfastOnly, now: from, loggedMeals: {}, waterMl: {}, waterGoalMl: 0 });
  it('a daily reminder keeps its clock time when the clocks go back (1 November 2026)', () => {
    const plan = hours(new Date(2026, 9, 30, 10, 0));
    expect(plan.every((r) => r.at.getHours() === 8 && r.at.getMinutes() === 0)).toBe(true);
    const oct31 = plan.find((r) => r.at.getDate() === 31)!.at.getTime();
    const nov1 = plan.find((r) => r.at.getMonth() === 10 && r.at.getDate() === 1)!.at.getTime();
    expect(nov1 - oct31).toBe(25 * 3_600_000);
  });
  it('and when they go forward (8 March 2026)', () => {
    const plan = hours(new Date(2026, 2, 6, 10, 0));
    expect(plan.every((r) => r.at.getHours() === 8)).toBe(true);
    const mar7 = plan.find((r) => r.at.getDate() === 7)!.at.getTime();
    const mar8 = plan.find((r) => r.at.getDate() === 8)!.at.getTime();
    expect(mar8 - mar7).toBe(23 * 3_600_000);
  });
});

describe('point 44: daily supplements reminder', () => {
  const base = { settings: { ...settings, breakfast: off, lunch: off }, now, loggedMeals: {}, waterMl: {}, waterGoalMl: 2000 };
  it('one a day for SUPPLEMENT_DAYS, never in the past, and none without a time', () => {
    expect(planReminders(base).filter((p) => p.kind === 'supplements')).toHaveLength(0);
    const plan = planReminders({ ...base, supplements: { hour: 9, minute: 15 } }).filter((p) => p.kind === 'supplements');
    // Today's 9:15 already passed (it is 10:00).
    expect(plan).toHaveLength(SUPPLEMENT_DAYS - 1);
    expect(key(plan[0].at)).toBe('2026-10-03');
    expect(plan[0].at.getHours() * 60 + plan[0].at.getMinutes()).toBe(9 * 60 + 15);
    expect(planReminders({ ...base, supplements: { hour: 21, minute: 0 } }).filter((p) => p.kind === 'supplements')).toHaveLength(SUPPLEMENT_DAYS);
  });
  it('respects the rest time and the days without reminders', () => {
    const quiet = { ...base, settings: { ...base.settings, quiet: { enabled: true, start: 22 * 60, end: 7 * 60 } } };
    expect(planReminders({ ...quiet, supplements: { hour: 23, minute: 0 } }).filter((p) => p.kind === 'supplements')).toHaveLength(0);
    expect(planReminders({ ...quiet, supplements: { hour: 8, minute: 0 } }).filter((p) => p.kind === 'supplements').length).toBeGreaterThan(0);
    const weekdays = { ...base, settings: { ...base.settings, days: [1, 2, 3, 4, 5] } };
    const plan = planReminders({ ...weekdays, supplements: { hour: 21, minute: 0 } }).filter((p) => p.kind === 'supplements');
    expect(plan.every((p) => p.at.getDay() >= 1 && p.at.getDay() <= 5)).toBe(true);
  });
  it('keeps the whole plan inside the iOS budget of 64 (meals, water, a fast, the comeback notice and the supplements)', () => {
    expect(3 * MEAL_DAYS + 6 * WATER_DAYS + 2 + SUPPLEMENT_DAYS).toBeLessThanOrEqual(64);
  });
});
