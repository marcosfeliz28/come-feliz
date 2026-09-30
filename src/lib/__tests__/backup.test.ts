/// <reference types="jest" />
jest.mock('../../db', () => ({ getDb: jest.fn(), SCHEMA_VERSION: 1 }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { entriesToCsv, isBackupFile } from '../backup';
import type { LogEntry } from '../types';

describe('backup', () => {
  it('recognizes valid backup files', () => {
    expect(isBackupFile({ app: 'come-feliz', schemaVersion: 1, exportedAt: 'x', tables: { entries: [] } })).toBe(true);
    expect(isBackupFile({ app: 'otra', schemaVersion: 1, tables: {} })).toBe(false);
    expect(isBackupFile({ app: 'come-feliz', schemaVersion: 1, tables: { entries: 'x' } })).toBe(false);
    expect(isBackupFile(null)).toBe(false);
  });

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
