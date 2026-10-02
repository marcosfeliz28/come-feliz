/// <reference types="jest" />
/*
 * Migration 7 on real SQLite (node:sqlite): intermittent fasts (improvement 11) — one running at a
 * time, their times, and backups (older backups restore without them; a file with two running fasts
 * is refused). Harness shared with micros.sqlite.test.ts.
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
import { endFast, getActiveFast, listFasts, previousFastEnd, setFastStart, startFast } from '../../db/repo';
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

const H = 3600 * 1000;

describe('migration 7: fasts', () => {
  it('a phone on version 6 gets the table and keeps its data', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 6));
    db.exec("INSERT INTO water (date, ml) VALUES ('2026-10-01', 750)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(columns(db, 'fasts')).toEqual(['id', 'started_at', 'ended_at', 'target_hours', 'created_at']);
    expect(db.prepare('SELECT ml FROM water').all()).toEqual([{ ml: 750 }]);
    db.close();
  });

  it('one fast at a time; its start can move back; ending keeps it in the history', async () => {
    const db = await phone();
    const t0 = Date.UTC(2026, 9, 1, 21, 0);
    const first = await startFast(16, t0);
    expect(await getActiveFast()).toMatchObject({ id: first, startedAt: t0, endedAt: null, targetHours: 16 });
    // A new start ends the running one.
    const second = await startFast(18, t0 + 2 * H);
    expect((await listFasts()).map((f) => [f.id, f.endedAt])).toEqual([
      [second, null],
      [first, t0 + 2 * H],
    ]);
    expect(await previousFastEnd(t0 + 2 * H)).toBe(t0 + 2 * H);
    await setFastStart(second, t0 + 3 * H);
    await endFast(second, t0 + 20 * H);
    expect(await getActiveFast()).toBeNull();
    expect((await listFasts())[0]).toMatchObject({ startedAt: t0 + 3 * H, endedAt: t0 + 20 * H, targetHours: 18 });
    db.close();
    mockState.db = null;
  });
});

describe('backups and migration 7', () => {
  it('fasts travel in backups; a version 6 backup restores none; two running fasts are refused', async () => {
    const db = await phone();
    const t0 = Date.UTC(2026, 9, 1, 21, 0);
    const id = await startFast(14, t0);
    await endFast(id, t0 + 15 * H);
    await startFast(16, t0 + 30 * H);
    const backup = (await createBackup()) as { schemaVersion: number; tables: Record<string, Record<string, unknown>[]> };
    expect(backup.tables.fasts).toHaveLength(2);

    db.exec('DELETE FROM fasts');
    await restoreBackup(backup);
    expect((await listFasts()).map((f) => f.targetHours)).toEqual([16, 14]);
    expect((await getActiveFast())?.targetHours).toBe(16);

    const v6 = { ...backup, schemaVersion: 6, tables: { ...backup.tables } };
    delete v6.tables.fasts;
    expect(inspectBackup(v6)).toMatchObject({ ok: true });
    await restoreBackup(v6);
    expect(await listFasts()).toEqual([]);

    const twoRunning = { ...backup, tables: { ...backup.tables, fasts: backup.tables.fasts.map((f) => ({ ...f, ended_at: null })) } };
    expect(inspectBackup(twoRunning)).toMatchObject({ ok: false, detail: 'fasts: more than one running' });
    const backwards = { ...backup, tables: { ...backup.tables, fasts: [{ ...backup.tables.fasts[1], ended_at: 1 }] } };
    expect(inspectBackup(backwards)).toMatchObject({ ok: false, detail: 'fasts: ended_at' });
    const odd = { ...backup, tables: { ...backup.tables, fasts: [{ ...backup.tables.fasts[0], target_hours: 30 }] } };
    expect(inspectBackup(odd)).toMatchObject({ ok: false, detail: 'fasts[0].target_hours' });
    db.close();
    mockState.db = null;
  });
});
