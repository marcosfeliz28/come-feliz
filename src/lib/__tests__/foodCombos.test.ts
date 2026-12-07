/// <reference types="jest" />
import { FOOD_COMBOS } from '../../data/foodCombos';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { microsForGrams, nutrientsForGrams } from '../nutrition';
import { comboEntries, combosForMeal, comboTotals } from '../combos';
import { MEAL_TYPES } from '../types';

const byId = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

describe('one-tap combos (point 80)', () => {
  it('use only foods of the catalog, each with the grams of one of its own servings', () => {
    for (const combo of FOOD_COMBOS) {
      expect(combo.items.length).toBeGreaterThanOrEqual(2);
      for (const item of combo.items) {
        const food = byId.get(item.foodId);
        expect(food).toBeDefined();
        expect(food!.servings.map((s) => s.grams)).toContain(item.grams);
      }
    }
  });

  it('have unique ids, names in both languages and at least one real meal', () => {
    expect(new Set(FOOD_COMBOS.map((c) => c.id)).size).toBe(FOOD_COMBOS.length);
    for (const combo of FOOD_COMBOS) {
      expect(combo.name.es.trim()).not.toBe('');
      expect(combo.name.en.trim()).not.toBe('');
      expect(combo.meals.length).toBeGreaterThan(0);
      for (const m of combo.meals) expect(MEAL_TYPES).toContain(m);
    }
  });

  it('include the Dominican classics the audit asked for', () => {
    const ids = (id: string) => FOOD_COMBOS.find((c) => c.id === id)!.items.map((i) => i.foodId);
    expect(ids('bandera')).toEqual(['do-arroz-blanco', 'do-habichuelas-rojas', 'do-pollo-guisado', 'do-ensalada-verde']);
    expect(ids('mangu-tres-golpes')).toEqual(['do-mangu', 'do-salami-frito', 'do-queso-frito', 'do-huevo-frito']);
    expect(FOOD_COMBOS.some((c) => c.id === 'desayuno-tipico' && c.meals.includes('breakfast'))).toBe(true);
  });

  it('include the five combos taken from Dot’s proposal (point 80, revision 2)', () => {
    for (const id of ['mangu-huevo-aguacate', 'yuca-bacalao', 'guineitos-huevo-aguacate', 'pan-sobao-huevo-cafe', 'casabe-aguacate-lechosa']) {
      expect(FOOD_COMBOS.some((c) => c.id === id)).toBe(true);
    }
    expect(FOOD_COMBOS.find((c) => c.id === 'casabe-aguacate-lechosa')!.meals).toEqual(['snack']);
  });

  it('log the same entry the food screen would: own values for the grams, the serving’s label, amount 1', () => {
    const combo = FOOD_COMBOS.find((c) => c.id === 'mangu-tres-golpes')!;
    const entries = comboEntries(combo, { date: '2026-12-07', meal: 'breakfast' }, 'es');
    expect(entries).toHaveLength(4);
    const mangu = byId.get('do-mangu')!;
    expect(entries[0]).toEqual({
      date: '2026-12-07', meal: 'breakfast', foodKey: 'local:do-mangu', name: 'Mangú', brand: null, grams: 230, servingLabel: '1 taza', quantity: 1,
      ...nutrientsForGrams(mangu.per100g, 230), ...microsForGrams(mangu.per100g, 230),
    });
    expect(entries[0]).toMatchObject({ sugar: null, sodium: null });
    expect(entries[0].kcal).toBeCloseTo(356.5, 6);
    expect(comboEntries(combo, { date: '2026-12-07', meal: 'dinner' }, 'en')[1]).toMatchObject({ name: 'Fried Dominican salami', servingLabel: '3 slices', meal: 'dinner' });
    expect(comboTotals(combo).kcal).toBeCloseTo(entries.reduce((s, e) => s + e.kcal, 0), 6);
  });

  it('list every combo, the ones of the meal first', () => {
    for (const meal of MEAL_TYPES) {
      const list = combosForMeal(meal);
      expect(list).toHaveLength(FOOD_COMBOS.length);
      const firstOther = list.findIndex((c) => !c.meals.includes(meal));
      if (firstOther >= 0) expect(list.slice(firstOther).every((c) => !c.meals.includes(meal))).toBe(true);
    }
    expect(combosForMeal('breakfast')[0].meals).toContain('breakfast');
  });
});
