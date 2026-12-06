import { runInTransaction, SCHEMA_VERSION } from '../db';
import type { LogEntry } from './types';
import { PLATE_DRAFT_KV_KEY } from './plateDraft';
import { PERSONAL_ROUTINE_STORAGE_KEY_PREFIX } from './personalRoutineStorageScope';
import { BACKUP_COLUMNS, BACKUP_TABLES, checkBackupTables, RECIPE_DRAFT_KV_PREFIX, WORKOUT_SET_ADOPTIONS_KV } from './validate';

/** Tables included in a backup, in insert order (parents before children). */
const TABLES = BACKUP_TABLES;

/**
 * Settings that belong to this device/purchase and must not travel in a backup. Also what this phone
 * received or scheduled (security review, 3 October 2026): the coach's last message (a backup could
 * otherwise pin a made-up one), whether this phone sent its notifications token, and its reminders.
 */
export const DEVICE_ONLY_KV = new Set([
  'deviceId',
  'coachAccess',
  'coachUntil',
  'purchasedTier',
  'aiConsent',
  'photoAttempt',
  'lastAutoBackup',
  'linkedAccount',
  'standaloneAppUserId',
  'coachMessage',
  'coachPush',
  'chatPush',
  'remindersPlanned',
  'deviceBinding',
  // Health answers of the plan form, in progress (src/lib/intakeDraft.ts): they stay on this phone.
  'intakeDraft',
  // A challenge/plan paid in the store whose server confirmation is still pending (plan-eligibility.tsx).
  'planPurchasePending',
]);

/**
 * Owner-scoped stores need their own authenticated profile-backup contract. A device backup must
 * neither export them nor accept them from a file, and a device restore must leave local values
 * untouched. Keep this list explicit so future owner-scoped stores cannot join the global backup
 * accidentally.
 */
export const PROFILE_BACKUP_REQUIRED_KV_PREFIXES = [PERSONAL_ROUTINE_STORAGE_KEY_PREFIX] as const;

/**
 * Exact owner-scoped kv keys. The adoption record of the sets from before profiles names `workout_sets` row ids, so it
 * must stay with those rows: on this phone, out of device backups. Imported from a file it would name ids of another
 * phone or moment and «Deshacer» could put sets the person logged themselves back as unowned; wiped by a restore it
 * would lose the undo of an adoption whose rows stay local.
 */
export const PROFILE_BACKUP_REQUIRED_KV_KEYS: ReadonlySet<string> = new Set([WORKOUT_SET_ADOPTIONS_KV]);

/**
 * Tables whose rows are scoped to an authenticated profile. Device backups must not move these
 * rows: that would either expose another profile's history or give an unowned legacy row a new
 * context. They remain in SQLite, untouched, until a profile-backup contract can authenticate the
 * owner explicitly.
 */
export const PROFILE_BACKUP_REQUIRED_TABLES = new Set(['workout_sets']);

const profileBackupRequired = (key: unknown): key is string =>
  typeof key === 'string' &&
  (PROFILE_BACKUP_REQUIRED_KV_KEYS.has(key) || PROFILE_BACKUP_REQUIRED_KV_PREFIXES.some((prefix) => key.startsWith(prefix)));

/** Unsaved recipe drafts and the unsaved plate are never exported, and a restore drops them (their ids and days may not match). */
const notExported = (key: unknown) =>
  DEVICE_ONLY_KV.has(String(key)) ||
  profileBackupRequired(key) ||
  String(key).startsWith(RECIPE_DRAFT_KV_PREFIX) ||
  String(key) === PLATE_DRAFT_KV_KEY;

export type BackupFile = {
  app: 'come-feliz';
  schemaVersion: number;
  exportedAt: string;
  tables: Record<string, Record<string, unknown>[]>;
};

type Tx = Parameters<Parameters<typeof runInTransaction>[0]>[0];

async function readTables(tx: Tx): Promise<BackupFile['tables']> {
  const tables: BackupFile['tables'] = {};
  for (const table of TABLES) {
    if (PROFILE_BACKUP_REQUIRED_TABLES.has(table)) {
      tables[table] = [];
      continue;
    }
    let rows = await tx.getAllAsync<Record<string, unknown>>(`SELECT * FROM ${table}`);
    if (table === 'kv') rows = rows.filter((r) => !notExported(r.key));
    tables[table] = rows;
  }
  // Only the cached foods that are favourites: the rest the app downloads again (A6, 5 October 2026).
  tables.food_cache = await tx.getAllAsync<Record<string, unknown>>(
    'SELECT food_key, data, updated_at FROM food_cache WHERE food_key IN (SELECT food_key FROM favorites)',
  );
  return tables;
}

const asBackup = (tables: BackupFile['tables']): BackupFile => ({
  app: 'come-feliz',
  schemaVersion: SCHEMA_VERSION,
  exportedAt: new Date().toISOString(),
  tables,
});

/** Reads every table inside one transaction so the backup is a consistent snapshot. */
export async function createBackup(): Promise<BackupFile> {
  let tables: BackupFile['tables'] = {};
  await runInTransaction(async (tx) => {
    tables = await readTables(tx);
  });
  return asBackup(tables);
}

/** Quick shape check (is this a Come Feliz backup at all?). Full validation: `inspectBackup`. */
export function isBackupFile(data: unknown): data is BackupFile {
  if (!data || typeof data !== 'object') return false;
  const d = data as Partial<BackupFile>;
  return d.app === 'come-feliz' && typeof d.schemaVersion === 'number' && !!d.tables && typeof d.tables === 'object';
}

export type BackupInspection =
  | { ok: true; backup: BackupFile; counts: Record<string, number>; ignored: Record<string, number> }
  | { ok: false; reason: 'not_backup' | 'too_new' | 'invalid'; detail?: string };

/** Validates a parsed backup completely without touching the database. */
export function inspectBackup(data: unknown): BackupInspection {
  if (!isBackupFile(data)) return { ok: false, reason: 'not_backup' };
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1)
    return { ok: false, reason: 'invalid', detail: 'schemaVersion' };
  if (data.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'too_new' };
  const rawTables = data.tables as Record<string, unknown>;
  const rawKv = rawTables.kv;
  const profileScopedTableRows = Object.fromEntries(
    [...PROFILE_BACKUP_REQUIRED_TABLES].map((table) => [table, Array.isArray(rawTables[table]) ? rawTables[table].length : 0]),
  );
  const profileScopedRows = Array.isArray(rawKv)
    ? rawKv.filter((row) => !!row && typeof row === 'object' && profileBackupRequired((row as { key?: unknown }).key))
    : [];
  // These rows intentionally do not enter the general KV validator: without a profile-backup
  // contract, even a well-formed owner payload is not authority to import it.
  const tablesWithoutProfileKv =
    profileScopedRows.length > 0
      ? { ...rawTables, kv: (rawKv as unknown[]).filter((row) => !profileScopedRows.includes(row)) }
      : rawTables;
  const tablesForDeviceBackup = { ...tablesWithoutProfileKv };
  for (const table of PROFILE_BACKUP_REQUIRED_TABLES) {
    if (Array.isArray(tablesForDeviceBackup[table])) tablesForDeviceBackup[table] = [];
  }
  const check = checkBackupTables(tablesForDeviceBackup, data.schemaVersion);
  if (!check.ok) return { ok: false, reason: 'invalid', detail: check.reason };
  const tables: BackupFile['tables'] = { ...check.rows, food_cache: check.favoriteFoods };
  const ignored = { ...check.ignored };
  if (profileScopedRows.length > 0) ignored.profile_scoped_kv = profileScopedRows.length;
  const ignoredProfileRows = Object.values(profileScopedTableRows).reduce((sum, count) => sum + count, 0);
  if (ignoredProfileRows > 0) ignored.profile_scoped_tables = ignoredProfileRows;
  return { ok: true, backup: { ...data, tables }, counts: check.counts, ignored };
}

/**
 * Replaces all local data with a validated backup, atomically: if anything fails, including the
 * final check of row counts and references, the transaction rolls back and the current data stays
 * untouched.
 */
export async function restoreBackup(data: unknown): Promise<void> {
  const inspection = inspectBackup(data);
  if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
  await runInTransaction((tx) => replaceAll(tx, inspection.backup.tables));
}

async function replaceAll(tx: Tx, tables: BackupFile['tables']): Promise<void> {
  {
    for (const table of [...TABLES].reverse()) {
      if (PROFILE_BACKUP_REQUIRED_TABLES.has(table)) continue;
      if (table === 'kv') {
        const keep = [...DEVICE_ONLY_KV, ...PROFILE_BACKUP_REQUIRED_KV_KEYS];
        const preserveOwnerScoped = PROFILE_BACKUP_REQUIRED_KV_PREFIXES.map(() => 'substr(key, 1, ?) = ?').join(' OR ');
        const prefixParams = PROFILE_BACKUP_REQUIRED_KV_PREFIXES.flatMap((prefix) => [prefix.length, prefix]);
        await tx.runAsync(
          `DELETE FROM kv WHERE key NOT IN (${keep.map(() => '?').join(',')}) AND NOT (${preserveOwnerScoped})`,
          ...keep,
          ...prefixParams,
        );
      } else {
        await tx.runAsync(`DELETE FROM ${table}`);
      }
    }
    for (const table of TABLES) {
      if (PROFILE_BACKUP_REQUIRED_TABLES.has(table)) continue;
      // Column names come from our own schema, never from the file. Plain INSERT: after the
      // deletes above, any conflict means the file is inconsistent, and it aborts the restore.
      const columns = BACKUP_COLUMNS[table];
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of tables[table] ?? []) {
        if (table === 'kv' && notExported(row.key)) continue;
        await tx.runAsync(sql, ...columns.map((c) => row[c] as string | number | null));
      }
    }
    // Before committing: every row landed and no reference is broken.
    for (const table of TABLES) {
      if (table === 'kv' || PROFILE_BACKUP_REQUIRED_TABLES.has(table)) continue;
      const row = await tx.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
      if (row?.n !== (tables[table]?.length ?? 0)) throw new Error(`restore_check:${table}`);
    }
    const broken = await tx.getAllAsync('PRAGMA foreign_key_check');
    if (broken.length > 0) throw new Error('restore_check:foreign_keys');
    // The favourite foods only the cache holds (already checked by inspectBackup). A copy this phone
    // already has stays: it may be newer.
    for (const row of tables.food_cache ?? []) {
      await tx.runAsync(
        'INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(food_key) DO NOTHING',
        row.food_key as string,
        row.data as string,
        row.updated_at as number,
      );
    }
  }
}

/**
 * Restore from a file, keeping a copy of the current data so it can be undone. The copy is read in
 * the same transaction as the restore (no other write can slip in between) and given to `keepCopy`
 * before anything is replaced; if `keepCopy` fails, nothing is replaced. `keepCopy` runs inside the
 * transaction, so it must not use the database. The copy is kept only if it could itself be restored
 * (data left inconsistent by an older version is not): `undoAvailable` says whether there is one.
 *
 * `keepCopy` only stages the copy: the copy that was there stays until the restore is committed. Then `finish(true)`
 * makes the staged copy the real one; if the restore fails, `finish(false)` drops it. A failure of `finish(true)`
 * does not undo the restore (it already happened): it is reported as `copyError` with no undo available.
 */
export async function restoreBackupKeepingCopy(
  data: unknown,
  keepCopy: (json: string) => void | Promise<void>,
  finish?: (committed: boolean) => void | Promise<void>,
): Promise<{ undoAvailable: boolean; copyError: boolean }> {
  const inspection = inspectBackup(data);
  if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
  let undoAvailable = false;
  let staged = false;
  try {
    await runInTransaction(async (tx) => {
      const current = asBackup(await readTables(tx));
      if (inspectBackup(current).ok) {
        staged = true;
        await keepCopy(JSON.stringify(current));
        undoAvailable = true;
      }
      await replaceAll(tx, inspection.backup.tables);
    });
  } catch (e) {
    if (staged) {
      try {
        await finish?.(false);
      } catch {
        // A leftover staging file is overwritten by the next restore.
      }
    }
    throw e;
  }
  if (!undoAvailable) return { undoAvailable: false, copyError: false };
  try {
    await finish?.(true);
  } catch (e) {
    console.warn('Undo copy could not be finalised', e);
    return { undoAvailable: false, copyError: true };
  }
  return { undoAvailable: true, copyError: false };
}

/** Text a spreadsheet would run as a formula: it starts with =, +, -, @, a tab or a carriage return. */
const FORMULA_START = /^[=+\-@\t\r]/;

const csvCell = (v: string | number | null | undefined) => {
  let s = v === null || v === undefined ? '' : String(v);
  // Food names can come from Open Food Facts, the AI or a backup: a leading ' keeps Excel and Google
  // Sheets from running one as a formula when the coach opens the file (security review, 3 October 2026).
  // Numbers are written as they are.
  if (typeof v === 'string' && FORMULA_START.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function entriesToCsv(
  entries: LogEntry[],
  headers: string[],
  mealLabel: (m: LogEntry['meal']) => string,
): string {
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const lines = [headers.map(csvCell).join(',')];
  for (const e of entries) {
    lines.push(
      [
        e.date,
        mealLabel(e.meal),
        e.name,
        e.brand ?? '',
        e.quantity,
        e.servingLabel,
        r1(e.grams),
        Math.round(e.kcal),
        r1(e.protein),
        r1(e.carbs),
        r1(e.fat),
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return lines.join('\n');
}
