import { FOOD_ROW_NARROW_WIDTH, FOOD_ROW_STACK_SCALE, shouldStackFoodKcal } from '../foodRowLayout';

describe('foodRowLayout', () => {
  it('exports constants', () => {
    expect(FOOD_ROW_NARROW_WIDTH).toBe(400);
    expect(FOOD_ROW_STACK_SCALE).toBe(1.15);
  });

  describe('shouldStackFoodKcal', () => {
    it('returns false for wide screens', () => {
      expect(shouldStackFoodKcal(500, 1)).toBe(false);
      expect(shouldStackFoodKcal(400, 1)).toBe(false); // exactly at threshold
      expect(shouldStackFoodKcal(401, 1)).toBe(false);
    });

    it('returns false for normal text scale', () => {
      expect(shouldStackFoodKcal(399, 1)).toBe(false); // width < 400 but scale <= 1.15
      expect(shouldStackFoodKcal(300, 1)).toBe(false);
      expect(shouldStackFoodKcal(100, 1)).toBe(false);
    });

    it('returns true for narrow width AND large text scale', () => {
      expect(shouldStackFoodKcal(399, 1.16)).toBe(true);
      expect(shouldStackFoodKcal(300, 1.2)).toBe(true);
      expect(shouldStackFoodKcal(200, 2)).toBe(true);
    });

    it('handles edge cases', () => {
      expect(shouldStackFoodKcal(400, 1.16)).toBe(false); // width == 400, not < 400
      expect(shouldStackFoodKcal(399, 1.15)).toBe(false); // scale == 1.15, not > 1.15
    });

    it('returns false for non-finite width', () => {
      expect(shouldStackFoodKcal(Infinity, 2)).toBe(false);
      expect(shouldStackFoodKcal(NaN, 2)).toBe(false);
    });

    it('returns false for non-finite textScale', () => {
      expect(shouldStackFoodKcal(300, Infinity)).toBe(false);
      expect(shouldStackFoodKcal(300, NaN)).toBe(false);
    });
  });
});