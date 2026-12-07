/**
 * Point 69 (audit B3 and C5): Open Food Facts products pass the same plausibility rules as our products server
 * (`server/products/rows.ts`), with the auditor's own examples.
 */
import { atwaterKcal, isPlausible, plausibleKcal, PRODUCT_BRAND_MAX, PRODUCT_NAME_MAX, safeProductImageUrl } from '../foodPlausibility';
import { hasOtherEnergy } from '../nutrition';
import { mapOffNutrients, mapOffProduct, missingMacros, searchProducts } from '../openfoodfacts';
import { serverProductToItem } from '../products';
import { sanitizeFoodItem } from '../validate';

const base = { code: '7461234567890', product_name: 'Galletas' };

describe('nutrients', () => {
  it('90 000 kcal per 100 g with 5000 g of protein is rejected (was accepted as is)', () => {
    expect(mapOffNutrients({ 'energy-kcal_100g': 90000, proteins_100g: 5000, fat_100g: 300 })).toBeNull();
  });

  it('kJ written as kcal (3700 with 100 g of fat) is converted when the macros confirm it', () => {
    const n = mapOffNutrients({ 'energy-kcal_100g': 3700, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 100 });
    expect(n?.kcal).toBeCloseTo(884.3, 0);
    // Also under 902: 400 «kcal» whose macros give 96 kcal is 400 kJ.
    expect(mapOffNutrients({ 'energy-kcal_100g': 400, proteins_100g: 1, carbohydrates_100g: 20, fat_100g: 1.8 })?.kcal).toBeCloseTo(95.6, 0);
  });

  it('kJ-like values the macros do not confirm are rejected', () => {
    expect(mapOffNutrients({ 'energy-kcal_100g': 3700 })).toBeNull();
    expect(mapOffNutrients({ 'energy-kcal_100g': 3700, proteins_100g: 10, carbohydrates_100g: 10, fat_100g: 10 })).toBeNull();
  });

  it('a macro above 100 g or macros adding up to more than 101 g are rejected', () => {
    expect(mapOffNutrients({ 'energy-kcal_100g': 400, proteins_100g: 120 })).toBeNull();
    expect(mapOffNutrients({ 'energy-kcal_100g': 500, proteins_100g: 40, carbohydrates_100g: 40, fat_100g: 30 })).toBeNull();
  });

  it('energy far from 4-4-9 is rejected; within 20 % or 30 kcal it passes (the server\'s rule)', () => {
    expect(mapOffNutrients({ 'energy-kcal_100g': 440, proteins_100g: 9, carbohydrates_100g: 70, fat_100g: 14 })).not.toBeNull();
    expect(mapOffNutrients({ 'energy-kcal_100g': 800, proteins_100g: 9, carbohydrates_100g: 70, fat_100g: 14 })).toBeNull();
    expect(isPlausible({ kcal: 20, protein: 0, carbs: 0, fat: 0 })).toBe(true); // 30 kcal of slack
    expect(isPlausible({ kcal: 903 })).toBe(false);
    expect(isPlausible({ kcal: 902 })).toBe(true);
  });

  it('wine and spirits: alcohol (% vol) counts in the energy check', () => {
    expect(atwaterKcal({ kcal: 85, protein: 0, carbs: 2.6, fat: 0, alcoholVol: 12.5 })).toBeCloseTo(79.4, 0);
    expect(mapOffNutrients({ 'energy-kcal_100g': 85, proteins_100g: 0, carbohydrates_100g: 2.6, fat_100g: 0, alcohol_100g: 12.5 })?.kcal).toBe(85);
    expect(mapOffNutrients({ 'energy-kcal_100g': 231, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0, alcohol_100g: 40 })?.kcal).toBe(231);
  });

  it('empty strings are missing, not 0 (were 0 kcal and 0 g), and missing macros are listed', () => {
    expect(mapOffNutrients({ 'energy-kcal_100g': '', proteins_100g: '', carbohydrates_100g: '', fat_100g: '' })).toBeNull();
    expect(missingMacros({ 'energy-kcal_100g': 50, proteins_100g: '', carbohydrates_100g: ' ', fat_100g: 0 })).toEqual(['protein', 'carbs']);
    const item = mapOffProduct({ ...base, nutriments: { 'energy-kcal_100g': 50, proteins_100g: '', carbohydrates_100g: 12, fat_100g: '' } }, 'es', 'x');
    expect(item?.missing).toEqual(['protein', 'fat']);
    // With a macro missing, the energy check does not run: the product is shown with «Sin dato».
    expect(item?.per100g.kcal).toBe(50);
  });

  it('plausibleKcal keeps good values untouched', () => {
    expect(plausibleKcal({ kcal: 60, protein: 3.2, carbs: 4.8, fat: 3.3 })).toBe(60);
  });
});

describe('products (C5)', () => {
  it('numeric product_name, brands and code do not throw', () => {
    const item = mapOffProduct({ code: 123456789012 as unknown as string, product_name: 123, brands: 5, nutriments: { 'energy-kcal_100g': 100, proteins_100g: 25, carbohydrates_100g: 0, fat_100g: 0 } }, 'es', 'x');
    expect(item).toMatchObject({ key: 'off:123456789012', name: '123', brand: '5' });
  });

  it('objects as names, sizes or images are ignored instead of crashing', () => {
    const item = mapOffProduct(
      { ...base, product_name_es: { a: 1 }, serving_size: { b: 2 }, serving_quantity: 30, image_front_small_url: { c: 3 }, nutriments: { 'energy-kcal_100g': 100, proteins_100g: 25, carbohydrates_100g: 0, fat_100g: 0 } },
      'es',
      '1 porción',
    );
    expect(item?.name).toBe('Galletas');
    expect(item?.servings[0]).toEqual({ label: '1 porción', grams: 30 });
    expect(item?.imageUrl).toBeUndefined();
  });

  it('very long names and brands are cut so a backup can always be restored', () => {
    const item = mapOffProduct({ ...base, product_name: 'a'.repeat(100_001), brands: `${'b'.repeat(1001)},Otra`, nutriments: { 'energy-kcal_100g': 100, proteins_100g: 25, carbohydrates_100g: 0, fat_100g: 0 } }, 'es', 'x');
    expect(item?.name.length).toBe(PRODUCT_NAME_MAX);
    expect(item?.brand?.length).toBe(PRODUCT_BRAND_MAX);
  });

  it('a serving of 0.0001 g is not offered', () => {
    const item = mapOffProduct({ ...base, serving_quantity: 0.0001, nutriments: { 'energy-kcal_100g': 100, proteins_100g: 25, carbohydrates_100g: 0, fat_100g: 0 } }, 'es', 'x');
    expect(item?.servings).toEqual([{ label: '100 g', grams: 100 }]);
  });

  it('images only over https from Open Food Facts', () => {
    expect(safeProductImageUrl('https://images.openfoodfacts.org/images/products/746/front_es.200.jpg')).toBeDefined();
    expect(safeProductImageUrl('https://static.openfoodfacts.org/images/x.png')).toBeDefined();
    for (const bad of [
      'http://images.openfoodfacts.org/images/x.jpg',
      'https://images.openfoodfacts.org.evil.com/x.jpg',
      'https://images.openfoodfacts.org@evil.com/x.jpg',
      'https://evil.com/images.openfoodfacts.org/x.jpg',
      'javascript:alert(1)',
      42,
      { uri: 'https://images.openfoodfacts.org/x.jpg' },
    ]) {
      expect(safeProductImageUrl(bad)).toBeUndefined();
    }
  });

  it('a cached food with a foreign image keeps the food but drops the image', () => {
    const food = sanitizeFoodItem(
      { key: 'off:1', source: 'off', name: 'X', imageUrl: 'http://evil.com/a.jpg', per100g: { kcal: 100, protein: 1, carbs: 1, fat: 1 }, servings: [{ label: '100 g', grams: 100 }] },
      'off:1',
    );
    expect(food).not.toBeNull();
    expect(food?.imageUrl).toBeUndefined();
  });

  it('one malformed product does not take the whole search down', async () => {
    const products = [
      { code: '1', product_name: 'Bueno', nutriments: { 'energy-kcal_100g': 100, proteins_100g: 25, carbohydrates_100g: 0, fat_100g: 0 } },
      null,
      { code: '2', get product_name(): string { throw new Error('boom'); }, nutriments: { 'energy-kcal_100g': 100 } },
      { code: '3', product_name: 'Imposible', nutriments: { 'energy-kcal_100g': 3700 } },
    ];
    const fetchMock = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ products }) }));
    const original = globalThis.fetch;
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    try {
      const items = await searchProducts('x', 'es', '1 porción');
      expect(items.map((i) => i.name)).toEqual(['Bueno']);
    } finally {
      globalThis.fetch = original;
    }
  });

  it('the server answer passes the same filter', () => {
    const good = { name: 'Leche', source: 'off', per100g: { kcal: 60, protein: 3.2, carbs: 4.8, fat: 3.3 } };
    expect(serverProductToItem(good, '7460000000001', 'x')).not.toBeNull();
    expect(serverProductToItem({ ...good, per100g: { kcal: 3700, protein: 0, carbs: 0, fat: 100 } }, '7460000000001', 'x')).toBeNull();
    expect(serverProductToItem({ ...good, name: 'n'.repeat(500), brand: 7 }, '7460000000001', 'x')?.name.length).toBe(PRODUCT_NAME_MAX);
  });
});

describe('M7: calories that no macro explains (alcohol)', () => {
  it('rum (231 kcal, 0 g of macros) gets the note; normal foods and foods with missing data do not', () => {
    expect(hasOtherEnergy({ per100g: { kcal: 231, protein: 0, carbs: 0, fat: 0 } })).toBe(true);
    expect(hasOtherEnergy({ per100g: { kcal: 440, protein: 9, carbs: 70, fat: 14 } })).toBe(false);
    expect(hasOtherEnergy({ per100g: { kcal: 231, protein: 0, carbs: 0, fat: 0 }, missing: ['protein'] })).toBe(false);
  });
});
