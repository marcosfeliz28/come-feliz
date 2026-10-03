/// <reference types="jest" />
/*
 * «¿Qué como ahora?» (improvement 22): what fits in what is left of the day, from the app's own food
 * list. It only filters and orders: values come from the list unchanged.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { nutrientsForGrams } from '../nutrition';
import { NOT_SUGGESTED, remainingToday, suggestFoods } from '../suggest';
import type { LocalFood } from '../types';

const goals = { kcal: 1650, protein: 206, carbs: 95, fat: 50 };
const food = (id: string, category: LocalFood['category'], kcal: number, protein: number, grams = 100, aliases?: string[]): LocalFood => ({
  id,
  name: { es: id, en: id },
  aliases,
  category,
  per100g: { kcal, protein, carbs: 0, fat: 0 },
  servings: [{ label: { es: '1 porción', en: '1 serving' }, grams }],
});

describe('what is left of the day', () => {
  it('is the goal minus what was eaten, and goes negative when over', () => {
    const eaten = [
      { kcal: 341, protein: 17.7, carbs: 32.3, fat: 15.1 },
      { kcal: 677, protein: 37.8, carbs: 74.1, fat: 26.2 },
    ];
    const left = remainingToday(goals, eaten);
    expect(left.kcal).toBe(632);
    expect(left.protein).toBeCloseTo(150.5, 5);
    expect(left.carbs).toBeCloseTo(-11.4, 5);
    expect(remainingToday(goals, []).kcal).toBe(1650);
  });
});

describe('suggestions from the app’s food list', () => {
  const left = { kcal: 632, protein: 150, carbs: -11, fat: 9 };

  it('only foods whose first serving fits, with the list’s own values for that serving', () => {
    const { items } = suggestFoods(LOCAL_FOODS, left, 'es', { limit: 1000 });
    expect(items.length).toBeGreaterThan(20);
    for (const s of items) {
      const original = LOCAL_FOODS.find((f) => `local:${f.id}` === s.key)!;
      expect(s.kcal).toBeLessThanOrEqual(632);
      expect(s.grams).toBe(original.servings[0].grams);
      expect(s.servingLabel).toBe(original.servings[0].label.es);
      expect({ kcal: s.kcal, protein: s.protein, carbs: s.carbs, fat: s.fat }).toEqual(nutrientsForGrams(original.per100g, original.servings[0].grams));
      expect(NOT_SUGGESTED).not.toContain(s.category);
    }
    // Mangú's cup (356 kcal) fits in 632; it does not fit in 300.
    expect(items.some((s) => s.key === 'local:do-mangu')).toBe(true);
    expect(suggestFoods(LOCAL_FOODS, { ...left, kcal: 300 }, 'es', { limit: 1000 }).items.some((s) => s.key === 'local:do-mangu')).toBe(false);
  });

  it('most protein for its calories first while protein is left; fewest calories first once it is met', () => {
    // Per 100 kcal: d 25 g, a 15 g, c 5 g, b 3.3 g of protein.
    const foods = [food('a', 'protein', 200, 30), food('b', 'dominican', 150, 5), food('c', 'vegetable', 20, 1), food('d', 'protein', 120, 30)];
    const withProtein = suggestFoods(foods, left, 'es');
    expect(withProtein.order).toBe('protein');
    expect(withProtein.items.map((s) => s.key)).toEqual(['local:d', 'local:a', 'local:c', 'local:b']);
    // Same protein, fewer calories (leaner) goes first.
    const lean = suggestFoods([food('fatty', 'protein', 280, 24, 150), food('lean', 'protein', 165, 31, 120)], left, 'es');
    expect(lean.items.map((s) => s.key)).toEqual(['local:lean', 'local:fatty']);
    const met = suggestFoods(foods, { ...left, protein: 0 }, 'es');
    expect(met.order).toBe('light');
    expect(met.items.map((s) => s.key)).toEqual(['local:c', 'local:d', 'local:b', 'local:a']);
  });

  it('nothing when the day’s calories are reached', () => {
    expect(suggestFoods(LOCAL_FOODS, { ...left, kcal: 0 }, 'es').items).toEqual([]);
    expect(suggestFoods(LOCAL_FOODS, { ...left, kcal: -120 }, 'es').categories).toEqual([]);
  });

  it('categories are the real ones that have something that fits, and filter the list', () => {
    const { categories } = suggestFoods(LOCAL_FOODS, left, 'es');
    expect(categories).toContain('dominican');
    expect(categories).not.toContain('fat');
    const fruit = suggestFoods(LOCAL_FOODS, left, 'es', { category: 'fruit', limit: 1000 }).items;
    expect(fruit.length).toBeGreaterThan(0);
    expect(fruit.every((s) => s.category === 'fruit')).toBe(true);
    // A category with nothing that fits gets no chip.
    expect(suggestFoods([food('x', 'sweet', 900, 2)], left, 'es').categories).toEqual([]);
  });

  it('the search finds by name or alias, without accents, in either language', () => {
    const mangu = suggestFoods(LOCAL_FOODS, left, 'es', { query: 'MANGU' }).items;
    expect(mangu[0].key).toBe('local:do-mangu');
    const english = suggestFoods(LOCAL_FOODS, left, 'en', { query: 'mashed plantains' }).items;
    expect(english[0].key).toBe('local:do-mangu');
    expect(english[0].name).toBe('Mangú (mashed green plantains)');
    expect(suggestFoods(LOCAL_FOODS, left, 'es', { query: 'xyzzy' }).items).toEqual([]);
    // Search and category together.
    const both = suggestFoods(LOCAL_FOODS, left, 'es', { query: 'pollo', category: 'dominican', limit: 1000 }).items;
    expect(both.length).toBeGreaterThan(0);
    expect(both.every((s) => s.category === 'dominican' && /pollo/i.test(s.name))).toBe(true);
  });
});

describe('the order of the ideas, chosen by the person (redesign, IDE02)', () => {
  const left = { kcal: 900, protein: 100, carbs: 100, fat: 40 };
  const foods = [food('lean', 'protein', 165, 31), food('mangu', 'dominican', 155, 1), food('yuca', 'grain', 160, 1.4), food('tuna', 'protein', 116, 26)];

  it('nutrition (the default): most protein per calorie first', () => {
    expect(suggestFoods(foods, left, 'es').items.map((s) => s.key)).toEqual(['local:tuna', 'local:lean', 'local:yuca', 'local:mangu']);
  });

  it('the foods the person logs most come first; ties keep the nutrition order', () => {
    const uses = new Map([
      ['local:mangu', 9],
      ['local:yuca', 3],
    ]);
    expect(suggestFoods(foods, left, 'es', { sort: 'usual', uses }).items.map((s) => s.key)).toEqual(['local:mangu', 'local:yuca', 'local:tuna', 'local:lean']);
  });

  it('Dominican and Latin dishes first', () => {
    expect(suggestFoods(foods, left, 'es', { sort: 'local' }).items.map((s) => s.key)[0]).toBe('local:mangu');
  });

  it('no order hides a food: roots and grains are always there', () => {
    for (const sort of ['nutrition', 'usual', 'local'] as const) {
      expect(suggestFoods(foods, left, 'es', { sort }).items.map((s) => s.key)).toContain('local:yuca');
    }
  });
});

describe('favorite ideas (the same favorites as the heart on a food’s screen)', () => {
  const left = { kcal: 300, protein: 100, carbs: 100, fat: 40 };
  // big's serving (400 kcal) does not fit in the 300 left today.
  const foods = [food('lean', 'protein', 165, 31), food('mangu', 'dominican', 155, 1), food('yuca', 'grain', 160, 1.4), food('big', 'dominican', 400, 10)];
  const favorites = new Set(['local:mangu', 'local:big', 'custom:7']);

  it('only favorites, in the same order and with the same values as without the filter', () => {
    const all = suggestFoods(foods, left, 'es', { sort: 'nutrition' }).items;
    const fav = suggestFoods(foods, left, 'es', { sort: 'nutrition', favorites, onlyFavorites: true });
    expect(fav.hasFavorites).toBe(true);
    expect(fav.items.map((s) => s.key)).toEqual(['local:mangu']);
    expect(fav.items[0]).toEqual(all.find((s) => s.key === 'local:mangu'));
  });

  it('a favorite whose serving does not fit today is not offered, and no fitting favorite means no filter', () => {
    expect(suggestFoods(foods, left, 'es', { favorites: new Set(['local:big']) }).hasFavorites).toBe(false);
    expect(suggestFoods(foods, left, 'es', { favorites: new Set(['local:big']), onlyFavorites: true }).items).toEqual([]);
    expect(suggestFoods(foods, left, 'es').hasFavorites).toBe(false);
    expect(suggestFoods(foods, { ...left, kcal: 0 }, 'es', { favorites }).hasFavorites).toBe(false);
  });

  it('favorites never change the ideas or their order when the filter is off', () => {
    expect(suggestFoods(foods, left, 'es', { favorites }).items).toEqual(suggestFoods(foods, left, 'es').items);
  });

  it('the search still works inside the favorites', () => {
    const both = new Set(['local:mangu', 'local:yuca']);
    expect(suggestFoods(foods, left, 'es', { favorites: both, onlyFavorites: true, query: 'yuc' }).items.map((s) => s.key)).toEqual(['local:yuca']);
  });
});
