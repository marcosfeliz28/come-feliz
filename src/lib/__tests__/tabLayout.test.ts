import { estimateLabelEm, fitTabLayout, tabLabelFloor, TAB_ITEM_GAP, TAB_ITEM_MIN_WIDTH, TAB_LABEL_MIN_SIZE, tabItemWidths } from '../tabLayout';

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

describe('tab bar at system font scales 1, 1.3 and 2.0', () => {
  // `em` as drawn: the labels grow with the system font scale up to the 1.5 cap (maxFontSizeMultiplier).
  const drawn = (fontScale: number) => ES.map((e) => e * Math.min(fontScale, 1.5));
  it('floor of the drawn size stays 16 and the size may come down as the scale grows', () => {
    expect(tabLabelFloor(1)).toBe(16);
    expect(tabLabelFloor(1.3)).toBe(13);
    expect(tabLabelFloor(2)).toBe(11);
    expect(tabLabelFloor(NaN)).toBe(16);
    for (const f of [1, 1.3, 2]) expect(tabLabelFloor(f) * Math.min(f, 1.5)).toBeGreaterThanOrEqual(16);
  });
  it.each([1, 1.3, 2])('keeps the full 8 dp gap at a 360 phone with fontScale %s', (fontScale) => {
    const r = fitTabLayout({ em: drawn(fontScale), available: 360 - 12, requested: 16, fontScale });
    expect(r.fits).toBe(true);
    expect(r.gap).toBe(TAB_ITEM_GAP);
    expect(r.size * Math.min(fontScale, 1.5)).toBeGreaterThanOrEqual(16);
  });
  it.each([1, 1.3, 2])('keeps the items apart at 320 with fontScale %s (full gap at 1, at least 4 dp beyond)', (fontScale) => {
    const r = fitTabLayout({ em: drawn(fontScale), available: 308, requested: 16, fontScale });
    expect(r.fits).toBe(true);
    expect(r.gap).toBeGreaterThanOrEqual(fontScale === 1 ? TAB_ITEM_GAP : 4);
  });
  it('at 2.0 would have needed a narrower gap with the old floor of 16', () => {
    const old = fitTabLayout({ em: drawn(2), available: 308, requested: 16, minSize: 16 });
    expect(old.gap).toBeLessThan(TAB_ITEM_GAP);
  });
});

describe('estimateLabelEm', () => {
  it('overestimates the measured widths a little, never below 1 em', () => {
    expect(estimateLabelEm('Registrar')).toBeGreaterThanOrEqual(3.9);
    expect(estimateLabelEm('Progreso')).toBeGreaterThanOrEqual(3.8);
    expect(estimateLabelEm('')).toBe(1);
  });
  it('lets an unmeasured bar fit 320 with the full gap at font scale 1, 1.3 and 2.0', () => {
    for (const f of [1, 1.3, 2]) {
      const em = ['Hoy', 'Progreso', 'Registrar', 'Coach', 'Ajustes'].map((t) => estimateLabelEm(t) * Math.min(f, 1.5));
      const r = fitTabLayout({ em, available: 360 - 12, requested: 16, fontScale: f });
      expect(r.fits).toBe(true);
    }
  });
});
