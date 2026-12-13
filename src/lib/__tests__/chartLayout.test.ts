import { DAY_LABEL_MAX, DAY_LABEL_MIN, DAY_LABEL_SLOT_EM, dayLabelSize } from '../chartLayout';

describe('chartLayout', () => {
  it('exports constants', () => {
    expect(DAY_LABEL_MAX).toBe(16);
    expect(DAY_LABEL_MIN).toBe(14);
    expect(DAY_LABEL_SLOT_EM).toBe(2.3);
  });

  describe('dayLabelSize', () => {
    it('returns DAY_LABEL_MAX for invalid slot', () => {
      expect(dayLabelSize(0)).toBe(DAY_LABEL_MAX);
      expect(dayLabelSize(-10)).toBe(DAY_LABEL_MAX);
      expect(dayLabelSize(NaN)).toBe(DAY_LABEL_MAX);
      expect(dayLabelSize(Infinity)).toBe(DAY_LABEL_MAX);
    });

    it('returns DAY_LABEL_MIN for very small slot (clamped)', () => {
      // For small positive slots, size = slot / 2.3, clamped to min 14
      expect(dayLabelSize(1)).toBe(DAY_LABEL_MIN);
      expect(dayLabelSize(5)).toBe(DAY_LABEL_MIN);
      expect(dayLabelSize(29)).toBe(DAY_LABEL_MIN); // 29/2.3 ≈ 12.6 -> min 14
    });

    it('scales between MIN and MAX', () => {
      // slot / 2.3 = size, clamped between 14 and 16
      // slot = 32 -> 32/2.3 ≈ 13.9 -> min 14
      expect(dayLabelSize(32)).toBe(14);
      // slot = 34.5 -> exactly 15
      expect(dayLabelSize(34.5)).toBe(15);
      // slot = 37 -> 37/2.3 ≈ 16.1 -> max 16
      expect(dayLabelSize(37)).toBe(16);
    });

    it('never exceeds MAX', () => {
      expect(dayLabelSize(1000)).toBe(DAY_LABEL_MAX);
    });

    it('never goes below MIN', () => {
      expect(dayLabelSize(29)).toBe(DAY_LABEL_MIN); // 29/2.3 = 12.6 -> min 14
      // slot=36.8 -> 16
      expect(dayLabelSize(36.8)).toBe(DAY_LABEL_MAX);
    });
  });
});