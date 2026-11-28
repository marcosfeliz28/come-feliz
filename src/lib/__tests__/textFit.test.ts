import { BODY_LOWER_EM, fitWordSize } from '../textFit';

describe('fitWordSize', () => {
  it('keeps the designed size when the longest word fits', () => {
    expect(fitWordSize('Grasa', 15, 94)).toBe(15);
    expect(fitWordSize('Proteína', 15, 94)).toBe(15);
  });

  it('shrinks «Carbohidratos» just enough to fit a 390-wide column (about 94 dp)', () => {
    const size = fitWordSize('Carbohidratos', 15, 94);
    expect(size).toBeLessThan(15);
    expect(size).toBeGreaterThan(12);
    expect(13 * BODY_LOWER_EM * size).toBeLessThanOrEqual(94 + 1e-9);
  });

  it('accounts for the phone font scale', () => {
    expect(fitWordSize('Carbohidratos', 15, 94, 2)).toBeCloseTo(fitWordSize('Carbohidratos', 15, 94) / 2);
  });

  it('measures the longest word, not the whole label', () => {
    expect(fitWordSize('Gramos (o ml) por porción', 15, 94)).toBe(15);
  });

  it('is the designed size before the box is measured or with odd input', () => {
    expect(fitWordSize('Carbohidratos', 15, 0)).toBe(15);
    expect(fitWordSize('', 15, 50)).toBe(15);
    expect(fitWordSize('Carbohidratos', 15, 94, NaN)).toBe(fitWordSize('Carbohidratos', 15, 94));
  });
});
