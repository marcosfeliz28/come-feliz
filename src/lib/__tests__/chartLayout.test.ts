import { axisFontSize, DAY_LABEL_MAX, DAY_LABEL_MIN, dayLabelSize } from '../chartLayout';

describe('axisFontSize', () => {
  it('is the caption size times the phone text size, capped at 1.5 and never below the caption', () => {
    expect(axisFontSize(12, 1)).toBe(12);
    expect(axisFontSize(12, 1.3)).toBe(16);
    expect(axisFontSize(12, 3)).toBe(18);
    expect(axisFontSize(12, 0.85)).toBe(12);
    expect(axisFontSize(12, NaN)).toBe(12);
  });
});

describe('dayLabelSize', () => {
  it('keeps 16 when the slot is wide', () => {
    expect(dayLabelSize(60)).toBe(DAY_LABEL_MAX);
    expect(dayLabelSize(37)).toBe(DAY_LABEL_MAX);
  });
  it('shrinks for the 320 dp slot (about 34 dp) but never below 14', () => {
    expect(dayLabelSize(34)).toBe(14);
    expect(dayLabelSize(10)).toBe(DAY_LABEL_MIN);
  });
  it('follows a smaller axis size and never passes it', () => {
    expect(dayLabelSize(60, 12)).toBe(12);
    expect(dayLabelSize(10, 12)).toBe(12);
    expect(dayLabelSize(60, 18)).toBe(18);
    expect(dayLabelSize(34, 18)).toBe(14);
    expect(dayLabelSize(0, 12)).toBe(12);
  });

  it('keeps the largest size for unmeasured or bad widths', () => {
    expect(dayLabelSize(0)).toBe(DAY_LABEL_MAX);
    expect(dayLabelSize(NaN)).toBe(DAY_LABEL_MAX);
  });
});
