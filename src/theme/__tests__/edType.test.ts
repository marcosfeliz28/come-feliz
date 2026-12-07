import { applyTextSize, ED_TYPE, edType, TEXT_SCALES } from '..';

/** The type table of ChatGPT's editorial premium V1 (assets/ui/editorial-premium-v1/README.md). */
describe('editorial type scale (premium V1)', () => {
  it('has the sizes, line heights and tracking of the table', () => {
    expect(ED_TYPE.brand).toMatchObject({ serif: true, size: 25, line: 25, track: -0.035 });
    expect(ED_TYPE.screenTitle).toMatchObject({ serif: true, size: 51, line: 49 });
    expect(ED_TYPE.cardTitle).toMatchObject({ serif: true, size: 25, line: 26 });
    expect(ED_TYPE.metric).toMatchObject({ serif: false, size: 17, line: 21, tnum: true });
    expect(ED_TYPE.body).toMatchObject({ serif: false, size: 17, line: 23 });
  });

  it('maps the table weights to the nearest native step (650 → 700, 630 → 600)', () => {
    expect(ED_TYPE.brand.weight).toBe('700');
    expect(ED_TYPE.screenTitle.weight).toBe('700');
    expect(ED_TYPE.metric.weight).toBe('700');
    expect(ED_TYPE.cardTitle.weight).toBe('600');
  });

  it('keeps essential text at 16 or more and every token name', () => {
    for (const t of Object.values(ED_TYPE)) expect(t.size).toBeGreaterThanOrEqual(16);
    for (const key of ['screenTitle', 'sectionTitle', 'cardTitle', 'brand', 'overline', 'dataMain', 'dataSecondary', 'body', 'label', 'button', 'tab', 'note'] as const) {
      expect(ED_TYPE[key]).toBeDefined();
    }
  });

  it('gives the metric tabular figures and the brand its tight tracking in px', () => {
    expect(edType('metric').fontVariant).toEqual(['tabular-nums']);
    // -0.035 em of the drawn size (22 at the Normal text scale of 0.9 since Dec 2026, so -0.77; it was -0.875 at 25).
    expect(edType('brand').letterSpacing).toBeCloseTo(Number(edType('brand').fontSize) * -0.035, 2);
    expect(edType('brand').fontSize).toBe(22);
  });

  it('keeps the screen title descender inside its clamped box without moving the layout', () => {
    const s = edType('screenTitle');
    expect(Number(s.paddingBottom)).toBeGreaterThan(0);
    expect(Number(s.marginBottom)).toBe(-Number(s.paddingBottom));
  });

  it('keeps the bottom bar tab type at its pre-density sizes (the bar does not change with the Dec 2026 scales)', () => {
    // EdTabBar's only theme input is edType('tab'): 14 / 16 / 18 / 21 as with the old 0.875 / 1 / 1.15 / 1.3 scales.
    const expected = { small: 14, normal: 16, large: 18, xlarge: 21 } as const;
    try {
      for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
        applyTextSize(size);
        expect(edType('tab').fontSize).toBe(expected[size]);
      }
    } finally {
      applyTextSize('normal');
    }
  });
});
