import { getDb, runInTransaction, SCHEMA_VERSION } from '../db';
import type { LogEntry } from './types';
import { PLATE_DRAFT_KV_KEY } from './plateDraft';
import { PERSONAL_ROUTINE_STORAGE_KEY_PREFIX } from './personalRoutineStorageScope';
import {
  LEGACY_ROUTINE_ADOPTIONS_KV,
  LEGACY_ROUTINES_KV,
  legacyRoutinesFromBackup,
  legacyRoutinesFromBackupCounted,
  planLegacyRoutineMerge,
  routineFingerprint,
} from './legacyRoutines';
import type { Routine } from './routines';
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
  // Active store entitlements of this phone's purchases (src/store/app.ts); restored from the store, never from a backup.
  'toolEntitlements',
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
  // The weekly check-in reminder of this phone and the week last sent (point 60, checkinReminderSource.ts).
  'checkinReminder',
  'checkinSent',
  // The last tap on a challenge's daily tip already opened at startup (retoTipTaps.ts).
  'retoTipTapHandled',
  // Health answers of the plan form, in progress (src/lib/intakeDraft.ts): they stay on this device. On the phone they
  // now live in the secure storage (src/lib/intakeDraftSecure.ts); the key stays here for the web and for a copy an
  // older version left in kv until it is moved.
  'intakeDraft',
  // The weekly check-in in progress (src/lib/checkinDraft.ts, L2-04): on the web only; the phone keeps it in the secure storage.
  'checkinDraft',
  // The routine being done and its rest between sets (src/lib/restTimer.ts, L2-05): this phone's moment, never a backup's.
  'routineRun',
  // The personalized plan that fixes the macros now (src/lib/personalizedMacros.ts, 20-dic): what this phone was told, never a backup's.
  'macroPlan',
  // The day this phone last prepared a device backup (src/lib/newPhone.ts, L2-22): about this phone, never restored.
  'lastBackupShared',
  // «No volver a recordarlo» of the backup note in Ajustes (src/lib/newPhone.ts, L3-43): goes with the date above.
  'backupReminderOff',
  // A challenge/plan paid in the store whose server confirmation is still pending (plan-eligibility.tsx).
  'planPurchasePending',
  // The plans whose «5 days left» notice already went off (planNoticeSource.ts, L3-21): about this phone's notices.
  'planEndNoticeDone',
  // «Avísame el lunes» asked for when the week's plan slots were full (planNoticeSource.ts, L3-22).
  'planCapacityNotice',
]);

/**
 * Each profile's own routines (`personalRoutines:v1:<id>`). A device backup carries them so they are protected, but a
 * file is no proof of a profile: on import their routines go to the old list (kv `routines`, «Rutinas anteriores»),
 * never into a profile's store, and a restore leaves every local store as it is.
 */
export const PERSONAL_ROUTINE_KV_PREFIXES = [PERSONAL_ROUTINE_STORAGE_KEY_PREFIX] as const;

/**
 * Exact kv keys that stay on this phone. The adoption records of the old sets and routines name this phone's row ids
 * and routine copies: imported from a file they would name ids of another phone or moment and «Deshacer» could take
 * back something the person made themselves; wiped by a restore they would lose the undo of an adoption whose rows and
 * copies stay local. Neither exported, imported, nor touched by a restore.
 */
export const PROFILE_BACKUP_REQUIRED_KV_KEYS: ReadonlySet<string> = new Set([WORKOUT_SET_ADOPTIONS_KV, LEGACY_ROUTINE_ADOPTIONS_KV]);

/**
 * Tables merged instead of replaced. `workout_sets` travels in device backups (all rows, with their owner column) so
 * the workout history is protected, but a file is no proof of a profile: a restore inserts every set of the file as
 * unowned («Series anteriores», to add explicitly in «Mis récords»), skips sets this phone already has (same date,
 * exercise, set number, kg, reps, seconds and creation time, whoever owns them) and never deletes or changes a local set.
 */
export const MERGED_UNOWNED_TABLES: ReadonlySet<string> = new Set(['workout_sets']);

const isPersonalRoutineKey = (key: unknown): key is string =>
  typeof key === 'string' && PERSONAL_ROUTINE_KV_PREFIXES.some((prefix) => key.startsWith(prefix));

/**
 * Unsaved recipe drafts and the unsaved plate are never exported. A restore keeps the ones not tied to a row id of the
 * replaced tables (UNSAVED_KEPT_BY_RESTORE) and drops the rest (their ids may name other rows afterwards).
 */
const notExported = (key: unknown) =>
  DEVICE_ONLY_KV.has(String(key)) ||
  PROFILE_BACKUP_REQUIRED_KV_KEYS.has(String(key)) ||
  String(key).startsWith(RECIPE_DRAFT_KV_PREFIX) ||
  String(key) === PLATE_DRAFT_KV_KEY;

/**
 * Unsaved work a restore may keep on this phone: the draft of a new recipe and the unsaved plate. Each is kept only when
 * none of its items points at a custom food or recipe by id (`custom:<id>`, `recipe:<id>`): those ids are replaced by
 * the file's and could name another food afterwards. A draft of an existing recipe («recipeDraft:<id>») is always
 * dropped for the same reason.
 */
const UNSAVED_KEPT_BY_RESTORE = [`${RECIPE_DRAFT_KV_PREFIX}new`, PLATE_DRAFT_KV_KEY];
const LOCAL_ROW_KEY = /"(?:custom|recipe):\d+"/;

async function unsavedWorkToKeep(tx: Tx): Promise<string[]> {
  const rows = await tx.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM kv WHERE key IN (${UNSAVED_KEPT_BY_RESTORE.map(() => '?').join(', ')})`,
    ...UNSAVED_KEPT_BY_RESTORE,
  );
  return rows.filter((row) => !LOCAL_ROW_KEY.test(row.value)).map((row) => row.key);
}

/** Kv rows of a file a restore never writes as they are: the old routines and personal stores are merged instead. */
const notRestoredAsIs = (key: unknown) => notExported(key) || isPersonalRoutineKey(key) || key === LEGACY_ROUTINES_KV;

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
  | {
      ok: true;
      backup: BackupFile;
      /** Rows per table; also `routines`: the routines the file brings for «Rutinas anteriores». */
      counts: Record<string, number>;
      ignored: Record<string, number>;
      /** The file's old routines and personal routines, merged into the old list by a restore. */
      legacyRoutines: Routine[];
    }
  | { ok: false; reason: 'not_backup' | 'too_new' | 'invalid'; detail?: string };

const parseJson = (value: unknown): unknown => {
  try {
    return typeof value === 'string' ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

/** Validates a parsed backup completely without touching the database. */
export function inspectBackup(data: unknown): BackupInspection {
  if (!isBackupFile(data)) return { ok: false, reason: 'not_backup' };
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1)
    return { ok: false, reason: 'invalid', detail: 'schemaVersion' };
  if (data.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'too_new' };
  const rawTables = data.tables as Record<string, unknown>;
  const rawKv = rawTables.kv;
  const isRow = (row: unknown): row is { key?: unknown; value?: unknown } => !!row && typeof row === 'object';
  // Adoption records of another phone or moment are never taken; personal stores are read only for their routines.
  // Neither enters the general KV validator: a file is no authority over them.
  const recordRows = Array.isArray(rawKv) ? rawKv.filter((row) => isRow(row) && PROFILE_BACKUP_REQUIRED_KV_KEYS.has(String(row.key))) : [];
  const personalRows = Array.isArray(rawKv) ? rawKv.filter((row) => isRow(row) && isPersonalRoutineKey(row.key)) : [];
  const tablesForCheck =
    recordRows.length + personalRows.length > 0
      ? { ...rawTables, kv: (rawKv as unknown[]).filter((row) => !recordRows.includes(row) && !personalRows.includes(row)) }
      : rawTables;
  const check = checkBackupTables(tablesForCheck, data.schemaVersion, (key) => notExported(key) || isPersonalRoutineKey(key));
  if (!check.ok) return { ok: false, reason: 'invalid', detail: check.reason };
  const legacyRow = check.rows.kv.find((row) => row.key === LEGACY_ROUTINES_KV);
  const envelopes = personalRows.map((row) => parseJson((row as { value?: unknown }).value));
  const fromFile = legacyRoutinesFromBackupCounted(legacyRow ? parseJson(legacyRow.value) : null, envelopes);
  const legacyRoutines = fromFile.routines;
  // The checked backup carries the routines it brings as one old list (no personal store), so inspecting it again
  // (restoreBackupKeepingCopy does) gives the same result.
  const kv = check.rows.kv.filter((row) => row.key !== LEGACY_ROUTINES_KV);
  if (legacyRoutines.length > 0) kv.push({ key: LEGACY_ROUTINES_KV, value: JSON.stringify(legacyRoutines) });
  const tables: BackupFile['tables'] = { ...check.rows, kv, food_cache: check.favoriteFoods };
  const ignored = { ...check.ignored };
  const unreadable = recordRows.length + envelopes.filter((e) => e === null).length;
  if (unreadable > 0) ignored.profile_scoped_kv = unreadable;
  // Routines past the old list's limit (LEGACY_ROUTINES_MAX): never taken silently, the confirmation says how many.
  if (fromFile.overLimit > 0) ignored.routines_over_limit = fromFile.overLimit;
  return {
    ok: true,
    backup: { ...data, tables },
    counts: { ...check.counts, routines: legacyRoutines.length },
    ignored,
    legacyRoutines,
  };
}

/**
 * Replaces all local data with a validated backup, atomically: if anything fails, including the
 * final check of row counts and references, the transaction rolls back and the current data stays
 * untouched.
 */
export async function restoreBackup(data: unknown): Promise<void> {
  const inspection = inspectBackup(data);
  if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
  await runInTransaction((tx) => replaceAll(tx, inspection.backup.tables, inspection.legacyRoutines));
}

/** Inserts the file's sets as unowned, skipping those this phone already has (any owner). Never deletes or updates. */
async function mergeUnownedSets(tx: Tx, rows: readonly Record<string, unknown>[]): Promise<void> {
  const key = ['date', 'exercise', 'set_no', 'kg', 'reps', 'seconds', 'created_at'] as const;
  const where = key.map((column) => `${column} IS ?`).join(' AND ');
  for (const row of rows) {
    const values = key.map((column) => row[column] as string | number | null);
    if (await tx.getFirstAsync(`SELECT 1 AS found FROM workout_sets WHERE ${where} LIMIT 1`, ...values)) continue;
    // No id (this phone gives its own) and no owner, whatever the file says: a file is no proof of a profile.
    await tx.runAsync(
      `INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at)
       VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ...(['date', 'exercise', 'set_no', 'kg', 'reps', 'seconds', 'source', 'created_at'] as const).map(
        (column) => row[column] as string | number | null,
      ),
    );
  }
}

/**
 * Adds the file's routines to the old list (kv `routines`) after the ones already there; never removes one. A routine
 * that one of this phone's profiles already has (any personal store) is not added: restoring this phone's own backup
 * leaves the old list as it was.
 */
async function legacyRoutineMergePlan(reader: Pick<Tx, 'getAllAsync' | 'getFirstAsync'>, incoming: readonly Routine[]) {
  if (incoming.length === 0) return { merged: null, added: 0, notKept: 0 };
  const stores = await reader.getAllAsync<{ value: string }>(
    `SELECT value FROM kv WHERE ${PERSONAL_ROUTINE_KV_PREFIXES.map(() => 'substr(key, 1, ?) = ?').join(' OR ')}`,
    ...PERSONAL_ROUTINE_KV_PREFIXES.flatMap((prefix) => [prefix.length, prefix]),
  );
  const known = new Set(legacyRoutinesFromBackup(null, stores.map((store) => parseJson(store.value))).map(routineFingerprint));
  const row = await reader.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', LEGACY_ROUTINES_KV);
  // A stored value that cannot be read is left exactly as it is (then nothing new can be kept, and that is said).
  const local: unknown = row ? (parseJson(row.value) ?? { unreadable: true }) : null;
  return planLegacyRoutineMerge(local, incoming, undefined, known);
}

/**
 * What a restore of `inspection` would do to «Rutinas de antes» right now, read-only: how many of the file's routines
 * would be added (new to this phone) and how many could not be kept (past LEGACY_ROUTINES_MAX, in the file or after
 * merging). The confirmation shows these real counts.
 */
export async function previewLegacyRoutineRestore(
  inspection: Extract<BackupInspection, { ok: true }>,
): Promise<{ added: number; notKept: number }> {
  const db = await getDb();
  const plan = await legacyRoutineMergePlan(db, inspection.legacyRoutines);
  return { added: plan.added, notKept: plan.notKept + (inspection.ignored.routines_over_limit ?? 0) };
}

async function mergeLegacyRoutines(tx: Tx, incoming: readonly Routine[]): Promise<void> {
  const { merged } = await legacyRoutineMergePlan(tx, incoming);
  if (!merged) return;
  await tx.runAsync(
    'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    LEGACY_ROUTINES_KV,
    JSON.stringify(merged),
  );
}

async function replaceAll(tx: Tx, tables: BackupFile['tables'], legacyRoutines: readonly Routine[]): Promise<void> {
  {
    for (const table of [...TABLES].reverse()) {
      if (MERGED_UNOWNED_TABLES.has(table)) continue;
      if (table === 'kv') {
        // Kept: this device's settings, the adoption records, the old routines (merged below) and every personal store.
        const keep = [...DEVICE_ONLY_KV, ...PROFILE_BACKUP_REQUIRED_KV_KEYS, LEGACY_ROUTINES_KV, ...(await unsavedWorkToKeep(tx))];
        const preserveOwnerScoped = PERSONAL_ROUTINE_KV_PREFIXES.map(() => 'substr(key, 1, ?) = ?').join(' OR ');
        const prefixParams = PERSONAL_ROUTINE_KV_PREFIXES.flatMap((prefix) => [prefix.length, prefix]);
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
      if (MERGED_UNOWNED_TABLES.has(table)) continue;
      // Column names come from our own schema, never from the file. Plain INSERT: after the
      // deletes above, any conflict means the file is inconsistent, and it aborts the restore.
      const columns = BACKUP_COLUMNS[table];
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of tables[table] ?? []) {
        if (table === 'kv' && notRestoredAsIs(row.key)) continue;
        await tx.runAsync(sql, ...columns.map((c) => row[c] as string | number | null));
      }
    }
    // Before committing: every row landed and no reference is broken.
    for (const table of TABLES) {
      if (table === 'kv' || MERGED_UNOWNED_TABLES.has(table)) continue;
      const row = await tx.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
      if (row?.n !== (tables[table]?.length ?? 0)) throw new Error(`restore_check:${table}`);
    }
    const broken = await tx.getAllAsync('PRAGMA foreign_key_check');
    if (broken.length > 0) throw new Error('restore_check:foreign_keys');
    await mergeUnownedSets(tx, tables.workout_sets ?? []);
    await mergeLegacyRoutines(tx, legacyRoutines);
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

/** A restore refused because the current data could not be copied first (it would not be undoable). */
export const RESTORE_NO_SAFETY_COPY = 'restore_no_safety_copy';

/** Whether the current data can be kept as a safety copy that «Deshacer la restauración» could restore. */
export async function canKeepSafetyCopy(): Promise<boolean> {
  try {
    return inspectBackup(await createBackup()).ok;
  } catch {
    return false;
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
 *
 * With `requireCopy` (the app's restore, rule «preservar respaldos»), a restore whose safety copy cannot be made is
 * refused before anything is written (RESTORE_NO_SAFETY_COPY), and the data stays exactly as it was.
 */
export async function restoreBackupKeepingCopy(
  data: unknown,
  keepCopy: (json: string) => void | Promise<void>,
  finish?: (committed: boolean) => void | Promise<void>,
  { requireCopy = false }: { requireCopy?: boolean } = {},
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
      if (requireCopy && !undoAvailable) throw new Error(RESTORE_NO_SAFETY_COPY);
      await replaceAll(tx, inspection.backup.tables, inspection.legacyRoutines);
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

export const csvCell = (v: string | number | null | undefined) => {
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
