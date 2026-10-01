import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { MIGRATIONS, SCHEMA_VERSION } from './schema';

let dbPromise: Promise<SQLiteDatabase> | null = null;

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('comefeliz.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    const next = version + 1;
    const migrate = async (tx: SQLiteDatabase) => {
      await tx.execAsync(sql);
      await tx.execAsync(`PRAGMA user_version = ${next}`);
    };
    // Nothing else can query yet (getDb() resolves after this), but keep migrations exclusive too.
    if (Platform.OS === 'web') await db.withTransactionAsync(() => migrate(db));
    else await db.withExclusiveTransactionAsync(migrate);
    version = next;
  }
  // Ingredients left behind by recipes deleted before deleteRecipe removed them explicitly (the
  // cascade didn't run on native); they would make every backup of this phone fail validation.
  await db.runAsync('DELETE FROM recipe_items WHERE recipe_id NOT IN (SELECT id FROM recipes)');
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
