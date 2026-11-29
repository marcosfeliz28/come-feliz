import { DAY_LABEL_MAX, DAY_LABEL_MIN, dayLabelSize } from '../chartLayout';

describe('dayLabelSize', () => {
  it('keeps 16 when the slot is wide', () => {
    expect(dayLabelSize(60)).toBe(DAY_LABEL_MAX);
    expect(dayLabelSize(37)).toBe(DAY_LABEL_MAX);
  });
  it('shrinks for the 320 dp slot (about 34 dp) but never below 14', () => {
    expect(dayLabelSize(34)).toBe(14);
    expect(dayLabelSize(10)).toBe(DAY_LABEL_MIN);
  });
  it('keeps the largest size for unmeasured or bad widths', () => {
    expect(dayLabelSize(0)).toBe(DAY_LABEL_MAX);
    expect(dayLabelSize(NaN)).toBe(DAY_LABEL_MAX);
  });
});
