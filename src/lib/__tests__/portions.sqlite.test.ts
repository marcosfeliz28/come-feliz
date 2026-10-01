/// <reference types="jest" />
/*
 * Household portions (phase 6e) on real SQLite (node:sqlite): migration 5 from a phone on version 4,
 * saving (the same name replaces its grams), listing and deleting, and backups with and without
 * portions. Deleting a food or recipe with its portions, and the start clean-up of portions left
 * behind, are in sqlite-integrity.test.ts. Harness shared with progress.sqlite.test.ts.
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
import { deleteCustomPortion, listCustomPortions, saveCustomFood, saveCustomPortion } from '../../db/repo';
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

describe('migration 5 on a phone at version 4', () => {
  it('adds the household portions and keeps the data', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 4));
    db.exec("INSERT INTO measurements (date, kind, cm, created_at) VALUES ('2026-10-01', 'waist', 85, 1)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(columns(db, 'custom_portions')).toEqual(['id', 'food_key', 'label', 'grams', 'created_at']);
    expect(db.prepare('SELECT cm FROM measurements').all()).toEqual([{ cm: 85 }]);
    db.close();
  });
});

describe('household portions', () => {
  it('each food keeps its own; the same name again replaces its grams; deleting removes only that one', async () => {
    const db = await phone();
    await saveCustomPortion('local:do-habichuelas-guisadas', '1 cucharón de mi casa', 140);
    await saveCustomPortion('local:do-habichuelas-guisadas', '1 plato hondo', 320);
    await saveCustomPortion('local:do-arroz-blanco', '1 cucharón de mi casa', 110);
    await saveCustomPortion('local:do-habichuelas-guisadas', '1 cucharón de mi casa', 150);
    const beans = await listCustomPortions('local:do-habichuelas-guisadas');
    expect(beans.map((p) => [p.label, p.grams])).toEqual([
      ['1 cucharón de mi casa', 150],
      ['1 plato hondo', 320],
    ]);
    expect((await listCustomPortions('local:do-arroz-blanco')).map((p) => p.grams)).toEqual([110]);
    await deleteCustomPortion(beans[0].id);
    expect((await listCustomPortions('local:do-habichuelas-guisadas')).map((p) => p.label)).toEqual(['1 plato hondo']);
    expect(await listCustomPortions('local:do-arroz-blanco')).toHaveLength(1);
    db.close();
    mockState.db = null;
  });
});

describe('backups and household portions', () => {
  it('portions travel in backups and come back after a restore', async () => {
    const db = await phone();
    const customId = await saveCustomFood({ name: 'Batida de lechosa', brand: null, barcode: null, servingLabel: '1 vaso', servingGrams: 300, kcal: 70, protein: 2, carbs: 14, fat: 1 });
    await saveCustomPortion(`custom:${customId}`, '1 vaso grande', 450);
    await saveCustomPortion('local:do-mangu', '1 plato de mi casa', 280);
    const backup = (await createBackup()) as { tables: Record<string, unknown[]> };
    expect(backup.tables.custom_portions).toHaveLength(2);
    db.exec('DELETE FROM custom_portions');
    await restoreBackup(backup);
    expect((await listCustomPortions(`custom:${customId}`)).map((p) => [p.label, p.grams])).toEqual([['1 vaso grande', 450]]);
    expect((await listCustomPortions('local:do-mangu')).map((p) => p.grams)).toEqual([280]);
    db.close();
    mockState.db = null;
  });

  it('a version 4 backup restores none; portions of a food that isn’t in the file are left out; bad ones are refused', async () => {
    const db = await phone();
    const customId = await saveCustomFood({ name: 'Batida de lechosa', brand: null, barcode: null, servingLabel: '1 vaso', servingGrams: 300, kcal: 70, protein: 2, carbs: 14, fat: 1 });
    await saveCustomPortion(`custom:${customId}`, '1 vaso grande', 450);
    await saveCustomPortion('local:do-mangu', '1 plato de mi casa', 280);
    const backup = (await createBackup()) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };

    const v4 = { ...backup, schemaVersion: 4, tables: { ...backup.tables } };
    delete v4.tables.custom_portions;
    expect(inspectBackup(v4)).toMatchObject({ ok: true, counts: { custom_portions: 0 } });

    const noFood = { ...backup, tables: { ...backup.tables, custom_foods: [] } };
    const inspected = inspectBackup(noFood);
    expect(inspected).toMatchObject({ ok: true, counts: { custom_portions: 1 }, ignored: { custom_portions: 1 } });

    const [row] = backup.tables.custom_portions;
    const twice = { ...backup, tables: { ...backup.tables, custom_portions: [row, { ...row, id: 99 }] } };
    expect(inspectBackup(twice)).toMatchObject({ ok: false, detail: 'custom_portions: duplicate food and name' });
    const tooHeavy = { ...backup, tables: { ...backup.tables, custom_portions: [{ ...row, grams: 5000 }] } };
    expect(inspectBackup(tooHeavy)).toMatchObject({ ok: false, detail: 'custom_portions[0].grams' });
    const noName = { ...backup, tables: { ...backup.tables, custom_portions: [{ ...row, label: '' }] } };
    expect(inspectBackup(noName)).toMatchObject({ ok: false, detail: 'custom_portions[0].label' });
    db.close();
    mockState.db = null;
  });
});
