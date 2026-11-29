import { FOOD_ROW_NARROW_WIDTH, shouldStackFoodKcal } from '../foodRowLayout';

describe('shouldStackFoodKcal', () => {
  it('keeps the calories beside the name at normal and large text', () => {
    expect(shouldStackFoodKcal(320, 1)).toBe(false);
    expect(shouldStackFoodKcal(320, 1.15)).toBe(false);
  });
  it('puts the calories under the name with «Muy grande» (1.3) on a narrow window', () => {
    expect(shouldStackFoodKcal(320, 1.3)).toBe(true);
    expect(shouldStackFoodKcal(FOOD_ROW_NARROW_WIDTH - 1, 1.3)).toBe(true);
  });
  it('keeps them beside the name on a wide window', () => {
    expect(shouldStackFoodKcal(FOOD_ROW_NARROW_WIDTH, 1.3)).toBe(false);
    expect(shouldStackFoodKcal(768, 2)).toBe(false);
  });
  it('ignores bad numbers', () => {
    expect(shouldStackFoodKcal(NaN, 1.3)).toBe(false);
    expect(shouldStackFoodKcal(320, NaN)).toBe(false);
  });
});
