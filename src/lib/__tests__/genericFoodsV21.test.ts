/// <reference types="jest" />
/*
 * Comprobaciones de la base de alimentos genéricos (assets/data/generic-foods.db, versión 5, data package
 * v2.1) contra las afirmaciones de auditoría del 24 de noviembre de 2026. Las pruebas marcadas con it.skip
 * documentan un fallo encontrado; no se han corregido aquí (no se cambia código de producción).
 */
import { getGenericFood, searchGenericFoods, type Queryable } from '../genericFoods';
import { microsForGrams, sumMicros } from '../nutrition';
import type { FoodItem } from '../types';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => Record<string, unknown>[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const __dirname: string; // set by Node; the app's tsconfig has no Node types

const file = path.join(__dirname, '..', '..', '..', 'assets', 'data', 'generic-foods.db');
const sqlite = new DatabaseSync(file, { readOnly: true });
const db: Queryable = {
  getAllAsync: async <T,>(sql: string, ...params: (string | number)[]) => sqlite.prepare(sql).all(...params) as T[],
};
const one = <T,>(sql: string): T => Object.values(sqlite.prepare(sql).all()[0])[0] as T;
const POPULAR = new Set(sqlite.prepare('SELECT id FROM foods WHERE popular = 1').all().map((r) => r.id as string));

/** Popular foods come before any other food in a result (none of the popular ones after a non-popular). */
function expectPopularFirst(items: FoodItem[]) {
  const firstOther = items.findIndex((i) => !POPULAR.has(i.key.slice(4)));
  if (firstOther >= 0) expect(items.slice(firstOther).some((i) => POPULAR.has(i.key.slice(4)))).toBe(false);
}

const QUERIES = ['pollo', 'arroz', 'habichuelas', 'leche', 'huevo', 'aceite', 'plátano', 'pan', 'queso', 'cerdo'];

describe('v2.1 claims (24 November 2026)', () => {
  // 1. Búsqueda: solo preferidos, populares primero.
  it('1. FTS search: only preferred records, popular ones first', async () => {
    for (const q of QUERIES) {
      const items = await searchGenericFoods(db, q, 'es', 25, true);
      const preferred = new Set(sqlite.prepare('SELECT id FROM foods WHERE preferred = 1').all().map((r) => r.id as string));
      expect(items.every((i) => preferred.has(i.key.slice(4)))).toBe(true);
      expectPopularFirst(items);
    }
  });

  // Fixed on 24 November 2026: the web path (no FTS5) now sorts popular foods first, like the FTS path.
  it('1. web search (LIKE, no FTS5): only preferred records, popular ones first', async () => {
    const broken: Record<string, string[]> = {};
    for (const q of QUERIES) {
      const items = await searchGenericFoods(db, q, 'es', 25, false);
      const firstOther = items.findIndex((i) => !POPULAR.has(i.key.slice(4)));
      // Names of popular foods that come after the first non-popular one (should be none).
      const popularAfter = firstOther < 0 ? [] : items.slice(firstOther).filter((i) => POPULAR.has(i.key.slice(4))).map((i) => i.name);
      if (popularAfter.length) broken[q] = popularAfter;
    }
    expect(broken).toEqual({});
  });

  // 2. Conversiones de peso: no duplicadas.
  it('2. «100 g» appears at most once per food, and «1 oz (28,35 g)» is never next to a USDA «1 oz» with the same grams', async () => {
    expect(one<number>("SELECT count(*) FROM (SELECT food_id FROM portions WHERE label_es = '100 g' GROUP BY food_id HAVING count(*) > 1)")).toBe(0);
    const dup = one<number>(
      "SELECT count(*) FROM (SELECT food_id FROM portions WHERE label_es LIKE '1 oz (28%' GROUP BY food_id HAVING count(*) > 1)",
    );
    expect(dup).toBe(0);
    const oats = await getGenericFood(db, 'US2346396', 'es');
    expect(oats?.servings.filter((s) => s.label === '100 g')).toHaveLength(1);
  });

  // 2b. Las conversiones no deben pasar por medidas caseras (la base no guarda `origen`).
  // Kept skipped by decision (24 Nov 2026): «100 g» and «1 oz (28,35 g)» are weight portions and say so in their label.
  it.skip('2b. FALLA: the app data keeps the origin of conversion portions (origen), so it can tell them from household measures', () => {
    // Fuente (base-nutricional/nutricion.sqlite, tabla porciones) tiene `origen`; scripts/build-generic-foods.js
    // (SOURCE portions → INSERT INTO portions) lo descarta, y la tabla portions de la app no tiene la columna.
    // Resultado: «1 oz (28,35 g)» (542 alimentos) aparece como una porción más junto a las medidas caseras.
    const columns = sqlite.prepare('PRAGMA table_info(portions)').all().map((c) => c.name);
    expect(columns).toContain('origen');
  });

  // 3. Sin dato = undefined, nunca 0; los totales solo cuentan lo que tiene dato.
  it('3. a missing sugar/fiber/sodium stays undefined in the app, never 0', async () => {
    const noSodium = sqlite.prepare('SELECT id FROM foods WHERE sodium IS NULL LIMIT 1').all()[0].id as string;
    const food = await getGenericFood(db, noSodium, 'es');
    expect(food).not.toBeNull();
    expect(food!.per100g.sodium).toBeUndefined();
    expect(food!.per100g).not.toHaveProperty('sodium');
    const noSugar = await getGenericFood(db, 'US169112', 'es');
    expect(noSugar?.per100g.sugar).toBeUndefined();
  });

  it('3. sumMicros counts only the foods with a value, and says how many had one', async () => {
    const withFiber = await getGenericFood(db, 'US168878', 'es'); // arroz blanco cocido
    const withoutFiber = await getGenericFood(db, 'US172390', 'es'); // alitas: fibra sin dato
    expect(withFiber?.per100g.fiber).toBeDefined();
    expect(withoutFiber?.per100g.fiber).toBeUndefined();
    const entries = [microsForGrams(withFiber!.per100g, 100), microsForGrams(withoutFiber!.per100g, 100)];
    const totals = sumMicros(entries);
    expect(totals.fiber.withData).toBe(1);
    expect(totals.fiber.amount).toBeCloseTo(withFiber!.per100g.fiber!, 6);
    expect(totals.total).toBe(2);
  });

  // 4. Azúcar mayor que carbohidratos.
  it('4. US169112 (mixed sources: TACO macros, USDA sugar) does not show its sugar', async () => {
    const item = await getGenericFood(db, 'US169112', 'es');
    expect(item?.reference).toMatch(/^taco:/);
    expect(item?.per100g.sugar).toBeUndefined();
  });

  // Fixed on 24 November 2026: the file still has 83 USDA foods with more sugar than carbs, but the app hides that
  // sugar (plausibleSugar, 0.5 g of rounding) and the build script drops it for the next file.
  it('4b. no food shown has more sugar than carbohydrates (beyond 0.5 g of rounding)', async () => {
    const rows = sqlite.prepare('SELECT id FROM foods WHERE sugar > carbs + 0.5').all() as { id: string }[];
    expect(rows.length).toBeGreaterThan(0);
    for (const { id } of rows) {
      const item = await getGenericFood(db, id, 'es');
      if (item?.per100g.sugar !== undefined) expect(item.per100g.sugar).toBeLessThanOrEqual(item.per100g.carbs + 0.5);
    }
    expect((await getGenericFood(db, 'US171627', 'es'))?.per100g.sugar).toBeUndefined();
  });

  // 5. Actualización: favoritos y entradas con su copia.
  it('5. every food of the list still opens by id (favourites and history keep working)', async () => {
    for (const id of ['US169112', 'US167746', 'US171627', 'US2710186']) {
      expect(await getGenericFood(db, id, 'es')).not.toBeNull();
    }
  });

  // Kept skipped by decision (24 Nov 2026): favourites show the current version of a food on purpose (src/app/food.tsx);
  // diary entries keep their own logged values.
  it.skip('5b. FALLA: a favourite of a generic food shows the copy it saved, not the values of the new file', async () => {
    // v3 (commit b8ce76b) had kcal 29 for US167746 «Limones, crudos, sin cáscara»; v5 has 26.5. setFavorite() saves
    // the copy in food_cache (src/db/repo.ts cacheFood), but resolveFood() reads 'gen:' keys from the bundled file
    // (src/lib/foods.ts, case 'gen'), never from food_cache. Entries do keep their own kcal, macros and micros (repo.ts).
    const item = await getGenericFood(db, 'US167746', 'es');
    expect(item?.per100g.kcal).toBe(29);
  });
});
