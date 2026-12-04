/// <reference types="jest" />
/*
 * Migration 10 on real SQLite (node:sqlite): the exercise set log (registro de series). Insert, list,
 * update and delete through the repo, and backups (a version 9 backup restores none; a bad set is
 * refused). Harness copied from fasting.sqlite.test.ts.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { mkdtempSync(prefix: string): string; rmSync(p: string, o: object): void };
const os = require('node:os') as { tmpdir(): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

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
let mockOwnerReadHook: (() => void) | null = null;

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

jest.mock('../accountState', () => ({
  APP_USER_ID_RE: /^cf_[A-Za-z0-9_-]{43}$/,
  getActiveAppUserId: async () => {
    mockOwnerReadHook?.();
    return mockOwner;
  },
  getAccountTransitionVersion: () => mockTransitionVersion,
  isAccountTransitioning: () => mockTransitioning,
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { runMigrations } from '../../db/migrate';
import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, listWorkoutSetsForDate, updateWorkoutSet } from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { createBackup, inspectBackup, restoreBackup } from '../backup';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
const columns = (db: Db, table: string) => db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-workout-'));
  mockOwner = OWNER_A;
  mockTransitioning = false;
  mockTransitionVersion = 0;
  mockOwnerReadHook = null;
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

async function phone() {
  const db = openFile();
  await migrate(db);
  mockState.db = db;
  return db;
}

const squat = (date: string, setNo: number, kg: number | null, reps: number | null) => ({
  date,
  exercise: 'squat',
  setNo,
  kg,
  reps,
  seconds: null,
  source: 'free' as const,
});

describe('migrations 10-11: workout_sets and owner scope', () => {
  it('a phone on version 9 gets the table and owner column and keeps its data', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 9));
    db.exec("INSERT INTO water (date, ml) VALUES ('2026-10-01', 750)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(columns(db, 'workout_sets')).toEqual([
      'id',
      'date',
      'exercise',
      'set_no',
      'kg',
      'reps',
      'seconds',
      'source',
      'created_at',
      'owner_app_user_id',
    ]);
    expect(db.prepare('SELECT ml FROM water').all()).toEqual([{ ml: 750 }]);
    db.close();
  });

  it('preserves pre-owner rows as unowned instead of assigning the active profile', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 10));
    db.exec("INSERT INTO workout_sets (date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES ('2026-11-01', 'squat', 1, 81.375, 6, NULL, 'free', 10)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(db.prepare('SELECT kg, owner_app_user_id FROM workout_sets').all()).toEqual([{ kg: 81.375, owner_app_user_id: null }]);
    mockState.db = db;
    expect(await listWorkoutSets('squat')).toEqual([]);
    db.close();
    mockState.db = null;
  });
});

describe('workout sets on SQLite', () => {
  it('adds, lists by exercise (oldest first) and by day', async () => {
    const db = await phone();
    const a = await addWorkoutSet(squat('2026-11-05', 2, 70, 8));
    const b = await addWorkoutSet(squat('2026-11-03', 1, 60, 10));
    await addWorkoutSet({ ...squat('2026-11-05', 1, 65, 8), exercise: 'bench' });
    await addWorkoutSet(squat('2026-11-05', 1, null, 15));
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);

    const history = await listWorkoutSets('squat');
    expect(history.map((s) => [s.date, s.setNo, s.kg, s.reps])).toEqual([
      ['2026-11-03', 1, 60, 10],
      ['2026-11-05', 1, null, 15],
      ['2026-11-05', 2, 70, 8],
    ]);
    expect(history[0]).toMatchObject({ id: b, ownerAppUserId: OWNER_A, exercise: 'squat', seconds: null, source: 'free' });
    expect(history[0].createdAt).toBeGreaterThan(0);

    const day = await listWorkoutSetsForDate('2026-11-05');
    expect(day.map((s) => s.exercise)).toEqual(['bench', 'squat', 'squat']);
    db.close();
    mockState.db = null;
  });

  it('edits only its own set and preserves the exact stored weight when weight is not patched', async () => {
    const db = await phone();
    const id = await addWorkoutSet(squat('2026-11-05', 1, 60.123456789, 8));
    const before = (await listWorkoutSets('squat'))[0];
    await updateWorkoutSet(id, { reps: 9 });
    await updateWorkoutSet(id, {});
    const after = (await listWorkoutSets('squat'))[0];
    expect(after).toEqual({ ...before, kg: 60.123456789, reps: 9 });
    expect(db.prepare('SELECT kg FROM workout_sets WHERE id = ?').get(id)).toEqual({ kg: 60.123456789 });
    db.close();
    mockState.db = null;
  });

  it('isolates reads and rejects update/delete after an account switch', async () => {
    const db = await phone();
    const a = await addWorkoutSet(squat('2026-11-05', 1, 72.25, 8));
    mockOwner = OWNER_B;
    await expect(addWorkoutSet(squat('2026-11-05', 2, 99, 8), OWNER_A)).rejects.toThrow('workout_owner_changed');
    const b = await addWorkoutSet(squat('2026-11-05', 1, 51.5, 12));
    expect((await listWorkoutSets('squat')).map((s) => [s.id, s.kg])).toEqual([[b, 51.5]]);
    await expect(updateWorkoutSet(a, { reps: 99 })).rejects.toThrow('workout_set_not_owned');
    await expect(deleteWorkoutSet(a)).rejects.toThrow('workout_set_not_owned');
    mockOwner = OWNER_A;
    expect((await listWorkoutSets('squat')).map((s) => [s.id, s.kg, s.reps])).toEqual([[a, 72.25, 8]]);
    db.close();
    mockState.db = null;
  });

  it('fails closed when no active identity can be established', async () => {
    const db = await phone();
    mockOwner = null;
    await expect(addWorkoutSet(squat('2026-11-05', 1, 60, 8))).rejects.toThrow('workout_owner_unavailable');
    await expect(listWorkoutSets('squat')).rejects.toThrow('workout_owner_unavailable');
    expect(db.prepare('SELECT COUNT(*) AS n FROM workout_sets').get()).toEqual({ n: 0 });
    db.close();
    mockState.db = null;
  });

  it('blocks an edit from the first instant of an account transition', async () => {
    const db = await phone();
    const id = await addWorkoutSet(squat('2026-11-05', 1, 67.25, 8));
    mockTransitioning = true;
    mockTransitionVersion += 1;
    await expect(updateWorkoutSet(id, { reps: 9 })).rejects.toThrow('workout_owner_transition');
    expect(db.prepare('SELECT reps FROM workout_sets WHERE id = ?').get(id)).toEqual({ reps: 8 });
    mockTransitioning = false;
    await updateWorkoutSet(id, { reps: 9 });
    expect(db.prepare('SELECT reps FROM workout_sets WHERE id = ?').get(id)).toEqual({ reps: 9 });
    db.close();
    mockState.db = null;
  });

  it('rejects an edit if a complete profile transition occurs while identity is resolving', async () => {
    const db = await phone();
    const id = await addWorkoutSet(squat('2026-11-05', 1, 67.25, 8));
    mockOwnerReadHook = () => {
      mockOwnerReadHook = null;
      mockTransitionVersion += 1;
    };
    await expect(updateWorkoutSet(id, { reps: 10 })).rejects.toThrow('workout_owner_transition');
    expect(db.prepare('SELECT reps FROM workout_sets WHERE id = ?').get(id)).toEqual({ reps: 8 });
    db.close();
    mockState.db = null;
  });

  it('deletes one set', async () => {
    const db = await phone();
    const keep = await addWorkoutSet(squat('2026-11-05', 1, 60, 8));
    const gone = await addWorkoutSet(squat('2026-11-05', 2, 60, 8));
    await deleteWorkoutSet(gone);
    expect((await listWorkoutSets('squat')).map((s) => s.id)).toEqual([keep]);
    db.close();
    mockState.db = null;
  });
});

describe('backups and migration 10', () => {
  it('owned and legacy sets travel without reassignment; older backups restore legacy rows unowned', async () => {
    const db = await phone();
    await addWorkoutSet(squat('2026-11-05', 1, 60, 8));
    await addWorkoutSet(squat('2026-11-05', 2, null, 12));
    db.exec("INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (NULL, '2026-11-04', 'squat', 1, 55.75, 10, NULL, 'free', 9)");
    const backup = (await createBackup()) as unknown as {
      schemaVersion: number;
      tables: Record<string, Record<string, unknown>[]>;
    };
    expect(backup.schemaVersion).toBe(SCHEMA_VERSION);
    expect(backup.tables.workout_sets).toHaveLength(3);
    expect(backup.tables.workout_sets.map((row) => row.owner_app_user_id)).toEqual([OWNER_A, OWNER_A, null]);

    const v10 = JSON.parse(JSON.stringify(backup));
    v10.schemaVersion = 10;
    for (const row of v10.tables.workout_sets) delete row.owner_app_user_id;
    const inspectedV10 = inspectBackup(v10);
    expect(inspectedV10.ok && inspectedV10.backup.tables.workout_sets.every((row) => row.owner_app_user_id === null)).toBe(true);

    const v9 = JSON.parse(JSON.stringify(backup));
    v9.schemaVersion = 9;
    delete v9.tables.workout_sets;
    expect(inspectBackup(v9)).toMatchObject({ ok: true, counts: { workout_sets: 0 } });

    const tooHeavy = { ...backup, tables: { ...backup.tables, workout_sets: [{ ...backup.tables.workout_sets[0], kg: 1200 }] } };
    expect(inspectBackup(tooHeavy)).toMatchObject({ ok: false, detail: 'workout_sets[0].kg' });
    const badSource = { ...backup, tables: { ...backup.tables, workout_sets: [{ ...backup.tables.workout_sets[0], source: 'web' }] } };
    expect(inspectBackup(badSource)).toMatchObject({ ok: false, detail: 'workout_sets[0].source' });
    const badSetNo = { ...backup, tables: { ...backup.tables, workout_sets: [{ ...backup.tables.workout_sets[0], set_no: 0 }] } };
    expect(inspectBackup(badSetNo)).toMatchObject({ ok: false, detail: 'workout_sets[0].set_no' });
    const badOwner = { ...backup, tables: { ...backup.tables, workout_sets: [{ ...backup.tables.workout_sets[0], owner_app_user_id: 'profile-1' }] } };
    expect(inspectBackup(badOwner)).toMatchObject({ ok: false, detail: 'workout_sets[0].owner_app_user_id' });
    db.close();
    mockState.db = null;
  });

  it('restores owner and legacy scope exactly without adopting rows into the active account', async () => {
    const db = await phone();
    const owned = await addWorkoutSet(squat('2026-11-05', 1, 64.875, 7));
    db.exec("INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (NULL, '2026-11-04', 'squat', 1, 55.125, 10, NULL, 'free', 9)");
    mockOwner = OWNER_B;
    const otherOwned = await addWorkoutSet(squat('2026-11-05', 1, 48.625, 12));
    const backup = await createBackup();
    await addWorkoutSet(squat('2026-11-06', 1, 50, 12));
    await restoreBackup(backup);
    expect((await listWorkoutSets('squat')).map((set) => [set.id, set.kg, set.ownerAppUserId])).toEqual([[otherOwned, 48.625, OWNER_B]]);
    mockOwner = OWNER_A;
    expect((await listWorkoutSets('squat')).map((set) => [set.id, set.kg, set.ownerAppUserId])).toEqual([[owned, 64.875, OWNER_A]]);
    expect(db.prepare('SELECT kg, owner_app_user_id FROM workout_sets WHERE owner_app_user_id IS NULL').all())
      .toEqual([{ kg: 55.125, owner_app_user_id: null }]);
    db.close();
    mockState.db = null;
  });
});
