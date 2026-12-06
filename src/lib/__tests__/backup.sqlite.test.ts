/// <reference types="jest" />
/*
 * Backup and restore against real SQLite (node:sqlite) with the app's own schema: export/restore
 * round trip, invalid files, a failure halfway through, undoing a restore and reopening the file.
 * The transaction runs on a connection without foreign-key enforcement, like expo-sqlite's separate
 * exclusive-transaction connection may, so the restore's own checks are what protect the data.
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

const mockState: { db: Db | null; failOn: RegExp | null } = { db: null, failOn: null };

jest.mock('../../db', () => {
  const asTx = (db: Db) => ({
    runAsync: async (sql: string, ...params: unknown[]) => {
      if (mockState.failOn?.test(sql)) throw new Error('simulated disk error');
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).all(...params),
    getFirstAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).get(...params) ?? null,
    execAsync: async (sql: string) => db.exec(sql),
  });
  return {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SCHEMA_VERSION: require('../../db/schema').SCHEMA_VERSION,
    getDb: async () => asTx(mockState.db!),
    withWriteLock: <T,>(task: () => Promise<T>) => task(),
    runInTransaction: async (task: (tx: ReturnType<typeof asTx>) => Promise<void>) => {
      const db = mockState.db!;
      db.exec('BEGIN IMMEDIATE');
      try {
        await task(asTx(db));
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
});

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { MIGRATIONS } from '../../db/schema';
import { deleteRecipe, getCachedFood, listLoggedDays } from '../../db/repo';
import { createBackup, inspectBackup, previewLegacyRoutineRestore, RESTORE_NO_SAFETY_COPY, restoreBackup, restoreBackupKeepingCopy } from '../backup';
import { runRestore, type RestoreSteps } from '../restoreFlow';
import { LEGACY_ROUTINES_MAX } from '../legacyRoutines';
import { calculateGoals } from '../nutrition';
import { computeStreak } from '../streak';
import type { Profile } from '../types';
import { calculatedGoalsProblem } from '../validate';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

const TABLES = ['kv', 'entries', 'custom_foods', 'recipes', 'recipe_items', 'favorites', 'food_cache', 'water', 'weights'];
let dir: string;
const openDatabases = new Set<Db>();

function closeDatabase(db: Db) {
  db.close();
  openDatabases.delete(db);
}

/** Opens a database file and applies the pending migrations, like src/db/index.ts (PRAGMA user_version). */
function open(file: string, upTo = MIGRATIONS.length): Db {
  const db = new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
  openDatabases.add(db);
  let version = Number(db.prepare('PRAGMA user_version').get()?.user_version ?? 0);
  while (version < upTo) {
    db.exec('BEGIN');
    db.exec(MIGRATIONS[version]);
    db.exec(`PRAGMA user_version = ${version + 1}`);
    db.exec('COMMIT');
    version++;
  }
  return db;
}

const profile: Profile = {
  sex: 'female',
  birthYear: 1990,
  heightCm: 165,
  weightKg: 70,
  activity: 'light',
  goal: 'lose',
  weeklyRateKg: 0.5,
  units: 'imperial',
};

/** Fills a database with one of everything. `tag` makes two data sets distinguishable. */
function seed(db: Db, tag: string) {
  const run = (sql: string, ...p: unknown[]) => db.prepare(sql).run(...p);
  run('INSERT INTO kv (key, value) VALUES (?, ?)', 'profile', JSON.stringify({ ...profile, name: tag }));
  run('INSERT INTO kv (key, value) VALUES (?, ?)', 'goals', JSON.stringify(calculateGoals(profile)));
  run('INSERT INTO kv (key, value) VALUES (?, ?)', 'aiConsent', '{"version":1}');
  run('INSERT INTO kv (key, value) VALUES (?, ?)', 'recipeDraft:new', '{"name":"x"}');
  run(
    `INSERT INTO entries (id, date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
     VALUES (1, '2026-09-30', 'lunch', 'local:do-mangu', ?, NULL, 230, '1 taza', 1, 356.5, 2.3, 62.1, 12, 1)`,
    `Mangú ${tag}`,
  );
  run(
    `INSERT INTO custom_foods (id, name, brand, barcode, serving_label, serving_grams, kcal, protein, carbs, fat, created_at)
     VALUES (2, ?, 'Marca', '7461234567890', '1 envase', 150, 120, 5, 20, 2, 1)`,
    `Yogur ${tag}`,
  );
  run('INSERT INTO recipes (id, name, servings, created_at) VALUES (3, ?, 4, 1)', `Moro ${tag}`);
  run(
    `INSERT INTO recipe_items (id, recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
     VALUES (1, 3, 'local:b-arroz', 'Arroz', 600, 780, 16, 170, 2)`,
  );
  run('INSERT INTO favorites (food_key, created_at) VALUES (?, 1)', 'recipe:3');
  run('INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, 1)', 'off:7461234567890', '{"cached":true}');
  run('INSERT INTO water (date, ml) VALUES (?, ?)', '2026-09-30', tag === 'A' ? 1000 : 1500);
  run('INSERT INTO weights (date, kg, created_at) VALUES (?, ?, 1)', '2026-09-30', tag === 'A' ? 70 : 72);
}

const snapshot = (db: Db) =>
  Object.fromEntries(TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t} ORDER BY 1`).all()]));

/** Exports the database currently open in the mock. */
async function exportJson(): Promise<unknown> {
  return JSON.parse(JSON.stringify(await createBackup()));
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'comefeliz-'));
  mockState.failOn = null;
});
afterEach(() => {
  // Windows cannot delete the fixture directory while any SQLite handle is open.
  for (const db of openDatabases) closeDatabase(db);
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('backup and restore on real SQLite', () => {
  it('round-trips every table except device-only settings, drafts and the downloaded-food cache', async () => {
    const source = open('a.db');
    seed(source, 'A');
    mockState.db = source;
    const file = await exportJson();
    const inspection = inspectBackup(file);
    expect(inspection.ok).toBe(true);

    const target = open('b.db');
    target.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('aiConsent', '{"version":1,"device":"b"}');
    target.prepare('INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, 2)').run('off:local', '{}');
    mockState.db = target;
    await restoreBackup(file);

    const a = snapshot(source);
    const b = snapshot(target);
    for (const t of ['entries', 'custom_foods', 'recipes', 'recipe_items', 'favorites', 'water', 'weights']) {
      expect(b[t]).toEqual(a[t]);
    }
    // Settings travel; this device's consent stays; drafts and the other device's settings don't.
    const kv = Object.fromEntries(b.kv.map((r) => [r.key, r.value]));
    expect(JSON.parse(kv.profile as string).name).toBe('A');
    expect(kv.aiConsent).toBe('{"version":1,"device":"b"}');
    expect(kv['recipeDraft:new']).toBeUndefined();
    // The downloaded-food cache is not part of backups and is left as it was.
    expect(b.food_cache).toEqual([{ food_key: 'off:local', data: '{}', updated_at: 2 }]);
  });

  it('carries personal routines, brings them back only as «Rutinas anteriores», and keeps every local store', async () => {
    const source = open('a.db');
    seed(source, 'A');
    const sourceStore = {
      version: 1,
      scope: 'personal',
      ownerAppUserId: 'cf_synthetic_source',
      routines: [{ id: 'r1', name: 'Piernas', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 }],
    };
    source.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('personalRoutines:v1:cf_synthetic_source', JSON.stringify(sourceStore));
    source.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run(
      'routines',
      JSON.stringify([{ id: 'old', name: 'Brazos', items: [{ exercise: 'push-up', sets: 2, reps: 12 }], createdAt: 1, updatedAt: 1 }]),
    );
    mockState.db = source;
    const file = (await exportJson()) as { tables: Record<string, Record<string, unknown>[]> };
    expect(file.tables.kv.some((row) => row.key === 'personalRoutines:v1:cf_synthetic_source')).toBe(true);

    const inspection = inspectBackup(file);
    expect(inspection).toMatchObject({ ok: true, counts: { routines: 2 } });
    expect(inspection.ok && inspection.backup.tables.kv.some((row) => String(row.key).startsWith('personalRoutines:v1:'))).toBe(false);

    const target = open('b.db');
    const localValue = '{"version":1,"scope":"personal","ownerAppUserId":"cf_synthetic_local","routines":[{"id":"local"}]}';
    target.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('personalRoutines:v1:cf_synthetic_local', localValue);
    const localOld = [{ id: 'old', name: 'Espalda', items: [{ exercise: 'row', sets: 3, reps: 8 }], createdAt: 5, updatedAt: 5, extra: 'kept' }];
    target.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('routines', JSON.stringify(localOld));
    mockState.db = target;
    await restoreBackup(file);

    // Every local store stays exactly; none is created from the file (whoever it names).
    expect(target.prepare('SELECT value FROM kv WHERE key = ?').get('personalRoutines:v1:cf_synthetic_local')).toEqual({ value: localValue });
    expect(target.prepare("SELECT key FROM kv WHERE key LIKE 'personalRoutines:v1:%'").all()).toEqual([{ key: 'personalRoutines:v1:cf_synthetic_local' }]);
    // The old list keeps what it had, exactly, and gains the file's routines with free ids.
    const old = JSON.parse(String(target.prepare("SELECT value FROM kv WHERE key = 'routines'").get()?.value)) as Record<string, unknown>[];
    expect(old[0]).toEqual(localOld[0]);
    expect(old.slice(1).map((r) => r.name)).toEqual(['Brazos', 'Piernas']);
    expect(old[1].id).not.toBe('old');
    expect(new Set(old.map((r) => r.id)).size).toBe(3);

    // Restoring the same file again adds nothing.
    await restoreBackup(file);
    expect(JSON.parse(String(target.prepare("SELECT value FROM kv WHERE key = 'routines'").get()?.value))).toEqual(old);
  });

  it('at the cap of «Rutinas de antes» keeps every local entry, adds no more, and the preview gives the real counts', async () => {
    const routineN = (i: number) => ({ id: `r${i}`, name: `Rutina ${i}`, items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 });
    const source = open('a.db');
    seed(source, 'A');
    // The file brings 5 routines: 1 the target already has, 4 new ones.
    source.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('routines', JSON.stringify([0, 1000, 1001, 1002, 1003].map(routineN)));
    mockState.db = source;
    const file = await exportJson();
    const inspection = inspectBackup(file);
    expect(inspection).toMatchObject({ ok: true, counts: { routines: 5 } });
    if (!inspection.ok) return;

    const target = open('b.db');
    const localOld = Array.from({ length: LEGACY_ROUTINES_MAX - 2 }, (_, i) => routineN(i));
    target.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('routines', JSON.stringify(localOld));
    mockState.db = target;
    // What the confirmation says: 2 new ones fit, 2 do not (the one already here is neither).
    expect(await previewLegacyRoutineRestore(inspection)).toEqual({ added: 2, notKept: 2 });
    await restoreBackup(file);
    const old = JSON.parse(String(target.prepare("SELECT value FROM kv WHERE key = 'routines'").get()?.value)) as Record<string, unknown>[];
    expect(old).toHaveLength(LEGACY_ROUTINES_MAX);
    expect(old.slice(0, localOld.length)).toEqual(localOld);
    expect(old.slice(localOld.length).map((r) => r.name)).toEqual(['Rutina 1000', 'Rutina 1001']);
    // Full now: a second restore adds nothing and says so.
    expect(await previewLegacyRoutineRestore(inspection)).toEqual({ added: 0, notKept: 2 });
  });

  it('merges workout history as unowned sets, never deleting, changing or duplicating local ones', async () => {
    const OWNER = `cf_${'A'.repeat(43)}`;
    const source = open('a.db');
    seed(source, 'A');
    source.prepare(
      `INSERT INTO workout_sets
       (id, owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at)
       VALUES (1, NULL, '2026-11-01', 'squat', 1, 20.25, 8, NULL, 'free', 1),
              (2, ?, '2026-11-02', 'squat', 1, 30, 6, NULL, 'guide', 2),
              (3, ?, '2026-11-03', 'plank', 1, NULL, NULL, 45, 'free', 3)`,
    ).run(OWNER, OWNER);
    mockState.db = source;
    const file = (await exportJson()) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    // The backup carries every set, with its owner column.
    expect(file.tables.workout_sets.map((r) => [r.id, r.owner_app_user_id])).toEqual([[1, null], [2, OWNER], [3, OWNER]]);
    expect(inspectBackup(file)).toMatchObject({ ok: true, counts: { workout_sets: 3 } });

    const target = open('b.db');
    target.prepare(
      `INSERT INTO workout_sets
       (id, owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at)
       VALUES (1, ?, '2026-11-02', 'squat', 1, 30, 6, NULL, 'guide', 2),
              (9, NULL, '2026-10-01', 'squat', 1, 17.5, 10, NULL, 'free', 9)`,
    ).run(`cf_${'B'.repeat(43)}`);
    const before = target.prepare('SELECT * FROM workout_sets ORDER BY id').all();
    mockState.db = target;
    await restoreBackup(file);

    const after = target.prepare('SELECT * FROM workout_sets ORDER BY id').all();
    // Local rows untouched (the one equal to file row 2 is not duplicated, whoever owns it).
    expect(after.slice(0, 2)).toEqual(before);
    // The rest come in unowned, with this phone's ids, keeping their values, source and creation time.
    expect(after.slice(2).map((r) => [r.owner_app_user_id, r.date, r.exercise, r.kg, r.reps, r.seconds, r.source, r.created_at])).toEqual([
      [null, '2026-11-01', 'squat', 20.25, 8, null, 'free', 1],
      [null, '2026-11-03', 'plank', null, null, 45, 'free', 3],
    ]);
    expect(after.slice(2).every((r) => (r.id as number) > 9)).toBe(true);
    // A second import of the same file adds nothing.
    await restoreBackup(file);
    expect(target.prepare('SELECT * FROM workout_sets ORDER BY id').all()).toEqual(after);
  });

  it('carries «Apariencia» and «Reducir movimiento» in a backup, and an older backup without them restores', async () => {
    const source = open('a.db');
    seed(source, 'A');
    source.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('appearance', '"dark"');
    source.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('reduceMotion', '"on"');
    mockState.db = source;
    const file = await exportJson();
    expect(inspectBackup(file).ok).toBe(true);

    const target = open('b.db');
    mockState.db = target;
    await restoreBackup(file);
    const kv = Object.fromEntries(snapshot(target).kv.map((r) => [r.key, r.value]));
    expect(kv.appearance).toBe('"dark"');
    expect(kv.reduceMotion).toBe('"on"');

    // A backup from before these settings simply has no rows: the app then reads `system`.
    const older = open('c.db');
    seed(older, 'A');
    mockState.db = older;
    const olderFile = await exportJson();
    const rows = (olderFile as { tables: { kv: { key: string }[] } }).tables.kv.map((r) => r.key);
    expect(rows).not.toContain('appearance');
    expect(inspectBackup(olderFile).ok).toBe(true);
  });

  it('rejects an invalid file without touching the data', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const before = snapshot(db);
    const file = (await exportJson()) as { tables: Record<string, Record<string, unknown>[]> };
    file.tables.entries.push({ ...file.tables.entries[0] });
    await expect(restoreBackup(file)).rejects.toThrow('invalid_backup');
    expect(snapshot(db)).toEqual(before);
  });

  it('leaves the original data untouched when a write fails halfway through', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const fileA = await exportJson();
    const other = open('b.db');
    seed(other, 'B');
    mockState.db = other;
    const fileB = await exportJson();

    mockState.db = db;
    const before = snapshot(db);
    mockState.failOn = /^INSERT INTO weights/;
    await expect(restoreBackup(fileB)).rejects.toThrow('simulated disk error');
    expect(snapshot(db)).toEqual(before);
    expect(fileA).not.toEqual(fileB);
  });

  it('undoes a restore with the copy it kept, and the result survives reopening the file', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const original = snapshot(db);
    const other = open('b.db');
    seed(other, 'B');
    mockState.db = other;
    const fileB = await exportJson();
    closeDatabase(other);

    mockState.db = db;
    let copy = '';
    await expect(
      restoreBackupKeepingCopy(fileB, (json) => {
        copy = json;
      }),
    ).resolves.toEqual({ undoAvailable: true, copyError: false });
    expect(snapshot(db).weights).toEqual([{ date: '2026-09-30', kg: 72, created_at: 1 }]);

    await restoreBackup(JSON.parse(copy));
    const undone = snapshot(db);
    expect(undone.entries).toEqual(original.entries);
    expect(undone.weights).toEqual(original.weights);
    expect(undone.recipe_items).toEqual(original.recipe_items);

    closeDatabase(db);
    const reopened = open('a.db');
    mockState.db = reopened;
    expect(snapshot(reopened).entries).toEqual(original.entries);
  });

  /** The app's restore steps (src/app/(tabs)/settings.tsx) with an in-memory staged/committed safety copy and marker. */
  function appSteps(db: Db) {
    const files = { staged: null as string | null, committed: null as string | null, marker: false, dataWhenCopied: null as unknown };
    const steps: RestoreSteps = {
      requireCopy: true,
      keepCopy: (json) => { files.dataWhenCopied = snapshot(db); files.staged = json; },
      finishCopy: (committed) => { if (committed) files.committed = files.staged; files.staged = null; },
      setUndoMarker: async (on) => { files.marker = on; },
      refresh: () => undefined,
    };
    return { files, steps };
  }
  const addMeal = (db: Db) => db.prepare(
    `INSERT INTO entries (id, date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
     VALUES (2, '2026-10-01', 'dinner', 'local:do-sancocho', 'Sancocho nuevo', NULL, 300, '1 plato', 1, 420, 25, 40, 15, 2)`,
  ).run();

  it('round trip: data, export, a new meal, restore, undo gives back the original data with the new meal', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const fileA = await exportJson();
    addMeal(db);
    const withNewMeal = snapshot(db);

    const { files, steps } = appSteps(db);
    await expect(runRestore(fileA, steps)).resolves.toEqual({ undoAvailable: true, warnings: [] });
    // The safety copy was made before anything was written: it saw the data with the new meal.
    expect(files.dataWhenCopied).toEqual(withNewMeal);
    expect(files.marker).toBe(true);
    expect((snapshot(db).entries as { name: string }[]).map((e) => e.name)).toEqual(['Mangú A']);

    // «Deshacer la restauración»: the same path with the kept copy.
    const undo = appSteps(db);
    await runRestore(JSON.parse(files.committed!), undo.steps);
    expect(snapshot(db)).toEqual(withNewMeal);
  });

  it('keeps an unsaved draft through a restore only when it names no custom food or recipe by id', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const fileA = await exportJson();
    const plate = JSON.stringify({ version: 1, meal: 'lunch', date: '2026-10-01', items: [{ foodKey: 'local:do-mangu', name: 'Mangú' }], updatedAt: 1 });
    const draft = JSON.stringify({ id: null, name: 'Nueva', items: [{ foodKey: 'custom:2', name: 'Yogur A' }] });
    db.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('plateDraft:current', plate);
    db.prepare("UPDATE kv SET value = ? WHERE key = 'recipeDraft:new'").run(draft);
    await restoreBackup(fileA);
    expect(db.prepare("SELECT value FROM kv WHERE key = 'plateDraft:current'").get()).toEqual({ value: plate });
    // custom:2 is replaced by the file's row 2: the draft could point at another food, so it is not kept.
    expect(db.prepare("SELECT value FROM kv WHERE key = 'recipeDraft:new'").get()).toBeUndefined();
  });

  it('undo after restoring another phone\'s file: the replaced data comes back exactly; merged sets and routines stay', async () => {
    const other = open('b.db');
    seed(other, 'B');
    other.prepare("INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (NULL, '2026-08-01', 'squat', 1, 50, 8, NULL, 'free', 7)").run();
    other.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('routines', JSON.stringify([{ id: 'rb', name: 'Rutina de B', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 }]));
    mockState.db = other;
    const fileB = await exportJson();
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const before = snapshot(db);
    const { files, steps } = appSteps(db);
    await runRestore(fileB, steps);
    await runRestore(JSON.parse(files.committed!), appSteps(db).steps);
    // Every replaced table is back exactly, except the kv `routines` that the restore merged into.
    const after = snapshot(db);
    expect({ ...after, kv: (after.kv as { key: string }[]).filter((row) => row.key !== 'routines') }).toEqual(before);
    // What a restore adds to «Series/Rutinas de antes» is never deleted, not even by undo (importProfileDataKept).
    expect(db.prepare('SELECT date, owner_app_user_id AS owner FROM workout_sets').all()).toEqual([{ date: '2026-08-01', owner: null }]);
    expect(JSON.parse(String(db.prepare("SELECT value FROM kv WHERE key = 'routines'").get()?.value)).map((r: { name: string }) => r.name)).toEqual(['Rutina de B']);
  });

  it('refuses a restore whose safety copy cannot be made, before writing anything', async () => {
    const other = open('b.db');
    seed(other, 'B');
    mockState.db = other;
    const fileB = await exportJson();
    const db = open('a.db');
    seed(db, 'A');
    // Left by an older version: an ingredient whose recipe was deleted (the current data is not a valid backup).
    db.prepare(`INSERT INTO recipe_items (id, recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
      VALUES (9, 99, 'local:b-arroz', 'Arroz', 100, 130, 2.7, 28, 0.3)`).run();
    mockState.db = db;
    const before = snapshot(db);
    const { files, steps } = appSteps(db);
    await expect(runRestore(fileB, steps)).rejects.toThrow(RESTORE_NO_SAFETY_COPY);
    expect(snapshot(db)).toEqual(before);
    expect(files).toMatchObject({ staged: null, committed: null, marker: false });
  });

  it('a failure midway through the app\'s restore changes nothing and drops the staged copy', async () => {
    const other = open('b.db');
    seed(other, 'B');
    mockState.db = other;
    const fileB = await exportJson();
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    addMeal(db);
    const before = snapshot(db);
    const { files, steps } = appSteps(db);
    mockState.failOn = /^INSERT INTO weights/;
    await expect(runRestore(fileB, steps)).rejects.toThrow('simulated disk error');
    expect(snapshot(db)).toEqual(before);
    // The copy was staged first, then dropped; an earlier undo copy and the marker are untouched.
    expect(files.dataWhenCopied).toEqual(before);
    expect(files).toMatchObject({ staged: null, committed: null, marker: false });
  });

  it('deleting a recipe removes its ingredients even where foreign keys are not enforced', async () => {
    // The exclusive-transaction connection on native runs without PRAGMA foreign_keys (no cascade).
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    await deleteRecipe(3);
    expect(snapshot(db).recipe_items).toEqual([]);
    expect(snapshot(db).favorites).toEqual([]);
    expect(inspectBackup(await exportJson()).ok).toBe(true);
  });

  it('keeps no undo copy when the current data could not be restored itself, and still restores', async () => {
    const other = open('b.db');
    seed(other, 'B');
    mockState.db = other;
    const fileB = await exportJson();
    closeDatabase(other);

    const db = open('a.db');
    seed(db, 'A');
    // Left by an older version: an ingredient whose recipe was deleted.
    db.prepare(`INSERT INTO recipe_items (id, recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
      VALUES (9, 99, 'local:b-arroz', 'Arroz', 100, 130, 2.7, 28, 0.3)`).run();
    mockState.db = db;
    const keepCopy = jest.fn();
    await expect(restoreBackupKeepingCopy(fileB, keepCopy)).resolves.toEqual({ undoAvailable: false, copyError: false });
    expect(keepCopy).not.toHaveBeenCalled();
    expect(snapshot(db).weights).toEqual([{ date: '2026-09-30', kg: 72, created_at: 1 }]);
    expect(snapshot(db).recipe_items).toHaveLength(1);
  });

  it('restores backups of older app versions that still contain the food cache', async () => {
    const db = open('a.db');
    seed(db, 'A');
    mockState.db = db;
    const file = (await exportJson()) as { tables: Record<string, unknown[]> };
    file.tables.food_cache = [{ food_key: 'off:1', data: 'not even JSON', updated_at: 1 }];
    const inspection = inspectBackup(file);
    expect(inspection).toMatchObject({ ok: true, ignored: { food_cache: 1 } });
    await restoreBackup(file);
    expect(snapshot(db).food_cache).toEqual([{ food_key: 'off:7461234567890', data: '{"cached":true}', updated_at: 1 }]);
  });
});

describe('favourite foods that only the cache holds (A6)', () => {
  const food = (key: string, name: string, source: 'off' | 'ai') =>
    JSON.stringify({ key, name, source, per100g: { kcal: 250, protein: 10, carbs: 30, fat: 9 }, servings: [{ label: '1 unidad', grams: 40 }] });

  /** A phone with two favourite products from the cache, one cached product that is not a favourite and a favourite local food. */
  function seedFavorites(db: Db) {
    const run = (sql: string, ...p: unknown[]) => db.prepare(sql).run(...p);
    run('INSERT INTO favorites (food_key, created_at) VALUES (?, 1), (?, 2), (?, 3)', 'off:111', 'ai:abc-0', 'local:do-mangu');
    run('INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, 5), (?, ?, 6), (?, ?, 7)', 'off:111', food('off:111', 'Galletas', 'off'), 'ai:abc-0', food('ai:abc-0', 'Pastelito', 'ai'), 'off:999', food('off:999', 'Jugo', 'off'));
  }

  it('travel with the backup and show on the new phone; the rest of the cache does not', async () => {
    const source = open('a.db');
    seed(source, 'A');
    seedFavorites(source);
    mockState.db = source;
    const file = (await exportJson()) as { tables: Record<string, Record<string, unknown>[]> };
    expect(file.tables.food_cache.map((r) => r.food_key).sort()).toEqual(['ai:abc-0', 'off:111']);

    const target = open('b.db');
    mockState.db = target;
    expect(inspectBackup(file)).toMatchObject({ ok: true, ignored: {} });
    await restoreBackup(file);
    expect((await getCachedFood('off:111'))?.name).toBe('Galletas');
    expect((await getCachedFood('ai:abc-0'))?.name).toBe('Pastelito');
    expect(await getCachedFood('off:999')).toBeNull();
    expect(snapshot(target).favorites.map((f) => f.food_key)).toEqual(['ai:abc-0', 'local:do-mangu', 'off:111', 'recipe:3']);
  });

  it('a copy the new phone already has stays; undoing the restore keeps them too', async () => {
    const source = open('a.db');
    seed(source, 'A');
    seedFavorites(source);
    mockState.db = source;
    const file = await exportJson();

    const target = open('b.db');
    seed(target, 'B');
    target.prepare('INSERT INTO favorites (food_key, created_at) VALUES (?, 9)').run('off:222');
    target.prepare('INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, 50), (?, ?, 51)').run('off:111', food('off:111', 'Galletas nuevas', 'off'), 'off:222', food('off:222', 'Queso', 'off'));
    mockState.db = target;
    let copy = '';
    await restoreBackupKeepingCopy(file, (json) => {
      copy = json;
    });
    expect((await getCachedFood('off:111'))?.name).toBe('Galletas nuevas');
    // The copy for «undo» carries this phone's own favourite product.
    const kept = JSON.parse(copy) as { tables: Record<string, Record<string, unknown>[]> };
    expect(kept.tables.food_cache.map((r) => r.food_key)).toEqual(['off:222']);
    await restoreBackup(kept);
    expect((await getCachedFood('off:222'))?.name).toBe('Queso');
  });

  it('a favourite whose data is broken, or a cached food that is not a favourite, is left out and counted', async () => {
    const db = open('a.db');
    seed(db, 'A');
    seedFavorites(db);
    mockState.db = db;
    const file = (await exportJson()) as { tables: Record<string, Record<string, unknown>[]> };
    file.tables.food_cache = [
      { food_key: 'off:111', data: 'not JSON', updated_at: 1 },
      { food_key: 'ai:abc-0', data: JSON.stringify({ key: 'ai:abc-0', name: 'X', source: 'ai', per100g: { kcal: 5000, protein: 1, carbs: 1, fat: 1 }, servings: [{ label: 'x', grams: 1 }] }), updated_at: 1 },
      { food_key: 'off:999', data: food('off:999', 'Jugo', 'off'), updated_at: 1 },
      { food_key: 'local:do-mangu', data: food('local:do-mangu', 'Mangú', 'off'), updated_at: 1 },
    ];
    const inspection = inspectBackup(file);
    expect(inspection).toMatchObject({ ok: true, ignored: { food_cache: 4 } });
    expect(inspection.ok && inspection.backup.tables.food_cache).toEqual([]);
  });
});

describe('logging streak on real SQLite', () => {
  it('follows the diary: deleted entries, future dates and restored backups', async () => {
    const db = open('streak.db');
    mockState.db = db;
    const add = (id: number, date: string) =>
      db
        .prepare(
          `INSERT INTO entries (id, date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
           VALUES (?, ?, 'lunch', 'local:do-mangu', 'Mangú', NULL, 230, '1 taza', 1, 356.5, 2.3, 62.1, 12, 1)`,
        )
        .run(id, date);
    // Two entries on the 30th count once; water alone doesn't make a day count.
    [['2026-09-27', 1], ['2026-09-28', 2], ['2026-09-29', 3], ['2026-09-30', 4], ['2026-09-30', 5], ['2026-10-02', 6]].forEach(
      ([date, id]) => add(id as number, date as string),
    );
    db.prepare('INSERT INTO water (date, ml) VALUES (?, ?)').run('2026-09-26', 500);
    const streakOn = async (today: string) => computeStreak(await listLoggedDays(today), today);

    expect(await listLoggedDays('2026-09-30')).toEqual(['2026-09-30', '2026-09-29', '2026-09-28', '2026-09-27']);
    expect(await streakOn('2026-09-30')).toEqual({ days: 4, start: '2026-09-27', loggedToday: true });

    const backup = await exportJson();
    db.prepare('DELETE FROM entries WHERE date = ?').run('2026-09-28');
    expect((await streakOn('2026-09-30')).days).toBe(2);

    await restoreBackup(backup);
    expect((await streakOn('2026-09-30')).days).toBe(4);
  });
});

describe('database migrations on real SQLite', () => {
  it('adds the cooked weight to an existing database without touching its data', async () => {
    const v1 = open('old.db', 1);
    v1.prepare('INSERT INTO recipes (id, name, servings, created_at) VALUES (3, ?, 4, 1)').run('Moro');
    v1.prepare(
      `INSERT INTO recipe_items (id, recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
       VALUES (1, 3, 'a', 'Arroz', 600, 780, 16, 170, 2)`,
    ).run();
    closeDatabase(v1);

    const db = open('old.db');
    mockState.db = db;
    expect(db.prepare('PRAGMA user_version').get()).toEqual({ user_version: MIGRATIONS.length });
    expect(db.prepare('SELECT id, name, servings, cooked_grams FROM recipes').all()).toEqual([
      { id: 3, name: 'Moro', servings: 4, cooked_grams: null },
    ]);
    // A backup of the old data restores into the new schema, and the new column round-trips.
    db.prepare('UPDATE recipes SET cooked_grams = 1100, servings = 2.5').run();
    const file = await exportJson();
    await restoreBackup(file);
    expect(db.prepare('SELECT servings, cooked_grams FROM recipes').get()).toEqual({ servings: 2.5, cooked_grams: 1100 });
  });
});

describe('profiles and goals always round-trip', () => {
  const year = new Date().getFullYear();
  const sexes = ['male', 'female'] as const;
  const activities = ['sedentary', 'very_active'] as const;
  const goals = [
    ['lose', 0.75],
    ['maintain', 0],
    ['gain', 0.5],
  ] as const;

  it('every accepted profile gives goals that pass backup validation; the rest are refused', () => {
    let accepted = 0;
    let refused = 0;
    for (const sex of sexes)
      for (const activity of activities)
        for (const [goal, weeklyRateKg] of goals)
          for (const birthYear of [year - 100, year - 18])
            for (const heightCm of [100, 250])
              for (const weightKg of [30, 300])
                for (const macroStyle of ['high_protein', 'balanced'] as const) {
                const p: Profile = { sex, activity, goal, weeklyRateKg, birthYear, heightCm, weightKg, units: 'metric', macroStyle };
                if (calculatedGoalsProblem(p)) {
                  refused++;
                  continue;
                }
                accepted++;
                const file = {
                  app: 'come-feliz',
                  schemaVersion: 1,
                  exportedAt: '2026-09-30T12:00:00.000Z',
                  tables: {
                    kv: [
                      { key: 'profile', value: JSON.stringify(p) },
                      { key: 'goals', value: JSON.stringify(calculateGoals(p)) },
                    ],
                    entries: [],
                    custom_foods: [],
                    recipes: [],
                    recipe_items: [],
                    favorites: [],
                    water: [],
                    weights: [],
                  },
                };
                expect(inspectBackup(file).ok).toBe(true);
              }
    // Both kinds exist at the edges (e.g. 300 kg, 250 cm, very active, gaining; or 30 kg at 100 years).
    expect(accepted).toBeGreaterThan(0);
    expect(refused).toBeGreaterThan(0);
  });
});
