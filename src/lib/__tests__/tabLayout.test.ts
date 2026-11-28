import { fitTabLayout, TAB_ITEM_GAP, TAB_ITEM_MIN_WIDTH, TAB_LABEL_MIN_SIZE, tabItemWidths } from '../tabLayout';

// Label widths in em, measured on the web build (IBM Plex Sans 500, -0.03em tracking): Hoy, Progreso, Registrar, Coach, Ajustes.
const ES = [1.6, 3.8, 3.9, 2.7, 3.1];
// Today, Progress, Log, Coach, Settings.
const EN = [2.2, 3.5, 1.8, 2.7, 3.6];

describe('fitTabLayout', () => {
  it('keeps the approved size and the full gap when everything fits at 320', () => {
    for (const em of [ES, EN]) {
      const r = fitTabLayout({ em, available: 320, requested: 16 });
      expect(r).toEqual({ size: 16, gap: TAB_ITEM_GAP, fits: true });
    }
  });

  it('keeps a real gap between item boxes at every size it returns', () => {
    for (const em of [ES, EN]) {
      for (const requested of [16, 18, 21, 24, 32]) {
        const r = fitTabLayout({ em, available: 320, requested });
        const used = tabItemWidths(em, r.size).reduce((a, b) => a + b, 0) + (em.length - 1) * r.gap;
        expect(r.fits).toBe(true);
        expect(used).toBeLessThanOrEqual(320);
        expect(r.gap).toBeGreaterThanOrEqual(TAB_ITEM_GAP);
      }
    }
  });

  it('brings large text down toward the floor, never below it', () => {
    const r = fitTabLayout({ em: ES, available: 320, requested: 21 });
    expect(r.size).toBeLessThan(21);
    expect(r.size).toBeGreaterThanOrEqual(TAB_LABEL_MIN_SIZE);
  });

  it('narrows the gap only after the size reached the floor', () => {
    const r = fitTabLayout({ em: ES, available: 280, requested: 24 });
    expect(r.size).toBe(TAB_LABEL_MIN_SIZE);
    expect(r.gap).toBeLessThan(TAB_ITEM_GAP);
    const none = fitTabLayout({ em: ES, available: 200, requested: 16 });
    expect(none.fits).toBe(false);
    expect(none.size).toBe(TAB_LABEL_MIN_SIZE);
  });

  it('never makes a touch target narrower than 48', () => {
    expect(Math.min(...tabItemWidths([0.5, 1, 4], 16))).toBe(TAB_ITEM_MIN_WIDTH);
  });

  it('keeps the requested size before anything is measured, or with bad numbers', () => {
    expect(fitTabLayout({ em: [], available: 320, requested: 20 }).size).toBe(20);
    expect(fitTabLayout({ em: [NaN, 2], available: 320, requested: 20 }).size).toBe(20);
    expect(fitTabLayout({ em: ES, available: NaN, requested: 20 }).size).toBe(20);
  });
});
