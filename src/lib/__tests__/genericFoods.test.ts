/// <reference types="jest" />
/*
 * The generic food list as shipped (assets/data/generic-foods.db), read with real SQLite
 * (node:sqlite), and the script that builds it.
 */
import { parseReference } from '../dataSources';
import { GENERIC_DB_VERSION, GENERIC_FOOD_COUNT, getGenericFood, isComplete, searchGenericFoods, withoutShownNames, type Queryable } from '../genericFoods';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { normalizeText, searchLocalFoods } from '../search';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins and a Node script; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const crypto = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(e: string): string } } };
const fs = require('node:fs') as { readFileSync(p: string): unknown };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => unknown[] } };
};
const builder = require('../../../scripts/build-generic-foods.js') as {
  normalize: (s: string) => string;
  portionLabel: (s: string) => string;
  prepare: (foods: Record<string, string>[], portions: Record<string, string>[], popular: Record<string, string>[]) => {
    foods: { id: string; name_es: string; search: string; popular: number }[];
    portions: { label_es: string }[];
  };
};
/* eslint-enable @typescript-eslint/no-require-imports */

declare const __dirname: string; // set by Node; the app's tsconfig has no Node types

const file = path.join(__dirname, '..', '..', '..', 'assets', 'data', 'generic-foods.db');
const sqlite = new DatabaseSync(file, { readOnly: true });
const db: Queryable = {
  getAllAsync: async <T,>(sql: string, ...params: (string | number)[]) => sqlite.prepare(sql).all(...params) as T[],
};

describe('generic foods (USDA, bundled, offline)', () => {
  it('has the whole list, with household portions for most foods', () => {
    const [{ n }] = sqlite.prepare('SELECT count(*) AS n FROM foods').all() as { n: number }[];
    const [{ p }] = sqlite.prepare('SELECT count(DISTINCT food_id) AS p FROM portions').all() as { p: number }[];
    expect(n).toBeGreaterThan(13_000);
    expect(p / n).toBeGreaterThan(0.9);
  });

  it('finds Dominican words, popular foods first, with portions and 100 g', async () => {
    const items = await searchGenericFoods(db, 'habichuelas rojas', 'es');
    expect(items[0].name).toMatch(/^Habichuelas rojas/);
    expect(items[0].key).toMatch(/^gen:US\d+$/);
    expect(items[0].source).toBe('generic');
    expect(items[0].servings.at(-1)).toEqual({ label: '100 g', grams: 100 });
  });

  it('searches in either language and shows the app language', async () => {
    const es = await searchGenericFoods(db, 'chicken breast', 'es');
    expect(es[0].name).toMatch(/pollo/i);
    expect(es[0].name).toMatch(/pechuga/i);
    const en = await searchGenericFoods(db, 'pechuga de pollo', 'en');
    expect(en[0].name).toMatch(/^chicken.*breast/i);
  });

  it('cites its USDA record (linked in the food screen)', async () => {
    const [rice] = await searchGenericFoods(db, 'arroz blanco cocido', 'es');
    const ref = parseReference(rice.reference);
    expect(ref?.table).toBe('USDA FoodData Central');
    expect(ref?.url).toMatch(/^https:\/\/fdc\.nal\.usda\.gov\/food-details\/\d+\/nutrients$/);
  });

  it('opens a food by id with its portions, or null', async () => {
    const rice = await getGenericFood(db, 'US168878', 'es');
    expect(rice?.servings[0]).toEqual({ label: '1 taza', grams: 158 });
    expect(rice?.per100g.kcal).toBe(130);
    expect(await getGenericFood(db, 'US0', 'es')).toBeNull();
  });

  it("doesn't repeat a name the built-in list already shows", async () => {
    const local = searchLocalFoods(LOCAL_FOODS, 'yuca', 'es');
    const generic = await searchGenericFoods(db, 'yuca', 'es');
    expect(local.map((f) => f.name)).toContain('Yuca frita');
    expect(generic.map((f) => f.name)).toContain('Yuca frita');
    const shown = withoutShownNames(generic, local).map((f) => f.name);
    expect(shown).not.toContain('Yuca frita');
    expect(shown).toContain('Casabe');
  });

  it('never returns everything for an empty or one-letter search', async () => {
    expect(await searchGenericFoods(db, '', 'es')).toEqual([]);
    expect(await searchGenericFoods(db, ' a ', 'es')).toEqual([]);
  });

  it('keeps kcal consistent with macros in almost all foods', () => {
    const rows = sqlite.prepare('SELECT kcal, protein, carbs, fat FROM foods WHERE kcal >= 50').all() as {
      kcal: number; protein: number; carbs: number; fat: number;
    }[];
    const off = rows.filter((r) => Math.abs(4 * r.protein + 4 * r.carbs + 9 * r.fat - r.kcal) / r.kcal > 0.25);
    // Alcohol, sugar alcohols and very high fiber explain the few exceptions.
    expect(off.length / rows.length).toBeLessThan(0.02);
  });
});

describe('generic foods builder (scripts/build-generic-foods.js)', () => {
  it('normalizes text exactly like the app searches it', () => {
    for (const s of ['Plátano MADURO, frito', 'Ñame (cocido)', 'Café con leche 2%', 'Jugo de chinola—natural']) {
      expect(builder.normalize(s)).toBe(normalizeText(s));
    }
  });

  it('tidies portion labels', () => {
    expect(builder.portionLabel('1.0 taza')).toBe('1 taza');
    expect(builder.portionLabel('2.50 cda')).toBe('2.5 cda');
    expect(builder.portionLabel('0.5 taza, picada')).toBe('0.5 taza, picada');
  });

  it("uses the short popular name only when its value is USDA's own", () => {
    const food = (id: string) => ({ id, nombre_es: `Nombre USDA ${id}`, nombre_en: 'x', kcal: '100', proteina_g: '1', carbohidratos_g: '20', grasa_g: '1', sinonimos: '' });
    const { foods } = builder.prepare(
      [food('US1'), food('US2')],
      [],
      [
        { alimento_id: 'US1', nombre_es: 'Corto 1', sinonimos: 'moro', valor_recomendado_origen: 'USDA' },
        { alimento_id: 'US2', nombre_es: 'Yuca hervida', sinonimos: '', valor_recomendado_origen: 'UK_CoFID_2021 (valor central)' },
      ],
    );
    expect(foods.map((f) => f.name_es)).toEqual(['Corto 1', 'Nombre USDA US2']);
    expect(foods[0].search).toContain('moro');
    expect(foods.every((f) => f.popular === 1)).toBe(true);
  });
});

describe('the bundled file and its version (audit, 3 October 2026)', () => {
  // Installed apps copy the file once per GENERIC_DB_VERSION: a new file under the same version would never
  // reach them. Changing the file means bumping the version and writing its new fingerprint here.
  const FINGERPRINT: Record<number, string> = {
    3: '6064de937572d72a521a0684533c54368328a292764705ef2f81282a09bfd5b4',
  };

  it('the file is the one of this version', () => {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    expect(FINGERPRINT[GENERIC_DB_VERSION]).toBe(hash);
  });

  it('a complete copy passes the check; a broken or older one does not', async () => {
    expect(await isComplete(db)).toBe(true);
    // A copy of an earlier version: right count, but without this version's columns.
    const old = new DatabaseSync(':memory:') as unknown as { exec(sql: string): void; prepare(sql: string): { all(...p: unknown[]): unknown[] } };
    old.exec(`CREATE TABLE meta (key TEXT, value TEXT); INSERT INTO meta VALUES ('foods', '${GENERIC_FOOD_COUNT}'); CREATE TABLE foods (id TEXT, grp TEXT);`);
    const oldDb: Queryable = { getAllAsync: async (sql: string, ...p: (string | number)[]) => old.prepare(sql).all(...p) as never };
    expect(await isComplete(oldDb)).toBe(false);
    const empty: Queryable = { getAllAsync: async () => [] as never };
    expect(await isComplete(empty)).toBe(false);
  });
});
