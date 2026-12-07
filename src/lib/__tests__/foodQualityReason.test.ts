/// <reference types="jest" />
import { CRITERIA, evaluateFood, explainDecision, RULE_IDS, type FoodDecision, type FoodQuality, type RuleId } from '../foodQuality';

const zeroNutrients = {
  fiber: 0, vitA: 0, vitC: 0, calcium: 0, iron: 0, magnesium: 0, potassium: 0, satFat: 0, sugar: 0, sodium: 0,
};
const food = (q: FoodQuality = { group: 'veg', addedSugar: 'none', nutrients: zeroNutrients }) => ({
  per100g: { kcal: 100, protein: 20, carbs: 20, fat: 1 },
  quality: q,
});

describe('central, reproducible food traffic-light reason', () => {
  it('separates a category cap from the composition score, without changing either', () => {
    const ordinary = evaluateFood(food());
    const capped = evaluateFood(food({ ...food().quality, group: 'drink', liquid: true }));
    expect(ordinary).toMatchObject({ light: 'green', score: 40, rule: 'score', reason: { kind: 'color', key: 'light.rule.score' }, version: CRITERIA.version });
    expect(capped).toMatchObject({ light: 'orange', score: 40, rule: 'drinkCap', reason: { kind: 'color', key: 'light.rule.drinkCap' } });
  });

  it('reports specific absent nutrients; a measured zero is not absent', () => {
    const missing = evaluateFood(food({ ...food().quality, nutrients: { ...zeroNutrients, vitC: undefined } }));
    expect(missing).toMatchObject({
      status: 'incomplete', light: null, rule: 'missingNutrients', missing: ['vitC'],
      reason: { kind: 'missing', key: 'light.none.missingNutrients', detailKey: 'light.missing', nutrients: ['vitC'] },
    });
    expect(evaluateFood(food()).missing).toEqual([]);
  });

  it('retains uncertainty and both color endpoints for unknown added sugars', () => {
    const result = evaluateFood(food({ ...food().quality, addedSugar: 'unknown', nutrients: { ...zeroNutrients, sugar: 20 } }));
    expect(result).toMatchObject({
      status: 'incomplete', light: null, scoreRange: [0, 40], rule: 'addedSugarUnknown',
      reason: { kind: 'range', key: 'light.none.addedSugarUnknown', detailKey: 'light.sugarRange', colors: ['orange', 'green'] },
    });
  });

  it('emits a neutral reason with no color when the group is unknown', () => {
    const result = evaluateFood({ per100g: food().per100g });
    expect(result).toMatchObject({
      status: 'notApplicable', light: null, reason: { kind: 'noColor', key: 'light.none.noGroup', detailKey: 'light.noGroupHint' },
    });
  });

  it('does not infer an added-fat preparation from a score; equivalent records match', () => {
    expect(evaluateFood(food({ ...food().quality, preparation: 'noAddedFat' }))).toEqual(evaluateFood(food()));
    expect(evaluateFood(food({ ...food().quality, preparation: 'deepFried' }))).toMatchObject({
      light: 'orange', rule: 'deepFriedCap', reason: { kind: 'color', key: 'light.rule.deepFriedCap' },
    });
  });
});

describe('every reason key exists in Spanish and English (audit 2026-12-07, entrega 16)', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- plain objects, no app runtime needed */
  const { es } = require('../../i18n/es') as { es: Record<string, unknown> };
  const { en } = require('../../i18n/en') as { en: Record<string, unknown> };
  /* eslint-enable @typescript-eslint/no-require-imports */
  const lookup = (tree: Record<string, unknown>, key: string): unknown =>
    key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), tree);
  const decision = (rule: RuleId, extra: Partial<FoodDecision> = {}): FoodDecision => ({
    status: 'complete', light: 'green', score: 40, scoreRange: [40, 40], lightRange: ['green', 'green'], rule, missing: [], problems: [], version: CRITERIA.version, ...extra,
  });
  // RuleId is derived from RULE_IDS, so this walks every rule the engine can emit.
  it.each([...RULE_IDS])('%s', (rule) => {
    const reasons = [explainDecision(decision(rule, { missing: ['vitC'] }))];
    if (rule === 'addedSugarUnknown') reasons.push(explainDecision(decision(rule, { lightRange: null })));
    for (const reason of reasons) {
      const keys = [reason.key, 'detailKey' in reason ? reason.detailKey : undefined].filter((k): k is NonNullable<typeof k> => !!k);
      for (const key of keys) {
        expect(typeof lookup(es, key)).toBe('string');
        expect(typeof lookup(en, key)).toBe('string');
      }
    }
  });
});

describe('16-b: sodium and saturated-fat caps (FSA «high» per 100 g)', () => {
  // Rich in every nutrient the score encourages, so only the caps can keep it from green.
  const rich = { fiber: 28, vitA: 900, vitC: 90, calcium: 1300, iron: 18, magnesium: 420, potassium: 4700, sugar: 0 };
  const rated = (group: FoodQuality['group'], sodium: number, satFat: number) => ({
    per100g: { kcal: 100, protein: 10, carbs: 1, fat: Math.max(satFat, 1) },
    quality: { group, addedSugar: 'none' as const, nutrients: { ...rich, sodium, satFat } },
  });

  it('a value at the threshold does not cap; above it the food is never green', () => {
    expect(evaluateFood(rated('veg', 600, 5))).toMatchObject({ light: 'green', rule: 'score' });
    expect(evaluateFood(rated('veg', 601, 0))).toMatchObject({ light: 'yellow', rule: 'sodiumCap', reason: { kind: 'color', key: 'light.rule.sodiumCap' } });
    expect(evaluateFood(rated('veg', 0, 5.1))).toMatchObject({ light: 'yellow', rule: 'satFatCap', reason: { kind: 'color', key: 'light.rule.satFatCap' } });
  });

  it('very high sodium or saturated fat: orange at most, dairy and protein foods included', () => {
    expect(evaluateFood(rated('dairy', 1501, 0))).toMatchObject({ light: 'orange', rule: 'sodiumCap' });
    expect(evaluateFood(rated('protein', 1500, 0))).toMatchObject({ light: 'yellow', rule: 'sodiumCap' });
    expect(evaluateFood(rated('dairy', 100, 10.5))).toMatchObject({ light: 'orange', rule: 'satFatCap' });
  });

  it('never makes a color better, and a group cap keeps its own reason', () => {
    const red = evaluateFood({ per100g: { kcal: 500, protein: 1, carbs: 60, fat: 30 }, quality: { group: 'treat', addedSugar: 'all', nutrients: { ...zeroNutrients, sugar: 50, satFat: 15, sodium: 2000 } } });
    expect(red.light).toBe('red');
    expect(evaluateFood(rated('processed', 1600, 0))).toMatchObject({ light: 'orange', rule: 'processedCap' });
  });

  it('without the caps (nutrientCaps: null) the engine is as before', () => {
    expect(evaluateFood(rated('dairy', 1501, 10.5), { ...CRITERIA, nutrientCaps: null })).toMatchObject({ light: 'green', rule: 'score' });
  });
});
