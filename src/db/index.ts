import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { excludePrivateDataFromICloud } from '../lib/backupExclusionNative';
import { ORPHAN_CLEANUP_SQL } from './integrity';
import { runMigrations } from './migrate';
import { MIGRATIONS, SCHEMA_VERSION } from './schema';

let dbPromise: Promise<SQLiteDatabase> | null = null;

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('comefeliz.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  // Nothing else can query yet (getDb() resolves after this), but keep migrations exclusive too.
  await runMigrations(db, MIGRATIONS, (task) =>
    Platform.OS === 'web' ? db.withTransactionAsync(() => task(db)) : db.withExclusiveTransactionAsync((txn) => task(txn)),
  );
  // References left behind by older versions (the cascade didn't run on native; drafts and favorites of
  // deleted recipes and foods): they would make backups fail or point at nothing. See integrity.ts.
  await db.execAsync(ORPHAN_CLEANUP_SQL);
  // iPhone: the diary and the private photos stay out of iCloud backups (Apple's rule 5.1.3).
  excludePrivateDataFromICloud();
  return db;
}

export function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = open().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export { SCHEMA_VERSION };

/*
 * All writes go through one queue. Multi-statement writes (restore, recipes, AI results) run in an
 * exclusive transaction on native, which makes other concurrent writes fail with "database is
 * locked" instead of waiting — the queue prevents that and keeps writes from interleaving.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

export function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => undefined);
  return run;
}

/**
 * Runs `task` atomically; every query inside must use the `tx` it receives. Web has no exclusive
 * transactions (expo-sqlite), so there the write queue is what keeps other writes out.
 */
export function runInTransaction(task: (tx: SQLiteDatabase) => Promise<void>): Promise<void> {
  return withWriteLock(async () => {
    const db = await getDb();
    if (Platform.OS === 'web') {
      await db.withTransactionAsync(() => task(db));
    } else {
      await db.withExclusiveTransactionAsync((txn) => task(txn));
    }
  });
}
