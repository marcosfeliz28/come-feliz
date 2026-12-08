import type { FoodItem, Locale, LocalFood } from './types';
import { localFoodGroup } from '../data/foodGroups';
import { LOCAL_NUTRIENTS } from '../data/localNutrients';
import { LOCAL_COOK_STATE } from './cookState';

/** Lowercase, no accents, single spaces — so "Plátano" matches "platano". */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "huevos" → "huevo", "tostones" → "toston", "habichuelas" → "habichuela" (a singular also matches plurals). */
export function singular(word: string): string {
  if (word.length > 4 && /[^aeiou]es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/**
 * Relevance of `haystack` for `query` (0 = no match). Every query word must appear;
 * matches at the start of the name or of a word score higher.
 */
export function matchScore(query: string, haystack: string): number {
  const q = normalizeText(query);
  const h = normalizeText(haystack);
  if (!q || !h) return 0;
  const words = q.split(' ');
  if (!words.every((w) => h.includes(w))) return 0;
  let score = 1;
  if (h === q) score += 100;
  if (h.startsWith(q)) score += 50;
  for (const w of words) {
    if (h.split(' ').some((hw) => hw.startsWith(w))) score += 10;
  }
  // Prefer shorter names ("Arroz blanco" over "Arroz con leche de coco ...").
  score += Math.max(0, 20 - h.length / 3);
  return score;
}

export function localFoodToItem(food: LocalFood, locale: Locale): FoodItem {
  return {
    key: `local:${food.id}`,
    source: 'local',
    name: food.name[locale],
    per100g: food.per100g,
    ...(food.source ? { reference: food.source } : {}),
    ...(LOCAL_COOK_STATE[food.id] ? { cookState: LOCAL_COOK_STATE[food.id] } : {}),
    servings: [
      ...food.servings.map((s) => ({ label: s.label[locale], grams: s.grams })),
      { label: '100 g', grams: 100 },
    ],
    // Traffic light and plate: the group always; vitamins and minerals only from a USDA record.
    quality: {
      ...localFoodGroup(food.id, food.category),
      ...(LOCAL_NUTRIENTS[food.id] ? { nutrients: LOCAL_NUTRIENTS[food.id] } : {}),
    },
  };
}

/** Relevance of a built-in food for `query`: its name in either language and its aliases (0 = no match). */
export function localFoodScore(food: LocalFood, query: string, locale: Locale): number {
  const other: Locale = locale === 'es' ? 'en' : 'es';
  return Math.max(
    matchScore(query, food.name[locale]) * 1.2,
    matchScore(query, food.name[other]),
    ...(food.aliases ?? []).map((a) => matchScore(query, a) * 0.9),
  );
}

export function searchLocalFoods(foods: LocalFood[], query: string, locale: Locale, limit = 30): FoodItem[] {
  const scored: { food: LocalFood; score: number }[] = [];
  for (const food of foods) {
    const score = localFoodScore(food, query, locale);
    if (score > 0) scored.push({ food, score });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ food }) => localFoodToItem(food, locale));
}

export function searchItems(items: FoodItem[], query: string): FoodItem[] {
  return items
    .map((item) => ({ item, score: Math.max(matchScore(query, item.name), matchScore(query, item.brand ?? '') * 0.5) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);
}
