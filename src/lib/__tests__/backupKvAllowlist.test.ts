/// <reference types="jest" />
/*
 * Backup import reads kv through an explicit allowlist (security audit of 7 December 2026): a key the app never writes
 * is ignored and counted, never restored; the keys the app does write keep travelling, so older backups restore.
 */
import { DEVICE_ONLY_KV, PROFILE_BACKUP_REQUIRED_KV_KEYS, inspectBackup, type BackupFile } from '../backup';
import { BACKUP_KV_KEYS, checkBackupTables, isBackupKvKey, RECIPE_DRAFT_KV_PREFIX } from '../validate';

jest.mock('../../db', () => ({ runInTransaction: jest.fn(), getDb: jest.fn(), SCHEMA_VERSION: 99 }));

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readdirSync, readFileSync, statSync } = require('node:fs') as {
  readdirSync(p: string): string[];
  readFileSync(p: string, enc: string): string;
  statSync(p: string): { isDirectory(): boolean };
};
const { join } = require('node:path') as { join(...p: string[]): string };

const emptyTables = (kv: { key: string; value: string }[]): BackupFile['tables'] => ({
  kv,
  entries: [],
  custom_foods: [],
  recipes: [],
  recipe_items: [],
  favorites: [],
  water: [],
  weights: [],
  saved_meals: [],
  saved_meal_items: [],
  day_status: [],
  measurements: [],
  custom_portions: [],
  fasts: [],
  workout_sets: [],
});

const file = (kv: { key: string; value: string }[]): BackupFile => ({
  app: 'come-feliz',
  schemaVersion: 1,
  exportedAt: '2026-12-07T12:00:00.000Z',
  tables: emptyTables(kv),
});

describe('backup kv allowlist', () => {
  it('keeps every setting an older backup carried restorable', () => {
    const kv = [
      { key: 'language', value: '"es"' },
      { key: 'reminders', value: '{}' },
      { key: 'habits', value: '[]' },
      { key: 'nonScaleWins', value: '[]' },
      { key: 'sw15.exerciseFavorites.v1:cf_abc-DEF_123', value: '[]' },
      { key: 'sw15.workoutSchedule.v1.cf_abc-DEF_123', value: '{}' },
      { key: 'suppTaking.v1:cf_abc-DEF_123', value: '{"ids":["creatine"],"reminder":{"enabled":false,"hour":9,"minute":0}}' },
    ];
    const inspection = inspectBackup(file(kv));
    expect(inspection.ok && inspection.backup.tables.kv.map((r) => r.key)).toEqual(kv.map((r) => r.key));
    expect(inspection.ok && inspection.ignored.kv_unknown_keys).toBeUndefined();
  });

  it('ignores and counts keys the app never writes, without failing the file', () => {
    const inspection = inspectBackup(
      file([
        { key: 'language', value: '"en"' },
        { key: 'evilSetting', value: '"1"' },
        { key: '__proto__', value: '{}' },
        { key: 'sw15.exerciseFavorites.v1:../../x', value: '[]' },
        { key: 'sw15.somethingNew.v1:x', value: '[]' },
        { key: 'suppTaking.v1:../../x', value: '{}' },
        // Not even valid JSON: an unknown key is dropped before its value is looked at.
        { key: 'garbage', value: '{not json' },
      ]),
    );
    expect(inspection.ok).toBe(true);
    if (!inspection.ok) return;
    expect(inspection.backup.tables.kv.map((r) => r.key)).toEqual(['language']);
    expect(inspection.counts.kv).toBe(1);
    expect(inspection.ignored.kv_unknown_keys).toBe(6);
  });

  it('still validates the value of an allowed key', () => {
    const inspection = inspectBackup(file([{ key: 'language', value: '{broken' }]));
    expect(inspection).toMatchObject({ ok: false, reason: 'invalid', detail: 'kv.language' });
  });

  it('drops device-only settings and drafts silently (never restored, not «unknown»)', () => {
    const kv = [...DEVICE_ONLY_KV, `${RECIPE_DRAFT_KV_PREFIX}new`, 'plateDraft:current'].map((key) => ({ key, value: '"x"' }));
    const inspection = inspectBackup(file([{ key: 'language', value: '"es"' }, ...kv]));
    expect(inspection.ok).toBe(true);
    if (!inspection.ok) return;
    expect(inspection.backup.tables.kv.map((r) => r.key)).toEqual(['language']);
    expect(inspection.ignored.kv_unknown_keys).toBeUndefined();
  });

  it('never lets an unknown row with a duplicate key break or enter the file', () => {
    const check = checkBackupTables(emptyTables([
      { key: 'x', value: '1' },
      { key: 'x', value: '2' },
      { key: 'language', value: '"es"' },
    ]));
    expect(check.ok && check.rows.kv).toEqual([{ key: 'language', value: '"es"' }]);
    expect(check.ok && check.ignored.kv_unknown_keys).toBe(2);
  });

  it('does not allow a device-only or adoption key', () => {
    for (const key of [...DEVICE_ONLY_KV, ...PROFILE_BACKUP_REQUIRED_KV_KEYS, 'personalRoutines:v1:cf_x']) {
      if (key === 'routines') continue;
      expect(isBackupKvKey(key)).toBe(false);
    }
  });

  /** Every kv key the app's source writes is in the allowlist, device-only, handled apart or a known draft. */
  it('covers every kv key the app writes', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) {
          if (name !== '__tests__') walk(path);
        } else if (/\.(ts|tsx)$/.test(name) && !/\.test\./.test(name)) files.push(path);
      }
    };
    walk(join(process.cwd(), 'src'));
    const found = new Map<string, string>();
    const startsWith = (key: string, prefix: string) => key.startsWith(prefix);
    const literal = /kv(?:Get|Set|Delete)(?:<[^>]*>)?\(\s*'([^']+)'/g;
    const constant = /const\s+(?:[A-Z_]*_KV|KV|[A-Z_]*KV_KEY|PLANNED_KEY|INCLUDE_KEY)\s*(?::[^=]+)?=\s*'([^']+)'/g;
    for (const path of files) {
      const text = readFileSync(path, 'utf8');
      for (const re of [literal, constant]) for (const m of text.matchAll(re)) found.set(m[1]!, path);
    }
    expect(found.size).toBeGreaterThan(25);
    const handledApart = new Set(['plateDraft:current', 'routines']);
    const uncovered = [...found].filter(
      ([key]) =>
        !isBackupKvKey(key) && !DEVICE_ONLY_KV.has(key) && !PROFILE_BACKUP_REQUIRED_KV_KEYS.has(key) && !handledApart.has(key) && !startsWith(key, RECIPE_DRAFT_KV_PREFIX),
    );
    expect(uncovered).toEqual([]);
    // Prefix-built keys (one per profile) are listed by hand: their prefix must match a pattern.
    expect(isBackupKvKey('sw15.exerciseFavorites.v1:cf_x')).toBe(true);
    expect(isBackupKvKey('sw15.workoutSchedule.v1.cf_x')).toBe(true);
    expect(isBackupKvKey('suppTaking.v1:cf_x')).toBe(true);
    expect(BACKUP_KV_KEYS.size).toBeGreaterThan(25);
  });
});
