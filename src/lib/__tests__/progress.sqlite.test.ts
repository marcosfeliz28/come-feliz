/// <reference types="jest" />
/*
 * Phase 6d on real SQLite (node:sqlite): body measurements (improvement 5), migration 4 from a phone
 * on version 3, backups with and without measurements, and progress photo rows staying out of
 * backups and restores.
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
import { runMigrations } from '../../db/migrate';
import {
  deleteMeasurementsOfDay,
  insertProgressPhoto,
  listMeasurements,
  listProgressPhotoRows,
  setMeasurements,
} from '../../db/repo';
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

describe('migration 4 on a phone at version 3', () => {
  it('adds measurements and progress photos and keeps the data', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 3));
    db.exec("INSERT INTO day_status VALUES ('2026-10-01', 1, 1)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(columns(db, 'measurements')).toEqual(['id', 'date', 'kind', 'cm', 'created_at']);
    expect(columns(db, 'progress_photos')).toEqual(['id', 'date', 'file', 'created_at']);
    expect(db.prepare('SELECT date FROM day_status').all()).toEqual([{ date: '2026-10-01' }]);
    db.close();
  });
});

describe('body measurements (improvement 5)', () => {
  it('one per kind and day: saving again replaces that day’s value; deleting a day removes only it', async () => {
    const db = await phone();
    await setMeasurements('2026-09-01', { waist: 90, hip: 104 });
    await setMeasurements('2026-10-01', { waist: 86 });
    await setMeasurements('2026-10-01', { waist: 85.5, arm: 33 });
    expect(await listMeasurements()).toEqual([
      { date: '2026-09-01', kind: 'hip', cm: 104 },
      { date: '2026-09-01', kind: 'waist', cm: 90 },
      { date: '2026-10-01', kind: 'arm', cm: 33 },
      { date: '2026-10-01', kind: 'waist', cm: 85.5 },
    ]);
    await deleteMeasurementsOfDay('2026-09-01');
    expect((await listMeasurements()).map((r) => r.date)).toEqual(['2026-10-01', '2026-10-01']);
    db.close();
    mockState.db = null;
  });
});

describe('backups and progress', () => {
  it('measurements travel in backups; progress photo rows don’t, and a restore leaves them alone', async () => {
    const db = await phone();
    await setMeasurements('2026-10-01', { waist: 85 });
    await insertProgressPhoto('2026-10-01', '2026-10-01-1.jpg');
    const backup = (await createBackup()) as { tables: Record<string, unknown[]> };
    expect(backup.tables.measurements).toHaveLength(1);
    expect(backup.tables.progress_photos).toBeUndefined();
    db.exec('DELETE FROM measurements');
    await restoreBackup(backup);
    expect(await listMeasurements()).toEqual([{ date: '2026-10-01', kind: 'waist', cm: 85 }]);
    expect((await listProgressPhotoRows()).map((r) => r.file)).toEqual(['2026-10-01-1.jpg']);
    db.close();
    mockState.db = null;
  });

  it('a version 3 backup (no measurements) restores them empty; bad values or two of a kind on one day are refused', async () => {
    const db = await phone();
    await setMeasurements('2026-10-01', { waist: 85 });
    const backup = (await createBackup()) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    const v3 = { ...backup, schemaVersion: 3, tables: { ...backup.tables } };
    delete v3.tables.measurements;
    expect(inspectBackup(v3)).toMatchObject({ ok: true, counts: { measurements: 0 } });

    const row = backup.tables.measurements[0];
    const twice = { ...backup, tables: { ...backup.tables, measurements: [row, { ...row, id: 99 }] } };
    expect(inspectBackup(twice)).toMatchObject({ ok: false, detail: 'measurements: duplicate date and kind' });
    const tooBig = { ...backup, tables: { ...backup.tables, measurements: [{ ...row, cm: 900 }] } };
    expect(inspectBackup(tooBig)).toMatchObject({ ok: false, detail: 'measurements[0].cm' });
    const unknownKind = { ...backup, tables: { ...backup.tables, measurements: [{ ...row, kind: 'nose' }] } };
    expect(inspectBackup(unknownKind)).toMatchObject({ ok: false, detail: 'measurements[0].kind' });
    db.close();
    mockState.db = null;
  });
});
