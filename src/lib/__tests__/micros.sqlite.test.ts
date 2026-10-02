/// <reference types="jest" />
/*
 * Migration 6 on real SQLite (node:sqlite): fiber, sugars and sodium kept with each entry
 * (improvement 31) through copies, saved meals and backups, and photos to log later
 * (improvement 28) staying out of backups. Harness shared with progress.sqlite.test.ts.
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
import { addEntry, copyMeal, getEntriesForDate, insertPendingPhoto, listSavedMeals, logSavedMeal, saveMeal } from '../../db/repo';
import { microsForGrams, sumMicros } from '../nutrition';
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
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-integrity-'));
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

const entry = (over: Record<string, unknown> = {}) => ({
  date: '2026-10-02',
  meal: 'lunch' as const,
  foodKey: 'local:do-mangu',
  name: 'Mangú',
  brand: null,
  grams: 230,
  servingLabel: '1 taza',
  quantity: 1,
  kcal: 356.5,
  protein: 2.3,
  carbs: 62.1,
  fat: 12,
  ...microsForGrams({ kcal: 155, protein: 1, carbs: 27, fat: 5.2, fiber: 1.8 }, 230),
  ...over,
});

describe('fiber, sugars and sodium', () => {
  it('per serving, null when the food has no value', () => {
    expect(microsForGrams({ kcal: 155, protein: 1, carbs: 27, fat: 5.2, fiber: 1.8 }, 230)).toEqual({ fiber: 1.8 * 2.3, sugar: null, sodium: null });
    expect(microsForGrams({ kcal: 196, protein: 13.6, carbs: 0.8, fat: 14.8, sugar: 0.4, sodium: 207 }, 50)).toEqual({ fiber: null, sugar: 0.2, sodium: 103.5 });
  });

  it('totals count only the foods that have the value, and say how many do', () => {
    const m = sumMicros([{ fiber: 4, sugar: null, sodium: 100 }, { fiber: 1, sugar: 2 }, {}]);
    expect(m).toEqual({ fiber: { amount: 5, withData: 2 }, sugar: { amount: 2, withData: 1 }, sodium: { amount: 100, withData: 1 }, total: 3 });
  });
});

describe('migration 6', () => {
  it('a phone on version 5 gets the new columns and table, and keeps its entries (without the new values)', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 5));
    db.exec("INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at) VALUES ('2026-10-01', 'lunch', 'local:x', 'x', 100, '100 g', 1, 100, 1, 1, 1, 1)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(columns(db, 'entries')).toEqual(expect.arrayContaining(['fiber', 'sugar', 'sodium']));
    expect(columns(db, 'saved_meal_items')).toEqual(expect.arrayContaining(['fiber', 'sugar', 'sodium']));
    expect(columns(db, 'pending_photos')).toEqual(['id', 'date', 'meal', 'file', 'created_at']);
    mockState.db = db;
    const [old] = await getEntriesForDate('2026-10-01');
    expect(old).toMatchObject({ kcal: 100, fiber: null, sugar: null, sodium: null });
    db.close();
    mockState.db = null;
  });

  it('the values stay through a copied meal and a saved meal', async () => {
    const db = await phone();
    await addEntry(entry());
    await addEntry(entry({ name: 'Huevo frito', foodKey: 'local:do-huevo-frito', fiber: null, sugar: 0.2, sodium: 103.5 }));
    await copyMeal({ date: '2026-10-02', meal: 'lunch' }, { date: '2026-10-03', meal: 'dinner' });
    const copied = await getEntriesForDate('2026-10-03');
    expect(copied.map((e) => [e.fiber, e.sugar, e.sodium])).toEqual([
      [1.8 * 2.3, null, null],
      [null, 0.2, 103.5],
    ]);
    const id = await saveMeal('Mi almuerzo', await getEntriesForDate('2026-10-02'));
    expect((await listSavedMeals())[0].items[1]).toMatchObject({ sugar: 0.2, sodium: 103.5 });
    await logSavedMeal(id, '2026-10-04', 'lunch');
    expect((await getEntriesForDate('2026-10-04'))[0].fiber).toBeCloseTo(4.14, 5);
    db.close();
    mockState.db = null;
  });
});

describe('backups and migration 6', () => {
  it('the values travel in backups; a version 5 backup restores them empty; photos to log later stay out', async () => {
    const db = await phone();
    await addEntry(entry());
    await insertPendingPhoto('2026-10-02', 'dinner', '2026-10-02-dinner-1.jpg');
    const backup = (await createBackup()) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    expect(backup.tables.entries[0]).toMatchObject({ fiber: 1.8 * 2.3, sugar: null, sodium: null });
    expect(backup.tables.pending_photos).toBeUndefined();

    db.exec('DELETE FROM entries');
    await restoreBackup(backup);
    expect((await getEntriesForDate('2026-10-02'))[0].fiber).toBeCloseTo(4.14, 5);
    expect(db.prepare('SELECT file FROM pending_photos').all()).toEqual([{ file: '2026-10-02-dinner-1.jpg' }]);

    const v5 = { ...backup, schemaVersion: 5, tables: { ...backup.tables, entries: backup.tables.entries.map(({ fiber, sugar, sodium, ...rest }) => rest) } };
    expect(inspectBackup(v5)).toMatchObject({ ok: true });
    await restoreBackup(v5);
    expect((await getEntriesForDate('2026-10-02'))[0]).toMatchObject({ fiber: null, sugar: null, sodium: null });

    const negative = { ...backup, tables: { ...backup.tables, entries: [{ ...backup.tables.entries[0], sodium: -5 }] } };
    expect(inspectBackup(negative)).toMatchObject({ ok: false, detail: 'entries[0].sodium' });
    db.close();
    mockState.db = null;
  });
});
