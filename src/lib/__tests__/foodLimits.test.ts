/// <reference types="jest" />
/*
 * Audit L01: whatever the diary accepts must be exportable and restorable. The custom-food form and the food
 * screen refuse what a backup could not hold; the largest value the app can write passes the restore check.
 */
import { customFoodToItem } from '../foods';
import { calculateGoals, microsForGrams, nutrientsForGrams } from '../nutrition';
import { BACKUP_TABLE_SCHEMAS, CUSTOM_FOOD_LIMITS as L, customFoodProblems, handGoalsWarnings, macroEnergyMismatch, MAX_ENTRY_VALUE, withinBackupLimit } from '../validate';

const food = (over: Partial<Record<'servingGrams' | 'kcal' | 'protein' | 'carbs' | 'fat', number>> = {}) => ({ servingGrams: 100, kcal: 250, protein: 10, carbs: 30, fat: 8, ...over });

describe('customFoodProblems', () => {
  it('accepts ordinary and extreme-but-real foods', () => {
    expect(customFoodProblems(food())).toEqual({});
    expect(customFoodProblems(food({ servingGrams: 5000, kcal: 20000, protein: 100, carbs: 3000, fat: 1900 }))).toEqual({});
    expect(customFoodProblems(food({ servingGrams: 0.1, kcal: 0, protein: 0, carbs: 0, fat: 0 }))).toEqual({});
  });

  it('refuses a barcode in the calories field, absurd density and macros heavier than the serving', () => {
    expect(customFoodProblems(food({ kcal: 12_345_678 })).kcal).toBe('invalid');
    expect(customFoodProblems(food({ servingGrams: 1, kcal: 5000 })).kcal).toBe('kcalPer100');
    expect(customFoodProblems(food({ servingGrams: 30, protein: 31 })).protein).toBe('macroOverServing');
    expect(customFoodProblems(food({ servingGrams: 0 })).servingGrams).toBe('invalid');
    expect(customFoodProblems(food({ fat: -1 })).fat).toBe('invalid');
    expect(customFoodProblems(food({ protein: NaN })).protein).toBe('invalid');
  });
});

describe('point 83 (audit C6, C9): macros against calories', () => {
  it('audit example: 100 g serving, 0 kcal, 100 + 100 + 100 g of macros is refused (was accepted)', () => {
    const p = customFoodProblems(food({ kcal: 0, protein: 100, carbs: 100, fat: 100 }));
    expect(p).toEqual({ protein: 'macroSumOverServing', carbs: 'macroSumOverServing', fat: 'macroSumOverServing' });
    // A label that rounds up a little (101 g in 100 g) still passes.
    expect(customFoodProblems(food({ kcal: 400, protein: 30, carbs: 41, fat: 30 }))).toEqual({});
  });

  it('calories far from 4-4-9 warn (with the kcal the macros give); close ones and tiny ones do not', () => {
    expect(macroEnergyMismatch({ kcal: 0, protein: 30, carbs: 30, fat: 30 })).toBe(510);
    expect(macroEnergyMismatch({ kcal: 250, protein: 10, carbs: 30, fat: 8 })).toBeNull(); // 232 kcal of macros
    expect(macroEnergyMismatch({ kcal: 5, protein: 0, carbs: 8, fat: 0 })).toBeNull(); // 32 vs 5: within 30 kcal
    expect(macroEnergyMismatch({ kcal: 500, protein: 10, carbs: 30, fat: 8 })).toBe(232);
  });

  it('goals by hand: 800 kcal warns under the minimum; 800 kcal with 500 g of protein (2000 kcal) warns about the macros', () => {
    expect(handGoalsWarnings({ kcal: 800, protein: 500, carbs: 0, fat: 0 }, 1200)).toEqual({ belowFloor: true, macroKcal: 2000 });
    expect(handGoalsWarnings({ kcal: 2000, protein: 150, carbs: 200, fat: 67 }, 1200)).toEqual({ belowFloor: false, macroKcal: null });
    expect(handGoalsWarnings({ kcal: 1400, protein: 120, carbs: 150, fat: 40 }, 1500)).toEqual({ belowFloor: true, macroKcal: null });
    // The audit's 45 kg / 150 cm / 80-year profile: «Recalcular» gives 990 kcal; the app never asks to raise its own goal.
    const elder = calculateGoals({ sex: 'female', birthYear: 1946, heightCm: 150, weightKg: 45, activity: 'sedentary', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' }, new Date(2026, 11, 7));
    expect(elder.kcal).toBe(990);
    expect(handGoalsWarnings(elder, 1200, elder.kcal).belowFloor).toBe(false);
    expect(handGoalsWarnings({ ...elder, kcal: 900 }, 1200, elder.kcal).belowFloor).toBe(true);
  });
});

describe('what the diary saves fits in a backup', () => {
  it('the audit case (a huge amount of a dense food = 12 million kcal) is refused, not exported', () => {
    // 1000 kcal per 100 g, an alternative portion of 12,000 g, 100 of them: 12 million kcal.
    const grams = 12_000 * 100;
    const t = nutrientsForGrams({ kcal: 1000, protein: 0, carbs: 0, fat: 0 }, grams);
    expect(t.kcal).toBeGreaterThan(MAX_ENTRY_VALUE);
    expect(withinBackupLimit([grams, t.kcal, t.protein, t.carbs, t.fat])).toBe(false);
  });

  it('the largest entry a custom food can produce passes the restore schema (round trip)', () => {
    const item = customFoodToItem({ id: 1, name: 'x', brand: null, barcode: null, servingLabel: 'p', servingGrams: L.servingGrams, kcal: L.kcal, protein: L.macroGrams, carbs: 0, fat: 0, createdAt: 1 } as never);
    expect(customFoodProblems({ servingGrams: L.servingGrams, kcal: L.kcal, protein: L.macroGrams, carbs: 0, fat: 0 })).toEqual({});
    const grams = L.servingGrams * 100; // the food screen allows up to 100 portions
    const totals = nutrientsForGrams(item.per100g, grams);
    expect(withinBackupLimit([grams, totals.kcal, totals.protein, totals.carbs, totals.fat, ...Object.values(microsForGrams(item.per100g, grams))])).toBe(true);
    const row = { id: 1, date: '2026-11-29', meal: 'lunch', food_key: 'custom:1', name: 'x', brand: null, grams, serving_label: 'p', quantity: 100, kcal: totals.kcal, protein: totals.protein, carbs: totals.carbs, fat: totals.fat, fiber: null, sugar: null, sodium: null, created_at: 1 };
    expect(BACKUP_TABLE_SCHEMAS.entries.safeParse(row).success).toBe(true);
  });

  it('withinBackupLimit rejects negatives, NaN and anything above the limit; null micros are fine', () => {
    expect(withinBackupLimit([0, 5, null, undefined, MAX_ENTRY_VALUE])).toBe(true);
    expect(withinBackupLimit([-1])).toBe(false);
    expect(withinBackupLimit([NaN])).toBe(false);
    expect(withinBackupLimit([MAX_ENTRY_VALUE + 1])).toBe(false);
  });
});

describe('kcalRoundingShift', () => {
  const { kcalRoundingShift } = jest.requireActual('../validate') as typeof import('../validate');
  it('warns when a decimal moves the shown kcal by more than 5 %', () => {
    expect(kcalRoundingShift(2.5)).toBe(3);
    expect(kcalRoundingShift(0.4)).toBe(0);
  });
  it('stays quiet for whole numbers, label decimals and invalid values', () => {
    expect(kcalRoundingShift(130)).toBeNull();
    expect(kcalRoundingShift(52.5)).toBeNull();
    expect(kcalRoundingShift(0)).toBeNull();
    expect(kcalRoundingShift(Number.NaN)).toBeNull();
  });
});
