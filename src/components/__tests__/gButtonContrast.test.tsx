/*
 * QA 52 (emulators C and D, c19/c20): «Deshacer» after «Lo comí» in the reto guide (GButton variant="secondary") looked
 * switched off: white on beige in light, dark green on dark green in dark. Every enabled GButton variant now has text
 * of at least 4.5:1 on its own fill, in light and in dark.
 */
import { create, act } from 'react-test-renderer';
import { StyleSheet } from 'react-native';

import { applyAppearance, palettes } from '../../theme';
import { GButton, gButtonColors } from '../Galaxy';

jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => mockReact.createElement('Icon') };
});

/** WCAG 2.x contrast ratio (as src/theme/__tests__/contrast.test.ts). */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1, 7), 16);
    const ch = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

afterEach(() => applyAppearance('system'));

describe.each(['light', 'dark'] as const)('GButton in %s', (scheme) => {
  beforeEach(() => applyAppearance(scheme));

  it('the secondary button (Deshacer) has text of 4.5:1 or more on its fill', () => {
    const { bg, fg } = gButtonColors('secondary', false);
    expect(bg).toBe(palettes[scheme].surfaceAlt);
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('the primary button keeps its pair, and the ghost reads on the page', () => {
    const primary = gButtonColors('primary', false);
    expect(contrast(primary.fg, primary.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(gButtonColors('ghost', false).fg, palettes[scheme].background)).toBeGreaterThanOrEqual(4.5);
  });

  it('the rendered «Deshacer» draws its title in that color', () => {
    let r!: ReturnType<typeof create>;
    act(() => { r = create(<GButton variant="secondary" small icon="arrow-undo" title="Deshacer" onPress={() => undefined} />); });
    const title = r.root.findAll((n) => typeof n.type === 'string' && n.props.children === 'Deshacer')[0]!;
    expect(StyleSheet.flatten(title.props.style).color).toBe(palettes[scheme].text);
    act(() => r.unmount());
  });
});
