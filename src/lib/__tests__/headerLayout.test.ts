import { shouldStackHeader } from '../headerLayout';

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
