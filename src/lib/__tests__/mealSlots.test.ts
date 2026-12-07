/// <reference types="jest" />
import { MEAL_TAGGED_IDS, mealsOf } from '../../data/foodMeals';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { mealSlotAt } from '../mealSlots';
import { suggestFoods } from '../suggest';

const at = (h: number, m = 0) => new Date(2026, 11, 7, h, m);
const ROOM = { kcal: 2000, protein: 120, carbs: 250, fat: 70 };
const NOT_FOR_BREAKFAST = ['do-chivo-guisado', 'la-ceviche', 'do-camarones-guisados', 'la-mofongo-camarones', 'dr-cerveza', 'dr-ron'];

describe('«¿Qué como ahora?» by the clock (point 81)', () => {
  it.each([
    [4, 59, 'snack'],
    [5, 0, 'breakfast'],
    [7, 30, 'breakfast'],
    [10, 30, 'breakfast'],
    [10, 31, 'snack'],
    [11, 29, 'snack'],
    [11, 30, 'lunch'],
    [15, 0, 'lunch'],
    [15, 1, 'snack'],
    [17, 59, 'snack'],
    [18, 0, 'dinner'],
    [21, 30, 'dinner'],
    [21, 31, 'snack'],
    [0, 15, 'snack'],
  ] as const)('%i:%i → %s', (h, m, meal) => {
    expect(mealSlotAt(at(h, m))).toBe(meal);
  });

  it('every built-in food has at least one meal, and every food tagged one by one exists', () => {
    const ids = new Set(LOCAL_FOODS.map((f) => f.id));
    for (const id of MEAL_TAGGED_IDS) expect(ids.has(id)).toBe(true);
    for (const f of LOCAL_FOODS) expect(mealsOf(f).length).toBeGreaterThan(0);
    // Every Dominican and Latin dish is tagged on its own (they share a category but not a meal).
    for (const f of LOCAL_FOODS.filter((x) => x.category === 'dominican' || x.category === 'latin')) expect(MEAL_TAGGED_IDS).toContain(f.id);
  });

  it('breakfast ideas: no chivo, ceviche, shrimp or alcohol; yes mangú, eggs, oats, bread', () => {
    const items = suggestFoods(LOCAL_FOODS, ROOM, 'es', { meal: 'breakfast', limit: 500 }).items.map((s) => s.key.replace('local:', ''));
    for (const id of NOT_FOR_BREAKFAST) expect(items).not.toContain(id);
    for (const id of ['do-mangu', 'b-huevos-revueltos', 'dr-avena-caliente', 'do-pan-de-agua', 'b-yogur-natural']) expect(items).toContain(id);
    // The first Dominican idea of Hoy at 7:30 is a breakfast food.
    const first = suggestFoods(LOCAL_FOODS, ROOM, 'es', { limit: 1, sort: 'local', category: 'dominican', meal: mealSlotAt(at(7, 30)) }).items[0];
    expect(mealsOf(LOCAL_FOODS.find((f) => `local:${f.id}` === first.key)!)).toContain('breakfast');
  });

  it('lunch still offers them; a typed search looks in every food whatever the meal', () => {
    const lunch = suggestFoods(LOCAL_FOODS, ROOM, 'es', { meal: 'lunch', limit: 500 }).items.map((s) => s.key);
    expect(lunch).toContain('local:do-chivo-guisado');
    const searched = suggestFoods(LOCAL_FOODS, ROOM, 'es', { meal: 'breakfast', query: 'chivo' }).items.map((s) => s.key);
    expect(searched).toContain('local:do-chivo-guisado');
  });

  it('the kind-of-food chips follow the meal (no «Dulces» chip at lunch if no sweet is a lunch food)', () => {
    const { categories } = suggestFoods(LOCAL_FOODS, ROOM, 'es', { meal: 'lunch' });
    expect(categories).not.toContain('sweet');
    expect(categories).not.toContain('snack');
    expect(suggestFoods(LOCAL_FOODS, ROOM, 'es', { meal: 'snack' }).categories).toContain('sweet');
  });
});
