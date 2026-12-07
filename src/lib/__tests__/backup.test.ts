/// <reference types="jest" />
const mockStatements: { sql: string; params: unknown[] }[] = [];
/** Simulated row counts per table, so the restore's final check can be exercised. */
const mockCounts: Record<string, number> = {};
const mockDb = {
  /** Rows of `SELECT * FROM <table>` (for createBackup). */
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** Rows returned by PRAGMA foreign_key_check. */
  brokenRefs: [] as unknown[],
  /** Table whose inserts silently don't land (to test the final check). */
  dropInsertsInto: null as string | null,
  /** Table whose inserts throw. */
  failInsertsInto: null as string | null,
};
const mockTx = {
  runAsync: jest.fn(async (sql: string, ...params: unknown[]) => {
    mockStatements.push({ sql, params });
    const table = /(?:FROM|INTO) (\w+)/.exec(sql)?.[1] ?? '';
    if (sql.startsWith('DELETE')) mockCounts[table] = 0;
    if (sql.startsWith('INSERT')) {
      if (table === mockDb.failInsertsInto) throw new Error('disk I/O error');
      if (table !== mockDb.dropInsertsInto) mockCounts[table] = (mockCounts[table] ?? 0) + 1;
    }
    return { lastInsertRowId: 0, changes: 1 };
  }),
  getFirstAsync: jest.fn(async (sql: string) =>
    // No local set matches (dedupe lookup) and no old routine list is stored here.
    sql.startsWith('SELECT 1 AS found') || sql.startsWith('SELECT value FROM kv') ? null : { n: mockCounts[/FROM (\w+)/.exec(sql)?.[1] ?? ''] ?? 0 },
  ),
  getAllAsync: jest.fn(async (sql: string) =>
    sql.startsWith('PRAGMA foreign_key_check') ? mockDb.brokenRefs : (mockDb.tables[/FROM (\w+)/.exec(sql)?.[1] ?? ''] ?? []),
  ),
};
const mockRunInTransaction = jest.fn(async (task: (tx: typeof mockTx) => Promise<void>) => task(mockTx));
// Lazy wrapper: the factory runs before the consts above are initialized.
jest.mock('../../db', () => ({ runInTransaction: (task: never) => mockRunInTransaction(task), SCHEMA_VERSION: 1 }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { createBackup, entriesToCsv, inspectBackup, isBackupFile, restoreBackup, restoreBackupKeepingCopy } from '../backup';
import { hasOwnBodyFat } from '../nutrition';
import type { LogEntry, Profile } from '../types';
import { sanitizeProfile } from '../validate';

const profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 70, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'imperial' };

function validBackup() {
  return {
    app: 'come-feliz',
    schemaVersion: 1,
    exportedAt: '2026-09-30T12:00:00.000Z',
    tables: {
      kv: [
        { key: 'profile', value: JSON.stringify(profile) },
        { key: 'coachAccess', value: '{"token":"stolen"}' },
      ],
      entries: [
        {
          id: 1,
          date: '2026-09-30',
          meal: 'lunch',
          food_key: 'local:do-mangu',
          name: 'Mangú',
          brand: null,
          grams: 230,
          serving_label: '1 taza',
          quantity: 1,
          kcal: 356.5,
          protein: 2.3,
          carbs: 62.1,
          fat: 12,
          created_at: 1,
          extra_column: 'dropped',
        },
      ],
      custom_foods: [],
      recipes: [{ id: 3, name: 'Moro', servings: 4, created_at: 1 }],
      recipe_items: [{ id: 1, recipe_id: 3, food_key: 'local:b-arroz', name: 'Arroz', grams: 600, kcal: 780, protein: 16, carbs: 170, fat: 2 }],
      favorites: [],
      food_cache: [],
      water: [{ date: '2026-09-30', ml: 1000 }],
      weights: [{ date: '2026-09-30', kg: 70, created_at: 1 }],
    },
  };
}

beforeEach(() => {
  mockStatements.length = 0;
  for (const key of Object.keys(mockCounts)) delete mockCounts[key];
  Object.assign(mockDb, { tables: {}, brokenRefs: [], dropInsertsInto: null, failInsertsInto: null });
  mockRunInTransaction.mockClear();
});

describe('backup validation', () => {
  it('only treats Come Feliz files as backups', () => {
    expect(isBackupFile(validBackup())).toBe(true);
    expect(isBackupFile({ app: 'otra', schemaVersion: 1, tables: {} })).toBe(false);
    expect(isBackupFile(null)).toBe(false);
  });

  it('accepts a complete backup and reports counts', () => {
    const r = inspectBackup(validBackup());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.counts.entries).toBe(1);
      expect(r.counts.recipes).toBe(1);
      expect(r.backup.tables.entries[0]).not.toHaveProperty('extra_column');
    }
  });

  it('rejects an empty tables object (audit reproduction)', () => {
    expect(inspectBackup({ app: 'come-feliz', schemaVersion: 1, tables: {} })).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('rejects missing tables, bad rows, orphans and newer versions', () => {
    const missing = validBackup() as { tables: Record<string, unknown> };
    delete missing.tables.weights;
    expect(inspectBackup(missing).ok).toBe(false);

    const badMeal = validBackup();
    badMeal.tables.entries[0].meal = 'brunch';
    expect(inspectBackup(badMeal).ok).toBe(false);

    const negative = validBackup();
    negative.tables.entries[0].kcal = -5;
    expect(inspectBackup(negative).ok).toBe(false);

    const badDate = validBackup();
    badDate.tables.water[0].date = '2026-02-30';
    expect(inspectBackup(badDate).ok).toBe(false);

    const orphan = validBackup();
    orphan.tables.recipe_items[0].recipe_id = 99;
    expect(inspectBackup(orphan).ok).toBe(false);

    const noServings = validBackup();
    noServings.tables.recipes[0].servings = 0.05;
    expect(inspectBackup(noServings).ok).toBe(false);

    const badCooked = validBackup();
    (badCooked.tables.recipes[0] as Record<string, unknown>).cooked_grams = -10;
    expect(inspectBackup(badCooked).ok).toBe(false);

    const badProfile = validBackup();
    badProfile.tables.kv[0].value = JSON.stringify({ ...profile, weightKg: -1 });
    expect(inspectBackup(badProfile).ok).toBe(false);

    expect(inspectBackup({ ...validBackup(), schemaVersion: 2 })).toMatchObject({ ok: false, reason: 'too_new' });
  });

  it('accepts fractional servings and an optional cooked weight (older files have none)', () => {
    const half = validBackup();
    half.tables.recipes[0].servings = 0.5;
    (half.tables.recipes[0] as Record<string, unknown>).cooked_grams = 1100;
    const inspection = inspectBackup(half);
    expect(inspection.ok).toBe(true);
    const old = inspectBackup(validBackup());
    expect(old.ok && old.backup.tables.recipes[0]).toMatchObject({ servings: 4, cooked_grams: null });
  });

  it('rejects duplicate primary keys (a restore would silently drop rows)', () => {
    const dupEntry = validBackup();
    dupEntry.tables.entries.push({ ...dupEntry.tables.entries[0] });
    expect(inspectBackup(dupEntry)).toMatchObject({ ok: false, detail: 'entries: duplicate id' });

    const dupWater = validBackup();
    dupWater.tables.water.push({ date: '2026-09-30', ml: 500 });
    expect(inspectBackup(dupWater)).toMatchObject({ ok: false, detail: 'water: duplicate date' });
  });
});

describe('optional body-fat % in the profile (owner, 7 Dec 2026)', () => {
  const kvProfile = (statements: typeof mockStatements) =>
    statements.filter((st) => st.sql.startsWith('INSERT INTO kv') && st.params[0] === 'profile').map((st) => JSON.parse(String(st.params[1])));

  it('a backup made before the field existed still restores, without a figure', async () => {
    expect(inspectBackup(validBackup()).ok).toBe(true);
    await restoreBackup(validBackup());
    const [restored] = kvProfile(mockStatements);
    expect(restored).toMatchObject({ weightKg: 70 });
    expect(restored).not.toHaveProperty('bodyFatPct');
  });

  it('round trip: the figure leaves in the backup and comes back on restore', async () => {
    mockDb.tables = { kv: [{ key: 'profile', value: JSON.stringify({ ...profile, bodyFatPct: 27.5 }) }] };
    const made = await createBackup();
    const file = { ...validBackup(), tables: { ...validBackup().tables, kv: made.tables.kv } };
    expect(inspectBackup(JSON.parse(JSON.stringify(file))).ok).toBe(true);
    mockStatements.length = 0;
    await restoreBackup(JSON.parse(JSON.stringify(file)));
    expect(kvProfile(mockStatements)[0]).toMatchObject({ bodyFatPct: 27.5 });
  });

  it('an implausible figure in a file does not block the restore and is never used (the estimate stays)', async () => {
    const bad = validBackup();
    bad.tables.kv[0].value = JSON.stringify({ ...profile, bodyFatPct: 95 });
    expect(inspectBackup(bad).ok).toBe(true);
    await restoreBackup(bad);
    const stored = kvProfile(mockStatements)[0] as Profile;
    expect(sanitizeProfile(stored)).not.toHaveProperty('bodyFatPct');
    expect(hasOwnBodyFat(stored)).toBe(false);
  });
});

describe('restoreBackup', () => {
  it('never touches the database when the file is invalid', async () => {
    await expect(restoreBackup({ app: 'come-feliz', schemaVersion: 1, tables: {} })).rejects.toThrow('invalid_backup');
    expect(mockRunInTransaction).not.toHaveBeenCalled();
    expect(mockStatements).toHaveLength(0);
  });

  it('replaces data in one transaction, with known columns only and without device-only settings', async () => {
    await restoreBackup(validBackup());
    expect(mockRunInTransaction).toHaveBeenCalledTimes(1);
    const firstInsert = mockStatements.findIndex((s) => s.sql.startsWith('INSERT'));
    expect(mockStatements.slice(0, firstInsert).every((s) => s.sql.startsWith('DELETE'))).toBe(true);
    const inserts = mockStatements.filter((s) => s.sql.startsWith('INSERT'));
    expect(inserts.some((s) => s.sql.includes('extra_column'))).toBe(false);
    expect(inserts.some((s) => s.params.includes('coachAccess'))).toBe(false);
    expect(inserts.filter((s) => s.sql.includes('INTO entries'))).toHaveLength(1);
  });

  it('checks row counts and references before committing', async () => {
    await restoreBackup(validBackup());
    const checks = mockTx.getFirstAsync.mock.calls.map(([sql]) => sql);
    expect(checks).toContain('SELECT COUNT(*) AS n FROM entries');
    expect(checks).toContain('SELECT COUNT(*) AS n FROM recipe_items');
    expect(mockTx.getAllAsync).toHaveBeenCalledWith('PRAGMA foreign_key_check');
  });

  it('fails (so the transaction rolls back) when a row did not land', async () => {
    mockDb.dropInsertsInto = 'weights';
    await expect(restoreBackup(validBackup())).rejects.toThrow('restore_check:weights');
  });

  it('fails (so the transaction rolls back) when a reference is broken', async () => {
    mockDb.brokenRefs = [{ table: 'recipe_items', rowid: 1, parent: 'recipes', fkid: 0 }];
    await expect(restoreBackup(validBackup())).rejects.toThrow('restore_check:foreign_keys');
  });

  it('lets an error in the middle of the inserts escape the transaction, so it rolls back', async () => {
    mockDb.failInsertsInto = 'recipe_items';
    await expect(restoreBackup(validBackup())).rejects.toThrow('disk I/O error');
    // Deletes and earlier inserts ran inside the same transaction that failed.
    expect(mockRunInTransaction).toHaveBeenCalledTimes(1);
    expect(mockStatements.some((s) => s.sql.startsWith('DELETE'))).toBe(true);
  });

  it('never restores unsaved recipe drafts from a file', async () => {
    const withDraft = validBackup();
    withDraft.tables.kv.push({ key: 'recipeDraft:new', value: '{"name":"x"}' });
    await restoreBackup(withDraft);
    expect(mockStatements.some((s) => s.sql.startsWith('INSERT') && s.params.includes('recipeDraft:new'))).toBe(false);
  });

  it('never writes a personal routine store from a file, and preserves the local family', async () => {
    const withOwnerStore = validBackup();
    withOwnerStore.tables.kv.push({ key: 'personalRoutines:v1:cf_synthetic_A', value: 'not-a-profile-backup-contract' });

    const inspection = inspectBackup(withOwnerStore);
    // An unreadable store is counted as not taken; a readable one only brings its routines to «Rutinas anteriores».
    expect(inspection).toMatchObject({ ok: true, ignored: { profile_scoped_kv: 1 }, legacyRoutines: [] });
    expect(inspection.ok && inspection.backup.tables.kv.some((row) => row.key === 'personalRoutines:v1:cf_synthetic_A')).toBe(false);

    await restoreBackup(withOwnerStore);
    expect(mockStatements.some((s) => s.sql.startsWith('INSERT') && s.params.includes('personalRoutines:v1:cf_synthetic_A'))).toBe(false);
    const kvDelete = mockStatements.find((s) => s.sql.startsWith('DELETE FROM kv'));
    expect(kvDelete?.sql).toContain('substr(key, 1, ?) = ?');
    expect(kvDelete?.params).toEqual(expect.arrayContaining([20, 'personalRoutines:v1:', 'routines', 'workoutSetAdoptions', 'legacyRoutineAdoptions']));
  });

  it('merges workout history from a file as unowned sets, never deleting or replacing local ones', async () => {
    const file = validBackup() as ReturnType<typeof validBackup> & { tables: Record<string, Record<string, unknown>[]> };
    file.tables.workout_sets = [
      { id: 1, owner_app_user_id: null, date: '2026-11-01', exercise: 'legacy', set_no: 1, kg: 20, reps: 8, seconds: null, source: 'free', created_at: 1 },
      { id: 2, owner_app_user_id: `cf_${'A'.repeat(43)}`, date: '2026-11-02', exercise: 'owned', set_no: 1, kg: 30, reps: 6, seconds: null, source: 'free', created_at: 2 },
    ];

    const inspection = inspectBackup(file);
    expect(inspection).toMatchObject({ ok: true, counts: { workout_sets: 2 } });

    await restoreBackup(file);
    expect(mockStatements.some((s) => s.sql.includes('DELETE FROM workout_sets') || s.sql.includes('UPDATE workout_sets'))).toBe(false);
    const inserts = mockStatements.filter((s) => s.sql.includes('INTO workout_sets'));
    expect(inserts).toHaveLength(2);
    for (const insert of inserts) {
      // No id column, and the owner is a literal NULL: the file's owner is never a parameter.
      expect(insert.sql).toMatch(/\(owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at\)\s+VALUES \(NULL,/);
      expect(insert.params).not.toContain(`cf_${'A'.repeat(43)}`);
    }
  });
});

describe('the unsaved plate («Arma tu plato»)', () => {
  it('is never restored from a file', async () => {
    const withPlate = validBackup();
    withPlate.tables.kv.push({ key: 'plateDraft:current', value: '{}' });
    await restoreBackup(withPlate);
    expect(mockStatements.some((s) => s.sql.startsWith('INSERT') && s.params.includes('plateDraft:current'))).toBe(false);
  });

  it('is left out of a backup', async () => {
    mockDb.tables.kv = [
      { key: 'profile', value: '{}' },
      { key: 'plateDraft:current', value: '{}' },
    ];
    expect((await createBackup()).tables.kv.map((r) => r.key)).toEqual(['profile']);
  });
});

describe('restoreBackupKeepingCopy', () => {
  it('keeps a copy of the current data before deleting anything', async () => {
    const order: string[] = [];
    mockTx.runAsync.mockImplementationOnce(async (sql: string) => {
      order.push(sql.startsWith('DELETE') ? 'delete' : 'other');
      return { lastInsertRowId: 0, changes: 1 };
    });
    await restoreBackupKeepingCopy(validBackup(), async () => {
      order.push('copy');
    });
    expect(order).toEqual(['copy', 'delete']);
  });

  it('replaces nothing if the copy cannot be kept', async () => {
    await expect(
      restoreBackupKeepingCopy(validBackup(), () => {
        throw new Error('no space');
      }),
    ).rejects.toThrow('no space');
    expect(mockStatements).toHaveLength(0);
  });

  it('finishes the copy only after the restore committed, and drops it when the restore fails (E02)', async () => {
    const finish = jest.fn();
    const r = await restoreBackupKeepingCopy(validBackup(), () => {}, finish);
    expect(finish).toHaveBeenCalledTimes(1);
    expect(finish).toHaveBeenCalledWith(true);
    expect(r).toEqual({ undoAvailable: true, copyError: false });

    const failed = jest.fn();
    mockTx.runAsync.mockRejectedValueOnce(new Error('disk full'));
    await expect(restoreBackupKeepingCopy(validBackup(), () => {}, failed)).rejects.toThrow('disk full');
    expect(failed).toHaveBeenCalledTimes(1);
    expect(failed).toHaveBeenCalledWith(false);
  });

  it('a copy that cannot be finalised after the restore is reported, not thrown', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const r = await restoreBackupKeepingCopy(validBackup(), () => {}, () => {
      throw new Error('rename failed');
    });
    expect(r).toEqual({ undoAvailable: false, copyError: true });
  });

  it('does not even make a copy of the current data for an invalid file', async () => {
    const keepCopy = jest.fn();
    await expect(restoreBackupKeepingCopy({ app: 'come-feliz', schemaVersion: 1, tables: {} }, keepCopy)).rejects.toThrow(
      'invalid_backup',
    );
    expect(keepCopy).not.toHaveBeenCalled();
  });
});

describe('createBackup', () => {
  it('leaves out device-only settings and unsaved recipe drafts', async () => {
    mockDb.tables.kv = [
      { key: 'profile', value: '{}' },
      { key: 'aiConsent', value: '{}' },
      { key: 'recipeDraft:new', value: '{}' },
      { key: 'recipeDraft:4', value: '{}' },
    ];
    const backup = await createBackup();
    expect(backup.tables.kv.map((r) => r.key)).toEqual(['profile']);
  });

  it('carries personal routine stores, but never the device-local adoption records', async () => {
    mockDb.tables.kv = [
      { key: 'profile', value: '{}' },
      { key: 'personalRoutines:v1:cf_synthetic_A', value: '{"version":1}' },
      { key: 'workoutSetAdoptions', value: '{"batches":[]}' },
      { key: 'legacyRoutineAdoptions', value: '{"batches":[]}' },
    ];
    const backup = await createBackup();
    expect(backup.tables.kv.map((r) => r.key)).toEqual(['profile', 'personalRoutines:v1:cf_synthetic_A']);
  });

  it('carries the whole workout history, with the owner column', async () => {
    mockDb.tables.workout_sets = [
      { id: 1, owner_app_user_id: null },
      { id: 2, owner_app_user_id: `cf_${'A'.repeat(43)}` },
    ];
    const backup = await createBackup();
    expect(backup.tables.workout_sets).toEqual([
      { id: 1, owner_app_user_id: null },
      { id: 2, owner_app_user_id: `cf_${'A'.repeat(43)}` },
    ]);
  });
});

describe('csv', () => {
  it('exports CSV with escaping', () => {
    const entry: LogEntry = {
      id: 1,
      date: '2026-09-30',
      meal: 'lunch',
      foodKey: 'local:do-mangu',
      name: 'Mangú, con "cebollita"',
      brand: null,
      grams: 230,
      servingLabel: '1 taza',
      quantity: 1,
      kcal: 356.5,
      protein: 2.34,
      carbs: 62.1,
      fat: 11.96,
      createdAt: 0,
    };
    const csv = entriesToCsv([entry], ['Fecha', 'Comida', 'Alimento', 'Marca', 'Cantidad', 'Porción', 'Gramos', 'Calorías', 'P', 'C', 'G'], () => 'Almuerzo');
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Fecha,Comida,Alimento,Marca,Cantidad,Porción,Gramos,Calorías,P,C,G');
    expect(lines[1]).toBe('2026-09-30,Almuerzo,"Mangú, con ""cebollita""",,1,1 taza,230,357,2.3,62.1,12');
  });

  it('text that a spreadsheet would run as a formula is written as text; numbers stay numbers', () => {
    const base: LogEntry = {
      id: 1,
      date: '2026-09-30',
      meal: 'lunch',
      foodKey: 'off:1',
      name: 'x',
      brand: null,
      grams: 100,
      servingLabel: '100 g',
      quantity: 1,
      kcal: 100,
      protein: 1,
      carbs: 1,
      fat: 1,
      createdAt: 0,
    };
    const row = (e: Partial<LogEntry>) => entriesToCsv([{ ...base, ...e }], ['h'], () => 'Almuerzo').split('\n')[1];
    expect(row({ name: '=HYPERLINK("https://x.test","Ver")' })).toBe(`2026-09-30,Almuerzo,"'=HYPERLINK(""https://x.test"",""Ver"")",,1,100 g,100,100,1,1,1`);
    expect(row({ name: '+1+1', brand: '@SUM(A1)' })).toBe("2026-09-30,Almuerzo,'+1+1,'@SUM(A1),1,100 g,100,100,1,1,1");
    expect(row({ name: '-2', servingLabel: '\tx' })).toBe("2026-09-30,Almuerzo,'-2,,1,'\tx,100,100,1,1,1");
    expect(row({ name: '\rcmd' })).toBe(`2026-09-30,Almuerzo,"'\rcmd",,1,100 g,100,100,1,1,1`);
    // An ordinary name, and numbers (never prefixed), are unchanged.
    expect(row({ name: 'Pollo guisado', quantity: 0.5 })).toBe('2026-09-30,Almuerzo,Pollo guisado,,0.5,100 g,100,100,1,1,1');
  });
});
