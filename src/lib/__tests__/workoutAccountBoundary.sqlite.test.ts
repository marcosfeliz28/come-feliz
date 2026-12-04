/// <reference types="jest" />
/* Synthetic SQLite; real native-path account state and journal repository. */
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
const mockOwnerA = `cf_${'A'.repeat(43)}`;
const OWNER_B = `cf_${'B'.repeat(43)}`;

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

jest.mock('../identity', () => ({ getIdentity: async () => ({ appUserId: mockOwnerA }) }));
jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));

/* eslint-disable import/first -- Jest mocks must precede their imports. */
import { runMigrations } from '../../db/migrate';
import { addWorkoutSet, deleteWorkoutSet, listWorkoutSets, listWorkoutSetsForDate, updateWorkoutSet } from '../../db/repo';
import { MIGRATIONS } from '../../db/schema';
import {
  beginAccountTransition,
  endAccountTransition,
  getAccountTransitionVersion,
  getActiveAppUserId,
  resetAccountStateCache,
  setLinkedAccount,
  setStandaloneAppUserId,
} from '../accountState';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

const day = '2026-12-04';
const input = { date: day, exercise: 'squat', setNo: 1, kg: 60.123456789, reps: 8, seconds: null, source: 'free' as const };
const linked = (appUserId: string) => ({ appUserId, provider: 'google' as const, linkedAt: '' });
const migrate = (db: Db, migrations: readonly string[]) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
let dir: string;

beforeEach(async () => {
  resetAccountStateCache();
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-account-sets-'));
  const db = new DatabaseSync(path.join(dir, 'synthetic.db'), { enableForeignKeyConstraints: false });
  mockState.db = db;
  await migrate(db, MIGRATIONS.slice(0, 10));
  db.exec("INSERT INTO workout_sets (date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES ('2026-12-04', 'squat', 1, 55.125, 10, NULL, 'free', 1)");
  await migrate(db, MIGRATIONS);
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

function expectLegacyUntouched() {
  expect(mockState.db!.prepare('SELECT owner_app_user_id, kg, reps FROM workout_sets WHERE id = 1').get())
    .toEqual({ owner_app_user_id: null, kg: 55.125, reps: 10 });
}

it('same journal identity retains its own set when linked or unlinked without rotation', async () => {
  const id = await addWorkoutSet(input);
  const epoch = getAccountTransitionVersion();
  await setLinkedAccount(linked(mockOwnerA));
  expect(getAccountTransitionVersion()).toBeGreaterThan(epoch);
  expect(await getActiveAppUserId()).toBe(mockOwnerA);
  expect((await listWorkoutSets('squat')).map((s) => s.id)).toEqual([id]);
  await setLinkedAccount(null);
  resetAccountStateCache();
  expect(await getActiveAppUserId()).toBe(mockOwnerA);
  expect((await listWorkoutSetsForDate(day)).map((s) => s.id)).toEqual([id]);
  await updateWorkoutSet(id, { reps: 9 }, mockOwnerA);
  expect((await listWorkoutSets('squat'))[0]).toMatchObject({ kg: input.kg, reps: 9 });
  expectLegacyUntouched();
});

it('switch A to B partitions even the same date/exercise, including when returning to A', async () => {
  const a = await addWorkoutSet(input);
  await setLinkedAccount(linked(OWNER_B));
  const b = await addWorkoutSet({ ...input, kg: 72.625 });
  expect((await listWorkoutSetsForDate(day)).map((s) => s.id)).toEqual([b]);
  await expect(updateWorkoutSet(a, { reps: 6 }, mockOwnerA)).rejects.toThrow('workout_owner_changed');
  await expect(deleteWorkoutSet(a)).rejects.toThrow('workout_set_not_owned');
  await setLinkedAccount(null);
  resetAccountStateCache();
  expect((await listWorkoutSetsForDate(day)).map((s) => s.id)).toEqual([a]);
  expect((await listWorkoutSets('squat'))[0]).toMatchObject({ kg: input.kg, reps: 8 });
  expectLegacyUntouched();
});

it('server-issued standalone rotation partitions sets even if the person is unchanged', async () => {
  const a = await addWorkoutSet(input);
  await setLinkedAccount(linked(mockOwnerA));
  beginAccountTransition();
  try {
    await setStandaloneAppUserId(OWNER_B);
    await expect(listWorkoutSets('squat')).rejects.toThrow('workout_owner_transition');
    await setLinkedAccount(null);
  } finally {
    endAccountTransition();
  }
  resetAccountStateCache();
  expect(await getActiveAppUserId()).toBe(OWNER_B);
  expect(await listWorkoutSetsForDate(day)).toEqual([]);
  await expect(deleteWorkoutSet(a)).rejects.toThrow('workout_set_not_owned');
  await setLinkedAccount(linked(mockOwnerA));
  expect((await listWorkoutSets('squat')).map((s) => s.id)).toEqual([a]);
  expectLegacyUntouched();
});
