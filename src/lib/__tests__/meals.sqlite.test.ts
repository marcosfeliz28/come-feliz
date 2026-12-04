/// <reference types="jest" />
/*
 * Phase 6b on real SQLite (node:sqlite): copying a meal from another day and undoing it
 * (improvement 13), saved meals (improvement 14), complete days, migration 3 from a phone on
 * version 2, and backups with and without the new tables.
 *
 * (Harness shared with sqlite-integrity.test.ts.) Integrity of the phone's database on real SQLite (node:sqlite), with the app's own schema, migration
 * runner (src/db/migrate.ts), orphan checks (src/db/integrity.ts) and repo functions. Writes run on a
 * connection WITHOUT foreign-key enforcement, like expo-sqlite's exclusive-transaction connection on
 * native, so ON DELETE CASCADE is not what keeps the data whole.
 *
 * What this does NOT prove: that expo-sqlite on a real Android/iPhone behaves the same (exclusive
 * transactions on a separate connection, WAL, file locking). That is checked with the diagnostics
 * screen in a native build (docs/AUDITORIA.md, «Integridad de SQLite»).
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
import { ORPHAN_CHECKS } from '../../db/integrity';
import { runMigrations } from '../../db/migrate';
import {
  addEntries,
  copyMeal,
  countCheckInLoggedDays,
  deleteEntries,
  deleteSavedMeal,
  getDayComplete,
  getEntriesForDate,
  listCompleteDays,
  listDayMeals,
  listSavedMeals,
  logSavedMeal,
  type NewEntry,
  saveMeal,
  setDayComplete,
} from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { createBackup, inspectBackup, restoreBackup } from '../backup';
import type { MealType } from '../types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
const columns = (db: Db, table: string) => db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
const orphanCounts = (db: Db) => Object.fromEntries(ORPHAN_CHECKS.map((c) => [c.what, Number(db.prepare(c.count).get()?.n)]));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-integrity-'));
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});


const entry = (date: string, meal: MealType, name: string, kcal: number): NewEntry => ({
  date,
  meal,
  foodKey: `local:${name.toLowerCase()}`,
  name,
  brand: null,
  grams: 100,
  servingLabel: '1 porción',
  quantity: 1,
  kcal,
  protein: 10,
  carbs: 20,
  fat: 5,
});

async function phone() {
  const db = openFile();
  await migrate(db);
  mockState.db = db;
  return db;
}

describe('migration 3 on a phone at version 2', () => {
  it('adds the new tables and keeps the diary', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 2));
    db.exec("INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at) VALUES ('2026-10-01', 'lunch', 'local:x', 'Moro', 200, '1 taza', 1, 300, 8, 50, 7, 1)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(SCHEMA_VERSION).toBeGreaterThanOrEqual(3);
    for (const table of ['saved_meals', 'saved_meal_items', 'day_status']) expect(columns(db, table).length).toBeGreaterThan(0);
    expect(db.prepare('SELECT name FROM entries').all()).toEqual([{ name: 'Moro' }]);
    db.close();
  });
});

describe('copy a meal from another day (improvement 13)', () => {
  it('copies the foods with their own nutrients, leaves the source as it was, and undo removes exactly the copies', async () => {
    const db = await phone();
    await addEntries([entry('2026-09-30', 'breakfast', 'Mangú', 350), entry('2026-09-30', 'breakfast', 'Huevo', 90), entry('2026-09-30', 'lunch', 'Moro', 300)]);
    await addEntries([entry('2026-10-01', 'breakfast', 'Café', 20)]);
    const ids = await copyMeal({ date: '2026-09-30', meal: 'breakfast' }, { date: '2026-10-01', meal: 'breakfast' });
    expect(ids).toHaveLength(2);
    const today = await getEntriesForDate('2026-10-01');
    expect(today.map((e) => [e.name, e.meal, e.kcal])).toEqual([
      ['Café', 'breakfast', 20],
      ['Mangú', 'breakfast', 350],
      ['Huevo', 'breakfast', 90],
    ]);
    expect((await getEntriesForDate('2026-09-30')).length).toBe(3);
    await deleteEntries(ids);
    expect((await getEntriesForDate('2026-10-01')).map((e) => e.name)).toEqual(['Café']);
    expect((await getEntriesForDate('2026-09-30')).length).toBe(3);
    db.close();
    mockState.db = null;
  });

  it('can copy into another meal; an empty source copies nothing', async () => {
    const db = await phone();
    await addEntries([entry('2026-09-29', 'dinner', 'Sancocho', 450)]);
    expect(await copyMeal({ date: '2026-09-29', meal: 'dinner' }, { date: '2026-10-01', meal: 'lunch' })).toHaveLength(1);
    expect((await getEntriesForDate('2026-10-01')).map((e) => [e.name, e.meal])).toEqual([['Sancocho', 'lunch']]);
    expect(await copyMeal({ date: '2026-09-28', meal: 'dinner' }, { date: '2026-10-01', meal: 'lunch' })).toEqual([]);
    db.close();
    mockState.db = null;
  });

  it('lists the days that have that meal, newest first, without the day being filled', async () => {
    const db = await phone();
    await addEntries([
      entry('2026-09-25', 'breakfast', 'Avena', 300),
      entry('2026-09-29', 'breakfast', 'Mangú', 350),
      entry('2026-09-29', 'breakfast', 'Huevo', 90),
      entry('2026-09-30', 'lunch', 'Moro', 300),
      entry('2026-10-01', 'breakfast', 'Café', 20),
    ]);
    const days = await listDayMeals('breakfast', '2026-10-01');
    expect(days.map((d) => [d.date, d.entries.length, d.kcal])).toEqual([
      ['2026-09-29', 2, 440],
      ['2026-09-25', 1, 300],
    ]);
    expect(await listDayMeals('breakfast', '2026-10-01', 1)).toHaveLength(1);
    db.close();
    mockState.db = null;
  });
});

describe('saved meals (improvement 14)', () => {
  it('saves foods with a name, logs them whole into any day and meal, undo works, and deleting leaves no orphans', async () => {
    const db = await phone();
    await addEntries([entry('2026-09-30', 'breakfast', 'Mangú', 350), entry('2026-09-30', 'breakfast', 'Salami', 250)]);
    const source = await getEntriesForDate('2026-09-30');
    const id = await saveMeal('Mi desayuno de siempre', source);
    const [saved] = await listSavedMeals();
    expect(saved).toMatchObject({ id, name: 'Mi desayuno de siempre', kcal: 600 });
    expect(saved.items.map((i) => i.name)).toEqual(['Mangú', 'Salami']);

    const ids = await logSavedMeal(id, '2026-10-02', 'lunch');
    expect((await getEntriesForDate('2026-10-02')).map((e) => [e.name, e.meal, e.kcal])).toEqual([
      ['Mangú', 'lunch', 350],
      ['Salami', 'lunch', 250],
    ]);
    await deleteEntries(ids);
    expect(await getEntriesForDate('2026-10-02')).toEqual([]);

    await deleteSavedMeal(id);
    expect(await listSavedMeals()).toEqual([]);
    expect(orphanCounts(db).saved_meal_items).toBe(0);
    expect(db.prepare('SELECT COUNT(*) AS n FROM saved_meal_items').get()?.n).toBe(0);
    // What was already logged doesn't change.
    expect((await getEntriesForDate('2026-09-30')).length).toBe(2);
    db.close();
    mockState.db = null;
  });
});

describe('complete days', () => {
  it('stores yes, no or nothing per day, and lists the complete ones', async () => {
    const db = await phone();
    expect(await getDayComplete('2026-10-01')).toBeNull();
    await setDayComplete('2026-10-01', true);
    await setDayComplete('2026-09-30', true);
    await setDayComplete('2026-09-29', false);
    await setDayComplete('2026-09-30', false);
    expect(await getDayComplete('2026-10-01')).toBe(true);
    expect(await getDayComplete('2026-09-30')).toBe(false);
    expect(await listCompleteDays('2026-09-01', '2026-10-31')).toEqual(['2026-10-01']);
    db.close();
    mockState.db = null;
  });
});

describe('backups with the new tables', () => {
  it('round trip keeps saved meals and complete days', async () => {
    const db = await phone();
    await addEntries([entry('2026-09-30', 'breakfast', 'Mangú', 350)]);
    await saveMeal('Desayuno', await getEntriesForDate('2026-09-30'));
    await setDayComplete('2026-09-30', true);
    const backup = await createBackup();
    db.exec('DELETE FROM saved_meal_items; DELETE FROM saved_meals; DELETE FROM day_status;');
    await restoreBackup(backup);
    expect((await listSavedMeals()).map((m) => m.name)).toEqual(['Desayuno']);
    expect(await listCompleteDays('2026-09-01', '2026-10-31')).toEqual(['2026-09-30']);
    db.close();
    mockState.db = null;
  });

  it('a backup from version 2 (without the new tables) is accepted and restores them empty; from version 3 they must be there', async () => {
    const db = await phone();
    await saveMeal('Se borra al restaurar', [entry('2026-09-30', 'breakfast', 'Mangú', 350)]);
    const backup = (await createBackup()) as { schemaVersion: number; tables: Record<string, unknown[]> };
    const old = { ...backup, schemaVersion: 2, tables: { ...backup.tables } };
    delete old.tables.saved_meals;
    delete old.tables.saved_meal_items;
    delete old.tables.day_status;
    expect(inspectBackup(old)).toMatchObject({ ok: true, counts: { saved_meals: 0, saved_meal_items: 0, day_status: 0 } });
    await restoreBackup(old);
    expect(await listSavedMeals()).toEqual([]);

    const broken = { ...backup, tables: { ...backup.tables } };
    delete broken.tables.saved_meals;
    expect(inspectBackup(broken)).toMatchObject({ ok: false, detail: 'saved_meals: missing' });
    db.close();
    mockState.db = null;
  });

  it('a backup with foods of a saved meal that is not in the file is refused', async () => {
    const db = await phone();
    await saveMeal('Desayuno', [entry('2026-09-30', 'breakfast', 'Mangú', 350)]);
    const backup = (await createBackup()) as { tables: Record<string, unknown[]> };
    backup.tables.saved_meals = [];
    expect(inspectBackup(backup)).toMatchObject({ ok: false, detail: 'saved_meal_items: saved_meal_id' });
    db.close();
    mockState.db = null;
  });
});

describe('weekly Check-in diary count', () => {
  it('returns zero for an empty week and ignores dates outside it', async () => {
    await phone();
    await addEntries([entry('2026-11-23', 'lunch', 'Too old', 50), entry('2026-12-01', 'lunch', 'Tomorrow', 50)]);
    await expect(countCheckInLoggedDays('2026-11-30')).resolves.toBe(0);
  });

  it('counts today, yesterday and day -6 once each across a month boundary', async () => {
    await phone();
    await addEntries([
      entry('2026-11-27', 'lunch', 'Day -7', 50),
      entry('2026-11-28', 'lunch', 'Day -6', 50),
      entry('2026-12-04', 'lunch', 'Today', 50),
      entry('2026-12-04', 'dinner', 'Same date', 50),
      entry('2026-12-05', 'lunch', 'Tomorrow', 50),
    ]);
    await expect(countCheckInLoggedDays('2026-12-04')).resolves.toBe(2);
    await addEntries([entry('2026-12-03', 'lunch', 'Yesterday', 50)]);
    await expect(countCheckInLoggedDays('2026-12-04')).resolves.toBe(3);
  });

  it('counts all seven days, including across the new year', async () => {
    await phone();
    await addEntries(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
      '2027-01-01', '2027-01-02', '2027-01-03'].map((date) => entry(date, 'lunch', date, 50)));
    await expect(countCheckInLoggedDays('2027-01-03')).resolves.toBe(7);
  });
});
