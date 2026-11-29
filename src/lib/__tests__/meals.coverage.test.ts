/// <reference types="jest" />
/* src/lib/meals.ts: the meal that fits the time of day (every boundary) and the meal type guard. */
import { isMealType, suggestedMeal } from '../meals';

const at = (h: number, m = 0) => new Date(2026, 10, 29, h, m);

describe('suggestedMeal', () => {
  it('breakfast until 10:59, lunch from 11:00 to 14:59', () => {
    expect(suggestedMeal(at(0))).toBe('breakfast');
    expect(suggestedMeal(at(10, 59))).toBe('breakfast');
    expect(suggestedMeal(at(11))).toBe('lunch');
    expect(suggestedMeal(at(14, 59))).toBe('lunch');
  });

  it('snack from 15:00 to 17:59, dinner from 18:00 to 21:59, snack again from 22:00', () => {
    expect(suggestedMeal(at(15))).toBe('snack');
    expect(suggestedMeal(at(17, 59))).toBe('snack');
    expect(suggestedMeal(at(18))).toBe('dinner');
    expect(suggestedMeal(at(21, 59))).toBe('dinner');
    expect(suggestedMeal(at(22))).toBe('snack');
    expect(suggestedMeal(at(23, 59))).toBe('snack');
  });

  it('uses the local hour on a daylight-saving day (23-hour day, 2026-03-08 in New York)', () => {
    expect(suggestedMeal(new Date(2026, 2, 8, 3, 30))).toBe('breakfast');
    expect(suggestedMeal(new Date(2026, 2, 8, 18, 0))).toBe('dinner');
  });

  it('without an argument it uses the current time and always returns a valid meal', () => {
    expect(isMealType(suggestedMeal())).toBe(true);
  });
});

describe('isMealType', () => {
  it('accepts the four meals only', () => {
    for (const ok of ['breakfast', 'lunch', 'dinner', 'snack']) expect(isMealType(ok)).toBe(true);
    for (const bad of ['Breakfast', 'brunch', '', null, undefined, 1, {}, ['lunch']]) expect(isMealType(bad)).toBe(false);
  });
});
