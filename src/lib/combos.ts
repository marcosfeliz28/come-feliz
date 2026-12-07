import { FOOD_COMBOS, type FoodCombo } from '../data/foodCombos';
import { LOCAL_FOODS } from '../data/foods-latam';
import { microsForGrams, nutrientsForGrams, sumTotals } from './nutrition';
import { normalizeText } from './search';
import type { Locale, LocalFood, LogEntry, MacroTotals, MealType } from './types';

/**
 * Point 80: what a one-tap combo logs. Each item becomes the entry the food screen would save for that
 * food and serving (src/app/food.tsx, buildEntry): the food's own values for its grams, its serving's
 * label, amount 1. All of them are inserted in one transaction and undone together.
 */
type ComboEntry = Omit<LogEntry, 'id' | 'createdAt'>;

const BY_ID = new Map<string, LocalFood>(LOCAL_FOODS.map((f) => [f.id, f]));

/** The combo's foods from the catalog (throws if one is missing: a test keeps every id real). */
function comboFoods(combo: FoodCombo): { food: LocalFood; grams: number }[] {
  return combo.items.map((i) => {
    const food = BY_ID.get(i.foodId);
    if (!food) throw new Error(`combo ${combo.id}: unknown food ${i.foodId}`);
    return { food, grams: i.grams };
  });
}

export function comboEntries(combo: FoodCombo, at: { date: string; meal: MealType }, locale: Locale): ComboEntry[] {
  return comboFoods(combo).map(({ food, grams }) => {
    const serving = food.servings.find((s) => s.grams === grams);
    return {
      date: at.date,
      meal: at.meal,
      foodKey: `local:${food.id}`,
      name: food.name[locale],
      brand: null,
      grams,
      servingLabel: serving ? serving.label[locale] : `${grams} g`,
      quantity: 1,
      ...nutrientsForGrams(food.per100g, grams),
      ...microsForGrams(food.per100g, grams),
    };
  });
}

/** The combo's totals (for the chip). */
export function comboTotals(combo: FoodCombo): MacroTotals {
  return sumTotals(comboFoods(combo).map(({ food, grams }) => nutrientsForGrams(food.per100g, grams)));
}

/** Every combo, those usually eaten at `meal` first (none is hidden: any can be logged at any meal). */
export function combosForMeal(meal: MealType, combos: readonly FoodCombo[] = FOOD_COMBOS): FoodCombo[] {
  return [...combos].sort((a, b) => Number(b.meals.includes(meal)) - Number(a.meals.includes(meal)));
}

/**
 * Point 79: the combos a search finds. A query finds a combo when it is one of its names (either language, with or without the
 * leading article) or aliases, or when it has two words or more and is how one of them begins («la bandera», «pan sobao»).
 * A single ingredient or a stray word («pollo», «con», «pan») finds none: those are food searches.
 */
export function combosMatching(query: string, combos: readonly FoodCombo[] = FOOD_COMBOS): FoodCombo[] {
  const q = normalizeText(query);
  if (!q) return [];
  const multi = q.includes(' ');
  return combos.filter((c) =>
    [c.name.es, c.name.en, ...(c.aliases ?? [])]
      .map(normalizeText)
      .flatMap((n) => [n, n.replace(/^(?:la|el|los|las|the) /, '')])
      .some((n) => n === q || (multi && n.startsWith(`${q} `))),
  );
}
