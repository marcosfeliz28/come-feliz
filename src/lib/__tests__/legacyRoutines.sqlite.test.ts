/// <reference types="jest" />
/*
 * «Rutinas anteriores» and backups that never attribute data, on real SQLite (node:sqlite):
 * - the old kv `routines` is shown apart and copied into a profile only explicitly, under the same multi-profile guard as
 *   the old sets; «Deshacer» removes exactly the unchanged copies; the old key is never deleted;
 * - device backups carry sets and routines again, and a restore brings them back unowned / as old routines,
 *   deduplicated, without touching local data, whoever the file names;
 * - the QA fixture assets/ui/qa/candidata-2/respaldo-ficticio-esquema10.json goes through the real import path.
 * Harness copied from legacyWorkoutSets.sqlite.test.ts.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { mkdtempSync(prefix: string): string; rmSync(p: string, o: object): void; readFileSync(p: string, e: string): string };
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

let mockTransitioning = false;
const mockState: { db: Db | null } = { db: null };
const OWNER_A = `cf_${'A'.repeat(43)}`;
const OWNER_B = `cf_${'B'.repeat(43)}`;
let mockOwner: string | null = OWNER_A;
let mockIdentity: string | null = OWNER_A;
let mockStandalone: string | null = OWNER_A;
let mockLinked: { appUserId: string; provider: 'apple' | 'google'; linkedAt: string } | null = null;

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
  getActiveAppUserId: async () => mockOwner,
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => mockTransitioning,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => mockLinked,
  getStandaloneAppUserId: async () => mockStandalone,
}));
jest.mock('../identity', () => ({ getIdentity: async () => (mockIdentity ? { appUserId: mockIdentity } : null) }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { runMigrations } from '../../db/migrate';
import { addWorkoutSet, adoptUnownedWorkoutSets, kvGet, listUnownedWorkoutSets, listWorkoutSets } from '../../db/repo';
import { MIGRATIONS } from '../../db/schema';
import { createBackup, inspectBackup, restoreBackup, restoreBackupKeepingCopy } from '../backup';
import {
  adoptLegacyRoutines,
  readPendingLegacyRoutines,
  undoLegacyRoutineAdoption,
} from '../legacyRoutineAdoption';
import { LEGACY_ROUTINE_ADOPTIONS_KV, routineFingerprint } from '../legacyRoutines';
import { canAdoptPreProfileData } from '../legacyWorkoutSets';
import { ownExercise } from '../ownExercises';
import { capturePersonalRoutinePermit, personalRoutineStorageKey, readPersonalRoutines, type PersonalRoutineOwnerSource } from '../personalRoutineStore';
import { runRestore } from '../restoreFlow';
import { ROUTINE_LIMITS, type Routine } from '../routines';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

declare const __dirname: string;
const FIXTURE = path.join(__dirname, '../../../assets/ui/qa/candidata-2/respaldo-ficticio-esquema10.json');
const ownerSource: PersonalRoutineOwnerSource = { current: async () => mockOwner };
let dir: string;
const opened: Db[] = [];

async function phone(file = 'phone.db', upTo: number = MIGRATIONS.length): Promise<Db> {
  const db = new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
  opened.push(db);
  await runMigrations(mockAsTx(db), MIGRATIONS.slice(0, upTo), (task) => mockInTransaction(db, task));
  mockState.db = db;
  return db;
}

const routine = (id: string, name: string, exercise = 'squat', reps = 10): Routine => ({
  id,
  name,
  items: [{ exercise, sets: 3, reps }],
  createdAt: 1,
  updatedAt: 1,
});
const setKv = (db: Db, key: string, value: unknown) =>
  db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));
const rawKv = (db: Db, key: string) => db.prepare('SELECT value FROM kv WHERE key = ?').get(key)?.value;
const storePersonal = (db: Db, owner: string, routines: Routine[]) =>
  setKv(db, personalRoutineStorageKey(owner), { version: 1, scope: 'personal', ownerAppUserId: owner, routines });
const mine = () => readPersonalRoutines(ownerSource);
const permit = () => capturePersonalRoutinePermit(ownerSource);
let idCounter = 0;
const newId = () => `copy-${++idCounter}`;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-legacy-routines-'));
  mockOwner = OWNER_A;
  mockIdentity = OWNER_A;
  mockStandalone = OWNER_A;
  mockLinked = null;
  mockTransitioning = false;
  idCounter = 0;
});
afterEach(() => {
  for (const db of opened.splice(0)) db.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('«Rutinas anteriores»: explicit adoption', () => {
  it('copies the old routines into the profile with new ids, keeps the old key, and undo removes exactly the copies', async () => {
    const db = await phone();
    const old = [routine('a', 'Piernas'), routine('b', 'Brazos', 'pushup', 12)];
    setKv(db, 'routines', old);
    const before = rawKv(db, 'routines');

    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Piernas', 'Brazos']);
    expect(await canAdoptPreProfileData(OWNER_A)).toBe(true);

    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId, now: 50 })).toEqual({ added: 2, left: 0 });
    const copies = await mine();
    expect(copies.map((r) => [r.id, r.name, r.createdAt])).toEqual([['copy-1', 'Piernas', 50], ['copy-2', 'Brazos', 50]]);
    expect(rawKv(db, 'routines')).toBe(before);
    expect(await readPendingLegacyRoutines(copies, mockOwner)).toEqual([]);
    expect(await kvGet(LEGACY_ROUTINE_ADOPTIONS_KV)).toMatchObject({ batches: [{ owner: OWNER_A, at: 50 }] });

    // A second adoption with nothing left changes nothing.
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 0, left: 0 });

    expect(await undoLegacyRoutineAdoption(ownerSource, await permit())).toEqual({ removed: 2, kept: 0 });
    expect(await mine()).toEqual([]);
    expect(rawKv(db, 'routines')).toBe(before);
    expect(await kvGet(LEGACY_ROUTINE_ADOPTIONS_KV)).toBeNull();
    expect((await readPendingLegacyRoutines([], mockOwner)).length).toBe(2);
  });

  it('skips exact duplicates, keeps the profile\'s own routines, and undo keeps a copy the person changed', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas'), routine('b', 'Brazos', 'pushup', 12), routine('c', 'Core', 'plank', 20)]);
    storePersonal(db, OWNER_A, [routine('mine', 'Piernas')]);
    // «Piernas» is already the profile's (same name and items), so it is not offered or copied again.
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Brazos', 'Core']);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId, now: 7 })).toEqual({ added: 2, left: 0 });
    const list = await mine();
    expect(list.map((r) => r.id)).toEqual(['mine', 'copy-1', 'copy-2']);

    // The person renames one copy: undo leaves it, removes the other, and never touches «mine».
    storePersonal(db, OWNER_A, list.map((r) => (r.id === 'copy-1' ? { ...r, name: 'Brazos fuertes', updatedAt: 9 } : r)));
    expect(await undoLegacyRoutineAdoption(ownerSource, await permit())).toEqual({ removed: 1, kept: 1 });
    expect((await mine()).map((r) => r.name)).toEqual(['Piernas', 'Brazos fuertes']);
    // «Brazos» stays recorded (its changed copy is still there): only «Core» is offered again.
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Core']);
  });

  it('respects the limit of routines: the ones that do not fit stay offered', async () => {
    const db = await phone();
    storePersonal(db, OWNER_A, Array.from({ length: ROUTINE_LIMITS.routines - 1 }, (_, i) => routine(`m${i}`, `Mía ${i}`, 'squat', i + 1)));
    setKv(db, 'routines', [routine('a', 'Vieja 1', 'pushup', 1), routine('b', 'Vieja 2', 'pushup', 2)]);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 1, left: 1 });
    expect((await mine()).length).toBe(ROUTINE_LIMITS.routines);
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Vieja 2']);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 0, left: 1 });
  });

  it('another id\'s routines on this phone are listed and adopted with consent; their store is never changed', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    // The person's earlier id (reinstall / relink) kept its own routines here.
    storePersonal(db, OWNER_B, [routine('b1', 'De B', 'pushup', 12), { ...routine('b2', 'Del plan', 'plank', 20), planId: 'p' } as Routine]);
    const storeB = rawKv(db, personalRoutineStorageKey(OWNER_B));
    expect(await canAdoptPreProfileData(OWNER_A)).toBe(true);
    const pending = await readPendingLegacyRoutines(await mine(), mockOwner);
    expect(pending.map((p) => [p.routine.name, p.adoptable, p.from])).toEqual([['Piernas', true, null], ['De B', true, OWNER_B], ['Del plan', false, OWNER_B]]);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId, now: 3 })).toEqual({ added: 2, left: 0 });
    expect((await mine()).map((r) => r.name)).toEqual(['Piernas', 'De B']);
    expect(rawKv(db, personalRoutineStorageKey(OWNER_B))).toBe(storeB);
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Del plan']);
    expect(await undoLegacyRoutineAdoption(ownerSource, await permit())).toEqual({ removed: 2, kept: 0 });
    expect(rawKv(db, personalRoutineStorageKey(OWNER_B))).toBe(storeB);
    // With no identity, everything is listed (read-only on screen), A's store included.
    storePersonal(db, OWNER_A, [routine('mine', 'Mía', 'squat', 5)]);
    expect((await readPendingLegacyRoutines([], null)).map((p) => p.routine.name)).toEqual(['Piernas', 'Mía', 'De B', 'Del plan']);
  });

  it('an account founded on another phone (linked id is not this device\'s identity) may adopt, with consent', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    mockLinked = { appUserId: OWNER_B, provider: 'apple', linkedAt: '' };
    mockOwner = OWNER_B;
    expect(await canAdoptPreProfileData(OWNER_B)).toBe(true);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 1, left: 0 });
    expect(rawKv(db, 'routines')).toBe(JSON.stringify([routine('a', 'Piernas')]));
  });

  it('copies only what the confirmation showed, offers a deleted copy again, and filters adoptions per owner', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas'), routine('b', 'Brazos', 'pushup', 12)]);
    const shown = await readPendingLegacyRoutines(await mine(), mockOwner);
    const confirmed = new Set([routineFingerprint(shown[0].routine)]);
    // «Brazos» was not in what the person confirmed: it is not copied.
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId, confirmed })).toEqual({ added: 1, left: 0 });
    expect((await mine()).map((r) => r.name)).toEqual(['Piernas']);
    // B's view is not affected by A's adoption.
    mockOwner = OWNER_B;
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Piernas', 'Brazos']);
    mockOwner = OWNER_A;
    // A deletes its copy: «Piernas» is offered again, and adopting it again drops the stale entry from the record.
    storePersonal(db, OWNER_A, []);
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Piernas', 'Brazos']);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId, now: 9 })).toEqual({ added: 2, left: 0 });
    expect(await kvGet(LEGACY_ROUTINE_ADOPTIONS_KV)).toMatchObject({ batches: [{ owner: OWNER_A, at: 9 }] });
  });

  it('refuses during an account change, and changes nothing', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    const before = JSON.stringify(db.prepare('SELECT key, value FROM kv ORDER BY key').all());
    const p = await permit();
    mockTransitioning = true;
    expect(await canAdoptPreProfileData(OWNER_A)).toBe(false);
    await expect(adoptLegacyRoutines(ownerSource, p)).rejects.toThrow('personal_routine_owner_changed');
    expect(JSON.stringify(db.prepare('SELECT key, value FROM kv ORDER BY key').all())).toBe(before);
  });

  it('refuses when the profile changed after the list was opened, and changes nothing', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    const before = JSON.stringify(db.prepare('SELECT key, value FROM kv ORDER BY key').all());
    const stale = await permit();
    mockOwner = OWNER_B;
    await expect(adoptLegacyRoutines(ownerSource, stale)).rejects.toThrow('personal_routine_owner_changed');
    expect(JSON.stringify(db.prepare('SELECT key, value FROM kv ORDER BY key').all())).toBe(before);
  });

  it('another profile can neither undo A\'s adoption nor see A\'s copies', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    await adoptLegacyRoutines(ownerSource, await permit(), { newId });
    mockOwner = OWNER_B;
    expect(await mine()).toEqual([]);
    expect(await undoLegacyRoutineAdoption(ownerSource, await permit())).toEqual({ removed: 0, kept: 0 });
    mockOwner = OWNER_A;
    expect((await mine()).map((r) => r.id)).toEqual(['copy-1']);
    expect(db.prepare("SELECT COUNT(*) AS n FROM kv WHERE key LIKE 'personalRoutines:v1:%'").get()).toEqual({ n: 1 });
  });

  it('never overwrites a personal store it cannot read completely', async () => {
    const db = await phone();
    setKv(db, 'routines', [routine('a', 'Piernas')]);
    setKv(db, personalRoutineStorageKey(OWNER_A), { version: 2, scope: 'personal', ownerAppUserId: OWNER_A, routines: [] });
    const stored = rawKv(db, personalRoutineStorageKey(OWNER_A));
    await expect(adoptLegacyRoutines(ownerSource, await permit())).rejects.toThrow('personal_routine_payload_invalid');
    expect(rawKv(db, personalRoutineStorageKey(OWNER_A))).toBe(stored);
    expect(await kvGet(LEGACY_ROUTINE_ADOPTIONS_KV)).toBeNull();
  });
});

describe('device backups never attribute sets or routines', () => {
  /** Phone 1: A's own sets and routines, an old routine and an old set. */
  async function sourcePhone() {
    const db = await phone('source.db');
    await addWorkoutSet({ date: '2026-11-05', exercise: 'squat', setNo: 1, kg: 60, reps: 8, seconds: null, source: 'free' }, OWNER_A);
    await addWorkoutSet({ date: '2026-11-05', exercise: 'squat', setNo: 2, kg: 62.5, reps: 6, seconds: null, source: 'free' }, OWNER_A);
    db.prepare("INSERT INTO workout_sets (date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES ('2026-10-01', 'pushup', 1, NULL, 15, NULL, 'free', 3)").run();
    storePersonal(db, OWNER_A, [routine('r1', 'Piernas de A')]);
    setKv(db, 'routines', [routine('old', 'Rutina vieja', 'pushup', 15)]);
    return db;
  }

  it('exports every set with its owner and the personal routines, but no adoption record', async () => {
    const db = await sourcePhone();
    await adoptUnownedWorkoutSets((await listUnownedWorkoutSets()).map((s) => s.id), OWNER_A);
    const backup = await createBackup();
    expect(backup.tables.workout_sets.map((r) => r.owner_app_user_id)).toEqual([OWNER_A, OWNER_A, OWNER_A]);
    expect(backup.tables.kv.map((r) => r.key)).toEqual(expect.arrayContaining(['routines', personalRoutineStorageKey(OWNER_A)]));
    expect(backup.tables.kv.some((r) => r.key === 'workoutSetAdoptions' || r.key === LEGACY_ROUTINE_ADOPTIONS_KV)).toBe(false);
    expect(db).toBeTruthy();
  });

  it('on another phone with profile B, A\'s sets and routines come in unowned / as old routines, never as B\'s', async () => {
    await sourcePhone();
    const file = JSON.parse(JSON.stringify(await createBackup())) as unknown;

    const target = await phone('target.db');
    mockOwner = OWNER_B;
    mockIdentity = OWNER_B;
    mockStandalone = OWNER_B;
    const own = await addWorkoutSet({ date: '2026-12-01', exercise: 'squat', setNo: 1, kg: 40, reps: 10, seconds: null, source: 'free' }, OWNER_B);
    storePersonal(target, OWNER_B, [routine('b1', 'Mía de B', 'plank', 30)]);
    const storeB = rawKv(target, personalRoutineStorageKey(OWNER_B));

    await restoreBackup(file);

    // B's records only hold B's set; the file's three sets are «Series anteriores».
    expect((await listWorkoutSets('squat')).map((s) => [s.id, s.ownerAppUserId])).toEqual([[own, OWNER_B]]);
    expect((await listUnownedWorkoutSets()).map((s) => [s.exercise, s.kg, s.ownerAppUserId])).toEqual([
      ['pushup', null, null],
      ['squat', 60, null],
      ['squat', 62.5, null],
    ]);
    expect(target.prepare('SELECT COUNT(*) AS n FROM workout_sets WHERE owner_app_user_id = ?').get(OWNER_A)).toEqual({ n: 0 });
    // B's store is untouched and no store of A appears; A's routines are offered as «Rutinas anteriores».
    expect(rawKv(target, personalRoutineStorageKey(OWNER_B))).toBe(storeB);
    expect(rawKv(target, personalRoutineStorageKey(OWNER_A))).toBeUndefined();
    expect((await readPendingLegacyRoutines(await mine(), mockOwner)).map((p) => p.routine.name)).toEqual(['Rutina vieja', 'Piernas de A']);

    // Importing the same file again duplicates nothing.
    const sets = target.prepare('SELECT * FROM workout_sets ORDER BY id').all();
    const old = rawKv(target, 'routines');
    await restoreBackup(file);
    expect(target.prepare('SELECT * FROM workout_sets ORDER BY id').all()).toEqual(sets);
    expect(rawKv(target, 'routines')).toBe(old);

    // B is this phone's only profile: it may add them explicitly.
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 2, left: 0 });
    const ids = await adoptUnownedWorkoutSets((await listUnownedWorkoutSets()).map((s) => s.id), OWNER_B);
    expect(ids).toHaveLength(3);
  });

  it('restoring this phone\'s own backup, and undoing that restore, add no «anteriores»', async () => {
    const db = await sourcePhone();
    mockOwner = OWNER_A;
    await adoptUnownedWorkoutSets((await listUnownedWorkoutSets()).map((s) => s.id), OWNER_A);
    setKv(db, 'routines', []);
    const own = await createBackup();
    await restoreBackup(own);
    expect(await listUnownedWorkoutSets()).toEqual([]);
    // A's own routines are A's already: they are not added to the old list, and nothing is offered.
    expect(rawKv(db, 'routines')).toBe('[]');
    expect(await readPendingLegacyRoutines(await mine(), mockOwner)).toEqual([]);

    let copy = '';
    await restoreBackupKeepingCopy(own, (json) => { copy = json; });
    await restoreBackup(JSON.parse(copy));
    expect(await listUnownedWorkoutSets()).toEqual([]);
    expect(await readPendingLegacyRoutines(await mine(), mockOwner)).toEqual([]);
    expect((await listWorkoutSets('squat')).length).toBe(2);
    // The old list was not grown with A's own routines, so renaming one later reveals nothing.
    expect(rawKv(db, 'routines')).toBe('[]');
    storePersonal(db, OWNER_A, [{ ...routine('r1', 'Piernas de A'), name: 'Piernas nuevas', updatedAt: 2 }]);
    expect(await readPendingLegacyRoutines(await mine(), mockOwner)).toEqual([]);
  });
});

describe('QA fixture respaldo-ficticio-esquema10.json', () => {
  const steps = {
    keepCopy: () => undefined,
    finishCopy: () => undefined,
    setUndoMarker: async () => undefined,
    refresh: () => undefined,
  };

  it('is an old (schema 10) backup with fictitious data in the own catalog', () => {
    const file = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    expect(file.schemaVersion).toBe(10);
    expect(file.tables.workout_sets).toHaveLength(6);
    expect(file.tables.workout_sets.some((r) => 'owner_app_user_id' in r)).toBe(false);
    expect(new Set(file.tables.workout_sets.map((r) => r.date)).size).toBe(2);
    const exercises = [...new Set(file.tables.workout_sets.map((r) => String(r.exercise)))];
    expect(exercises).toHaveLength(2);
    for (const id of exercises) expect(ownExercise(id)).toBeDefined();
  });

  it('through the real import path gives 6 «Series anteriores» and 1 «Rutina anterior», and adoption works after it', async () => {
    const db = await phone();
    // A tester's phone with a profile of its own.
    const own = await addWorkoutSet({ date: '2026-12-01', exercise: 'squat', setNo: 1, kg: 40, reps: 10, seconds: null, source: 'free' }, OWNER_A);

    // What Ajustes › «Restaurar respaldo del dispositivo» does: parse the picked file, inspect it, run the restore.
    const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')) as unknown;
    const inspection = inspectBackup(data);
    expect(inspection).toMatchObject({ ok: true, counts: { workout_sets: 6, routines: 1 } });
    if (!inspection.ok) return;
    await runRestore(inspection.backup, steps);

    const earlier = await listUnownedWorkoutSets();
    expect(earlier).toHaveLength(6);
    expect(earlier.every((s) => s.ownerAppUserId === null)).toBe(true);
    expect((await listWorkoutSets('squat')).map((s) => s.id)).toEqual([own]);
    for (const exercise of new Set(earlier.map((s) => s.exercise))) expect(await listWorkoutSets(exercise)).toEqual([]);
    const pending = await readPendingLegacyRoutines(await mine(), mockOwner);
    expect(pending.map((p) => [p.routine.name, p.routine.items.length, p.adoptable])).toEqual([['Rutina de prueba (ficticia)', 2, true]]);

    // A second import of the same file adds nothing.
    await runRestore(inspection.backup, steps);
    expect(await listUnownedWorkoutSets()).toHaveLength(6);
    expect(await readPendingLegacyRoutines(await mine(), mockOwner)).toHaveLength(1);

    // Adoption, explicitly.
    expect(await canAdoptPreProfileData(OWNER_A)).toBe(true);
    expect(await adoptUnownedWorkoutSets(earlier.map((s) => s.id), OWNER_A)).toHaveLength(6);
    expect(await listUnownedWorkoutSets()).toEqual([]);
    expect(await adoptLegacyRoutines(ownerSource, await permit(), { newId })).toEqual({ added: 1, left: 0 });
    expect((await mine()).map((r) => r.name)).toEqual(['Rutina de prueba (ficticia)']);
    expect(await readPendingLegacyRoutines(await mine(), mockOwner)).toEqual([]);
    expect(db).toBeTruthy();
  });
});
