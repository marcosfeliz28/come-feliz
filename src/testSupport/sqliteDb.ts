/*
 * Test-only harness: the app's `src/db` module backed by a real SQLite database (node:sqlite) so screen tests
 * can run the real repo functions (src/db/repo.ts) and the real migrations. Use it from a test as
 *
 *   jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
 *
 * and call `openTestDb()` / `closeTestDb()` in beforeEach / afterEach.
 */
import { runMigrations } from '../db/migrate';
import { MIGRATIONS, SCHEMA_VERSION } from '../db/schema';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => RawDb };
/* eslint-enable @typescript-eslint/no-require-imports */

type RawDb = {
  exec: (sql: string) => void;
  close: () => void;
  prepare: (sql: string) => {
    run: (...p: unknown[]) => { lastInsertRowid: number | bigint; changes: number | bigint };
    all: (...p: unknown[]) => Record<string, unknown>[];
    get: (...p: unknown[]) => Record<string, unknown> | undefined;
  };
};

const state: { db: RawDb | null; forceNextEntryDeleteNoChanges: boolean } = {
  db: null,
  forceNextEntryDeleteNoChanges: false,
};

/** The expo-sqlite methods the app uses, on a node:sqlite connection. */
function asTx(db: RawDb) {
  return {
    runAsync: async (sql: string, ...params: unknown[]) => {
      if (state.forceNextEntryDeleteNoChanges && /^DELETE FROM entries WHERE id = \?$/.test(sql)) {
        state.forceNextEntryDeleteNoChanges = false;
        return { lastInsertRowId: 0, changes: 0 };
      }
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, ...params: unknown[]) => db.prepare(sql).all(...params) as T[],
    getFirstAsync: async <T,>(sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) ?? null) as T | null,
    execAsync: async (sql: string) => db.exec(sql),
  };
}
type Tx = ReturnType<typeof asTx>;

async function inTransaction(db: RawDb, task: (tx: Tx) => Promise<void>) {
  db.exec('BEGIN IMMEDIATE');
  try {
    await task(asTx(db));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

/** A fresh in-memory phone at the latest schema. */
export async function openTestDb(): Promise<void> {
  state.forceNextEntryDeleteNoChanges = false;
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
  await runMigrations(asTx(db), MIGRATIONS, (task) => inTransaction(db, task));
  state.db = db;
}

export function closeTestDb(): void {
  state.db?.close();
  state.db = null;
  state.forceNextEntryDeleteNoChanges = false;
}

/** Simulates the native symptom where DELETE resolves but reports that no row changed. */
export function forceNextEntryDeleteNoChanges(): void {
  state.forceNextEntryDeleteNoChanges = true;
}

/** The replacement for `src/db/index.ts`. */
export function dbModule() {
  return {
    SCHEMA_VERSION,
    getDb: async () => asTx(state.db!),
    withWriteLock: <T,>(task: () => Promise<T>) => task(),
    runInTransaction: (task: (tx: Tx) => Promise<void>) => inTransaction(state.db!, task),
  };
}
