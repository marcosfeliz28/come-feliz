/// <reference types="jest" />
/*
 * Point 78: the default serving of 38 generic foods (whole pizzas, one fluid ounce of beer, a cup of syrup, an inch of banana).
 * Every override must be a portion the same food already has in assets/data/generic-foods.db, with positive grams.
 */
import { DEFAULT_PORTIONS } from '../../data/defaultPortions';
import { getGenericFood, isOddUsdaPortion, MAX_DEFAULT_PORTION_GRAMS, orderPortions, type Queryable } from '../genericFoods';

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
    // Every stored portion except the odd USDA measures (L3-46: «1 surface inch»).
    expect(food!.servings.map((s) => s.label)).toEqual(expect.arrayContaining(rows.filter((r) => !isOddUsdaPortion(r.label_en)).map((r) => r.label_en)));
    expect(food!.servings.map((s) => s.label)).not.toContain('1 surface inch');
    expect(food!.servings[1]).toEqual({ label: rows[0]!.label_en, grams: rows[0]!.grams });
  });

  it('an override that no longer matches leaves the order alone; foods without one are untouched', () => {
    const rows = [{ label_en: 'a', grams: 1 }, { label_en: 'b', grams: 2 }];
    expect(orderPortions('US2708649', rows)).toEqual(rows);
    expect(orderPortions('NOPE', rows)).toEqual(rows);
  });
});

describe('L3-46: odd USDA measures leave the offered portions', () => {
  const allRows = sqlite.prepare('SELECT food_id, label_en, grams FROM portions').all() as { food_id: string; label_en: string; grams: number }[];

  it('recognises the odd measures and keeps cups, spoons, units and grams', () => {
    for (const odd of ['1 oz', '3 oz', '1 fl oz', '1 fl oz (no ice)', '1 lb', '0.5 lb', '1 cubic inch', '1 surface inch', '1 oz, cooked', '1 quart', 'Guideline amount per fl oz of beverage']) {
      expect({ odd, is: isOddUsdaPortion(odd) }).toEqual({ odd, is: true });
    }
    for (const fine of ['1 cup', '1 tbsp', '1 tsp', '1 large', '1 slice (1 oz)', '1 cup (8 fl oz)', '1 can (12 fl oz)', '1 6 oz container', '6 inch sub', '1 package (10 oz)', '100 g', '1 banana']) {
      expect({ fine, is: isOddUsdaPortion(fine) }).toEqual({ fine, is: false });
    }
  });

  it('no food offers an odd measure first (except the reviewed defaults), and none is left without a portion', async () => {
    const ids = [...new Set(allRows.map((r) => r.food_id))];
    expect(ids.length).toBeGreaterThan(10000);
    const sample = ids.filter((_, i) => i % 25 === 0).concat(Object.keys(DEFAULT_PORTIONS));
    for (const id of sample) {
      const food = await getGenericFood(db, id, 'en');
      expect(food!.servings.length).toBeGreaterThan(0);
      const first = food!.servings[0]!;
      if (!DEFAULT_PORTIONS[id]) expect({ id, odd: isOddUsdaPortion(first.label) }).toEqual({ id, odd: false });
      // Never a whole roast or package by default (point 78's bar).
      expect({ id, grams: first.grams <= MAX_DEFAULT_PORTION_GRAMS }).toEqual({ id, grams: true });
      expect(food!.servings.some((s) => s.label === '100 g')).toBe(true);
    }
  });

  it('a meat whose only usual measure was in ounces opens on «100 g», with its roast still a choice', async () => {
    const roast = await getGenericFood(db, 'US167816', 'en');
    expect(roast!.servings[0]).toEqual({ label: '100 g', grams: 100 });
    expect(roast!.servings.some((s) => s.label === '1 roast')).toBe(true);
  });

  it('the reviewed default stays first even when it is in fluid ounces (a can of beer)', async () => {
    const beer = await getGenericFood(db, 'US168747', 'en');
    expect(beer!.servings[0]).toEqual({ label: '12 fl oz', grams: 357 });
  });
});
