import { applyTextSize, edType, font, readingWidth, TEXT_SCALES, titleType, type, TYPE_ALIASES, TYPE_MAX_MULTIPLIER, TYPE_ROLES, typeSize, type TypeRole } from '..';

/** Typographic roles (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2). */
describe('type roles', () => {
  afterEach(() => applyTextSize('normal'));

  it('has every role of the spec, each with an alias to the token it replaces', () => {
    const roles: TypeRole[] = ['display', 'h1', 'h2', 'title', 'subtitle', 'heading', 'subheading', 'body', 'bodyStrong', 'bodySmall', 'label', 'caption', 'overline', 'button', 'numLg', 'numMd', 'numSm'];
    expect(Object.keys(TYPE_ROLES).sort()).toEqual([...roles].sort());
    for (const role of roles) {
      expect(type[role].fontSize).toBeGreaterThan(0);
      expect(TYPE_ALIASES[role]).toBeTruthy();
    }
  });

  it('draws the approved table at every text size (size / line height), with floors', () => {
    // docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.3: Pequeña · Normal · Grande · Muy grande.
    const table: Record<TypeRole, [number, number][]> = {
      display: [[33, 35], [36, 38], [43, 45], [49, 52]],
      h1: [[28, 31], [30, 33], [36, 40], [41, 45]],
      h2: [[20, 24], [21, 25], [25, 30], [28, 33]],
      title: [[17, 22], [18, 23], [22, 28], [24, 31]],
      subtitle: [[13, 19], [14, 20], [17, 24], [19, 27]],
      heading: [[13, 19], [14, 20], [17, 24], [19, 27]],
      subheading: [[13, 18], [14, 19], [17, 23], [19, 26]],
      body: [[12, 18], [13, 19], [16, 23], [18, 26]],
      bodyStrong: [[12, 18], [13, 19], [16, 23], [18, 26]],
      button: [[12, 18], [13, 19], [16, 23], [18, 26]],
      bodySmall: [[12, 17], [12, 17], [14, 20], [16, 23]],
      label: [[12, 17], [12, 17], [14, 20], [16, 23]],
      caption: [[12, 16], [12, 16], [14, 19], [16, 21]],
      overline: [[12, 16], [12, 16], [14, 19], [16, 21]],
      numLg: [[23, 28], [25, 30], [30, 36], [34, 41]],
      numMd: [[17, 21], [18, 22], [22, 27], [24, 29]],
      numSm: [[12, 16], [13, 17], [16, 21], [18, 24]],
    };
    (['small', 'normal', 'large', 'xlarge'] as const).forEach((size, i) => {
      applyTextSize(size);
      for (const role of Object.keys(table) as TypeRole[]) {
        expect([size, role, type[role].fontSize, type[role].lineHeight]).toEqual([size, role, ...table[role][i]]);
        expect(typeSize(role)).toBeGreaterThanOrEqual(12);
      }
    });
  });

  it('keeps the floors: captions, labels and overlines 12, body and buttons 12, subtitles 13', () => {
    applyTextSize('small');
    for (const role of ['caption', 'label', 'bodySmall', 'overline'] as const) expect(typeSize(role)).toBeGreaterThanOrEqual(12);
    for (const role of ['body', 'button', 'bodyStrong', 'numSm'] as const) expect(typeSize(role)).toBeGreaterThanOrEqual(12);
    expect(typeSize('subtitle')).toBeGreaterThanOrEqual(13);
    expect(typeSize('heading')).toBeGreaterThanOrEqual(13);
  });

  it('caps the phone text size at 1.25 for h1, display, overline and num-lg, 1.5 for the rest', () => {
    for (const role of ['h1', 'display', 'overline', 'numLg'] as const) expect(TYPE_MAX_MULTIPLIER[role]).toBe(1.25);
    for (const role of ['body', 'bodySmall', 'label', 'caption', 'button'] as const) expect(TYPE_MAX_MULTIPLIER[role]).toBe(1.5);
  });

  it('weights: 700 only for h1, display, overline, section headings and large numbers; 600 for emphasis; 400 for running text', () => {
    const bold = (Object.keys(TYPE_ROLES) as TypeRole[]).filter((r) => TYPE_ROLES[r].weight === '700').sort();
    expect(bold).toEqual(['display', 'h1', 'heading', 'numLg', 'overline', 'subheading']);
    for (const role of ['body', 'bodySmall', 'caption'] as const) expect(TYPE_ROLES[role].weight).toBe('400');
    expect(type.overline.letterSpacing).toBeCloseTo(12 * 0.08, 2);
    expect(type.caption.letterSpacing).toBeCloseTo(12 * 0.01, 2);
  });

  it('headings stay above the body size at every text size, so dark mode keeps their 700', () => {
    for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
      applyTextSize(size);
      expect(typeSize('subheading')).toBeGreaterThan(typeSize('body'));
      expect(typeSize('heading')).toBeGreaterThanOrEqual(typeSize('subheading'));
    }
  });

  it('laptop: h1 and display one step up (37/39 and 44/46), the body as on the phone', () => {
    expect([titleType('h1', true).fontSize, titleType('h1', true).lineHeight]).toEqual([37, 39]);
    expect([titleType('display', true).fontSize, titleType('display', true).lineHeight]).toEqual([44, 46]);
    expect(titleType('h1', false).fontSize).toBe(30);
    expect(edType('screenTitle', { wide: true }).fontSize).toBe(37);
    applyTextSize('large');
    expect(titleType('h1', true).fontSize).toBe(44);
  });

  it('reading measure of 32 em (416 dp for the 13 body)', () => {
    expect(readingWidth(14)).toBe(448);
    expect(readingWidth(13)).toBe(416);
    expect(readingWidth(typeSize('body'))).toBe(416);
  });

  it('font.* keys are aliases of roles', () => {
    for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
      applyTextSize(size);
      expect([font.meta, font.small, font.body, font.large, font.title, font.page, font.hero]).toEqual(
        (['caption', 'bodySmall', 'body', 'subtitle', 'title', 'h2', 'numLg'] as const).map(typeSize),
      );
    }
  });

  it('draws every editorial step with its role, with one factor for the whole app (no 0.875 next to 0.9)', () => {
    for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
      applyTextSize(size);
      expect(edType('body').fontSize).toBe(typeSize('body'));
      expect(edType('note').fontSize).toBe(typeSize('body'));
      expect(edType('label').fontSize).toBe(typeSize('label'));
      expect(edType('cardTitle').fontSize).toBe(typeSize('title'));
      expect(edType('brand').fontSize).toBe(Math.round((19 * typeSize('body')) / 13));
    }
  });

  it('follows the text size setting with the body at 12 / 13 / 16 / 18', () => {
    const body: Record<keyof typeof TEXT_SCALES, number> = { small: 12, normal: 13, large: 16, xlarge: 18 };
    for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
      applyTextSize(size);
      expect(typeSize('body')).toBe(body[size]);
    }
  });

  it('nothing at body level or below draws under 12 at Pequeña (0.93), phone scale aside', () => {
    for (const role of ['body', 'bodyStrong', 'bodySmall', 'label', 'caption', 'overline', 'button', 'numSm', 'subtitle', 'heading', 'subheading'] as const) {
      expect([role, Math.round(TYPE_ROLES[role].size * TEXT_SCALES.small) >= 12 || (TYPE_ROLES[role].floor ?? 0) >= 12]).toEqual([role, true]);
      applyTextSize('small');
      expect([role, typeSize(role) >= 12]).toEqual([role, true]);
    }
  });

  it('gives numbers tabular figures and the overline capitals', () => {
    for (const role of ['numLg', 'numMd', 'numSm'] as const) expect(type[role].fontVariant).toEqual(['tabular-nums']);
    expect(type.overline.textTransform).toBe('uppercase');
  });
});
