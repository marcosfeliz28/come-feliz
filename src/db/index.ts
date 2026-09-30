import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

/**
 * All user data lives in this on-device SQLite database. Migrations run in order and
 * `PRAGMA user_version` records the last one applied — append new migrations, never edit old ones.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);

  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL,
    food_key TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    grams REAL NOT NULL,
    serving_label TEXT NOT NULL,
    quantity REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
  CREATE INDEX IF NOT EXISTS idx_entries_food ON entries(food_key, created_at);

  CREATE TABLE IF NOT EXISTS custom_foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT,
    barcode TEXT,
    serving_label TEXT NOT NULL,
    serving_grams REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_custom_barcode ON custom_foods(barcode);

  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    servings REAL NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recipe_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    food_key TEXT NOT NULL,
    name TEXT NOT NULL,
    grams REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_recipe_items ON recipe_items(recipe_id);

  CREATE TABLE IF NOT EXISTS favorites (food_key TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL);

  CREATE TABLE IF NOT EXISTS food_cache (food_key TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);

  CREATE TABLE IF NOT EXISTS water (date TEXT PRIMARY KEY NOT NULL, ml REAL NOT NULL);

  CREATE TABLE IF NOT EXISTS weights (date TEXT PRIMARY KEY NOT NULL, kg REAL NOT NULL, created_at INTEGER NOT NULL);
  `,
];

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

export const SCHEMA_VERSION = MIGRATIONS.length;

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
