/*
 * Ajustes (QA 55 items 10 and 12): the description of «Modo oscuro» / «Reducir movimiento» takes the full width of the row, under
 * the label line (it sat in a column a few words wide), the same structure in light and dark; and the typefaces' credit sits
 * with the letter-size control, not at the foot of the screen.
 */
import { PixelRatio } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { SystemSettingRow } from '../ajustesEditorial';

let mockScheme: 'light' | 'dark' = 'dark';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockScheme }));
const mockDims = { width: 360, height: 800, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => mockDims }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
beforeEach(() => i18n.changeLanguage('es'));

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(3).filter(Boolean));

describe.each(['light', 'dark'] as const)('SystemSettingRow (%s)', (mode) => {
  beforeEach(() => {
    mockScheme = mode;
  });

  it.each([true, false])('puts the description under the label line, across the full row (with a tap: %s)', (withPress) => {
    let r!: ReactTestRenderer;
    act(() => {
      r = create(
        <SystemSettingRow icon="moon-outline" title="Modo oscuro" hint="Sigue a tu teléfono. Toca para elegirlo en la app." on={false} stateLabel="desactivado" onPress={withPress ? () => undefined : undefined} />,
      );
    });
    mounted.push(r);
    const label = r.root.findByProps({ testID: 'system-setting-label' });
    const hint = r.root.findByProps({ testID: 'system-setting-hint' });
    // The hint is a sibling of the label line inside one column, after it, and not inside the label row.
    expect(label.parent).toBe(hint.parent);
    const siblings = label.parent!.children;
    expect(siblings.indexOf(label)).toBeLessThan(siblings.indexOf(hint));
    expect(flat(label.props.style).flexDirection).toBe('row');
    expect(flat(hint.parent!.props.style).flex).toBe(1);
    // The hint has no fixed width or flex share of its own: it uses the whole row.
    expect(flat(hint.props.style).flex).toBeUndefined();
    expect(flat(hint.props.style).width).toBeUndefined();
    // The state stays on the label line, and the row is still one accessible stop with the state.
    expect(label.findAll((n) => n.props.children === 'Desactivado').length).toBeGreaterThan(0);
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Modo oscuro, desactivado' && n.props.accessible !== false).length).toBeGreaterThan(0);
  });

  it('at the largest letter size the name takes the whole line, wraps at spaces and does not shrink to tiny text (QA 61)', () => {
    mockDims.fontScale = 2;
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<SystemSettingRow icon="walk-outline" title="Reducir movimiento" hint="Sistema sigue el ajuste de tu teléfono." on={false} stateLabel="desactivado" onPress={() => undefined} />);
    });
    mounted.push(r);
    mockDims.fontScale = 1;
    const label = r.root.findByProps({ testID: 'system-setting-label' });
    expect(flat(label.props.style).flexWrap).toBe('wrap');
    expect(label.findAll((n) => flat(n.props.style).flexBasis === '100%').length).toBeGreaterThan(0);
    const name = r.root.findAll((n) => n.props.children === 'Reducir movimiento' && n.props.style)[0];
    const size = flat(name.props.style).fontSize as number;
    // Never adjustsFontSizeToFit, and the size stays above 75 % of the designed one.
    expect(name.props.adjustsFontSizeToFit).toBeUndefined();
    expect(size).toBeGreaterThanOrEqual(12);
  });

  describe.each([1.3, 2])('with the phone text size at %s (QA 65)', (scale) => {
    afterEach(() => {
      mockDims.fontScale = 1;
      jest.restoreAllMocks();
    });

    it.each(['Reducir movimiento', 'Modo oscuro'])('puts «%s» on its own full-width line and never splits a word (window reports the scale)', (title) => {
      mockDims.fontScale = scale;
      jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(scale);
      let r!: ReactTestRenderer;
      act(() => {
        r = create(<SystemSettingRow icon="walk-outline" title={title} hint="Sistema sigue el ajuste de tu teléfono." on={false} stateLabel="desactivado" onPress={() => undefined} />);
      });
      mounted.push(r);
      const label = r.root.findByProps({ testID: 'system-setting-label' });
      expect(flat(label.props.style).flexWrap).toBe('wrap');
      // The name line has the whole width (basis 100 %), the mark, state and chevron are in a second 48 dp high line.
      const lines = label.findAll((n) => flat(n.props.style).flexBasis === '100%');
      expect(lines.length).toBeGreaterThanOrEqual(2);
      expect(lines.some((n) => flat(n.props.style).minHeight === 48)).toBe(true);
      const name = r.root.findAll((n) => n.props.children === title && n.props.style)[0];
      expect(name.props.numberOfLines).toBeUndefined();
      expect(name.props.textBreakStrategy).toBe('simple');
      // Longest word: fits the measured width at a readable size, never below 12.
      act(() => name.props.onLayout({ nativeEvent: { layout: { width: 90 } } }));
      const shrunk = r.root.findAll((n) => n.props.children === title && n.props.style)[0];
      const size = flat(shrunk.props.style).fontSize as number;
      expect(size).toBeGreaterThanOrEqual(12);
      expect(size * Math.min(scale, 1.5) * 0.52 * 10).toBeLessThanOrEqual(90 * 1.7);
    });

    it('stacks the row by measure when only the system reports the scale and the name does not fit beside the state', () => {
      jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(scale);
      mockDims.fontScale = 1;
      let r!: ReactTestRenderer;
      act(() => {
        r = create(<SystemSettingRow icon="walk-outline" title="Reducir movimiento" hint="h" on={false} stateLabel="desactivado" onPress={() => undefined} />);
      });
      mounted.push(r);
      expect(r.root.findAll((n) => flat(n.props.style).flexBasis === '100%').length).toBeGreaterThanOrEqual(1);
    });

    it('stacks when the window and the system both report 1 but the measured room is too small', () => {
      jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1);
      mockDims.fontScale = 1;
      let r!: ReactTestRenderer;
      act(() => {
        r = create(<SystemSettingRow icon="walk-outline" title="Reducir movimiento" hint="h" on={false} stateLabel="desactivado" onPress={() => undefined} />);
      });
      mounted.push(r);
      expect(r.root.findAll((n) => flat(n.props.style).flexBasis === '100%')).toHaveLength(0);
      act(() => r.root.findByProps({ testID: 'system-setting-label' }).props.onLayout({ nativeEvent: { layout: { width: 200 } } }));
      act(() => r.root.findAll((n) => typeof n.props.onLayout === 'function' && n.props.testID === undefined && flat(n.props.style).marginLeft === 'auto')[0].props.onLayout({ nativeEvent: { layout: { width: 120 } } }));
      expect(r.root.findAll((n) => flat(n.props.style).flexBasis === '100%').length).toBeGreaterThanOrEqual(2);
    });
  });
});
