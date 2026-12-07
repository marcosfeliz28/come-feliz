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
  it('nothing essential under 16 in the base table; Normal draws it at 14 (owner, Dec 2026)', () => {
    // The 25 Nov 2026 rule still holds for the base table (1x). The owner asked for smaller type («la letra más pequeña»):
    // Normal is 0.9 of it, so 14 dp, and the phone's own text size still enlarges it up to 1.5x.
    expect(BASE_FONT.small).toBeGreaterThanOrEqual(16);
    expect(BASE_FONT.meta).toBeGreaterThanOrEqual(16);
    expect(BASE_FONT.body).toBeGreaterThanOrEqual(16);
    expect(font.small).toBeGreaterThanOrEqual(14);
    expect(font.meta).toBeGreaterThanOrEqual(14);
    expect(font.body).toBeGreaterThanOrEqual(14);
  });
  it('buttons 52, other targets 48', () => {
    expect(TOUCH.button).toBe(52);
    expect(TOUCH.target).toBe(48);
  });
});
