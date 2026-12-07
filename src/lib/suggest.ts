import { mealsOf } from '../data/foodMeals';
import { nutrientsForGrams, sumTotals } from './nutrition';
import { localFoodScore, normalizeText } from './search';
import type { FoodCategory, Goals, Locale, LocalFood, MacroTotals, MealType } from './types';

/**
 * Improvement 22, «¿Qué como ahora?»: foods from the app's own list (no AI, no internet) whose usual
 * serving fits in what is left of the day's calories. It only filters and orders real data: it never
 * changes a food's values, a goal or a serving. The serving shown is the food's first one, the same
 * the food screen opens with, where the user reviews it before logging.
 */

/** Never offered as "something to eat": oils and condiments, and odds and ends. */
export const NOT_SUGGESTED: readonly FoodCategory[] = ['fat', 'other'];

/** Order of the category chips. */
export const CATEGORY_ORDER: readonly FoodCategory[] = [
  'dominican',
  'latin',
  'protein',
  'vegetable',
  'fruit',
  'grain',
  'dairy',
  'snack',
  'drink',
  'sweet',
];

export type Suggestion = {
  key: string;
  name: string;
  category: FoodCategory;
  servingLabel: string;
  grams: number;
} & MacroTotals;

/**
 * 'protein': most protein for its calories first (protein still left today), so lean foods come
 * before fatty ones with the same protein. 'light': fewest calories first.
 */
export type SuggestionOrder = 'protein' | 'light';

/**
 * What the person chose to see first (redesign, IDE02: the criterion is said and can be changed):
 * 'nutrition' — the order above; 'usual' — the foods they log most; 'local' — Dominican and Latin
 * dishes. Within each, the nutrition order breaks ties. No choice ever hides a food (roots and grains
 * included): it only changes the order.
 */
export type SuggestionSort = 'nutrition' | 'usual' | 'local';
export const SUGGESTION_SORTS: readonly SuggestionSort[] = ['nutrition', 'usual', 'local'];
export const isSuggestionSort = (v: unknown): v is SuggestionSort => typeof v === 'string' && (SUGGESTION_SORTS as readonly string[]).includes(v);

/** Goal minus what was eaten (negative when over). */
export function remainingToday(goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>, eaten: readonly MacroTotals[]): MacroTotals {
  const totals = sumTotals([...eaten]);
  return {
    kcal: goals.kcal - totals.kcal,
    protein: goals.protein - totals.protein,
    carbs: goals.carbs - totals.carbs,
    fat: goals.fat - totals.fat,
  };
}

export function suggestFoods(
  foods: readonly LocalFood[],
  remaining: MacroTotals,
  locale: Locale,
  options: {
    query?: string;
    category?: FoodCategory | null;
    limit?: number;
    sort?: SuggestionSort;
    uses?: ReadonlyMap<string, number>;
    /** The person's favorite foods (the same list as the heart on a food's screen), by key. */
    favorites?: ReadonlySet<string>;
    /** Only favorites, instead of a kind of food. */
    onlyFavorites?: boolean;
    /**
     * Point 81: only foods usually eaten at this meal (src/data/foodMeals.ts) — no goat stew at
     * breakfast. A typed search still looks in every food: the person asked for it by name.
     */
    meal?: MealType;
  } = {},
): { order: SuggestionOrder; categories: FoodCategory[]; hasFavorites: boolean; items: Suggestion[] } {
  const order: SuggestionOrder = remaining.protein > 0 ? 'protein' : 'light';
  if (!(remaining.kcal > 0)) return { order, categories: [], hasFavorites: false, items: [] };

  const fitting: { s: Suggestion; food: LocalFood }[] = [];
  for (const food of foods) {
    if (NOT_SUGGESTED.includes(food.category)) continue;
    const serving = food.servings[0];
    if (!serving) continue;
    const n = nutrientsForGrams(food.per100g, serving.grams);
    if (n.kcal > remaining.kcal) continue;
    const s = { key: `local:${food.id}`, name: food.name[locale], category: food.category, servingLabel: serving.label[locale], grams: serving.grams, ...n };
    fitting.push({ s, food });
  }

  const query = normalizeText(options.query ?? '');
  const meal = options.meal;
  const forMeal = meal ? fitting.filter((f) => mealsOf(f.food).includes(meal)) : fitting;
  // Chips only for categories that have something that fits (before the search, so they don't jump while typing).
  const present = new Set(forMeal.map((f) => f.food.category));
  const categories = CATEGORY_ORDER.filter((cat) => present.has(cat));
  // A favorite is offered like any other idea: only when its serving fits, with the same values.
  const isFavorite = (f: { s: Suggestion }) => options.favorites?.has(f.s.key) ?? false;
  const hasFavorites = forMeal.some(isFavorite);

  const pool = query ? fitting : forMeal;
  const inCategory = options.onlyFavorites
    ? pool.filter(isFavorite)
    : options.category
      ? pool.filter((f) => f.food.category === options.category)
      : pool;
  const density = (s: Suggestion) => (s.kcal > 0 ? s.protein / s.kcal : 0);
  const byNutrition = (a: Suggestion, b: Suggestion) =>
    order === 'protein' ? density(b) - density(a) || a.kcal - b.kcal : a.kcal - b.kcal || density(b) - density(a);
  const isLocal = (s: Suggestion) => (s.category === 'dominican' || s.category === 'latin' ? 1 : 0);
  const uses = (s: Suggestion) => options.uses?.get(s.key) ?? 0;
  const byOrder = (a: Suggestion, b: Suggestion) =>
    options.sort === 'usual'
      ? uses(b) - uses(a) || byNutrition(a, b)
      : options.sort === 'local'
        ? isLocal(b) - isLocal(a) || byNutrition(a, b)
        : byNutrition(a, b);

  const items = query
    ? inCategory
        .map((f) => ({ s: f.s, score: localFoodScore(f.food, query, locale) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || byOrder(a.s, b.s))
        .map((x) => x.s)
    : inCategory.map((f) => f.s).sort(byOrder);
  return { order, categories, hasFavorites, items: items.slice(0, options.limit ?? 40) };
}
