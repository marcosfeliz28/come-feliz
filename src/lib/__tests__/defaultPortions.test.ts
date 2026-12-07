/// <reference types="jest" />
/*
 * Point 78: the default serving of 38 generic foods (whole pizzas, one fluid ounce of beer, a cup of syrup, an inch of banana).
 * Every override must be a portion the same food already has in assets/data/generic-foods.db, with positive grams.
 */
import { DEFAULT_PORTIONS } from '../../data/defaultPortions';
import { getGenericFood, orderPortions, type Queryable } from '../genericFoods';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => Record<string, unknown>[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const __dirname: string;

const sqlite = new DatabaseSync(path.join(__dirname, '..', '..', '..', 'assets', 'data', 'generic-foods.db'), { readOnly: true });
const db: Queryable = { getAllAsync: async <T,>(sql: string, ...params: (string | number)[]) => sqlite.prepare(sql).all(...params) as T[] };
const portionsOf = (id: string) => sqlite.prepare('SELECT label_es, label_en, grams FROM portions WHERE food_id = ? ORDER BY rowid').all(id) as { label_es: string; label_en: string; grams: number }[];

describe('point 78: default portions', () => {
  it('has the 38 foods of the delivery', () => {
    expect(Object.keys(DEFAULT_PORTIONS)).toHaveLength(38);
  });

  it('every override is a stored portion of that food, with positive grams, and is not already the first one', () => {
    for (const [id, want] of Object.entries(DEFAULT_PORTIONS)) {
      expect(want.grams).toBeGreaterThan(0);
      const rows = portionsOf(id);
      const i = rows.findIndex((r) => r.label_en === want.labelEn && Math.abs(r.grams - want.grams) < 0.01);
      expect({ id, found: i >= 0 }).toEqual({ id, found: true });
      expect({ id, first: i === 0 }).toEqual({ id, first: false });
    }
  });

  it('a default serving is a usual amount: never above 400 g, and the beers are one can or bottle', async () => {
    for (const id of Object.keys(DEFAULT_PORTIONS)) {
      const food = await getGenericFood(db, id, 'es');
      expect(food).not.toBeNull();
      expect(food!.servings[0]!.grams).toBe(DEFAULT_PORTIONS[id]!.grams);
      expect(food!.servings[0]!.grams).toBeLessThanOrEqual(400);
    }
    for (const id of ['US168746', 'US168747', 'US168748', 'US168749', 'US169572', 'US169575', 'US171906']) {
      expect(DEFAULT_PORTIONS[id]!.grams).toBeGreaterThanOrEqual(354);
    }
  });

  it('keeps every original portion as a choice, in its order after the default', async () => {
    const rows = portionsOf('US2708649');
    const food = await getGenericFood(db, 'US2708649', 'en');
    expect(food!.servings[0]).toEqual({ label: '1 piece, extra-large pizza', grams: 143 });
    expect(food!.servings.map((s) => s.label)).toEqual(expect.arrayContaining(rows.map((r) => r.label_en)));
    expect(food!.servings[1]).toEqual({ label: rows[0]!.label_en, grams: rows[0]!.grams });
  });

  it('an override that no longer matches leaves the order alone; foods without one are untouched', () => {
    const rows = [{ label_en: 'a', grams: 1 }, { label_en: 'b', grams: 2 }];
    expect(orderPortions('US2708649', rows)).toEqual(rows);
    expect(orderPortions('NOPE', rows)).toEqual(rows);
  });
});
