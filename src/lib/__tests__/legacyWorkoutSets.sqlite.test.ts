/// <reference types="jest" />
/*
 * Sets from before profiles (owner_app_user_id IS NULL, migration 11) on real SQLite (node:sqlite): they stay
 * read-only and apart until the person adds them to a profile explicitly; the adoption can be undone exactly, never
 * touches rows of another profile, is guarded on phones with more than one profile, and stays on the phone (with its
 * rows) when a device backup is made or restored.
 * Harness copied from workoutSets.sqlite.test.ts.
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
let mockIdentity: string | null = OWNER_A;
let mockStandalone: string | null = OWNER_A;
let mockLinked: { appUserId: string; provider: 'apple' | 'google'; linkedAt: string } | null = null;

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
  getLinkedAccount: async () => mockLinked,
  getStandaloneAppUserId: async () => mockStandalone,
}));
jest.mock('../identity', () => ({ getIdentity: async () => (mockIdentity ? { appUserId: mockIdentity } : null) }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { Platform } from 'react-native';
import { runMigrations } from '../../db/migrate';
import {
  addWorkoutSet,
  adoptUnownedWorkoutSets,
  deleteWorkoutSet,
  kvGet,
  listUnownedWorkoutSets,
  listWorkoutSets,
  undoWorkoutSetAdoption,
  updateWorkoutSet,
} from '../../db/repo';
import { MIGRATIONS } from '../../db/schema';
import { createBackup, inspectBackup, restoreBackup } from '../backup';
import { canAdoptUnownedWorkoutSets } from '../legacyWorkoutSets';
import { WORKOUT_SET_ADOPTIONS_KV } from '../validate';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-legacy-sets-'));
  mockOwner = OWNER_A;
  mockTransitioning = false;
  mockTransitionVersion = 0;
  mockOwnerReadHook = null;
  mockIdentity = OWNER_A;
  mockStandalone = OWNER_A;
  mockLinked = null;
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

const squat = (date: string, setNo: number, kg: number | null, reps: number | null) => ({
  date,
  exercise: 'squat',
  setNo,
  kg,
  reps,
  seconds: null,
  source: 'free' as const,
});
const insertLegacy = (db: Db, date: string, setNo: number, kg: number) =>
  db.prepare("INSERT INTO workout_sets (date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (?, 'squat', ?, ?, 8, NULL, 'free', 1)")
    .run(date, setNo, kg);
const owners = (db: Db) => db.prepare('SELECT id, owner_app_user_id AS owner FROM workout_sets ORDER BY id').all();

/** A phone that logged sets on schema 10 (before profiles) and then updated the app. */
async function updatedPhone() {
  const db = openFile();
  await migrate(db, MIGRATIONS.slice(0, 10));
  insertLegacy(db, '2026-10-01', 1, 60.5);
  insertLegacy(db, '2026-10-01', 2, 62.25);
  insertLegacy(db, '2026-10-03', 1, 65);
  await migrate(db);
  mockState.db = db;
  return db;
}

describe('sets from before profiles', () => {
  it('stay read-only until adopted, become own sets, and go back exactly on undo', async () => {
    const db = await updatedPhone();
    expect(await listWorkoutSets('squat')).toEqual([]);
    const legacy = await listUnownedWorkoutSets();
    expect(legacy.map((s) => [s.date, s.setNo, s.kg, s.ownerAppUserId])).toEqual([
      ['2026-10-01', 1, 60.5, null],
      ['2026-10-01', 2, 62.25, null],
      ['2026-10-03', 1, 65, null],
    ]);
    // Read-only: the profile's own edit and delete refuse them.
    await expect(updateWorkoutSet(legacy[0].id, { reps: 9 })).rejects.toThrow('workout_set_not_owned');
    await expect(deleteWorkoutSet(legacy[0].id)).rejects.toThrow('workout_set_not_owned');
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(true);

    const ids = await adoptUnownedWorkoutSets(legacy.map((s) => s.id), OWNER_A);
    expect(ids).toEqual(legacy.map((s) => s.id));
    expect(await listUnownedWorkoutSets()).toEqual([]);
    expect((await listWorkoutSets('squat')).map((s) => [s.kg, s.ownerAppUserId])).toEqual([[60.5, OWNER_A], [62.25, OWNER_A], [65, OWNER_A]]);
    await updateWorkoutSet(legacy[0].id, { reps: 9 }, OWNER_A);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).toEqual({ batches: [{ owner: OWNER_A, ids, at: expect.any(Number) }] });

    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(3);
    expect(await listWorkoutSets('squat')).toEqual([]);
    expect((await listUnownedWorkoutSets()).map((s) => [s.id, s.reps])).toEqual([[legacy[0].id, 9], [legacy[1].id, 8], [legacy[2].id, 8]]);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).toBeNull();
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(0);
    db.close();
    mockState.db = null;
  });

  it('never touches rows owned by a profile, and a second adoption changes nothing', async () => {
    const db = await updatedPhone();
    const own = await addWorkoutSet(squat('2026-11-01', 1, 70, 5));
    const legacy = (await listUnownedWorkoutSets()).map((s) => s.id);
    const first = await adoptUnownedWorkoutSets([...legacy, own], OWNER_A);
    expect(first).toEqual(legacy);
    const record = await kvGet(WORKOUT_SET_ADOPTIONS_KV);
    expect(await adoptUnownedWorkoutSets([...legacy, own], OWNER_A)).toEqual([]);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).toEqual(record);
    // Undo puts back only what the adoption took: the set logged in the profile stays.
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(3);
    expect(owners(db).filter((r) => r.owner !== null)).toEqual([{ id: own, owner: OWNER_A }]);
    db.close();
    mockState.db = null;
  });

  it('refuses when another profile has sets, and undo leaves rows another profile now owns', async () => {
    const db = await updatedPhone();
    const legacy = (await listUnownedWorkoutSets()).map((s) => s.id);
    mockOwner = OWNER_B;
    const otherSet = await addWorkoutSet(squat('2026-11-02', 1, 40, 10));
    mockOwner = OWNER_A;
    await expect(adoptUnownedWorkoutSets(legacy, OWNER_A)).rejects.toThrow('workout_adoption_other_profiles');
    expect(owners(db).filter((r) => r.owner === null).map((r) => r.id)).toEqual(legacy);
    expect(owners(db).find((r) => r.id === otherSet)).toEqual({ id: otherSet, owner: OWNER_B });

    // Undo only reverts ids that still belong to the adopting profile.
    db.prepare('DELETE FROM workout_sets WHERE id = ?').run(otherSet);
    await adoptUnownedWorkoutSets(legacy, OWNER_A);
    // Another profile cannot undo A's adoption.
    mockOwner = OWNER_B;
    expect(await undoWorkoutSetAdoption(OWNER_B)).toBe(0);
    mockOwner = OWNER_A;
    expect(owners(db).filter((r) => r.owner === OWNER_A).map((r) => r.id)).toEqual(legacy);
    db.prepare('UPDATE workout_sets SET owner_app_user_id = ? WHERE id = ?').run(OWNER_B, legacy[0]);
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(2);
    expect(owners(db).find((r) => r.id === legacy[0])).toEqual({ id: legacy[0], owner: OWNER_B });
    db.close();
    mockState.db = null;
  });

  it('requires the verified owner and refuses during a profile switch', async () => {
    const db = await updatedPhone();
    const legacy = (await listUnownedWorkoutSets()).map((s) => s.id);
    await expect(adoptUnownedWorkoutSets(legacy, OWNER_B)).rejects.toThrow('workout_owner_changed');
    mockTransitioning = true;
    await expect(adoptUnownedWorkoutSets(legacy, OWNER_A)).rejects.toThrow('workout_owner_transition');
    mockTransitioning = false;
    mockOwner = null;
    await expect(adoptUnownedWorkoutSets(legacy, OWNER_A)).rejects.toThrow('workout_owner_unavailable');
    expect(owners(db).every((r) => r.owner === null)).toBe(true);
    db.close();
    mockState.db = null;
  });
});

describe('multi-profile guard', () => {
  it('offers adoption only to the device\'s own standalone identity with no other profile on the phone', async () => {
    const db = await updatedPhone();
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(true);
    // Linked to an account whose id is another one.
    mockLinked = { appUserId: OWNER_B, provider: 'apple', linkedAt: '' };
    mockOwner = OWNER_B;
    expect(await canAdoptUnownedWorkoutSets(OWNER_B)).toBe(false);
    // A founder's account has this device's own id: still the same identity.
    mockLinked = { appUserId: OWNER_A, provider: 'apple', linkedAt: '' };
    mockOwner = OWNER_A;
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(true);
    mockLinked = null;
    // The server gave this device another standalone id (it left an account): a second identity history.
    mockStandalone = OWNER_B;
    mockOwner = OWNER_B;
    expect(await canAdoptUnownedWorkoutSets(OWNER_B)).toBe(false);
    mockStandalone = OWNER_A;
    mockOwner = OWNER_A;
    // No device identity.
    mockIdentity = null;
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(false);
    mockIdentity = OWNER_A;
    // Another profile's sets on the phone.
    db.prepare("INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (?, '2026-11-02', 'squat', 1, 40, 10, NULL, 'free', 2)")
      .run(OWNER_B);
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(false);
    db.close();
    mockState.db = null;
  });

  it('refuses when a challenge or plan was saved under another account id', async () => {
    const db = await updatedPhone();
    db.prepare("INSERT INTO plan_events (id, service_id, target, done, account, epoch, created_at) VALUES ('e1', 's1', 't', 1, ?, 0, 1)").run(OWNER_A);
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(true);
    db.prepare("INSERT INTO plan_services (id, product, state, created_at, updated_at, account) VALUES ('s2', 'plan', 'active', 1, 1, ?)").run(OWNER_B);
    expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(false);
    db.close();
    mockState.db = null;
  });

  it('keeps old sets read-only on web (no device identity)', async () => {
    await updatedPhone();
    jest.replaceProperty(Platform, 'OS', 'web');
    try {
      expect(await canAdoptUnownedWorkoutSets(OWNER_A)).toBe(false);
    } finally {
      jest.restoreAllMocks();
    }
  });
});

describe('backups', () => {
  // Device backups carry workout_sets, but a restore only adds the file's sets as unowned and never touches local rows
  // (src/lib/backup.ts MERGED_UNOWNED_TABLES), so the adoption record that names local ids stays on the phone too:
  // neither exported, imported nor wiped by a restore.
  it('a restore leaves the adopted sets and their adoption record as they were, so undo still works', async () => {
    const db = await updatedPhone();
    const legacy = (await listUnownedWorkoutSets()).map((s) => s.id);
    const backup = await createBackup();
    expect(backup.tables.kv.some((row) => row.key === WORKOUT_SET_ADOPTIONS_KV)).toBe(false);
    await adoptUnownedWorkoutSets(legacy, OWNER_A);
    const record = await kvGet(WORKOUT_SET_ADOPTIONS_KV);
    expect(record).not.toBeNull();
    await restoreBackup(backup);
    expect(await listUnownedWorkoutSets()).toEqual([]);
    expect((await listWorkoutSets('squat')).length).toBe(3);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).toEqual(record);
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(3);
    expect((await listUnownedWorkoutSets()).map((s) => s.id)).toEqual(legacy);
    db.close();
    mockState.db = null;
  });

  it('an old (schema 10) backup brings its sets unowned, and neither disowns adopted sets nor drops their record', async () => {
    const db = await updatedPhone();
    const legacy = (await listUnownedWorkoutSets()).map((s) => s.id);
    const v10 = JSON.parse(JSON.stringify(await createBackup())) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    v10.schemaVersion = 10;
    v10.tables.workout_sets = [{ id: 1, date: '2026-01-01', exercise: 'squat', set_no: 1, kg: 50, reps: 8, seconds: null, source: 'free', created_at: 1 }];
    await adoptUnownedWorkoutSets(legacy, OWNER_A);
    expect(inspectBackup(v10)).toMatchObject({ ok: true, counts: { workout_sets: 1 } });
    await restoreBackup(v10);
    // The file's set comes in unowned with a new id; the adopted ones stay adopted.
    const fromFile = await listUnownedWorkoutSets();
    expect(fromFile.map((s) => [s.date, s.kg, s.ownerAppUserId])).toEqual([['2026-01-01', 50, null]]);
    expect(legacy).not.toContain(fromFile[0].id);
    expect((await listWorkoutSets('squat')).map((s) => s.id)).toEqual(legacy);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).not.toBeNull();
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(3);
    expect((await listUnownedWorkoutSets()).length).toBe(4);
    db.close();
    mockState.db = null;
  });

  it('ignores an adoption record carried by a file, so undo never disowns sets the person logged', async () => {
    const db = await updatedPhone();
    const own = await addWorkoutSet(squat('2026-11-01', 1, 70, 5), OWNER_A);
    const backup = JSON.parse(JSON.stringify(await createBackup())) as { tables: Record<string, Record<string, unknown>[]> };
    backup.tables.kv.push({ key: WORKOUT_SET_ADOPTIONS_KV, value: JSON.stringify({ batches: [{ owner: OWNER_A, ids: [own], at: 1 }] }) });
    expect(inspectBackup(backup)).toMatchObject({ ok: true, ignored: { profile_scoped_kv: 1 } });
    await restoreBackup(backup);
    expect(await kvGet(WORKOUT_SET_ADOPTIONS_KV)).toBeNull();
    expect(await undoWorkoutSetAdoption(OWNER_A)).toBe(0);
    expect(owners(db).find((row) => row.id === own)).toEqual({ id: own, owner: OWNER_A });
    db.close();
    mockState.db = null;
  });

  it('a malformed adoption record in a file is ignored, not trusted and not fatal', async () => {
    const db = await updatedPhone();
    const backup = JSON.parse(JSON.stringify(await createBackup())) as { tables: Record<string, Record<string, unknown>[]> };
    backup.tables.kv.push({ key: WORKOUT_SET_ADOPTIONS_KV, value: JSON.stringify({ batches: [{ owner: 'profile-1', ids: [1], at: 1 }] }) });
    expect(inspectBackup(backup)).toMatchObject({ ok: true, ignored: { profile_scoped_kv: 1 } });
    db.close();
    mockState.db = null;
  });
});
