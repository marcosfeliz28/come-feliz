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

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { runMigrations } from '../../db/migrate';
import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, listWorkoutSetsForDate, updateWorkoutSet } from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { createBackup, inspectBackup } from '../backup';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
const columns = (db: Db, table: string) => db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-workout-'));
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

describe('migration 10: workout_sets', () => {
  it('a phone on version 9 gets the table and keeps its data', async () => {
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
    ]);
    expect(db.prepare('SELECT ml FROM water').all()).toEqual([{ ml: 750 }]);
    db.close();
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
    expect(history[0]).toMatchObject({ id: b, exercise: 'squat', seconds: null, source: 'free' });
    expect(history[0].createdAt).toBeGreaterThan(0);

    const day = await listWorkoutSetsForDate('2026-11-05');
    expect(day.map((s) => s.exercise)).toEqual(['bench', 'squat', 'squat']);
    db.close();
    mockState.db = null;
  });

  it('updates only the fields given and keeps the creation time', async () => {
    const db = await phone();
    const id = await addWorkoutSet(squat('2026-11-05', 1, 60, 8));
    const before = (await listWorkoutSets('squat'))[0];
    await updateWorkoutSet(id, { kg: null, seconds: 45 });
    await updateWorkoutSet(id, {});
    const after = (await listWorkoutSets('squat'))[0];
    expect(after).toEqual({ ...before, kg: null, seconds: 45 });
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
  it('sets travel in backups; a version 9 backup restores none; a bad set is refused', async () => {
    const db = await phone();
    await addWorkoutSet(squat('2026-11-05', 1, 60, 8));
    await addWorkoutSet(squat('2026-11-05', 2, null, 12));
    const backup = (await createBackup()) as unknown as {
      schemaVersion: number;
      tables: Record<string, Record<string, unknown>[]>;
    };
    expect(backup.schemaVersion).toBe(SCHEMA_VERSION);
    expect(backup.tables.workout_sets).toHaveLength(2);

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
    db.close();
    mockState.db = null;
  });
});
