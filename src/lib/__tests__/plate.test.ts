/// <reference types="jest" />
/*
 * The Plato Come Feliz (improvement 21, review of 3 October 2026): by the grams logged, with what is
 * unclassified kept in the total and said, no verdict on a meal that isn't fully classified, drinks
 * off the plate, and recipes split by their ingredients. Expected values are counted by hand.
 */
jest.mock('../../db/repo', () => ({}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { es } from '../../i18n/es';
import { evaluateFood, plateMessage, plateOf, recipePlateItems, type FoodGroup } from '../foodQuality';
import { recipePerServing } from '../foods';
import { percentsTo100 } from '../format';
/* eslint-enable import/first */

describe('the plate by grams logged', () => {
  it('grams of each part; drinks and other liquids aren’t on the plate; unclassified stays in the total', () => {
    const p = plateOf([
      { grams: 130, group: 'protein' },
      { grams: 100, group: 'veg' },
      { grams: 158, group: 'starch' },
      { grams: 250, group: 'drink', liquid: true },
      { grams: 240, group: 'dairy', liquid: true }, // a glass of milk: dairy, but drunk
      { grams: 50, group: 'fat' },
      { grams: 80, group: null },
    ]);
    expect(p).toMatchObject({
      grams: { protein: 130, vegFruit: 100, starch: 158, fat: 50, mixed: 0, other: 0, unclassified: 80 },
      total: 518,
      classified: 438,
      classifiedPct: 84, // 438 / 518 = 84.6 %, rounded down
      complete: false,
      unknown: 1,
      drunk: 490,
      hint: 'lessStarch',
    });
    // An independent count of the same meal: the parts add up to the total, the legend to 100.
    const parts = Object.values(p!.grams);
    expect(parts.reduce((s, g) => s + g, 0)).toBe(p!.total);
    expect(percentsTo100(parts).reduce((s, v) => s + v, 0)).toBe(100);
  });

  it('a meal with nothing classified is still shown, and says so', () => {
    const p = plateOf([{ grams: 200, group: null }, { grams: 150, group: null }]);
    expect(p).toMatchObject({ total: 350, classified: 0, classifiedPct: 0, complete: false, unknown: 2, hint: 'none' });
    expect(plateMessage(p!)).toEqual(['plate.partial.none']);
  });

  it('485 g unclassified with 5 g each of protein, vegetables and fat: 3 % classified, no congratulation', () => {
    const p = plateOf([
      { grams: 485, group: null },
      { grams: 5, group: 'protein' },
      { grams: 5, group: 'veg' },
      { grams: 5, group: 'fat' },
    ])!;
    expect(p).toMatchObject({ total: 500, classified: 15, classifiedPct: 3, complete: false });
    const message = plateMessage(p);
    expect(message).not.toContain('plate.hint.good');
    expect(message).toEqual(['plate.partial.lead', 'plate.partial.good']);
    const words = message.map((k) => k.split('.').reduce((o: unknown, part) => (o as Record<string, unknown>)[part], es) as string).join(' ');
    expect(words).not.toMatch(/¡Plato Come Feliz!/);
    expect(words).toMatch(/no podemos decir si esta comida está equilibrada/);
  });

  it('a verdict only when every gram is classified; under 1 % is never shown as 0', () => {
    const full = plateOf([
      { grams: 150, group: 'protein' },
      { grams: 150, group: 'veg' },
      { grams: 100, group: 'starch' },
      { grams: 15, group: 'fat' },
    ])!;
    expect(full).toMatchObject({ complete: true, classifiedPct: 100, hint: 'good' });
    expect(plateMessage(full)).toEqual(['plate.hint.good']);
    const tiny = plateOf([{ grams: 999, group: null }, { grams: 1, group: 'veg' }])!;
    expect(tiny).toMatchObject({ classified: 1, classifiedPct: 0 });
    // 99.9 % classified is 99 %, not 100 %: something is unknown.
    expect(plateOf([{ grams: 999, group: 'veg' }, { grams: 1, group: null }])).toMatchObject({ classifiedPct: 99, complete: false });
  });

  it('the hint for a fully classified meal', () => {
    expect(plateOf([{ grams: 150, group: 'protein' }, { grams: 100, group: 'starch' }])?.hint).toBe('addVeg');
    expect(plateOf([{ grams: 150, group: 'fruit' }, { grams: 100, group: 'starch' }])?.hint).toBe('addProtein');
    // The owner's rule (5 October 2026): protein, vegetables and a fat. Without the fat, no verdict yet.
    expect(plateOf([{ grams: 150, group: 'protein' }, { grams: 150, group: 'veg' }])?.hint).toBe('addFat');
    expect(plateOf([{ grams: 150, group: 'protein' }, { grams: 150, group: 'veg' }, { grams: 10, group: 'fat' }])?.hint).toBe('good');
    // A roots-and-grains plate is still told so once the fat is there.
    expect(plateOf([{ grams: 60, group: 'protein' }, { grams: 50, group: 'veg' }, { grams: 10, group: 'fat' }, { grams: 200, group: 'starch' }])?.hint).toBe('lessStarch');
    expect(plateOf([{ grams: 300, group: 'mixed' }, { grams: 50, group: 'veg' }])?.hint).toBe('mixed');
  });

  it('nothing on the plate: only drinks, nothing logged, or zero grams', () => {
    expect(plateOf([{ grams: 250, group: 'drink', liquid: true }])).toBeNull();
    expect(plateOf([])).toBeNull();
    expect(plateOf([{ grams: 0, group: 'veg' }])).toBeNull();
  });
});

describe('recipes: split by their ingredients, only when the recipe exists', () => {
  // Arroz con pollo: 200 g raw rice, 300 g raw chicken, 20 g oil and 500 g water; 900 g cooked, 4 servings.
  type Item = { foodKey: string; name: string; grams: number; group: FoodGroup; liquid?: boolean; kcal: number; protein: number; carbs: number; fat: number };
  const items: Item[] = [
    { foodKey: 'gen:US169756', name: 'Arroz', grams: 200, group: 'starch', kcal: 730, protein: 14, carbs: 160, fat: 1 },
    { foodKey: 'local:b-muslo-sin-piel', name: 'Pollo', grams: 300, group: 'protein', kcal: 360, protein: 60, carbs: 0, fat: 12 },
    { foodKey: 'local:b-aceite', name: 'Aceite', grams: 20, group: 'fat', kcal: 177, protein: 0, carbs: 0, fat: 20 },
    { foodKey: 'gen:US2710707', name: 'Agua', grams: 500, group: 'drink', liquid: true, kcal: 0, protein: 0, carbs: 0, fat: 0 },
  ];
  type R = { name: string; items: Item[]; servings: number; cookedGrams: number | null };
  const recipe: R = { name: 'Arroz con pollo', items, servings: 4, cookedGrams: 900 };
  const plateOfServings = (r: R, servings: number) => plateOf(recipePlateItems(recipePerServing(r).grams * servings, r))!;

  it('one serving: its cooked grams split by the raw weight of the solid ingredients; water not counted twice', () => {
    const p = plateOfServings(recipe, 1); // 900 / 4 = 225 g
    expect(p.total).toBeCloseTo(225, 6);
    expect(p.grams.starch).toBeCloseTo((225 * 200) / 520, 6);
    expect(p.grams.protein).toBeCloseTo((225 * 300) / 520, 6);
    expect(p.grams.fat).toBeCloseTo((225 * 20) / 520, 6);
    expect(p).toMatchObject({ drunk: 0, complete: true, recipes: ['Arroz con pollo'] });
  });

  it('changing the portion scales the grams; changing the cooked weight changes a serving, not the split', () => {
    const two = plateOfServings(recipe, 2);
    expect(two.total).toBeCloseTo(450, 6);
    const moreWater = plateOfServings({ ...recipe, cookedGrams: 1000 }, 1); // 250 g a serving
    expect(moreWater.total).toBeCloseTo(250, 6);
    expect(moreWater.grams.starch / moreWater.total).toBeCloseTo(200 / 520, 9);
    // Not weighed cooked: the raw sum (1,020 g with the water) is the yield.
    expect(recipePerServing({ ...recipe, cookedGrams: null }).grams).toBe(255);
  });

  it('an ingredient without a group stays unclassified; a recipe of liquids is drunk', () => {
    const withCustom = { name: 'Mi sopa', items: [{ grams: 100, group: 'veg' as FoodGroup }, { grams: 100, group: null }, { grams: 50, group: null }] };
    // Two own ingredients, one logged recipe: counted once.
    expect(plateOf(recipePlateItems(250, withCustom))).toMatchObject({ classifiedPct: 40, complete: false, unknown: 1 });
    expect(plateOf([...recipePlateItems(250, withCustom), { grams: 50, group: null }])?.unknown).toBe(2);
    const smoothie = { name: 'Batido', items: [{ grams: 200, group: 'dairy' as FoodGroup, liquid: true }, { grams: 100, group: 'drink' as FoodGroup, liquid: true }] };
    expect(recipePlateItems(300, smoothie)).toEqual([{ grams: 300, group: null, liquid: true, recipe: 'Batido' }]);
    expect(plateOf(recipePlateItems(300, smoothie))).toBeNull();
  });
});

describe('raw and cooked', () => {
  it('the score is per 100 kcal: the same food with more water (cooked in water) scores the same', () => {
    const nutrients = { fiber: 1, sugar: 0, sodium: 5, satFat: 0.2, vitA: 0, vitC: 0, calcium: 10, iron: 0.8, magnesium: 25, potassium: 115 };
    const raw = { per100g: { kcal: 360, protein: 7, carbs: 79, fat: 0.6 }, quality: { group: 'starch' as FoodGroup, addedSugar: 'none' as const, nutrients } };
    const half = (n: Record<string, number>) => Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v / 2]));
    const cooked = { per100g: half(raw.per100g) as typeof raw.per100g, quality: { ...raw.quality, nutrients: half(nutrients) } };
    expect(evaluateFood(cooked).score).toBe(evaluateFood(raw).score);
  });

  it('on the plate the grams are as logged: 100 g of raw rice and 250 g of the same rice cooked are not the same weight', () => {
    expect(plateOf([{ grams: 100, group: 'starch' }])?.total).toBe(100);
    expect(plateOf([{ grams: 250, group: 'starch' }])?.total).toBe(250);
  });
});
