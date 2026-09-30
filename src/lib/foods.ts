import { LOCAL_FOODS } from '../data/foods-latam';
import { getCachedFood, getCustomFood, getRecipe, listFavoriteKeys, type CustomFood, type Recipe } from '../db/repo';
import { per100gFromTotals, sumTotals } from './nutrition';
import { localFoodToItem } from './search';
import type { FoodItem, Locale, LogEntry } from './types';

const localById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

/** In-memory cache for foods that came from the network during this session. */
const sessionFoods = new Map<string, FoodItem>();

export function rememberFood(item: FoodItem) {
  sessionFoods.set(item.key, item);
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

export function recipeToItem(recipe: Recipe, servingLabel: string): FoodItem {
  const grams = recipeTotalGrams(recipe);
  const servings = Math.max(recipe.servings, 1);
  return {
    key: `recipe:${recipe.id}`,
    source: 'recipe',
    name: recipe.name,
    per100g: per100gFromTotals(sumTotals(recipe.items), grams),
    servings: [
      { label: servingLabel, grams: Math.round((grams / servings) * 10) / 10 },
      { label: '100 g', grams: 100 },
    ],
  };
}

/** A food rebuilt from a past diary entry (works for any source, e.g. AI estimates). */
export function entryToItem(entry: LogEntry): FoodItem {
  const source = (entry.foodKey.split(':')[0] || 'quick') as FoodItem['source'];
  const perServing = entry.quantity > 0 ? entry.grams / entry.quantity : entry.grams;
  return {
    key: entry.foodKey,
    source,
    name: entry.name,
    brand: entry.brand ?? undefined,
    per100g: per100gFromTotals(entry, entry.grams),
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
    default:
      return sessionFoods.get(key) ?? (await getCachedFood(key));
  }
}

export async function listFavoriteFoods(locale: Locale, servingLabel: string): Promise<FoodItem[]> {
  const keys = await listFavoriteKeys();
  const items = await Promise.all(keys.map((k) => resolveFood(k, locale, servingLabel)));
  return items.filter((i): i is FoodItem => i !== null);
}
