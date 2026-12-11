/// <reference types="jest" />
/*
 * Phase 1 of the redesign (25 Nov 2026, docs/PLAN_REDISENO_AUDITORIA.md): every text/background pair of the
 * theme tokens is measured with the WCAG 2.x formula. Text pairs need 4.5:1; bars and borders of controls 3:1.
 */
import { BASE_FONT, palettes, TOUCH, font, type Colors } from '../index';
import { ACCENTS, galaxy } from '../galaxy';

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Pair = [fg: keyof Colors, bg: keyof Colors];

/** Text pairs the screens use: 4.5:1. */
const TEXT_PAIRS: Pair[] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'surfaceAlt'],
  ['text', 'primarySoft'],
  ['text', 'waterSoft'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['textMuted', 'surfaceAlt'],
  ['onPrimary', 'primary'],
  ['primary', 'background'],
  ['primary', 'surface'],
  ['primary', 'primarySoft'],
  ['success', 'surface'],
  ['danger', 'surface'],
  ['warningText', 'surface'],
  ['water', 'surface'],
  ['water', 'waterSoft'],
  ['onInverse', 'inverse'],
  // Macro names drawn in their own color (point 87): the text variants, never the bar colors.
  ['carbsText', 'background'],
  ['carbsText', 'surface'],
  ['carbsText', 'surfaceAlt'],
  ['carbsText', 'edTile'],
  ['fatText', 'background'],
  ['fatText', 'surface'],
  ['fatText', 'surfaceAlt'],
  ['fatText', 'edTile'],
  ['onInverseMuted', 'inverse'],
  // Editorial screens (26 Nov 2026).
  ['text', 'edBackground'],
  ['text', 'edCard'],
  ['text', 'edTile'],
  ['textMuted', 'edBackground'],
  ['textMuted', 'edCard'],
  ['textMuted', 'edTile'],
  ['edMuted', 'edBackground'],
  ['edMuted', 'edCard'],
  ['edMint', 'edBackground'],
  ['edMint', 'edCard'],
  ['edOnMint', 'edMint'],
  ['edOnPeach', 'edPeach'],
  ['edOnCream', 'edCream'],
  ['edOnCreamMuted', 'edCream'],
];

/** Bars, rings and borders of controls: 3:1. */
const GRAPHIC_PAIRS: Pair[] = [
  ['accent', 'surface'],
  ['protein', 'surface'],
  ['carbs', 'surface'],
  ['fat', 'surface'],
  ['water', 'surface'],
  ['controlBorder', 'surface'],
];

describe.each([
  ['light', palettes.light],
  ['dark', palettes.dark],
] as const)('contrast of the %s palette', (_name, p) => {
  it.each(TEXT_PAIRS)('%s on %s is at least 4.5:1', (fg, bg) => {
    expect(contrast(p[fg], p[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(GRAPHIC_PAIRS)('%s on %s is at least 3:1', (fg, bg) => {
    expect(contrast(p[fg], p[bg])).toBeGreaterThanOrEqual(3);
  });
});

/*
 * L3-13 (GEM-080): the check is automatic and complete. Every token of the palette has a role, so a new color cannot be
 * added without saying what it is (the type below fails to compile and the test fails); and the pairs come from the roles:
 * every ink on every page, card and tile background, every «on» color on its own fill, in light and dark. A text pair under
 * 4.5:1, or a bar or border under 3:1, fails.
 */
type Role = 'ink' | 'base' | 'tile' | 'fill' | 'onFill' | 'graphic' | 'decor';
const ROLE = {
  background: 'base',
  surface: 'base',
  surfaceAlt: 'base',
  edBackground: 'base',
  edCard: 'base',
  // The bottom bar: the tab labels are drawn on it.
  edTabBar: 'base',
  edTile: 'tile',
  primarySoft: 'tile',
  waterSoft: 'tile',
  edCream: 'fill',
  edPill: 'fill',
  primary: 'ink',
  text: 'ink',
  textMuted: 'ink',
  success: 'ink',
  danger: 'ink',
  warningText: 'ink',
  carbsText: 'ink',
  fatText: 'ink',
  water: 'ink',
  edMuted: 'ink',
  edMint: 'ink',
  edPeach: 'ink',
  brand: 'ink',
  accent: 'ink',
  heading: 'ink',
  protein: 'ink',
  inverse: 'fill',
  onPrimary: 'onFill',
  onInverse: 'onFill',
  onInverseMuted: 'onFill',
  edOnMint: 'onFill',
  edOnPeach: 'onFill',
  edOnCream: 'onFill',
  edOnCreamMuted: 'onFill',
  edOnPill: 'onFill',
  carbs: 'graphic',
  fat: 'graphic',
  controlBorder: 'graphic',
  // Decorative only: dividers and tracks (always next to text or a stronger edge), the traffic-light dots (always next to their
  // words) and the plate's parts, and the chart fill.
  border: 'decor',
  edBorder: 'decor',
  track: 'decor',
  edChart: 'decor',
  lightGreen: 'decor',
  lightYellow: 'decor',
  lightOrange: 'decor',
  lightRed: 'decor',
  plateVeg: 'decor',
  plateOther: 'decor',
  // Only the border of a warning card (fasting, food), whose words use warningText: light #E67700 is 2.9:1 on white, so it is
  // decoration, never the only signal and never text.
  warning: 'decor',
  // Sand chip behind a realistic object (no text on it).
  objectChip: 'decor',
} as const satisfies Record<keyof Colors, Role>;

/** The fill each «on» color is written on. */
const ON_FILL: Record<string, (keyof Colors)[]> = {
  onPrimary: ['primary'],
  onInverse: ['inverse'],
  onInverseMuted: ['inverse'],
  edOnMint: ['edMint'],
  edOnPeach: ['edPeach'],
  edOnCream: ['edCream'],
  edOnCreamMuted: ['edCream'],
  edOnPill: ['edPill'],
};
/** Inks also written on the tiles (meal tiles, chips, soft notes): the neutral ones. */
const TILE_INKS: (keyof Colors)[] = ['text', 'textMuted', 'edMuted', 'carbsText', 'fatText', 'heading'];

const keysOf = (role: Role) => (Object.keys(ROLE) as (keyof Colors)[]).filter((k) => ROLE[k] === role);
const generatedTextPairs = (): Pair[] => [
  ...keysOf('ink').flatMap((ink) => keysOf('base').map((bg): Pair => [ink, bg])),
  ...TILE_INKS.flatMap((ink) => keysOf('tile').map((bg): Pair => [ink, bg])),
  ...keysOf('onFill').flatMap((on) => (ON_FILL[on] ?? []).map((bg): Pair => [on, bg])),
];
const generatedGraphicPairs = (): Pair[] => keysOf('graphic').flatMap((g) => (['surface', 'background', 'edCard'] as (keyof Colors)[]).map((bg): Pair => [g, bg]));

describe('L3-13: every token has a role and every pair it implies is measured', () => {
  it('no token is left without a role, in either palette', () => {
    for (const p of [palettes.light, palettes.dark]) expect(Object.keys(p).filter((k) => !(k in ROLE))).toEqual([]);
    expect(Object.keys(ON_FILL).sort()).toEqual(keysOf('onFill').sort());
  });

  describe.each([
    ['light', palettes.light],
    ['dark', palettes.dark],
  ] as const)('%s', (_name, p) => {
    it.each(generatedTextPairs())('text %s on %s is at least 4.5:1', (fg, bg) => {
      expect(contrast(p[fg], p[bg])).toBeGreaterThanOrEqual(4.5);
    });
    it.each(generatedGraphicPairs())('graphic %s on %s is at least 3:1', (fg, bg) => {
      expect(contrast(p[fg], p[bg])).toBeGreaterThanOrEqual(3);
    });
  });

  it('would fail a pair under 4.5:1', () => {
    expect(contrast('#B74426', palettes.dark.background)).toBeLessThan(4.5);
    expect(contrast('#767676', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#777777', '#FFFFFF')).toBeLessThan(4.5);
  });
});

describe('the plan palette', () => {
  it('dark: primary action is #FFB39F with #10201B text', () => {
    expect(palettes.dark.primary).toBe('#FFB39F');
    expect(palettes.dark.onPrimary).toBe('#10201B');
  });
  it('dark: the terracotta #B74426 is never a text color on a dark surface (3.1:1)', () => {
    for (const [k, v] of Object.entries(palettes.dark)) {
      if (['primary', 'carbs', 'danger'].includes(k)) expect(v.toUpperCase()).not.toBe('#B74426');
    }
    expect(contrast('#B74426', palettes.dark.background)).toBeLessThan(4.5);
  });
  it('the plan values are in place', () => {
    expect(palettes.light).toMatchObject({ background: '#F7F5F1', surface: '#FFFFFF', surfaceAlt: '#EFEAE3', border: '#DED6C9', text: '#183E33', textMuted: '#4F5F57', primary: '#B74426', accent: '#2E6F5B' });
    expect(palettes.dark).toMatchObject({ background: '#10201B', surface: '#192C25', surfaceAlt: '#20362D', border: '#2A4036', text: '#F7F5F1', textMuted: '#BACCC1', accent: '#A9D6C1' });
  });
});

/*
 * Headings (owner, 8 Dec 2026): bold and in their own color, so a section title is never taken for a choice. The color is
 * readable on every page, card and tile (above, through the roles) and is not the color of a selected chip or option.
 */
describe('the heading color', () => {
  it.each([
    ['light', palettes.light],
    ['dark', palettes.dark],
  ] as const)('%s: differs from the body ink and from the selection colors', (_name, p) => {
    expect(p.heading).not.toBe(p.text);
    expect(p.heading).not.toBe(p.primary);
    expect(p.heading).not.toBe(p.inverse);
    expect(p.heading).not.toBe(p.edPeach);
    expect(contrast(p.heading, p.text)).toBeGreaterThan(1.4);
  });
  it('keeps the measured values (light 5.45:1 on the page, dark 10.5:1)', () => {
    expect(palettes.light.heading).toBe('#2E6F5B');
    expect(palettes.dark.heading).toBe('#A9D6C1');
    expect(contrast(palettes.light.heading, palettes.light.background)).toBeGreaterThanOrEqual(5.4);
    expect(contrast(palettes.dark.heading, palettes.dark.background)).toBeGreaterThanOrEqual(10.4);
  });
});

describe('Retos y planes wears the app tokens (no purple theme)', () => {
  it('its colors are the app palette', () => {
    expect(galaxy.bg).toBe(palettes.light.background);
    expect(galaxy.button).toBe(palettes.light.primary);
    expect(ACCENTS.food.line).toBe(palettes.light.primary);
  });
  it('its text on its cards is readable', () => {
    expect(contrast(galaxy.text, galaxy.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(galaxy.textMuted, galaxy.raised)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(galaxy.onButton, galaxy.chosen)).toBeGreaterThanOrEqual(4.5);
    for (const a of Object.values(ACCENTS)) expect(contrast(a.text, a.soft)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('type and touch sizes', () => {
  it('body 13 at Normal, captions 12 and nothing under 12 (typography system approved by the owner, Dec 2026)', () => {
    // The owner approved the new scale (docs/LEVANTAMIENTO-TIPOGRAFIA.md): it replaces the 25 Nov 2026 «16 everywhere» rule.
    // The phone's own text size still enlarges everything up to 1.3x (1.25x for large titles and numbers).
    expect(BASE_FONT.body).toBe(13);
    expect(BASE_FONT.small).toBe(12);
    expect(BASE_FONT.meta).toBe(12);
    expect(font.body).toBeGreaterThanOrEqual(13);
    expect(font.small).toBeGreaterThanOrEqual(12);
    expect(font.meta).toBeGreaterThanOrEqual(12);
  });
  it('buttons 52, other targets 48', () => {
    expect(TOUCH.button).toBe(52);
    expect(TOUCH.target).toBe(48);
  });
});
