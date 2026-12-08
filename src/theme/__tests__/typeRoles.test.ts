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
      display: [[39, 41], [42, 44], [50, 52], [57, 60]],
      h1: [[33, 36], [35, 38], [42, 46], [47, 51]],
      h2: [[22, 26], [24, 28], [29, 34], [32, 37]],
      title: [[19, 24], [20, 25], [24, 30], [27, 34]],
      subtitle: [[15, 21], [16, 22], [19, 26], [22, 30]],
      heading: [[15, 21], [16, 22], [19, 26], [22, 30]],
      subheading: [[14, 19], [15, 20], [18, 24], [20, 27]],
      body: [[13, 19], [14, 20], [17, 24], [19, 27]],
      bodyStrong: [[13, 19], [14, 20], [17, 24], [19, 27]],
      button: [[13, 19], [14, 20], [17, 24], [19, 27]],
      bodySmall: [[12, 17], [13, 18], [16, 22], [18, 25]],
      label: [[12, 17], [13, 18], [16, 22], [18, 25]],
      caption: [[12, 16], [12, 16], [14, 19], [16, 21]],
      overline: [[12, 16], [12, 16], [14, 19], [16, 21]],
      numLg: [[27, 32], [29, 34], [35, 41], [39, 46]],
      numMd: [[19, 23], [20, 24], [24, 29], [27, 32]],
      numSm: [[13, 17], [14, 18], [17, 22], [19, 24]],
    };
    (['small', 'normal', 'large', 'xlarge'] as const).forEach((size, i) => {
      applyTextSize(size);
      for (const role of Object.keys(table) as TypeRole[]) {
        expect([size, role, type[role].fontSize, type[role].lineHeight]).toEqual([size, role, ...table[role][i]]);
        expect(typeSize(role)).toBeGreaterThanOrEqual(12);
      }
    });
  });

  it('keeps the floors: captions, labels and overlines 12, body and buttons 13, subtitles 14', () => {
    applyTextSize('small');
    for (const role of ['caption', 'label', 'bodySmall', 'overline'] as const) expect(typeSize(role)).toBeGreaterThanOrEqual(12);
    for (const role of ['body', 'button'] as const) expect(typeSize(role)).toBeGreaterThanOrEqual(13);
    expect(typeSize('subtitle')).toBeGreaterThanOrEqual(14);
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
      expect(typeSize('heading')).toBeGreaterThan(typeSize('subheading'));
    }
  });

  it('laptop: h1 and display one step up (42/44 and 50/52), the body as on the phone', () => {
    expect([titleType('h1', true).fontSize, titleType('h1', true).lineHeight]).toEqual([42, 44]);
    expect([titleType('display', true).fontSize, titleType('display', true).lineHeight]).toEqual([50, 52]);
    expect(titleType('h1', false).fontSize).toBe(35);
    expect(edType('screenTitle', { wide: true }).fontSize).toBe(42);
    applyTextSize('large');
    expect(titleType('h1', true).fontSize).toBe(50);
  });

  it('reading measure of 32 em (448 dp for the 14 body)', () => {
    expect(readingWidth(14)).toBe(448);
    expect(readingWidth(typeSize('body'))).toBe(448);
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
      expect(edType('brand').fontSize).toBe(Math.round((22 * typeSize('body')) / 14));
    }
  });

  it('follows the text size setting with the body at 13 / 14 / 17 / 19', () => {
    const body: Record<keyof typeof TEXT_SCALES, number> = { small: 13, normal: 14, large: 17, xlarge: 19 };
    for (const size of Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[]) {
      applyTextSize(size);
      expect(typeSize('body')).toBe(body[size]);
    }
  });

  it('gives numbers tabular figures and the overline capitals', () => {
    for (const role of ['numLg', 'numMd', 'numSm'] as const) expect(type[role].fontVariant).toEqual(['tabular-nums']);
    expect(type.overline.textTransform).toBe('uppercase');
  });
});
