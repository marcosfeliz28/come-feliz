import { applyTextSize, edType, font, TEXT_SCALES, type, TYPE_ALIASES, TYPE_ROLES, typeSize, type TypeRole } from '..';

/** Typographic roles (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2). */
describe('type roles', () => {
  afterEach(() => applyTextSize('normal'));

  it('has every role of the spec, each with an alias to the token it replaces', () => {
    const roles: TypeRole[] = ['display', 'h1', 'h2', 'title', 'subtitle', 'body', 'bodyStrong', 'bodySmall', 'label', 'caption', 'overline', 'button', 'numLg', 'numMd', 'numSm'];
    expect(Object.keys(TYPE_ROLES).sort()).toEqual([...roles].sort());
    for (const role of roles) {
      expect(type[role].fontSize).toBeGreaterThan(0);
      expect(TYPE_ALIASES[role]).toBeTruthy();
    }
  });

  it('phase 0: each role draws what its alias draws at «Normal»', () => {
    expect(typeSize('body')).toBe(font.body);
    expect(typeSize('bodySmall')).toBe(font.small);
    expect(typeSize('caption')).toBe(font.meta);
    expect(typeSize('subtitle')).toBe(font.large);
    expect(typeSize('display')).toBe(font.hero);
    const pairs = [
      ['h1', 'screenTitle'],
      ['h2', 'sectionTitle'],
      ['title', 'cardTitle'],
      ['label', 'label'],
      ['overline', 'overline'],
      ['button', 'button'],
      ['numLg', 'dataMain'],
      ['numMd', 'dataSecondary'],
      ['numSm', 'metric'],
    ] as const;
    for (const [role, key] of pairs) {
      expect([role, type[role].fontSize, type[role].lineHeight]).toEqual([role, edType(key).fontSize, edType(key).lineHeight]);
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
