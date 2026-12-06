import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { Sw15BodyMap } from '../Sw15BodyMap';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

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

  it('keeps the complete accessible and single-line visible name', () => {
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
    expect(visible.props.minimumFontScale).toBe(0.7);
    expect(visible.props.android_hyphenationFrequency).toBe('none');
  });
});
