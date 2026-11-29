/// <reference types="jest" />
/*
 * Regression test of the food-catalog review of 29 November 2026 (docs/REVISION_ALIMENTOS_2026-11-29.md).
 * Rule for the whole catalog, 187 built-in foods plus 13,552 generic USDA foods: the stated energy must be
 * within ±10 % or ±15 kcal of 4·protein + 4·carbs + 9·fat (+ 7·alcohol when the food has any).
 * Exceptions are explicit and documented; a stale exception (the food now passes) fails too.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import exceptionIds from './foodEnergyGenericExceptions.json';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(file: string, enc: 'utf8'): string };
const path = require('node:path') as { join(...parts: string[]): string };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => Record<string, unknown>[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const __dirname: string; // set by Node; the app's tsconfig has no Node types

const ROOT = path.join(__dirname, '..', '..', '..');

/** Energy from macros; `alcohol` in grams (7 kcal/g). */
function macroKcal(protein: number, carbs: number, fat: number, alcohol = 0): number {
  return 4 * protein + 4 * carbs + 9 * fat + 7 * alcohol;
}

/** True when `kcal` is off by more than both 10 % and 15 kcal. */
function energyOff(kcal: number, calc: number): boolean {
  const diff = Math.abs(calc - kcal);
  return diff > 15 && diff > 0.1 * Math.max(kcal, 1);
}

/** Built-in foods that break the rule on purpose (id → reason). */
const LOCAL_EXCEPTIONS: Record<string, string> = {
  'dr-cerveza':
    'Contains about 3.9 g of alcohol per 100 g (7 kcal/g); LocalFood has no alcohol field. 43 kcal matches usda:168746.',
  'dr-ron':
    'Distilled spirit: about 33 g of alcohol per 100 g and no macros. 231 kcal matches usda:174817.',
  'b-maiz':
    '96 kcal matches usda:169999 exactly (USDA uses its own energy factors for sweet corn). Pending nutritionist review, see the report.',
};

/** Minimal CSV reader (quoted fields, doubled quotes); only used for the alcohol column. */
function alcoholById(): Map<string, number> {
  const text = fs.readFileSync(path.join(ROOT, 'base-nutricional', 'alimentos.csv'), 'utf8');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (c !== '\r') field += c;
  }
  const header = rows[0];
  const idCol = header.indexOf('id');
  const alcCol = header.indexOf('alcohol_g');
  const map = new Map<string, number>();
  for (const r of rows.slice(1)) {
    const v = Number(r[alcCol]);
    if (r[idCol] && Number.isFinite(v) && v > 0) map.set(r[idCol], v);
  }
  return map;
}

describe('energy of the whole catalog (±10 % or ±15 kcal)', () => {
  it('built-in foods: every one passes except the documented exceptions', () => {
    const failing = LOCAL_FOODS.filter((f) => {
      const n = f.per100g;
      return energyOff(n.kcal, macroKcal(n.protein, n.carbs, n.fat));
    }).map((f) => f.id);
    expect(failing.sort()).toEqual(Object.keys(LOCAL_EXCEPTIONS).sort());
  });

  it('built-in foods: no negative values, macros ≤ 100 g, fiber and sugar ≤ carbs', () => {
    const bad: string[] = [];
    for (const f of LOCAL_FOODS) {
      const n = f.per100g;
      for (const [k, v] of Object.entries(n)) if (typeof v === 'number' && v < 0) bad.push(`${f.id}.${k}`);
      if (n.protein + n.carbs + n.fat > 100) bad.push(`${f.id} macros > 100 g`);
      if ((n.fiber ?? 0) > n.carbs || (n.sugar ?? 0) > n.carbs) bad.push(`${f.id} fiber/sugar > carbs`);
    }
    expect(bad).toEqual([]);
  });

  it('generic USDA foods: every one passes except the committed list of exceptions', () => {
    const alcohol = alcoholById();
    const sqlite = new DatabaseSync(path.join(ROOT, 'assets', 'data', 'generic-foods.db'), { readOnly: true });
    const rows = sqlite.prepare('SELECT id, kcal, protein, carbs, fat FROM foods').all() as {
      id: string;
      kcal: number;
      protein: number;
      carbs: number;
      fat: number;
    }[];
    expect(rows.length).toBeGreaterThan(13000);
    const failing = rows
      .filter((r) => energyOff(r.kcal, macroKcal(r.protein, r.carbs, r.fat, alcohol.get(r.id) ?? 0)))
      .map((r) => r.id)
      .sort((a, b) => a.localeCompare(b));
    // These are USDA's own values (fiber and polyols with lower factors, acids, spices, water loss):
    // an id appears here only because it matches its cited record. New or stale entries fail the test.
    expect(failing).toEqual([...(exceptionIds as string[])].sort((a, b) => a.localeCompare(b)));
  });
});
