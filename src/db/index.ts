import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { excludePrivateDataFromICloud } from '../lib/backupExclusionNative';
import { ORPHAN_CLEANUP_SQL } from './integrity';
import { runMigrations } from './migrate';
import { MIGRATIONS, SCHEMA_VERSION } from './schema';

let dbPromise: Promise<SQLiteDatabase> | null = null;
/** The raw connection behind `dbPromise`, so only a failure on THAT connection drops it. */
let current: SQLiteDatabase | null = null;

/*
 * QA 52 item 4 (c19: «Algo salió mal / Reintentar» at startup, force-stop and quick reopen, cold open from a link):
 * a pending prepareAsync failed with ERR_USING_RELEASED_SHARED_OBJECT, and the rejected startup read left the app on the
 * error screen. The native module hands back its cached connection for the same file (it exists for fast refresh) bound to
 * a new JS object, so a connection released on the native side could stay in `dbPromise` for good. Defences:
 *  - one connection promise per JS runtime, never closed (no close on unmount or fast refresh);
 *  - on the phone, `useNewConnection`: this runtime never adopts a cached native connection opened by another one;
 *  - on that exact error the dead connection is dropped, every caller shares ONE reopen, and a single statement
 *    (exec/run/getFirst/getAll/prepare) is retried once: the native side rejects before it runs anything. A transaction
 *    is not retried (part of it may have run); the next call gets the fresh connection.
 */
export const RELEASED_SHARED_OBJECT = 'ERR_USING_RELEASED_SHARED_OBJECT';

export function isReleasedSharedObjectError(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  if (e?.code === RELEASED_SHARED_OBJECT) return true;
  return typeof e?.message === 'string' && (e.message.includes(RELEASED_SHARED_OBJECT) || /shared object that was already released/i.test(e.message));
}

const RETRY_ONCE = new Set<PropertyKey>(['execAsync', 'runAsync', 'getFirstAsync', 'getAllAsync', 'prepareAsync']);
const DROP_ONLY = new Set<PropertyKey>(['withTransactionAsync', 'withExclusiveTransactionAsync']);

function dropConnection(db: SQLiteDatabase): void {
  if (current === db) {
    current = null;
    dbPromise = null;
  }
}

/** The connection as the app sees it: a released one is dropped on first sight and single statements retried once. */
function guard(db: SQLiteDatabase): SQLiteDatabase {
  return new Proxy(db, {
    get(target, prop) {
      const value = Reflect.get(target, prop, target) as unknown;
      if (typeof value !== 'function') return value;
      const fn = value as (...args: unknown[]) => unknown;
      if (RETRY_ONCE.has(prop)) {
        return async (...args: unknown[]) => {
          try {
            return await fn.apply(target, args);
          } catch (error) {
            if (!isReleasedSharedObjectError(error)) throw error;
            dropConnection(target);
            await getDb();
            // The retry goes to the fresh RAW connection: if it fails again, the error reaches the caller (no loop).
            const fresh = current as unknown as Record<PropertyKey, (...a: unknown[]) => unknown> | null;
            const method = fresh?.[prop as string];
            if (!fresh || !method) throw error;
            return await method.apply(fresh, args);
          }
        };
      }
      if (DROP_ONLY.has(prop)) {
        return async (...args: unknown[]) => {
          try {
            return await fn.apply(target, args);
          } catch (error) {
            if (isReleasedSharedObjectError(error)) dropConnection(target);
            throw error;
          }
        };
      }
      return fn.bind(target);
    },
  });
}

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('comefeliz.db', Platform.OS === 'web' ? undefined : { useNewConnection: true });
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

/** Opens once more if the first attempt met a released connection (migrations are idempotent and transactional). */
async function openGuarded(): Promise<SQLiteDatabase> {
  let db: SQLiteDatabase;
  try {
    db = await open();
  } catch (error) {
    if (!isReleasedSharedObjectError(error)) throw error;
    db = await open();
  }
  current = db;
  return guard(db);
}

export function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    const opening = openGuarded().catch((error) => {
      if (dbPromise === opening) dbPromise = null;
      throw error;
    });
    dbPromise = opening;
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
