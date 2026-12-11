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

  it('draws the editorial steps with the approved roles (smaller titles, Dec 2026) and nothing under 12', () => {
    // docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2 at «Normal»: h1 30/33, h2 21/25, title 18/23, body 13/19, label 12/17, overline 12/16.
    const drawn = (key: Parameters<typeof edType>[0]) => [edType(key).fontSize, edType(key).lineHeight];
    expect(drawn('sectionTitle')).toEqual([21, 25]);
    expect(drawn('cardTitle')).toEqual([18, 23]);
    expect(drawn('body')).toEqual([13, 19]);
    expect(drawn('note')).toEqual([13, 19]);
    expect(drawn('label')).toEqual([12, 17]);
    expect(drawn('button')).toEqual([13, 19]);
    expect(drawn('overline')).toEqual([12, 16]);
    expect(drawn('metric')).toEqual([13, 17]);
    expect(drawn('dataMain')).toEqual([25, 30]);
    expect(drawn('dataSecondary')).toEqual([18, 22]);
    expect(edType('screenTitle').fontSize).toBe(30);
    try {
      for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
        applyTextSize(size);
        for (const key of Object.keys(ED_TYPE) as (keyof typeof ED_TYPE)[]) expect(Number(edType(key).fontSize)).toBeGreaterThanOrEqual(12);
      }
    } finally {
      applyTextSize('normal');
    }
    for (const key of ['screenTitle', 'sectionTitle', 'cardTitle', 'brand', 'overline', 'dataMain', 'dataSecondary', 'body', 'label', 'button', 'tab', 'note'] as const) {
      expect(ED_TYPE[key]).toBeDefined();
    }
  });

  it('gives the metric tabular figures and the brand its tight tracking in px', () => {
    expect(edType('metric').fontVariant).toEqual(['tabular-nums']);
    // -0.035 em of the drawn size (22 at the Normal text scale of 0.9 since Dec 2026, so -0.77; it was -0.875 at 25).
    expect(edType('brand').letterSpacing).toBeCloseTo(Number(edType('brand').fontSize) * -0.035, 1);
    expect(edType('brand').fontSize).toBe(19);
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
