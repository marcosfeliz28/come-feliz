import { StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { Sw15BodyMap, sw15ShortLabel } from '../Sw15BodyMap';

let mockScheme: 'light' | 'dark' = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockScheme }));

const textOf = (node: ReactTestInstance | string): string =>
  typeof node === 'string' ? node : node.children.map(textOf).join('');

describe.each([
  ['es', 'Isquiotibiales'],
  ['en', 'Hamstrings'],
] as const)('rear hamstring label in %s', (locale, name) => {
  let renderer: ReactTestRenderer;

  beforeEach(async () => {
    await i18n.changeLanguage(locale);
    await act(async () => {
      renderer = create(<Sw15BodyMap side="back" onSelect={jest.fn()} />);
    });
    const layout = renderer.root.findAll((node) => typeof node.props.onLayout === 'function')[0];
    act(() => layout.props.onLayout({ nativeEvent: { layout: { width: 320 } } }));
  });

  afterEach(() => {
    act(() => renderer.unmount());
  });

  it('keeps the complete accessible name and fits the word to the gutter instead of splitting it (QA 74)', () => {
    const label = renderer.root.findAll(
      (node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === name,
    )[0];
    expect(label).toBeDefined();
    expect(label.props.style).toEqual(expect.objectContaining({ width: expect.any(Number) }));
    expect(label.props.style.width).toBeGreaterThanOrEqual(96);

    const visible = label.findAll(
      (node) => typeof node.type === 'string' && node.props.numberOfLines === 1,
    )[0];
    expect(visible).toBeDefined();
    expect(textOf(visible)).toBe(name);
    expect(visible.props.adjustsFontSizeToFit).toBe(true);
    // WordFitText: the size follows the measured gutter, so a long one-word name shrinks and never breaks mid-word
    const before = StyleSheet.flatten(visible.props.style).fontSize as number;
    act(() => visible.props.onLayout({ nativeEvent: { layout: { width: 60 } } }));
    const shrunk = label.findAll((node) => typeof node.type === 'string' && node.props.numberOfLines === 1)[0]!;
    expect(StyleSheet.flatten(shrunk.props.style).fontSize).toBeLessThan(before);
  });
});

describe('long zone names and line contrast (QA 65)', () => {
  it('draws the long names without the bracketed text, and keeps the full accessible name', async () => {
    await i18n.changeLanguage('es');
    expect(sw15ShortLabel('Aductores (zona interna)')).toBe('Aductores');
    expect(sw15ShortLabel('Abductores (zona lateral)')).toBe('Abductores');
    expect(sw15ShortLabel('Deltoide lateral')).toBe('Deltoide lateral');
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<Sw15BodyMap side="back" onSelect={jest.fn()} />); });
    act(() => r.root.findAll((n) => typeof n.props.onLayout === 'function')[0].props.onLayout({ nativeEvent: { layout: { width: 360 } } }));
    const btn = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'Aductores (zona interna)')[0];
    expect(btn).toBeDefined();
    expect(textOf(btn.findAll((n) => n.props.numberOfLines === 2)[0])).toBe('Aductores');
    act(() => r.unmount());
  });

  it.each(['light', 'dark'] as const)('draws the joining lines with a halo so they show on the light figure box (%s)', async (mode) => {
    mockScheme = mode;
    await i18n.changeLanguage('es');
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<Sw15BodyMap side="front" onSelect={jest.fn()} />); });
    act(() => r.root.findAll((n) => typeof n.props.onLayout === 'function')[0].props.onLayout({ nativeEvent: { layout: { width: 360 } } }));
    const lines = r.root.findAll((n) => n.props.stroke !== undefined && n.props.x2 !== undefined && n.props.strokeWidth !== undefined);
    const strokes = new Set(lines.map((n) => n.props.stroke).filter((v) => typeof v === 'string'));
    expect(strokes.size).toBe(2);
    // The halo is the page background of the theme, under the line in the text colour.
    expect(strokes.has(mode === 'dark' ? '#10201B' : '#F7F5F1')).toBe(true);
    act(() => r.unmount());
    mockScheme = 'light';
  });
});
