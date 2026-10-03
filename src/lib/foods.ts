import { LOCAL_FOODS } from '../data/foods-latam';
import { getCachedFood, getCustomFood, getRecipe, listFavoriteKeys, type CustomFood, type Recipe } from '../db/repo';
import { genericDb, getGenericFood } from './genericFoods';
import { per100gFromTotals, sumTotals } from './nutrition';
import { localFoodToItem } from './search';
import type { FoodItem, Locale, LogEntry, MacroTotals } from './types';

const localById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

/** In-memory cache for foods that came from the network during this session. */
const sessionFoods = new Map<string, FoodItem>();
/** Foods rebuilt from diary entries (Recents): used only when nothing better is found. */
const entryFoods = new Map<string, FoodItem>();

export function rememberFood(item: FoodItem) {
  (item.fromEntry ? entryFoods : sessionFoods).set(item.key, item);
}

export function customFoodToItem(food: CustomFood): FoodItem {
  return {
    key: `custom:${food.id}`,
    source: 'custom',
    name: food.name,
    brand: food.brand ?? undefined,
    barcode: food.barcode ?? undefined,
    per100g: per100gFromTotals(food, food.servingGrams),
    servings: [
      { label: food.servingLabel, grams: food.servingGrams },
      ...(food.servingGrams !== 100 ? [{ label: '100 g', grams: 100 }] : []),
    ],
  };
}

export function recipeTotalGrams(recipe: Pick<Recipe, 'items'>): number {
  return recipe.items.reduce((sum, i) => sum + i.grams, 0);
}

/**
 * Weight of the dish as eaten: the final cooked weight when the user weighed it (water evaporated
 * or absorbed changes it), otherwise the sum of the raw ingredients. Nothing is inferred (oil left in
 * the pan, bones, drained water): only what the user weighed.
 */
export function recipeYieldGrams(recipe: Pick<Recipe, 'items' | 'cookedGrams'>): number {
  return recipe.cookedGrams && recipe.cookedGrams > 0 ? recipe.cookedGrams : recipeTotalGrams(recipe);
}

/** Grams and nutrients of one serving. Any number of servings above 0 (e.g. 0.5 or 2.5) works. */
export function recipePerServing(recipe: Pick<Recipe, 'items' | 'cookedGrams' | 'servings'>): MacroTotals & { grams: number } {
  const servings = recipe.servings > 0 ? recipe.servings : 1;
  const totals = sumTotals(recipe.items);
  return {
    grams: recipeYieldGrams(recipe) / servings,
    kcal: totals.kcal / servings,
    protein: totals.protein / servings,
    carbs: totals.carbs / servings,
    fat: totals.fat / servings,
  };
}

export function recipeToItem(recipe: Recipe, servingLabel: string): FoodItem {
  return {
    key: `recipe:${recipe.id}`,
    source: 'recipe',
    name: recipe.name,
    // Total nutrients of the ingredients spread over the weight of the finished dish.
    per100g: per100gFromTotals(sumTotals(recipe.items), recipeYieldGrams(recipe)),
    servings: [
      { label: servingLabel, grams: Math.round(recipePerServing(recipe).grams * 10) / 10 },
      { label: '100 g', grams: 100 },
    ],
  };
}

/**
 * A food rebuilt from a past diary entry (works for any source, e.g. AI estimates), with the fiber,
 * sugars and sodium the entry has (an absent one stays absent). Marked `fromEntry`: it never replaces
 * the cached product it came from.
 */
export function entryToItem(entry: LogEntry): FoodItem {
  const source = (entry.foodKey.split(':')[0] || 'quick') as FoodItem['source'];
  const perServing = entry.quantity > 0 ? entry.grams / entry.quantity : entry.grams;
  const per100 = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) || entry.grams <= 0 ? undefined : (v * 100) / entry.grams);
  const micros = { fiber: per100(entry.fiber), sugar: per100(entry.sugar), sodium: per100(entry.sodium) };
  return {
    key: entry.foodKey,
    source,
    name: entry.name,
    brand: entry.brand ?? undefined,
    fromEntry: true,
    per100g: {
      ...per100gFromTotals(entry, entry.grams),
      ...(micros.fiber !== undefined ? { fiber: micros.fiber } : {}),
      ...(micros.sugar !== undefined ? { sugar: micros.sugar } : {}),
      ...(micros.sodium !== undefined ? { sodium: micros.sodium } : {}),
    },
    servings: [
      { label: entry.servingLabel, grams: Math.round(perServing * 10) / 10 },
      ...(Math.round(perServing) !== 100 ? [{ label: '100 g', grams: 100 }] : []),
    ],
  };
}

/** Finds a food by key. Returns null if it no longer exists (e.g. a deleted recipe). */
export async function resolveFood(key: string, locale: Locale, servingLabel: string): Promise<FoodItem | null> {
  const [source, ...rest] = key.split(':');
  const id = rest.join(':');
  switch (source) {
    case 'local': {
      const food = localById.get(id);
      return food ? localFoodToItem(food, locale) : null;
    }
    case 'custom': {
      const food = await getCustomFood(Number(id));
      return food ? customFoodToItem(food) : null;
    }
    case 'recipe': {
      const recipe = await getRecipe(Number(id));
      return recipe ? recipeToItem(recipe, servingLabel) : null;
    }
    case 'gen':
      return getGenericFood(await genericDb(), id, locale);
    default:
      // The product as downloaded or cached first; a copy rebuilt from an entry only if there is none.
      return sessionFoods.get(key) ?? (await getCachedFood(key)) ?? entryFoods.get(key) ?? null;
  }
}

export async function listFavoriteFoods(locale: Locale, servingLabel: string): Promise<FoodItem[]> {
  const keys = await listFavoriteKeys();
  const items = await Promise.all(keys.map((k) => resolveFood(k, locale, servingLabel)));
  return items.filter((i): i is FoodItem => i !== null);
}
