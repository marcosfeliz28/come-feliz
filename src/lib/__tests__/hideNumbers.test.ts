import { HIDDEN_NUTRIENT_KEYS, isHiddenNutrient, visibleNutrientRows } from '../hideNumbers';
import { COMPARE_ROWS } from '../compareFoods';
import { DEFAULT_SHARE_OPTIONS, shareCardContent } from '../shareCard';

// «Ocultar calorías y números»: the same rule on every screen that only shows figures (26 November 2026).
describe('hideNumbers rule', () => {
  test('energy and the three macros are hidden, the rest stays', () => {
    expect(HIDDEN_NUTRIENT_KEYS).toEqual(['kcal', 'protein', 'carbs', 'fat']);
    for (const k of ['kcal', 'protein', 'carbs', 'fat']) {
      expect(isHiddenNutrient(k, true)).toBe(true);
      expect(isHiddenNutrient(k, false)).toBe(false);
    }
    for (const k of ['fiber', 'sugar', 'sodium', 'water', 'logged', 'weight']) expect(isHiddenNutrient(k, true)).toBe(false);
  });

  test('the Comparar table keeps water, logged days and weight, and drops energy and macros', () => {
    const rows = ['kcal', 'protein', 'carbs', 'fat', 'logged', 'water', 'weight'].map((key) => ({ key }));
    expect(visibleNutrientRows(rows, true).map((r) => r.key)).toEqual(['logged', 'water', 'weight']);
    expect(visibleNutrientRows(rows, false)).toHaveLength(7);
  });

  test('comparing two foods leaves only fibre, sugar and sodium', () => {
    expect(COMPARE_ROWS.filter((k) => !isHiddenNutrient(k, true))).toEqual(['fiber', 'sugar', 'sodium']);
  });

  test('the share card never carries figures when numbers are hidden, even if the option is on', () => {
    const totals = { kcal: 1800, protein: 90, carbs: 200, fat: 60 };
    const on = { ...DEFAULT_SHARE_OPTIONS, numbers: true };
    expect(shareCardContent(on, totals, 3, true).numbers).toBeNull();
    expect(shareCardContent(on, totals, 3, false).numbers).toEqual(totals);
    expect(shareCardContent(on, totals, 3, true).streakDays).toBe(3);
  });
});
