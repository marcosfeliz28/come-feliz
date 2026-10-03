/// <reference types="jest" />
/*
 * Audit of 3 October 2026, batch 2 (the app's own data): entries rebuilt for editing keep their fiber,
 * sugars and sodium; a copy rebuilt from an entry never hides the cached product; dates from links are
 * validated; a photo resent with no answer keeps its key; the custom-food form stays inside backups.
 */
const mockCache = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  getCachedFood: async (key: string) => mockCache.get(key) ?? null,
  getCustomFood: async () => null,
  getRecipe: async () => null,
  listFavoriteKeys: async () => [],
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { dateParam } from '../dates';
import { entryToItem, rememberFood, resolveFood } from '../foods';
import { microsForGrams } from '../nutrition';
import { answerUnknown, PHOTO_ATTEMPT_TTL_MS, reusableKey } from '../photoAttempt';
import type { FoodItem, LogEntry } from '../types';
import { CUSTOM_FOOD_LIMITS, BACKUP_TABLE_SCHEMAS } from '../validate';
/* eslint-enable import/first */

const entry: LogEntry = {
  id: 7,
  date: '2026-10-02',
  meal: 'lunch',
  foodKey: 'off:7501055363057',
  name: 'Galletas María',
  brand: 'Gamesa',
  grams: 60,
  servingLabel: '1 paquete',
  quantity: 2,
  kcal: 270,
  protein: 4.2,
  carbs: 43,
  fat: 9,
  fiber: 1.8,
  sugar: 12.6,
  sodium: 150,
  createdAt: 1,
};

describe('editing an entry keeps what was logged', () => {
  it('the rebuilt food carries fiber, sugars and sodium per 100 g: saving gives them back', () => {
    const item = entryToItem(entry);
    expect(item.fromEntry).toBe(true);
    expect(item.per100g).toMatchObject({ fiber: 3, sugar: 21, sodium: 250 });
    const micros = microsForGrams(item.per100g, entry.grams);
    expect(micros.fiber).toBeCloseTo(1.8, 9);
    expect(micros.sugar).toBeCloseTo(12.6, 9);
    expect(micros.sodium).toBeCloseTo(150, 9);
  });

  it('a value the entry never had stays absent (not zero)', () => {
    const item = entryToItem({ ...entry, fiber: null, sugar: undefined, sodium: null });
    expect(item.per100g.fiber).toBeUndefined();
    expect(item.per100g.sugar).toBeUndefined();
    expect(microsForGrams(item.per100g, 60)).toEqual({ fiber: null, sugar: null, sodium: null });
  });
});

describe('a copy rebuilt from an entry never replaces the real product', () => {
  const full: FoodItem = {
    key: 'off:7501055363057',
    source: 'off',
    name: 'Galletas María',
    imageUrl: 'https://images.openfoodfacts.org/x.jpg',
    per100g: { kcal: 450, protein: 7, carbs: 72, fat: 15, fiber: 3, sugar: 21, sodium: 250 },
    servings: [{ label: '1 paquete', grams: 30 }],
  };

  it('the cached product wins over the copy from Recents', async () => {
    mockCache.set(full.key, full);
    rememberFood(entryToItem(entry));
    expect(await resolveFood(full.key, 'es', '')).toBe(full);
  });

  it('with no cached product, the copy is still there to log again', async () => {
    mockCache.clear();
    const copy = entryToItem({ ...entry, foodKey: 'ai:abc' });
    rememberFood(copy);
    expect(await resolveFood('ai:abc', 'es', '')).toBe(copy);
  });
});

describe('dates from links and screens', () => {
  const now = new Date(2026, 9, 3, 12);
  it('a valid date is kept; anything else is today', () => {
    expect(dateParam('2026-09-30', now)).toBe('2026-09-30');
    expect(dateParam('x', now)).toBe('2026-10-03');
    expect(dateParam('2026-02-30', now)).toBe('2026-10-03');
    expect(dateParam(undefined, now)).toBe('2026-10-03');
    expect(dateParam(['2026-09-30'], now)).toBe('2026-10-03');
  });
});

describe('a photo resent with no answer is never charged twice', () => {
  const stored = { hash: 'h1', key: 'k1', at: 1_000_000 };
  it('same photo within 15 minutes: same key; another photo or later: a new one', () => {
    expect(reusableKey(stored, 'h1', 1_000_000 + 60_000)).toBe('k1');
    expect(reusableKey(stored, 'h2', 1_000_000 + 60_000)).toBeNull();
    expect(reusableKey(stored, 'h1', 1_000_000 + PHOTO_ATTEMPT_TTL_MS)).toBeNull();
    expect(reusableKey(null, 'h1', 1_000_000)).toBeNull();
    expect(reusableKey({ hash: 'h1' }, 'h1', 1_000_000)).toBeNull();
  });
  it('only a cut connection or an analysis still running leave the answer unknown', () => {
    expect(answerUnknown('network')).toBe(true);
    expect(answerUnknown('in_progress')).toBe(true);
    expect(answerUnknown('no_credits')).toBe(false);
    expect(answerUnknown(null)).toBe(false);
  });
});

describe('the custom-food form stays inside what backups accept', () => {
  it('its largest values and texts pass the backup check', () => {
    const L = CUSTOM_FOOD_LIMITS;
    const row = {
      id: 1,
      name: 'x'.repeat(L.nameLength),
      brand: 'b'.repeat(L.brandLength),
      barcode: '7'.repeat(L.barcodeLength),
      serving_label: 's'.repeat(L.servingLabelLength),
      serving_grams: L.servingGrams,
      kcal: L.kcal,
      protein: L.macroGrams,
      carbs: L.macroGrams,
      fat: L.macroGrams,
      created_at: 1,
    };
    expect(BACKUP_TABLE_SCHEMAS.custom_foods.safeParse(row).success).toBe(true);
    // A barcode typed in the calories field: above the form's limit (and above the backup's).
    expect(12_345_678).toBeGreaterThan(L.kcal);
  });
});
