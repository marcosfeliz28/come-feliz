/// <reference types="jest" />
import { LOCAL_NUTRIENTS } from '../../data/localNutrients';
import { LOCAL_FOODS } from '../../data/foods-latam';
import type { LocalFood } from '../types';
import type { QualityNutrients } from '../foodQuality';
import { localFoodToItem, searchLocalFoods } from '../search';

const NUTRIENT_KEYS: (keyof QualityNutrients)[] = [
  'fiber',
  'sugar',
  'sodium',
  'satFat',
  'vitA',
  'vitC',
  'calcium',
  'iron',
  'magnesium',
  'potassium',
];

const ENTRIES = Object.entries(LOCAL_NUTRIENTS);
const FOOD_IDS = new Set(LOCAL_FOODS.map((f) => f.id));

describe('LOCAL_NUTRIENTS shape', () => {
  it('is not empty', () => {
    expect(ENTRIES.length).toBeGreaterThan(50);
  });

  it('is keyed by ids of foods that exist in LOCAL_FOODS', () => {
    const orphans = ENTRIES.map(([id]) => id).filter((id) => !FOOD_IDS.has(id));
    expect(orphans).toEqual([]);
  });

  it('has only known nutrient keys, each a plain number', () => {
    const bad: string[] = [];
    for (const [id, nutrients] of ENTRIES) {
      if (typeof nutrients !== 'object' || nutrients === null || Array.isArray(nutrients)) {
        bad.push(id);
        continue;
      }
      for (const [key, value] of Object.entries(nutrients)) {
        if (!(NUTRIENT_KEYS as string[]).includes(key) || typeof value !== 'number') {
          bad.push(`${id}.${key}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('has at least one nutrient per entry', () => {
    const empty = ENTRIES.filter(([, n]) => Object.keys(n).length === 0).map(([id]) => id);
    expect(empty).toEqual([]);
  });
});

describe('LOCAL_NUTRIENTS values', () => {
  it('has no negative values', () => {
    const bad = ENTRIES.flatMap(([id, n]) =>
      NUTRIENT_KEYS.filter((k) => n[k] !== undefined && (n[k] as number) < 0).map((k) => `${id}.${k}=${n[k]}`),
    );
    expect(bad).toEqual([]);
  });

  it('has no NaN or infinite values', () => {
    const bad = ENTRIES.flatMap(([id, n]) =>
      NUTRIENT_KEYS.filter((k) => n[k] !== undefined && !Number.isFinite(n[k])).map((k) => `${id}.${k}=${n[k]}`),
    );
    expect(bad).toEqual([]);
  });

  it('keeps fiber, sugar and saturated fat within 0-100 g per 100 g', () => {
    const bad = ENTRIES.flatMap(([id, n]) =>
      (['fiber', 'sugar', 'satFat'] as const)
        .filter((k) => n[k] !== undefined && (n[k] as number) > 100)
        .map((k) => `${id}.${k}=${n[k]}`),
    );
    expect(bad).toEqual([]);
  });

  it('keeps fiber + sugar + saturated fat at or below 100 g per 100 g', () => {
    // A food cannot contain more than 100 g of these three in 100 g; a larger sum means a unit or copy error.
    const bad = ENTRIES.filter(([, n]) => (n.fiber ?? 0) + (n.sugar ?? 0) + (n.satFat ?? 0) > 100).map(
      ([id]) => id,
    );
    expect(bad).toEqual([]);
  });

  it('keeps sodium and potassium in plausible milligram ranges', () => {
    const bad = ENTRIES.flatMap(([id, n]) =>
      (['sodium', 'potassium'] as const)
        .filter((k) => n[k] !== undefined && (n[k] as number) > 100000)
        .map((k) => `${id}.${k}=${n[k]}`),
    );
    expect(bad).toEqual([]);
  });

  // Macros vs calories: LOCAL_NUTRIENTS holds no energy or macronutrient values (only fiber,
  // sugars, saturated fat, sodium, vitamins and minerals), so there is nothing to reconcile here.
  // The calorie/macro check lives in foods-latam.test.ts, which covers LOCAL_FOODS.
});

describe('search lookups with LOCAL_NUTRIENTS', () => {
  const foodById = (id: string): LocalFood => {
    const food = LOCAL_FOODS.find((f) => f.id === id);
    if (!food) throw new Error(`missing food ${id}`);
    return food;
  };

  const cases: { query: string; id: string; expected: QualityNutrients }[] = [
    { query: 'lentejas', id: 'b-lentejas', expected: { fiber: 7.9, sugar: 1.8, sodium: 2, iron: 3.33 } },
    { query: 'mango', id: 'fr-mango', expected: { fiber: 1.6, sugar: 13.66, vitC: 36.4, potassium: 168 } },
    { query: 'tostones', id: 'do-tostones', expected: { fiber: 3.5, sugar: 3.63, sodium: 2, potassium: 482 } },
    { query: 'salmon', id: 'b-salmon', expected: { vitA: 69, vitC: 3.7, sodium: 61, magnesium: 30 } },
    { query: 'aguacate', id: 'fr-aguacate', expected: { fiber: 5.6, satFat: 1.96, vitC: 17.4, potassium: 351 } },
  ];

  it.each(cases)('"$query" returns $id first, with its nutrients', ({ query, id, expected }) => {
    const results = searchLocalFoods(LOCAL_FOODS, query, 'es');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].key).toBe(`local:${id}`);
    expect(results[0].quality?.nutrients).toEqual(LOCAL_NUTRIENTS[id]);
    expect(results[0].quality?.nutrients).toMatchObject(expected);
  });

  it('attaches the nutrients from LOCAL_NUTRIENTS to the item built for a food', () => {
    const item = localFoodToItem(foodById('fr-aguacate'), 'es');
    expect(item.quality?.nutrients).toBe(LOCAL_NUTRIENTS['fr-aguacate']);
  });

  it('leaves nutrients out, rather than zero, for a food without an entry', () => {
    const withoutEntry = LOCAL_FOODS.find((f) => !LOCAL_NUTRIENTS[f.id]);
    if (!withoutEntry) return;
    const item = localFoodToItem(withoutEntry, 'es');
    expect(item.quality?.nutrients).toBeUndefined();
  });
});

describe('unknown foods', () => {
  it('return no results for a query that matches nothing', () => {
    expect(searchLocalFoods(LOCAL_FOODS, 'xyzzyqwertyunicornio', 'es')).toEqual([]);
    expect(searchLocalFoods(LOCAL_FOODS, 'xyzzyqwertyunicornio', 'en')).toEqual([]);
  });

  it('return no results for an empty query', () => {
    expect(searchLocalFoods(LOCAL_FOODS, '', 'es')).toEqual([]);
    expect(searchLocalFoods(LOCAL_FOODS, '   ', 'es')).toEqual([]);
  });

  it('return no results when there are no foods', () => {
    expect(searchLocalFoods([], 'mango', 'es')).toEqual([]);
  });

  it('have no nutrient entry, and do not throw', () => {
    expect(LOCAL_NUTRIENTS['zz-no-existe']).toBeUndefined();
    const fake: LocalFood = {
      id: 'zz-no-existe',
      name: { es: 'Inexistente', en: 'Nonexistent' },
      category: LOCAL_FOODS[0].category,
      per100g: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
      servings: [{ label: { es: '1 porción', en: '1 serving' }, grams: 100 }],
    };
    expect(() => localFoodToItem(fake, 'es')).not.toThrow();
    expect(localFoodToItem(fake, 'es').quality?.nutrients).toBeUndefined();
  });
});
