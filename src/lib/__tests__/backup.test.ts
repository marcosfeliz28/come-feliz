/// <reference types="jest" />
const mockStatements: { sql: string; params: unknown[] }[] = [];
const mockTx = {
  runAsync: jest.fn(async (sql: string, ...params: unknown[]) => {
    mockStatements.push({ sql, params });
    return { lastInsertRowId: 0, changes: 1 };
  }),
  getAllAsync: jest.fn(async () => []),
};
const mockRunInTransaction = jest.fn(async (task: (tx: typeof mockTx) => Promise<void>) => task(mockTx));
// Lazy wrapper: the factory runs before the consts above are initialized.
jest.mock('../../db', () => ({ runInTransaction: (task: never) => mockRunInTransaction(task), SCHEMA_VERSION: 1 }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { entriesToCsv, inspectBackup, isBackupFile, restoreBackup } from '../backup';
import type { LogEntry } from '../types';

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

    const tinyRecipe = validBackup();
    tinyRecipe.tables.recipes[0].servings = 0.5;
    expect(inspectBackup(tinyRecipe).ok).toBe(false);

    const badProfile = validBackup();
    badProfile.tables.kv[0].value = JSON.stringify({ ...profile, weightKg: -1 });
    expect(inspectBackup(badProfile).ok).toBe(false);

    expect(inspectBackup({ ...validBackup(), schemaVersion: 2 })).toMatchObject({ ok: false, reason: 'too_new' });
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
});
