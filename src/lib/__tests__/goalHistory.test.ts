/// <reference types="jest" />
/*
 * L3-02 (GPT-014): the goal in force on each date. A closed week keeps its own goal: the days on target, the protein and
 * water days and the weekly summary read the goal of each day, not today's. No migration: with no history every day reads
 * the current goal, as before.
 */
import { buildDays, periodStats } from '../periods';
import { waterGoalDays } from '../consistency';
import { dayGoalsFor, goalsOn, MAX_GOAL_CHANGES, recordGoalChange, sanitizeGoalHistory, SINCE_START, type GoalChange } from '../goalHistory';
import { checkBackupTables, sanitizeGoals } from '../validate';
import type { Goals } from '../types';
import { useApp } from '../../store/app';

const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: jest.fn(async (key: string) => mockKv.get(key) ?? null),
  kvSet: jest.fn(async (key: string, value: unknown) => void mockKv.set(key, value)),
  kvSetMany: jest.fn(async (values: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(values)) mockKv.set(k, v);
  }),
}));

const OLD: Goals = { kcal: 2000, protein: 150, carbs: 200, fat: 60, waterMl: 2000, custom: true };
const NEW: Goals = { kcal: 1700, protein: 160, carbs: 150, fat: 55, waterMl: 2500, custom: true };

describe('goal history', () => {
  it('with no history, every day reads the current goal (no migration)', () => {
    expect(goalsOn([], '2026-11-02', NEW)).toBe(NEW);
  });

  it('the first change keeps the old goal since the start and the new one from today', () => {
    const h = recordGoalChange([], OLD, NEW, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }, { from: '2026-12-08', goals: NEW }]);
    expect(goalsOn(h, '2026-12-07', NEW)).toEqual(OLD);
    expect(goalsOn(h, '2026-12-08', NEW)).toEqual(NEW);
    expect(goalsOn(h, '2027-01-01', NEW)).toEqual(NEW);
  });

  it('the first goal ever (onboarding) has no earlier one to keep', () => {
    expect(recordGoalChange([], null, NEW, '2026-12-08')).toEqual([{ from: '2026-12-08', goals: NEW }]);
  });

  it('several changes on the same day keep the last; going back to yesterday’s goal drops today’s entry', () => {
    let h = recordGoalChange([], OLD, NEW, '2026-12-08');
    const third = { ...NEW, kcal: 1800 };
    h = recordGoalChange(h, NEW, third, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }, { from: '2026-12-08', goals: third }]);
    h = recordGoalChange(h, third, OLD, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }]);
  });

  it('a goal set today (onboarding) and changed the same day: earlier days keep the first one (QA encargo 53)', () => {
    let h = recordGoalChange([], null, OLD, '2026-12-08');
    expect(h).toEqual([{ from: '2026-12-08', goals: OLD }]);
    h = recordGoalChange(h, OLD, NEW, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }, { from: '2026-12-08', goals: NEW }]);
    expect(goalsOn(h, '2026-12-01', NEW)).toEqual(OLD);
    expect(goalsOn(h, '2026-12-07', NEW)).toEqual(OLD);
    expect(goalsOn(h, '2026-12-08', NEW)).toEqual(NEW);
  });

  it('A → B → A on the same day leaves only A, in force since the start', () => {
    let h = recordGoalChange([], null, OLD, '2026-12-08');
    h = recordGoalChange(h, OLD, NEW, '2026-12-08');
    h = recordGoalChange(h, NEW, OLD, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }]);
    expect(goalsOn(h, '2026-12-07', NEW)).toEqual(OLD);
  });

  it('a history with only entries after today (clock went back) keeps the replaced goal since the start', () => {
    const h = recordGoalChange([{ from: '2026-12-20', goals: OLD }], OLD, NEW, '2026-12-08');
    expect(h).toEqual([{ from: SINCE_START, goals: OLD }, { from: '2026-12-08', goals: NEW }]);
  });

  it('unchanged numbers write nothing', () => {
    expect(recordGoalChange([], OLD, { ...OLD, custom: false }, '2026-12-08')).toEqual([]);
  });

  it('reads stored data defensively: bad entries go, dates sorted, one per day, and a cap', () => {
    const raw = [
      { from: '2026-12-08', goals: NEW },
      { from: 'ayer', goals: OLD },
      { from: SINCE_START, goals: OLD },
      { from: '2026-12-09', goals: { kcal: -5 } },
      'x',
    ];
    expect(sanitizeGoalHistory(raw, sanitizeGoals)).toEqual([{ from: SINCE_START, goals: OLD }, { from: '2026-12-08', goals: NEW }]);
    expect(sanitizeGoalHistory('nope', sanitizeGoals)).toEqual([]);
    const many: GoalChange[] = Array.from({ length: MAX_GOAL_CHANGES + 5 }, (_, i) => ({
      from: new Date(Date.UTC(2020, 0, 1 + i)).toISOString().slice(0, 10),
      goals: { ...OLD, kcal: 1500 + i },
    }));
    const capped = sanitizeGoalHistory(many, sanitizeGoals);
    expect(capped).toHaveLength(MAX_GOAL_CHANGES);
    expect(capped[0]!.from).toBe(SINCE_START);
  });

  it('a closed week keeps its numbers after the goal changes', () => {
    // Monday 30 Nov to Sunday 6 Dec: 1900 kcal, 140 g protein and 2 L of water every day.
    const totals = Array.from({ length: 7 }, (_, i) => ({ date: `2026-12-0${i}`.replace('-0', '-'), kcal: 1900, protein: 140, carbs: 1, fat: 1 }));
    const dates = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
    const days = buildDays('2026-11-30', '2026-12-06', dates.map((date, i) => ({ ...totals[i]!, date })), dates.map((date) => ({ date, ml: 2000 })), []);
    const before = periodStats(days, OLD, []);
    expect(before).toMatchObject({ onTarget: 7, proteinDays: 7, waterDays: 7 });
    // On 8 Dec the goal changes: the closed week, read with the history, does not move.
    const history = recordGoalChange([], OLD, NEW, '2026-12-08');
    const after = periodStats(days, (d) => goalsOn(history, d, NEW), []);
    expect(after).toEqual(before);
    // Read with today's goal (the old behaviour), it would have changed.
    expect(periodStats(days, NEW, [])).toMatchObject({ onTarget: 0, waterDays: 0 });
    expect(waterGoalDays(dates.map((date) => ({ date, ml: 2000 })), (d) => goalsOn(history, d, NEW).waterMl)).toHaveLength(7);
  });

  it('travels in backups; a broken value fails the check like the goals', () => {
    const tables = (value: string) => ({
      kv: [{ key: 'goalHistory', value }], entries: [], custom_foods: [], recipes: [], recipe_items: [], favorites: [], water: [], weights: [],
      saved_meals: [], saved_meal_items: [], day_status: [], measurements: [], custom_portions: [], fasts: [], workout_sets: [],
    });
    const good = checkBackupTables(tables(JSON.stringify(recordGoalChange([], OLD, NEW, '2026-12-08'))));
    expect(good.ok && good.rows.kv.map((r) => r.key)).toEqual(['goalHistory']);
    expect(checkBackupTables(tables('{"not":"a list"}'))).toMatchObject({ ok: false, reason: 'kv.goalHistory' });
  });

  it('the store writes the dated goal with saveGoals and keeps it in the store', async () => {
    useApp.setState({ goals: OLD, goalHistory: [] });
    await useApp.getState().saveGoals(NEW);
    const stored = mockKv.get('goalHistory') as GoalChange[];
    expect(stored).toHaveLength(2);
    expect(stored[0]).toEqual({ from: SINCE_START, goals: OLD });
    expect(stored[1]!.goals).toEqual(NEW);
    expect(useApp.getState().goalHistory).toEqual(stored);
  });
});

describe('dayGoalsFor (QA 55: Hoy usa la meta de ese día)', () => {
  const old = { kcal: 2200, protein: 150, carbs: 200, fat: 70, waterMl: 2500 } as any;
  const cur = { kcal: 2000, protein: 140, carbs: 180, fat: 65, waterMl: 2000 } as any;
  const hist = [{ from: '0000-01-01', goals: old }, { from: '2026-11-28', goals: cur }];
  const on = (d: string) => goalsOn(hist, d, cur);
  it('un día pasado lee la meta de entonces y hoy la actual', () => {
    expect(dayGoalsFor(cur, on, '2026-11-27').kcal).toBe(2200);
    expect(dayGoalsFor(cur, on, '2026-11-27').waterMl).toBe(2500);
    expect(dayGoalsFor(cur, on, '2026-11-28').kcal).toBe(2000);
  });
  it('sin metas usa los valores por defecto', () => {
    expect(dayGoalsFor(null, null, '2026-11-28')).toEqual({ kcal: 2000, protein: 0, carbs: 0, fat: 0, waterMl: 2000 });
  });
});
