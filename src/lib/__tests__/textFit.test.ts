import { BODY_LOWER_EM, BOLD_LOWER_EM, fitsOneLine, fitWordSize } from '../textFit';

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

describe('fitsOneLine (QA encargo 54: the exercise search placeholder)', () => {
  // 360 dp phone: 20 of side padding each way and about 72 for the magnifier and the box's padding.
  const room = 360 - 40 - 72;
  const long = 'Nombre del ejercicio o músculo';
  it('keeps the long placeholder at Normal and gives way to the short one from Grande', () => {
    expect(fitsOneLine(long, 16, room)).toBe(true);
    expect(fitsOneLine(long, 16 * 1.2, room)).toBe(false);
    expect(fitsOneLine(long, 16 * 1.35, room)).toBe(false);
    expect(fitsOneLine('Ejercicio o músculo', 16 * 1.35, room)).toBe(true);
  });
  it('counts the phone\'s text scale and treats an unmeasured box as room enough', () => {
    expect(fitsOneLine(long, 16, room, 1.3)).toBe(false);
    expect(fitsOneLine(long, 16, 0)).toBe(true);
  });
});

describe('BOLD_LOWER_EM (QA 55: «Carbohidratos» en negrita)', () => {
  it('es más ancho que el regular y encoge «Carbohidratos» más', () => {
    expect(BOLD_LOWER_EM).toBeGreaterThan(BODY_LOWER_EM);
    expect(fitWordSize('Carbohidratos', 14, 90, 1, BOLD_LOWER_EM)).toBeLessThan(fitWordSize('Carbohidratos', 14, 90, 1, BODY_LOWER_EM));
  });
});
