/// <reference types="jest" />
/*
 * src/lib/foods.ts: custom foods and recipes turned into foods (per-100 g maths, edge weights), a food rebuilt
 * from a diary entry, and resolving a key from each source. The database and the generic-food database are faked.
 */
const mockRepo = {
  getCachedFood: jest.fn(),
  getCustomFood: jest.fn(),
  getRecipe: jest.fn(),
  listFavoriteKeys: jest.fn(),
};
jest.mock('../../db/repo', () => ({
  getCachedFood: (k: string) => mockRepo.getCachedFood(k),
  getCustomFood: (id: number) => mockRepo.getCustomFood(id),
  getRecipe: (id: number) => mockRepo.getRecipe(id),
  listFavoriteKeys: () => mockRepo.listFavoriteKeys(),
}));
const mockGenericFood = jest.fn();
jest.mock('../genericFoods', () => ({
  genericDb: async () => 'DB',
  getGenericFood: (db: unknown, id: string, locale: string) => mockGenericFood(db, id, locale),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import {
  customFoodToItem,
  entryToItem,
  listFavoriteFoods,
  recipePerServing,
  recipeToItem,
  recipeTotalGrams,
  recipeYieldGrams,
  rememberFood,
  resolveFood,
} from '../foods';
import type { CustomFood, Recipe } from '../../db/repo';
import type { FoodItem, LogEntry } from '../types';
/* eslint-enable import/first */

const custom = (over: Partial<CustomFood> = {}): CustomFood => ({
  id: 7, name: 'Barra', brand: null, barcode: null, servingLabel: '1 barra', servingGrams: 50, kcal: 200, protein: 10, carbs: 20, fat: 8, ...over,
});
const recipe = (over: Partial<Recipe> = {}): Recipe => ({
  id: 3,
  name: 'Sancocho',
  servings: 2,
  cookedGrams: null,
  items: [
    { foodKey: 'local:a', name: 'a', grams: 100, kcal: 100, protein: 10, carbs: 5, fat: 2 },
    { foodKey: 'local:b', name: 'b', grams: 300, kcal: 300, protein: 20, carbs: 15, fat: 6 },
  ],
  ...over,
});
const entry = (over: Partial<LogEntry> = {}): LogEntry => ({
  id: 1, date: '2026-11-29', meal: 'lunch', foodKey: 'off:123', name: 'Galleta', brand: 'Marca', grams: 60, servingLabel: '2 galletas', quantity: 2,
  kcal: 300, protein: 6, carbs: 45, fat: 12, fiber: 3, sugar: null, sodium: 120, createdAt: 0, ...over,
});

beforeEach(() => jest.clearAllMocks());

describe('customFoodToItem', () => {
  it('per-100 g values come from the serving; the serving and «100 g» are offered', () => {
    const item = customFoodToItem(custom({ brand: 'Marca', barcode: '123' }));
    expect(item).toMatchObject({ key: 'custom:7', source: 'custom', name: 'Barra', brand: 'Marca', barcode: '123' });
    expect(item.per100g).toEqual({ kcal: 400, protein: 20, carbs: 40, fat: 16 });
    expect(item.servings).toEqual([{ label: '1 barra', grams: 50 }, { label: '100 g', grams: 100 }]);
  });

  it('a 100 g serving is not repeated; null brand and barcode become absent', () => {
    const item = customFoodToItem(custom({ servingGrams: 100, servingLabel: 'ración' }));
    expect(item.servings).toEqual([{ label: 'ración', grams: 100 }]);
    expect(item.brand).toBeUndefined();
    expect(item.barcode).toBeUndefined();
  });

  it('a serving of 0 g gives zeros, never Infinity or NaN', () => {
    expect(customFoodToItem(custom({ servingGrams: 0 })).per100g).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
  });
});

describe('recipe weights and servings', () => {
  it('total grams is the sum of the ingredients; empty is 0', () => {
    expect(recipeTotalGrams(recipe())).toBe(400);
    expect(recipeTotalGrams({ items: [] })).toBe(0);
  });

  it('the yield is the cooked weight when it was weighed, else the raw sum (0, negative or null are «not weighed»)', () => {
    expect(recipeYieldGrams(recipe({ cookedGrams: 320 }))).toBe(320);
    expect(recipeYieldGrams(recipe({ cookedGrams: 0 }))).toBe(400);
    expect(recipeYieldGrams(recipe({ cookedGrams: -5 }))).toBe(400);
    expect(recipeYieldGrams(recipe({ cookedGrams: null }))).toBe(400);
  });

  it('a serving is the dish divided by the servings, also fractional ones', () => {
    expect(recipePerServing(recipe())).toEqual({ grams: 200, kcal: 200, protein: 15, carbs: 10, fat: 4 });
    expect(recipePerServing(recipe({ servings: 0.5 })).grams).toBe(800);
    expect(recipePerServing(recipe({ servings: 2.5 })).kcal).toBeCloseTo(160);
  });

  it('servings of 0 or less count as 1 (no division by zero)', () => {
    expect(recipePerServing(recipe({ servings: 0 })).kcal).toBe(400);
    expect(recipePerServing(recipe({ servings: -3 })).grams).toBe(400);
  });

  it('a recipe with no ingredients is all zeros', () => {
    expect(recipePerServing(recipe({ items: [] }))).toEqual({ grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0 });
  });
});

describe('recipeToItem', () => {
  it('spreads the totals over the weight of the finished dish and rounds the serving to 0.1 g', () => {
    const item = recipeToItem(recipe({ cookedGrams: 300 }), 'plato');
    expect(item).toMatchObject({ key: 'recipe:3', source: 'recipe', name: 'Sancocho' });
    expect(item.per100g.kcal).toBeCloseTo((400 * 100) / 300);
    expect(item.servings).toEqual([{ label: 'plato', grams: 150 }, { label: '100 g', grams: 100 }]);
    expect(recipeToItem(recipe({ servings: 3 }), 'x').servings[0]!.grams).toBe(133.3);
  });

  it('an empty recipe gives zero nutrients, not NaN', () => {
    const item = recipeToItem(recipe({ items: [] }), 'x');
    expect(item.per100g).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
    expect(item.servings[0]!.grams).toBe(0);
  });
});

describe('entryToItem', () => {
  it('rebuilds the food with its micronutrients per 100 g; a null one stays absent', () => {
    const item = entryToItem(entry());
    expect(item).toMatchObject({ key: 'off:123', source: 'off', name: 'Galleta', brand: 'Marca', fromEntry: true });
    expect(item.per100g).toMatchObject({ kcal: 500, protein: 10, carbs: 75, fat: 20, fiber: 5, sodium: 200 });
    expect(item.per100g).not.toHaveProperty('sugar');
    expect(item.servings).toEqual([{ label: '2 galletas', grams: 30 }, { label: '100 g', grams: 100 }]);
  });

  it('quantity 0 uses the whole grams as the serving; 100 g servings are not repeated', () => {
    expect(entryToItem(entry({ quantity: 0, grams: 80 })).servings[0]).toEqual({ label: '2 galletas', grams: 80 });
    expect(entryToItem(entry({ quantity: 1, grams: 100 })).servings).toHaveLength(1);
  });

  it('0 g, NaN or missing micronutrients never produce Infinity or NaN values', () => {
    const item = entryToItem(entry({ grams: 0, fiber: 2, sugar: undefined, sodium: Number.NaN, quantity: 1 }));
    expect(item.per100g).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
  });

  it('a key without a source falls back to «quick»; no brand is absent', () => {
    expect(entryToItem(entry({ foodKey: '', brand: null })).source).toBe('quick');
    expect(entryToItem(entry({ brand: null })).brand).toBeUndefined();
  });
});

describe('resolveFood', () => {
  it('a built-in food: found, or null if the id is unknown', async () => {
    const item = await resolveFood('local:do-mangu', 'es', 'porción');
    expect(item?.key).toBe('local:do-mangu');
    expect(await resolveFood('local:no-such-food', 'es', 'x')).toBeNull();
  });

  it('custom foods and recipes: from the database, null when deleted, with the id as a number', async () => {
    mockRepo.getCustomFood.mockResolvedValueOnce(custom());
    expect((await resolveFood('custom:7', 'es', 'x'))?.key).toBe('custom:7');
    expect(mockRepo.getCustomFood).toHaveBeenCalledWith(7);
    mockRepo.getCustomFood.mockResolvedValueOnce(null);
    expect(await resolveFood('custom:8', 'es', 'x')).toBeNull();
    mockRepo.getRecipe.mockResolvedValueOnce(recipe());
    expect((await resolveFood('recipe:3', 'es', 'plato'))?.servings[0]?.label).toBe('plato');
    mockRepo.getRecipe.mockResolvedValueOnce(null);
    expect(await resolveFood('recipe:4', 'es', 'x')).toBeNull();
  });

  it('generic foods go to the generic database with the locale', async () => {
    mockGenericFood.mockResolvedValue({ key: 'gen:12' });
    expect(await resolveFood('gen:12', 'en', 'x')).toEqual({ key: 'gen:12' });
    expect(mockGenericFood).toHaveBeenCalledWith('DB', '12', 'en');
  });

  it('other keys: the session copy first, then the cache, then a copy rebuilt from an entry, else null', async () => {
    const fromSession = { key: 'off:1', source: 'off', name: 'S', per100g: { kcal: 1, protein: 0, carbs: 0, fat: 0 }, servings: [] } as FoodItem;
    rememberFood(fromSession);
    expect(await resolveFood('off:1', 'es', 'x')).toBe(fromSession);
    expect(mockRepo.getCachedFood).not.toHaveBeenCalled();

    const cached = { ...fromSession, key: 'off:2', name: 'C' } as FoodItem;
    const rebuilt = { ...fromSession, key: 'off:2', name: 'E', fromEntry: true } as FoodItem;
    rememberFood(rebuilt);
    mockRepo.getCachedFood.mockResolvedValueOnce(cached);
    expect(await resolveFood('off:2', 'es', 'x')).toBe(cached);
    mockRepo.getCachedFood.mockResolvedValueOnce(null);
    expect(await resolveFood('off:2', 'es', 'x')).toBe(rebuilt);
    mockRepo.getCachedFood.mockResolvedValueOnce(null);
    expect(await resolveFood('off:unknown', 'es', 'x')).toBeNull();
  });

  it('keys with colons in the id keep them whole; a key without a source is unknown', async () => {
    mockRepo.getCachedFood.mockResolvedValue(null);
    expect(await resolveFood('weird:a:b', 'es', 'x')).toBeNull();
    expect(mockRepo.getCachedFood).toHaveBeenCalledWith('weird:a:b');
    expect(await resolveFood('', 'es', 'x')).toBeNull();
  });
});

describe('listFavoriteFoods', () => {
  it('resolves every favorite and leaves out the ones that no longer exist', async () => {
    mockRepo.listFavoriteKeys.mockResolvedValue(['local:do-mangu', 'recipe:99', 'local:gone']);
    mockRepo.getRecipe.mockResolvedValue(null);
    const items = await listFavoriteFoods('es', 'x');
    expect(items.map((i) => i.key)).toEqual(['local:do-mangu']);
  });

  it('no favorites: an empty list', async () => {
    mockRepo.listFavoriteKeys.mockResolvedValue([]);
    expect(await listFavoriteFoods('en', 'x')).toEqual([]);
  });
});
