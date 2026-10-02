/// <reference types="jest" />
/*
 * The traffic light (improvement 24) and the Plato Come Feliz (improvement 21): the rules on made-up
 * foods, then real foods of the bundled generic list and the built-in list.
 */
import { GROUPED_IDS } from '../../data/foodGroups';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { foodLight, nrfScore, plateOf, type FoodQuality } from '../foodQuality';
import { formatNumber, percentsTo100 } from '../format';
import { macroEnergyShare } from '../nutrition';
import { qualityOf, type FoodRow } from '../genericFoods';
import { localFoodToItem } from '../search';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts: { readOnly: boolean }) => { prepare(sql: string): { get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */

const rich = { satFat: 0.1, vitA: 400, vitC: 30, calcium: 100, iron: 2, magnesium: 50, potassium: 500 };
const food = (quality: FoodQuality, per100g = { kcal: 100, protein: 5, carbs: 10, fat: 1, fiber: 3, sugar: 2, sodium: 50 }) => ({ per100g, quality });

describe('the score: nutrients for their calories (NRF8.3)', () => {
  it('needs every value; nothing for water, black coffee or diet drinks', () => {
    expect(nrfScore({ kcal: 100, protein: 5, carbs: 10, fat: 1, sugar: 2, sodium: 50 }, { group: 'veg', nutrients: rich })).toBeNull();
    expect(nrfScore({ kcal: 2, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 5 }, { group: 'drink', nutrients: rich })).toBeNull();
    expect(nrfScore(food({ group: 'veg' }).per100g, { group: 'veg' })).toBeNull();
  });

  it('the sugar of fruit, vegetables and plain dairy is their own; in syrup it counts', () => {
    const sweet = { kcal: 60, protein: 1, carbs: 15, fat: 0, fiber: 2, sugar: 13, sodium: 1 };
    const plain = nrfScore(sweet, { group: 'fruit', nutrients: rich })!;
    expect(plain).toBeGreaterThan(nrfScore(sweet, { group: 'fruit', sweetened: true, nutrients: rich })!);
    expect(plain).toBeGreaterThan(nrfScore(sweet, { group: 'treat', nutrients: rich })!);
  });
});

describe('the 2026 pyramid adjusts the color', () => {
  const poor = { satFat: 8, vitA: 0, vitC: 0, calcium: 5, iron: 0.2, magnesium: 3, potassium: 20 };
  const poorPer100 = { kcal: 400, protein: 2, carbs: 60, fat: 15, fiber: 0, sugar: 35, sodium: 300 };

  it('protein foods, dairy, vegetables and fruit are never orange or red', () => {
    for (const group of ['protein', 'dairy', 'veg', 'fruit'] as const) expect(foodLight(food({ group, nutrients: poor }, poorPer100))).toBe('yellow');
  });

  it('roots and grains «con medida»; fried or sweetened, orange', () => {
    expect(foodLight(food({ group: 'starch', nutrients: rich }))).toBe('yellow');
    expect(foodLight(food({ group: 'starch', nutrients: poor }, poorPer100))).toBe('yellow');
    expect(foodLight(food({ group: 'starch', fried: true, nutrients: rich }))).toBe('orange');
    expect(foodLight(food({ group: 'starch', sweetened: true, nutrients: poor }, poorPer100))).toBe('red');
  });

  it('healthy fats «con medida»; butter and lard orange', () => {
    expect(foodLight(food({ group: 'fat', nutrients: poor }, poorPer100))).toBe('yellow');
    expect(foodLight(food({ group: 'fat', solidFat: true, nutrients: rich }))).toBe('orange');
  });

  it('sweets, processed meats and drinks at most orange; alcohol red; red when the score is very low', () => {
    expect(foodLight(food({ group: 'treat', nutrients: rich }))).toBe('orange');
    expect(foodLight(food({ group: 'treat', nutrients: poor }, poorPer100))).toBe('red');
    expect(foodLight(food({ group: 'processed', nutrients: rich }))).toBe('orange');
    expect(foodLight(food({ group: 'drink', nutrients: rich }))).toBe('orange');
    expect(foodLight(food({ group: 'drink', alcohol: true, nutrients: rich }))).toBe('red');
  });

  it('anything fried at most orange; «other» (spices, baby food…) has no color', () => {
    expect(foodLight(food({ group: 'protein', fried: true, nutrients: rich }))).toBe('orange');
    expect(foodLight(food({ group: 'other', nutrients: rich }))).toBeNull();
    expect(foodLight({ per100g: food({ group: 'veg' }).per100g })).toBeNull();
  });
});

describe('real foods', () => {
  const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
  const generic = (name: string) => {
    const row = db.prepare('SELECT * FROM foods WHERE name_es = ?').get(name) as FoodRow | undefined;
    if (!row) throw new Error(`not in the list: ${name}`);
    const per100g = { kcal: row.kcal, protein: row.protein, carbs: row.carbs, fat: row.fat, fiber: row.fiber ?? undefined, sugar: row.sugar ?? undefined, sodium: row.sodium ?? undefined };
    return foodLight({ per100g, quality: qualityOf(row) });
  };

  it('in the generic list', () => {
    expect(generic('Espinaca, cruda')).toBe('green');
    expect(generic('Leche, entera')).toBe('green');
    expect(generic('Pan, blanco')).toBe('yellow');
    expect(generic('Aceite de oliva')).toBe('yellow');
    expect(generic('Tocineta (bacon), cruda')).not.toMatch(/green|yellow/);
    expect(generic('Papa, papas fritas a la francesa, comida rápida')).toBe('orange');
    expect(generic('Agua, del grifo')).toBeNull();
  });

  const local = (id: string) => {
    const f = LOCAL_FOODS.find((x) => x.id === id);
    if (!f) throw new Error(id);
    return foodLight(localFoodToItem(f, 'es'));
  };

  it('in the built-in list: only foods with a USDA record get a color', () => {
    expect(local('b-huevo-hervido')).toBe('green');
    expect(local('b-pechuga-plancha')).toBe('green');
    expect(local('b-lentejas')).toBe('green');
    expect(local('fr-mango')).toBe('green');
    expect(local('b-arroz-blanco-hervido')).toBe('yellow');
    expect(local('do-casabe')).toBe('yellow');
    expect(local('do-tostones')).toBe('orange');
    expect(local('b-mantequilla')).toBe('orange');
    expect(local('b-azucar')).toBe('red');
    expect(local('dr-refresco-cola')).toBe('red');
    expect(local('dr-cerveza')).toBe('red');
    // A home recipe with no USDA record: no color (the owner's decision).
    expect(local('do-mangu')).toBeNull();
    expect(local('do-sancocho')).toBeNull();
  });

  it('every food listed by id exists in the built-in list', () => {
    const ids = new Set(LOCAL_FOODS.map((f) => f.id));
    expect(GROUPED_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe('food groups of the generic list (scripts/food-groups.js)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { groupOf } = require('../../../scripts/food-groups.js') as { groupOf: (f: { category_es: string; name_es: string }) => { group: string; fried: boolean; solidFat: boolean; sweetened: boolean; alcohol: boolean } };

  it('category first, then the name: roots and plantains are starch, avocado a fat, bacon processed', () => {
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Mangos, crudos' }).group).toBe('fruit');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Plátanos, verdes, hervidos' }).group).toBe('starch');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Jugo de naranja, crudo' }).group).toBe('drink');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Aguacates, crudos' }).group).toBe('fat');
    expect(groupOf({ category_es: 'Productos lácteos y huevos', name_es: 'Huevo, entero, cocido, duro' }).group).toBe('protein');
    expect(groupOf({ category_es: 'Productos lácteos y huevos', name_es: 'Queso Oaxaca, sólido' }).group).toBe('dairy');
    expect(groupOf({ category_es: 'Productos de cerdo', name_es: 'Tocineta (bacon), cruda' }).group).toBe('processed');
    expect(groupOf({ category_es: 'Vegetales y productos de vegetales', name_es: 'Hojas de batata, crudas' }).group).toBe('veg');
    expect(groupOf({ category_es: 'Productos de panadería', name_es: 'Galletas, con chispas de chocolate' }).group).toBe('treat');
    expect(groupOf({ category_es: 'Platos mixtos con carne', name_es: 'Albóndigas, estilo puertorriqueño' }).group).toBe('mixed');
  });

  it('flags: fried, butter and lard, sweetened, alcohol', () => {
    expect(groupOf({ category_es: 'Vegetales fritos', name_es: 'Yuca frita' })).toMatchObject({ group: 'starch', fried: true });
    expect(groupOf({ category_es: 'Mantequilla y grasas animales', name_es: 'Mantequilla, con sal' })).toMatchObject({ group: 'fat', solidFat: true });
    expect(groupOf({ category_es: 'Peras', name_es: 'Pera, enlatada, en almíbar' })).toMatchObject({ group: 'fruit', sweetened: true });
    expect(groupOf({ category_es: 'Cerveza', name_es: 'Cerveza, regular' })).toMatchObject({ group: 'drink', alcohol: true });
  });
});

describe('Plato Come Feliz (improvement 21)', () => {
  it('grams of each part; drinks aren’t on the plate; foods without a group are «Sin clasificar»', () => {
    const p = plateOf([
      { grams: 130, group: 'protein' },
      { grams: 100, group: 'veg' },
      { grams: 158, group: 'starch' },
      { grams: 250, group: 'drink' },
      { grams: 50, group: 'fat' },
      { grams: 80, group: null },
    ]);
    expect(p).toMatchObject({ grams: { protein: 130, vegFruit: 100, starch: 158, fat: 50, mixed: 0, other: 0, unclassified: 80 }, total: 518, unknown: 1, hint: 'lessStarch' });
    // Only foods without a group: nothing to draw.
    expect(plateOf([{ grams: 200, group: null }])).toBeNull();
  });

  it('the hint: protein and vegetables first, roots and grains small', () => {
    expect(plateOf([{ grams: 150, group: 'protein' }, { grams: 150, group: 'veg' }, { grams: 100, group: 'starch' }])?.hint).toBe('good');
    expect(plateOf([{ grams: 150, group: 'protein' }, { grams: 100, group: 'starch' }])?.hint).toBe('addVeg');
    expect(plateOf([{ grams: 150, group: 'fruit' }, { grams: 100, group: 'starch' }])?.hint).toBe('addProtein');
    expect(plateOf([{ grams: 300, group: 'mixed' }, { grams: 50, group: 'veg' }])?.hint).toBe('mixed');
    expect(plateOf([{ grams: 250, group: 'drink' }])).toBeNull();
    expect(plateOf([])).toBeNull();
  });
});

describe('percentages that add up to 100 (redesign, REG05 and REG06)', () => {
  it('the spec’s lunch: 50 g protein, 75 g carbohydrates, 30 g fat → 26 / 39 / 35 % of the energy', () => {
    const share = macroEnergyShare({ kcal: 770, protein: 50, carbs: 75, fat: 30 });
    expect(percentsTo100([share.protein, share.carbs, share.fat])).toEqual([26, 39, 35]);
    // 770 of a 2,000 kcal goal is 38.5 %.
    expect(formatNumber((770 / 2000) * 100, 'es', 1)).toBe('38.5');
  });

  it('always 100: the largest remainders get the points left; zero stays zero', () => {
    expect(percentsTo100([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentsTo100([130, 100, 158, 50, 80]).reduce((s, v) => s + v, 0)).toBe(100);
    expect(percentsTo100([0, 5, 0])).toEqual([0, 100, 0]);
    expect(percentsTo100([0, 0])).toEqual([0, 0]);
  });
});
