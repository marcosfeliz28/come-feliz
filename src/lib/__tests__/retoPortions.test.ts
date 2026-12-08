/*
 * L3-18: the reto's portions follow the person's calorie goal. Factor = goal ÷ the template's base (mean of its 28 days),
 * clamped to [0.80, 1.30]; starches, fruit and fats scale, protein foods never go below the template, vegetables stay;
 * grams to the nearest 5 g (at least 5 g); never below the app's kcal floor; no goal = the template as it is.
 */
import { guideDay, mealTotals, setPublishedTemplate, type GuideMeal } from '../guideExample';
import { MIN_KCAL } from '../nutrition';
import { clampFactor, kcalFloor, portionRole, scaleDayForGoal, scaledGrams, scaleMeals, templateBaseKcal } from '../retoPortions';

const kcal = (meals: GuideMeal[]) => meals.reduce((n, m) => n + mealTotals(m, 'es').kcal, 0);
const lunch = (items: { food: string; grams: number }[]): GuideMeal[] => [{ meal: 'lunch', items }];

beforeEach(() => setPublishedTemplate(null));

describe('L3-18: reto portions for the goal', () => {
  it('roles come from the food group: vegetables stay, protein foods have a floor, starches, fruit and fats scale', () => {
    expect(portionRole('b-brocoli')).toBe('vegetable');
    expect(portionRole('b-lechuga')).toBe('vegetable');
    expect(portionRole('b-pechuga-plancha')).toBe('protein');
    expect(portionRole('b-yogur-griego')).toBe('protein');
    expect(portionRole('do-habichuelas-rojas')).toBe('protein');
    // Category says «vegetable» or «fruit», but they are a starch and a fat.
    expect(portionRole('b-papa-hervida')).toBe('scale');
    expect(portionRole('fr-aguacate')).toBe('scale');
    expect(portionRole('b-arroz-integral')).toBe('scale');
    expect(portionRole('b-almendras')).toBe('scale');
    expect(portionRole('fr-fresas')).toBe('scale');
  });

  it('clamps the factor to [0.80, 1.30]', () => {
    expect(clampFactor(0.5)).toBe(0.8);
    expect(clampFactor(2)).toBe(1.3);
    expect(clampFactor(1.1)).toBe(1.1);
  });

  it('rounds to the nearest 5 g, at least 5 g; protein never below the template; vegetables unchanged', () => {
    expect(scaledGrams({ food: 'b-arroz-integral', grams: 120 }, 1.13)).toBe(135); // 135.6
    expect(scaledGrams({ food: 'b-arroz-integral', grams: 120 }, 0.8)).toBe(95); // 96
    expect(scaledGrams({ food: 'b-almendras', grams: 4 }, 0.8)).toBe(5); // 3.2 → at least 5 g
    expect(scaledGrams({ food: 'b-pechuga-plancha', grams: 130 }, 0.8)).toBe(130);
    expect(scaledGrams({ food: 'b-pechuga-plancha', grams: 130 }, 1.3)).toBe(170); // 169
    expect(scaledGrams({ food: 'b-brocoli', grams: 100 }, 1.3)).toBe(100);
    expect(scaledGrams({ food: 'b-brocoli', grams: 100 }, 0.8)).toBe(100);
    // A factor of 1 returns the meals untouched (the 16 g of peanut butter stay 16 g).
    const m = lunch([{ food: 'b-mantequilla-mani', grams: 16 }]);
    expect(scaleMeals(m, 1)).toBe(m);
  });

  it('the base is the mean of the template’s 28 days, per goal', () => {
    const cut = templateBaseKcal('cut');
    const bulk = templateBaseKcal('bulk');
    expect(Math.round(cut)).toBe(1268);
    expect(Math.round(bulk)).toBe(1833);
  });

  it('no goal: the template as it is', () => {
    const meals = guideDay('cut', 1).meals;
    expect(scaleDayForGoal(meals, null, 1268, 'female')).toBeNull();
    expect(scaleDayForGoal(meals, undefined, 1268)).toBeNull();
    expect(scaleDayForGoal(meals, 0, 1268)).toBeNull();
  });

  it('scales up for a higher goal, clamped at 1.30', () => {
    const meals = guideDay('cut', 1).meals;
    const base = templateBaseKcal('cut');
    const r = scaleDayForGoal(meals, 2600, base, 'male')!;
    expect(r.factor).toBe(1.3);
    expect(r.changed).toBe(true);
    expect(r.goalKcal).toBe(2600);
    expect(kcal(r.meals)).toBeGreaterThan(kcal(meals));
    r.meals.forEach((m, i) =>
      m.items.forEach((it, k) => {
        const orig = meals[i]!.items[k]!;
        expect(it.food).toBe(orig.food);
        const role = portionRole(it.food);
        if (role === 'vegetable') expect(it.grams).toBe(orig.grams);
        else expect(it.grams % 5).toBe(0);
        if (role === 'protein') expect(it.grams).toBeGreaterThanOrEqual(orig.grams);
      }),
    );
  });

  it('scales down for a lower goal, clamped at 0.80, protein kept, never below the floor', () => {
    const meals = guideDay('bulk', 1).meals;
    const base = templateBaseKcal('bulk');
    const r = scaleDayForGoal(meals, 1300, base, 'female')!;
    // 1300 / 1833 = 0.71 → 0.80.
    expect(r.factor).toBe(0.8);
    expect(kcal(r.meals)).toBeLessThan(kcal(meals));
    expect(kcal(r.meals)).toBeGreaterThanOrEqual(MIN_KCAL.female);
    r.meals.forEach((m, i) => m.items.forEach((it, k) => portionRole(it.food) === 'protein' && expect(it.grams).toBeGreaterThanOrEqual(meals[i]!.items[k]!.grams)));
  });

  it('a goal below the floor counts as the floor, and a day already below it is not cut further', () => {
    const meals = guideDay('cut', 3).meals; // about 1165 kcal
    const base = templateBaseKcal('cut');
    const r = scaleDayForGoal(meals, 1000, base, 'female')!;
    expect(r.goalKcal).toBe(MIN_KCAL.female);
    expect(r.factor).toBeGreaterThanOrEqual(0.8);
    expect(kcal(r.meals)).toBeGreaterThanOrEqual(Math.min(kcal(meals), MIN_KCAL.female));
    // A man's floor is 1500: his goal of 1200 becomes 1500 and the portions go up.
    const m = scaleDayForGoal(meals, 1200, base, 'male')!;
    expect(m.goalKcal).toBe(1500);
    expect(kcal(m.meals)).toBeGreaterThan(kcal(meals));
    expect(kcalFloor(null)).toBe(Math.min(MIN_KCAL.male, MIN_KCAL.female));
  });

  it('a goal close to the base changes nothing', () => {
    const meals = guideDay('cut', 1).meals;
    const base = templateBaseKcal('cut');
    const r = scaleDayForGoal(meals, Math.round(base), base, 'female')!;
    expect(r.changed).toBe(false);
    expect(r.meals).toBe(meals);
  });
});
