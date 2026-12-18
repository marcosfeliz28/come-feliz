/// <reference types="jest" />
// Same real SQLite adapter as legacyWorkoutSets.sqlite.test.ts, in memory.

type Db = {
  exec: (sql: string) => void;
  close: () => void;
  prepare: (sql: string) => {
    run: (...p: unknown[]) => { lastInsertRowid: number | bigint; changes: number | bigint };
    all: (...p: unknown[]) => Record<string, unknown>[];
    get: (...p: unknown[]) => Record<string, unknown> | undefined;
  };
};

const mockState: { db: Db | null } = { db: null };
const OWNER_A = `cf_${'A'.repeat(43)}`;
const OWNER_B = `cf_${'B'.repeat(43)}`;
let mockOwner: string | null = OWNER_A;
let mockTransitioning = false;
let mockTransitionVersion = 0;

/** The expo-sqlite methods the app uses, on a node:sqlite connection. */
function mockAsTx(db: Db) {
  return {
    runAsync: async (sql: string, ...params: unknown[]) => {
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, ...params: unknown[]) => db.prepare(sql).all(...params) as T[],
    getFirstAsync: async <T,>(sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) ?? null) as T | null,
    execAsync: async (sql: string) => db.exec(sql),
  };
}

/** One transaction like expo-sqlite's: commit when `task` resolves, roll back when it throws. */
async function mockInTransaction(db: Db, task: (tx: ReturnType<typeof mockAsTx>) => Promise<void>) {
  db.exec('BEGIN IMMEDIATE');
  try {
    await task(mockAsTx(db));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

jest.mock('../../db', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  SCHEMA_VERSION: require('../../db/schema').SCHEMA_VERSION,
  getDb: async () => mockAsTx(mockState.db!),
  withWriteLock: <T,>(task: () => Promise<T>) => task(),
  runInTransaction: (task: (tx: ReturnType<typeof mockAsTx>) => Promise<void>) => mockInTransaction(mockState.db!, task),
}));

jest.mock('../../lib/accountState', () => ({
  APP_USER_ID_RE: /^cf_[A-Za-z0-9_-]{43}$/,
  getActiveAppUserId: async () => mockOwner,
  getAccountTransitionVersion: () => mockTransitionVersion,
  isAccountTransitioning: () => mockTransitioning,
}));

/* eslint-disable import/first -- mock expo-sqlite first */
import { clearDailyHistory, readDailyHistory, trimDailyHistory } from '../dailyHistory';
import { listMarks, undoMeal } from '../planRepo';
import { kvGet, kvSet, undoWorkoutSetAdoption } from '../repo';
import { MIGRATIONS } from '../schema';
import { addDays } from '../../lib/dates';
/* eslint-enable import/first */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string) => Db };
let db: Db;
beforeEach(() => {
  mockOwner = OWNER_A;
  mockTransitioning = false;
  db = mockState.db = new DatabaseSync(':memory:');
  for (const sql of MIGRATIONS) db.exec(sql);
});
afterEach(() => { db.close(); jest.useRealTimers(); });

const today = '2025-02-27';
const first = '2024-02-29';
const old = '2024-02-28';
const goal = (kcal: number) => ({ kcal, protein: 100, carbs: 220, fat: 60, waterMl: 2000, custom: false });
function set(date: string, owner: string | null) {
  db.prepare(`INSERT INTO workout_sets (date, exercise, set_no, reps, source, created_at, owner_app_user_id)
              VALUES (?, 'squat', 1, 10, 'free', 1, ?)`).run(date, owner);
}
function log(date: string) {
  db.prepare(`INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
              VALUES (?, 'lunch', 'a', 'A', 10, 'g', 1, 0, 0, 0, 0, 4)`).run(date);
  db.prepare('INSERT INTO water VALUES (?, 0)').run(date);
  db.prepare('INSERT INTO weights VALUES (?, 70, 1)').run(date);
  db.prepare('INSERT INTO day_status VALUES (?, 0, 1)').run(date);
  set(date, OWNER_A);
}

test('365 local dates inclusive across leap day, 364/365/366 days ago, anchor, repeat and restored data', async () => {
  for (const days of [0, 364, 365, 366]) log(addDays(today, -days));
  const history = [
    { from: '0000-01-01', goals: goal(1700) },
    { from: old, goals: goal(1800) },
    { from: today, goals: goal(1950) },
  ];
  await kvSet('goalHistory', history);
  await kvSet('goals', goal(1950));
  await trimDailyHistory(today);
  log(old);
  await trimDailyHistory(today);
  expect(await kvGet('goalHistory')).toEqual(history.slice(1));
  for (const table of ['water', 'weights', 'entries', 'day_status', 'workout_sets']) {
    expect(db.prepare(`SELECT date FROM ${table} ORDER BY date`).all()).toEqual([{ date: first }, { date: today }]);
  }
  expect(await readDailyHistory(first, OWNER_A)).toMatchObject({
    goals: goal(1800), waterMl: 0, weightKg: 70, complete: false, hasRecord: true,
    entries: [{ kcal: 0 }], workoutSets: [{ reps: 10 }],
  });
  expect(await readDailyHistory(old, OWNER_A)).toMatchObject({
    entries: [], workoutSets: [], weightKg: null, waterMl: null, complete: null, hasRecord: false,
  });
});

test.each([[2025, 2, 9], [2025, 10, 2]])('local midnight on clock change %i-%i-%i', async (y, m, d) => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(y, m, d, 23, 59, 59));
  const boundary = addDays(m === 2 ? '2025-03-09' : '2025-11-02', -364);
  log(boundary);
  db.prepare('INSERT INTO water VALUES (?, 0)').run(addDays(boundary, 365)); // a newer day exists, so the cut can advance
  await trimDailyHistory();
  expect((await readDailyHistory(boundary, OWNER_A)).hasRecord).toBe(true);
  jest.setSystemTime(new Date(y, m, d + 1, 0, 0, 0));
  await trimDailyHistory();
  expect((await readDailyHistory(boundary, OWNER_A)).hasRecord).toBe(false);
});

test('missing data differs from an explicit zero; never borrow anonymous sets or another profile', async () => {
  set(today, OWNER_B);
  set(today, null);
  await kvSet('goals', goal(2000));
  expect(await readDailyHistory(today, OWNER_A)).toMatchObject({ goals: goal(2000), hasRecord: false, workoutSets: [] });
  const plan = { kind: 'personalized', delivered: true, id: 'demo', state: 'active',
    startDate: today, endDate: today, macros: goal(1820) } as const;
  expect((await readDailyHistory(today, OWNER_A, plan)).goals).toEqual(goal(1820));
  expect((await readDailyHistory(today, OWNER_A, { ...plan, state: 'cancelled' })).goals).toEqual(goal(2000));
  db.prepare('INSERT INTO water VALUES (?, 0)').run(today);
  expect(await readDailyHistory(today, OWNER_A)).toMatchObject({ waterMl: 0, hasRecord: true });
});

test('retain plan and undo on surviving entries and adopted sets', async () => {
  log(old);
  log(first);
  db.prepare('INSERT INTO water VALUES (?, 0)').run(today); // a day saved today: the newest day sets the year kept
  await kvSet('workoutSetAdoptions', { batches: [{ owner: OWNER_A, ids: [1, 2], at: 1, previous: { 1: OWNER_B, 2: OWNER_B } }] });
  db.exec("INSERT INTO plan_services (id, product, state, created_at, updated_at) VALUES ('p', 'guide_cut', 'active', 1, 1)");
  const refs = [1, 2].map(id => ({ id, foodKey: 'a', createdAt: 4 }));
  db.prepare("INSERT INTO plan_marks VALUES ('p', 'meal', 1, 'e', ?, 1)").run(JSON.stringify(refs));
  await trimDailyHistory(today);
  expect(await listMarks('p')).toEqual({ meal: { done: true, entries: [refs[1]] } });
  expect(await undoMeal('p', 'meal', { id: 'undo', epoch: 0, at: 2, account: null })).toBe(true);
  expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(1);
  expect(await readDailyHistory(first, OWNER_A)).toMatchObject({ entries: [], workoutSets: [] });
  expect(db.prepare('SELECT owner_app_user_id FROM workout_sets').all()).toEqual([{ owner_app_user_id: OWNER_B }]);
});

test('explicit erase preserves settings, recipes, marks, foreign and unowned sets', async () => {
  log(today);
  set(today, null);
  set(today, OWNER_B);
  db.exec("INSERT INTO recipes (id, name, servings, created_at) VALUES (1, 'a', 2, 1); INSERT INTO plan_marks VALUES ('p', 'm', 1, 'e', '[]', 1)");
  await kvSet('goals', goal(2000));
  await kvSet('goalHistory', [{ from: today, goals: goal(1800) }]);
  await clearDailyHistory(OWNER_A);
  expect(await readDailyHistory(today, OWNER_A)).toMatchObject({ hasRecord: false, goals: goal(2000) });
  expect(await kvGet('goalHistory')).toBeNull();
  expect(db.prepare('SELECT name FROM recipes').get()).toEqual({ name: 'a' });
  expect(db.prepare('SELECT done, entries FROM plan_marks').get()).toEqual({ done: 1, entries: null });
  expect(db.prepare('SELECT owner_app_user_id FROM workout_sets ORDER BY id').all())
    .toEqual([{ owner_app_user_id: null }, { owner_app_user_id: OWNER_B }]);
});

test('fail closed on invalid dates, account switches and unavailable owner', async () => {
  log(old);
  await expect(trimDailyHistory('2025-02-30')).rejects.toThrow('daily_history_date');
  await expect(clearDailyHistory(OWNER_B)).rejects.toThrow('daily_history_owner');
  const pending = clearDailyHistory(OWNER_A);
  mockTransitionVersion++;
  await expect(pending).rejects.toThrow('daily_history_transition');
  mockOwner = null;
  await expect(clearDailyHistory(OWNER_A)).rejects.toThrow('daily_history_owner');
  mockOwner = OWNER_A;
  expect((await readDailyHistory(old, OWNER_A)).hasRecord).toBe(true);
});

test('a failure on the final delete rolls the whole transaction back', async () => {
  log(old);
  db.prepare('INSERT INTO water VALUES (?, 0)').run(today); // a day saved today: the newest day sets the year kept
  db.exec("CREATE TRIGGER stop BEFORE DELETE ON workout_sets BEGIN SELECT RAISE(ABORT, 'stop'); END");
  await expect(trimDailyHistory(today)).rejects.toThrow('stop');
  expect(await readDailyHistory(old, OWNER_A)).toMatchObject({ entries: [{ kcal: 0 }], workoutSets: [{ reps: 10 }], weightKg: 70 });
});

test('Marcos 18-dic: a phone clock set in the future never deletes more than a year before the newest saved day', async () => {
  log(old);
  log(first);
  // The phone thinks it is two years later: nothing within a year of the newest saved day goes.
  await trimDailyHistory(addDays(today, 730));
  expect((await readDailyHistory(first, OWNER_A)).hasRecord).toBe(true);
  // A day older than a year before the newest saved day still goes.
  expect((await readDailyHistory(old, OWNER_A)).hasRecord).toBe(addDays(old, 364) >= first);
});
