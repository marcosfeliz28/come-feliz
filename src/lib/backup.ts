import { runInTransaction, SCHEMA_VERSION } from '../db';
import type { LogEntry } from './types';
import { BACKUP_SCHEMA, checkBackupTables } from './validate';

/** Tables included in a backup, in insert order (parents before children). */
const TABLES = [
  'kv',
  'entries',
  'custom_foods',
  'recipes',
  'recipe_items',
  'favorites',
  'food_cache',
  'water',
  'weights',
] as const;

/** Settings that belong to this device/purchase and must not travel in a backup. */
export const DEVICE_ONLY_KV = new Set(['deviceId', 'coachAccess', 'coachUntil', 'purchasedTier', 'aiConsent', 'lastAutoBackup']);

export type BackupFile = {
  app: 'come-feliz';
  schemaVersion: number;
  exportedAt: string;
  tables: Record<string, Record<string, unknown>[]>;
};

/** Reads every table inside one transaction so the backup is a consistent snapshot. */
export async function createBackup(): Promise<BackupFile> {
  const tables: BackupFile['tables'] = {};
  await runInTransaction(async (tx) => {
    for (const table of TABLES) {
      let rows = await tx.getAllAsync<Record<string, unknown>>(`SELECT * FROM ${table}`);
      if (table === 'kv') rows = rows.filter((r) => !DEVICE_ONLY_KV.has(String(r.key)));
      tables[table] = rows;
    }
  });
  return { app: 'come-feliz', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), tables };
}

/** Quick shape check (is this a Come Feliz backup at all?). Full validation: `inspectBackup`. */
export function isBackupFile(data: unknown): data is BackupFile {
  if (!data || typeof data !== 'object') return false;
  const d = data as Partial<BackupFile>;
  return d.app === 'come-feliz' && typeof d.schemaVersion === 'number' && !!d.tables && typeof d.tables === 'object';
}

export type BackupInspection =
  | { ok: true; backup: BackupFile; counts: Record<string, number> }
  | { ok: false; reason: 'not_backup' | 'too_new' | 'invalid'; detail?: string };

/** Validates a parsed backup completely without touching the database. */
export function inspectBackup(data: unknown): BackupInspection {
  if (!isBackupFile(data)) return { ok: false, reason: 'not_backup' };
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion < 1)
    return { ok: false, reason: 'invalid', detail: 'schemaVersion' };
  if (data.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'too_new' };
  const check = checkBackupTables(data.tables);
  if (!check.ok) return { ok: false, reason: 'invalid', detail: check.reason };
  return { ok: true, backup: { ...data, tables: check.rows }, counts: check.counts };
}

/**
 * Replaces all local data with a validated backup, atomically: if anything fails, the
 * transaction rolls back and the current data stays untouched.
 */
export async function restoreBackup(data: unknown): Promise<void> {
  const inspection = inspectBackup(data);
  if (!inspection.ok) throw new Error(`invalid_backup:${inspection.reason}`);
  const { tables } = inspection.backup;
  await runInTransaction(async (tx) => {
    for (const table of [...TABLES].reverse()) {
      if (table === 'kv') {
        const keep = [...DEVICE_ONLY_KV];
        await tx.runAsync(`DELETE FROM kv WHERE key NOT IN (${keep.map(() => '?').join(',')})`, ...keep);
      } else {
        await tx.runAsync(`DELETE FROM ${table}`);
      }
    }
    for (const table of TABLES) {
      // Column names come from our own schema, never from the file.
      const columns = Object.keys(BACKUP_SCHEMA[table]);
      const sql = `INSERT OR REPLACE INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of tables[table] ?? []) {
        if (table === 'kv' && DEVICE_ONLY_KV.has(String(row.key))) continue;
        await tx.runAsync(sql, ...columns.map((c) => row[c] as string | number | null));
      }
    }
  });
}

const csvCell = (v: string | number | null | undefined) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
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
