/// <reference types="jest" />
jest.mock('../../db/repo', () => ({}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { DEFAULT_REMINDERS } from '../../store/app';
import { entryToItem, recipePerServing, recipeToItem } from '../foods';
import { nutrientsForGrams } from '../nutrition';
import { mapOffProduct } from '../openfoodfacts';
import type { LogEntry } from '../types';
import { goalOutOfRange, goalsForProfile, MIN_AGE, sanitizeDateTime, sanitizeFoodItem, sanitizeGoals, sanitizeProfile, sanitizeReminders, sanitizeTier } from '../validate';

const NOW = new Date(2026, 8, 30);

describe('stored settings are validated at runtime', () => {
  const profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' };

  it('keeps valid profiles and drops invalid ones', () => {
    expect(sanitizeProfile(profile, NOW)).toMatchObject(profile);
    expect(sanitizeProfile({ ...profile, weightKg: 5 }, NOW)).toBeNull();
    expect(sanitizeProfile({ ...profile, activity: 'couch' }, NOW)).toBeNull();
    expect(sanitizeProfile({ ...profile, birthYear: NOW.getFullYear() - MIN_AGE + 1 }, NOW)).toBeNull();
    expect(sanitizeProfile('nope', NOW)).toBeNull();
    // The macro split is optional (older profiles and backups don't have it); unknown values are dropped.
    expect(sanitizeProfile({ ...profile, macroStyle: 'balanced' }, NOW)).toMatchObject({ macroStyle: 'balanced' });
    expect(sanitizeProfile({ ...profile, macroStyle: 'high_protein' }, NOW)).toMatchObject({ macroStyle: 'high_protein' });
    expect(sanitizeProfile({ ...profile, macroStyle: 'keto' }, NOW)).not.toHaveProperty('macroStyle');
    expect(sanitizeProfile(profile, NOW)).not.toHaveProperty('macroStyle');
    // Someone who was 100 when the profile was saved keeps it in the following years.
    expect(sanitizeProfile({ ...profile, birthYear: NOW.getFullYear() - 100 }, new Date(NOW.getFullYear() + 3, 0, 1))).not.toBeNull();
  });

  it('only uses well-formed foods from the download cache', () => {
    const good = {
      key: 'off:7460123456789',
      source: 'off',
      name: 'Agua de coco',
      per100g: { kcal: 20.8, protein: 0.2, carbs: 4.6, fat: 0.1, sodium: 'x' },
      servings: [{ label: '100 g', grams: 100 }, { label: 'roto', grams: -1 }],
    };
    const item = sanitizeFoodItem(good, 'off:7460123456789');
    expect(item?.servings).toEqual([{ label: '100 g', grams: 100 }]);
    expect(item?.per100g).toEqual({ kcal: 20.8, protein: 0.2, carbs: 4.6, fat: 0.1 });
    expect(sanitizeFoodItem({ key: 'off:1' }, 'off:1')).toBeNull();
    expect(sanitizeFoodItem(good, 'off:other')).toBeNull();
    expect(sanitizeFoodItem({ ...good, servings: [] }, good.key)).toBeNull();
    expect(sanitizeFoodItem({ ...good, per100g: { kcal: Number.NaN, protein: 0, carbs: 0, fat: 0 } }, good.key)).toBeNull();
    expect(sanitizeFoodItem('not json object', good.key)).toBeNull();
  });

  it('a weight far above the profile never saves goals a backup would refuse', () => {
    // 25 years, 190 cm, moderate, maintaining: at 160 kg the goals fit; at 175 kg protein would pass 500 g.
    const big = { ...profile, birthYear: NOW.getFullYear() - 25, heightCm: 190, weightKg: 160, goal: 'maintain', weeklyRateKg: 0 } as const;
    const current = goalsForProfile({ ...big, units: 'metric', activity: 'moderate', sex: 'male' }, null, NOW);
    expect(goalOutOfRange(current)).toBeNull();
    const next = goalsForProfile({ ...big, units: 'metric', activity: 'moderate', sex: 'male', weightKg: 300 }, current, NOW);
    expect(goalOutOfRange(next)).toBeNull();
    const custom = { ...current, kcal: 1800, custom: true };
    expect(goalsForProfile({ ...big, units: 'metric', activity: 'moderate', sex: 'male', weightKg: 90 }, custom, NOW)).toBe(custom);
  });

  it('rejects out-of-range goals', () => {
    expect(sanitizeGoals({ kcal: 2000, protein: 120, carbs: 200, fat: 60, waterMl: 2500 })).toMatchObject({ kcal: 2000, custom: false });
    expect(sanitizeGoals({ kcal: -100, protein: 120, carbs: 200, fat: 60, waterMl: 2500 })).toBeNull();
  });

  it('repairs incomplete reminders and unknown tiers', () => {
    const r = sanitizeReminders({ lunch: { enabled: true, hour: 25, minute: 0 } }, DEFAULT_REMINDERS);
    expect(r.lunch).toEqual({ enabled: true, hour: DEFAULT_REMINDERS.lunch.hour, minute: 0 });
    expect(r.water.enabled).toBe(false);
    expect(sanitizeTier('platinum')).toBe('free');
    expect(sanitizeDateTime('not a date')).toBeNull();
    expect(sanitizeDateTime(123)).toBeNull();
    expect(sanitizeDateTime('2026-10-30T12:00:00.000Z')).toBe('2026-10-30T12:00:00.000Z');
  });
});

describe('recipes', () => {
  it('uses the saved number of servings (no hidden minimum)', () => {
    const recipe = {
      id: 1,
      name: 'Moro',
      servings: 4,
      cookedGrams: null,
      items: [{ foodKey: 'x', name: 'Arroz', grams: 800, kcal: 1200, protein: 20, carbs: 250, fat: 10 }],
    };
    const item = recipeToItem(recipe, '1 porción');
    expect(item.servings[0].grams).toBe(200);
    expect(nutrientsForGrams(item.per100g, 200).kcal).toBeCloseTo(300);
  });

  it('accepts fractional servings, also below 1', () => {
    const base = { id: 2, name: 'Batida', cookedGrams: null, items: [{ foodKey: 'x', name: 'Guineo', grams: 100, kcal: 90, protein: 1, carbs: 23, fat: 0.3 }] };
    expect(recipeToItem({ ...base, servings: 0.5 }, '1 porción').servings[0].grams).toBe(200);
    expect(recipeToItem({ ...base, servings: 2.5 }, '1 porción').servings[0].grams).toBe(40);
    expect(recipePerServing({ ...base, servings: 0.5 }).kcal).toBeCloseTo(180);
  });

  it('uses the final cooked weight: rice that absorbs water gets fewer kcal per 100 g', () => {
    // 400 g raw rice (1440 kcal) + 800 g water + 30 g oil (265 kcal) → weighed 1100 g cooked.
    const moro = {
      id: 3,
      name: 'Arroz blanco',
      servings: 5,
      cookedGrams: 1100,
      items: [
        { foodKey: 'a', name: 'Arroz crudo', grams: 400, kcal: 1440, protein: 28, carbs: 316, fat: 2.8 },
        { foodKey: 'b', name: 'Agua', grams: 800, kcal: 0, protein: 0, carbs: 0, fat: 0 },
        { foodKey: 'c', name: 'Aceite', grams: 30, kcal: 265, protein: 0, carbs: 0, fat: 30 },
      ],
    };
    const item = recipeToItem(moro, '1 porción');
    expect(item.per100g.kcal).toBeCloseTo((1705 / 1100) * 100);
    expect(item.servings[0].grams).toBe(220);
    // Same total energy whatever the weight: 5 servings add up to the whole pot.
    expect(nutrientsForGrams(item.per100g, 220).kcal * 5).toBeCloseTo(1705);
  });

  it('uses the final cooked weight: a stew that loses water gets more kcal per 100 g', () => {
    const guisado = {
      id: 4,
      name: 'Pollo guisado',
      servings: 4,
      cookedGrams: 900,
      items: [{ foodKey: 'p', name: 'Pollo crudo', grams: 1200, kcal: 1800, protein: 220, carbs: 0, fat: 100 }],
    };
    expect(recipeToItem(guisado, '1 porción').per100g.kcal).toBeCloseTo(200);
    expect(recipeToItem({ ...guisado, cookedGrams: null }, '1 porción').per100g.kcal).toBeCloseTo(150);
  });
});

describe('editing a logged entry', () => {
  it('rebuilds the food from what was logged, not from the current recipe', () => {
    const entry: LogEntry = {
      id: 1,
      date: '2026-09-01',
      meal: 'lunch',
      foodKey: 'recipe:1',
      name: 'Moro',
      grams: 400,
      servingLabel: '1 porción',
      quantity: 2,
      kcal: 600,
      protein: 10,
      carbs: 120,
      fat: 5,
      createdAt: 0,
    };
    const item = entryToItem(entry);
    expect(item.servings[0]).toEqual({ label: '1 porción', grams: 200 });
    expect(nutrientsForGrams(item.per100g, 400).kcal).toBeCloseTo(600);
  });
});

describe('open food facts', () => {
  it('flags macros the product did not provide instead of pretending they are 0', () => {
    const item = mapOffProduct(
      { code: '123456', product_name: 'Jugo', nutriments: { 'energy-kcal_100g': 45, carbohydrates_100g: 11 } },
      'es',
      '1 porción',
    );
    expect(item?.missing).toEqual(['protein', 'fat']);
    const complete = mapOffProduct(
      { code: '123457', product_name: 'Agua', nutriments: { 'energy-kcal_100g': 0, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0 } },
      'es',
      '1 porción',
    );
    expect(complete?.missing).toBeUndefined();
  });
});

describe('V10: AI items whose numbers do not add up', () => {
  it('start unselected; the others start selected with their grams', () => {
    const { initialRows } = require('../aiRows') as typeof import('../aiRows'); // eslint-disable-line @typescript-eslint/no-require-imports
    const base = { portion: '1 taza', calories: 208, protein: 4.3, carbs: 45, fat: 0.5, confidence: 'high' as const };
    const rows = initialRows([
      { ...base, name: 'Arroz', grams: 160.4 },
      { ...base, name: 'Pollo', grams: 100, protein: 900, calories: 3700, confidence: 'low', check: 'inconsistent' },
    ]);
    expect(rows.map((r) => [r.name, r.selected, r.gramsText])).toEqual([
      ['Arroz', true, '160'],
      ['Pollo', false, '100'],
    ]);
  });
});
