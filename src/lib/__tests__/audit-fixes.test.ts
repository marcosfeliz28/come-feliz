/// <reference types="jest" />
jest.mock('../../db/repo', () => ({}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { DEFAULT_REMINDERS } from '../../store/app';
import { entryToItem, recipeToItem } from '../foods';
import { nutrientsForGrams } from '../nutrition';
import { mapOffProduct } from '../openfoodfacts';
import type { LogEntry } from '../types';
import { MIN_AGE, sanitizeDateTime, sanitizeGoals, sanitizeProfile, sanitizeReminders, sanitizeTier } from '../validate';

const NOW = new Date(2026, 8, 30);

describe('stored settings are validated at runtime', () => {
  const profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' };

  it('keeps valid profiles and drops invalid ones', () => {
    expect(sanitizeProfile(profile, NOW)).toMatchObject(profile);
    expect(sanitizeProfile({ ...profile, weightKg: 5 }, NOW)).toBeNull();
    expect(sanitizeProfile({ ...profile, activity: 'couch' }, NOW)).toBeNull();
    expect(sanitizeProfile({ ...profile, birthYear: NOW.getFullYear() - MIN_AGE + 1 }, NOW)).toBeNull();
    expect(sanitizeProfile('nope', NOW)).toBeNull();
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
      items: [{ foodKey: 'x', name: 'Arroz', grams: 800, kcal: 1200, protein: 20, carbs: 250, fat: 10 }],
    };
    const item = recipeToItem(recipe, '1 porción');
    expect(item.servings[0].grams).toBe(200);
    expect(nutrientsForGrams(item.per100g, 200).kcal).toBeCloseTo(300);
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
