import { brandMultiplier, eyebrowMultiplier, fitMultiplier, longestWord, shouldStackHeader, titleMultiplier } from '../headerLayout';

// 21/16: the app's «Muy grande» (1.3) after font sizes are rounded to whole points.
const APP_XL = 21 / 16;

describe('shouldStackHeader', () => {
  it('never stacks at scale 1 or below, at any width', () => {
    for (const w of [280, 320, 390, 600]) {
      expect(shouldStackHeader(w, 1)).toBe(false);
      expect(shouldStackHeader(w, 1, 'centered')).toBe(false);
      expect(shouldStackHeader(w, 0.85, 'centered')).toBe(false);
    }
  });

  it('stacks every header at 320 with the 2.6 total (1.3 app × 2.0 phone)', () => {
    expect(shouldStackHeader(320, APP_XL * 2)).toBe(true);
    expect(shouldStackHeader(320, 2.6, 'centered')).toBe(true);
    expect(shouldStackHeader(390, 2.6)).toBe(true);
    expect(shouldStackHeader(390, 2.6, 'centered')).toBe(true);
  });

  it('stacks the centered brand at 320 already with the app setting alone (1.3), where it overlapped', () => {
    expect(shouldStackHeader(320, APP_XL, 'centered')).toBe(true);
    expect(shouldStackHeader(390, APP_XL, 'centered')).toBe(false);
  });

  it('keeps one row where it was measured to fit', () => {
    expect(shouldStackHeader(320, APP_XL)).toBe(false);
    expect(shouldStackHeader(390, 2)).toBe(false);
    expect(shouldStackHeader(390, APP_XL)).toBe(false);
  });

  it('stacks edge headers at 320 with the phone scale 2.0', () => {
    expect(shouldStackHeader(320, 2)).toBe(true);
  });

  it('is monotonic in scale and width', () => {
    expect(shouldStackHeader(360, 1.4)).toBe(false);
    expect(shouldStackHeader(360, 2.0)).toBe(true);
    expect(shouldStackHeader(500, 2.0)).toBe(false);
    expect(shouldStackHeader(400, 2.6)).toBe(true);
  });

  it('ignores non-finite input', () => {
    expect(shouldStackHeader(NaN, 2)).toBe(false);
    expect(shouldStackHeader(320, NaN)).toBe(false);
  });
});

describe('large-text caps of the header', () => {
  it('never shrinks below the normal size and never enlarges past the cap', () => {
    expect(fitMultiplier(16, 6, 50)).toBe(1);
    expect(fitMultiplier(16, 6, 1000, 2)).toBe(2);
    expect(fitMultiplier(16, 6, 288)).toBeCloseTo(3, 5);
    expect(fitMultiplier(NaN, 6, 288)).toBeGreaterThanOrEqual(1);
    expect(fitMultiplier(16, 0, 288)).toBe(1);
  });

  it('finds the longest word', () => {
    expect(longestWord('Movimiento / zona corporal')).toBe(10);
    expect(longestWord('Movement / body zone')).toBe(8);
    expect(longestWord('')).toBe(0);
  });

  it('keeps «MOVIMIENTO» and «CORPORAL» whole at 320 wide up to 2.6, and the slash with the first word', () => {
    const text = 'Movimiento / zona corporal';
    for (const w of [280, 320, 390]) {
      for (const scale of [1.3, 2, 2.6, 3]) {
        const size = 16 * Math.min(scale, eyebrowMultiplier(w, 16, text));
        // measured: «MOVIMIENTO» is 6.11 em, «MOVIMIENTO /» about 7.0 em at -0.025 em
        expect(size * 7.0).toBeLessThanOrEqual(w - 44 + 1);
      }
    }
    // the longest unit of the proposal at 2.6 wide enough is uncapped
    expect(eyebrowMultiplier(390, 16, text)).toBeGreaterThanOrEqual(2.6);
  });

  it('caps the brand to 80 % of the column and the title to 51', () => {
    expect(25 * brandMultiplier(320, 25) * 5.0).toBeLessThanOrEqual((320 - 40) * 0.8 + 1);
    expect(brandMultiplier(320, 25)).toBeGreaterThanOrEqual(1);
    expect(39 * titleMultiplier(320, 39, 'Entrenar')).toBeLessThanOrEqual(51.01);
    expect(titleMultiplier(320, 39, 'Entrenar')).toBeGreaterThan(1.2);
    expect(titleMultiplier(320, 60, 'Entrenar')).toBe(1);
  });
});
