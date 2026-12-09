/*
 * QA 52 (ZTE, 360 dp): Coach was reachable only by sliding the bottom bar, even at Normal; at Muy grande only Macros,
 * Ejercicios and Más were in view. Owner's rule: five destinations plus «Más», always all six in view, never scrolled,
 * never other items. The bar now has six equal cells with names fitted to them, and pictures only at very large text.
 */
import { StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { TAB_LABEL_MAX_MULTIPLIER, tabLabelEm } from '../../lib/bottomTabs';
import { applyTextSize } from '../../theme';
import { EdTabBar } from '../EdTabBar';

const mockDims = { width: 360, height: 800, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => mockDims }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const TITLES: Record<string, string> = {
  index: 'Macros', training: 'Ejercicios', log: 'Registrar', plans: 'Planes', coach: 'Coach', progress: 'Progreso', settings: 'Ajustes',
};
const BAR = ['Macros', 'Ejercicios', 'Registrar', 'Planes', 'Coach', 'Más'];

function renderBar(): ReactTestRenderer {
  const routes = Object.keys(TITLES).map((name) => ({ key: name, name }));
  const descriptors = Object.fromEntries(routes.map((route) => [route.key, { options: { title: TITLES[route.name] } }]));
  const navigation = { emit: () => ({ defaultPrevented: false }), navigate: jest.fn() };
  let r!: ReactTestRenderer;
  act(() => { r = create(<EdTabBar {...({ state: { index: 0, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />); });
  return r;
}
const label = (r: ReactTestRenderer, text: string) =>
  r.root.findAll((n) => typeof n.type === 'string' && n.props.numberOfLines === 1 && n.props.children === text)[0];
const sizeOf = (node: ReactTestInstance) => StyleSheet.flatten(node.props.style).fontSize as number;
const cells = (r: ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && (n.props.accessibilityRole === 'tab' || n.props.accessibilityLabel === 'Más opciones'));

beforeAll(async () => { await i18n.changeLanguage('es'); });
afterEach(() => {
  applyTextSize('normal');
  mockDims.width = 360;
  mockDims.fontScale = 1;
});

describe('bottom bar: five destinations plus Más, all in view', () => {
  it.each([320, 360, 412])('at %i dp, Normal: no scrolling, six equal cells, every name visible and fitted', (width) => {
    mockDims.width = width;
    const r = renderBar();
    expect(r.root.findAll((n) => n.props.horizontal === true)).toHaveLength(0);
    const all = cells(r);
    expect(all.map((n) => n.props.accessibilityLabel)).toEqual(['Macros', 'Ejercicios', 'Registrar', 'Planes', 'Coach', 'Más opciones']);
    for (const cell of all) {
      const style = StyleSheet.flatten(cell.props.style);
      expect(style.flex).toBe(1);
      expect(style.flexBasis).toBe(0);
    }
    const size = sizeOf(label(r, 'Ejercicios')!);
    expect(BAR.map((text) => sizeOf(label(r, text)!))).toEqual(BAR.map(() => size));
    expect(tabLabelEm('Ejercicios') * size).toBeLessThanOrEqual((width - 4) / 6 - 2);
    expect(label(r, 'Coach')!.props.maxFontSizeMultiplier).toBe(TAB_LABEL_MAX_MULTIPLIER);
    act(() => r.unmount());
  });

  it.each(['large', 'xlarge'] as const)('the app\'s %s text keeps the bar fitted at 360 dp', (size) => {
    applyTextSize(size);
    const r = renderBar();
    for (const text of BAR) expect(label(r, text)).toBeDefined();
    expect(sizeOf(label(r, 'Ejercicios')!) * tabLabelEm('Ejercicios')).toBeLessThanOrEqual(356 / 6 - 2);
    act(() => r.unmount());
  });

  it('at very large phone text: pictures only, all six still there with their names for screen readers', () => {
    mockDims.fontScale = 2;
    const r = renderBar();
    for (const text of BAR) expect(label(r, text)).toBeUndefined();
    expect(cells(r).map((n) => n.props.accessibilityLabel)).toEqual(['Macros', 'Ejercicios', 'Registrar', 'Planes', 'Coach', 'Más opciones']);
    act(() => r.unmount());
  });

  it('the More menu keeps the preferred (larger) size', () => {
    applyTextSize('xlarge');
    const r = renderBar();
    const more = r.root.findAll((n) => n.props.accessibilityLabel === 'Más opciones' && typeof n.props.onPress === 'function')[0]!;
    act(() => more.props.onPress());
    expect(sizeOf(label(r, 'Ajustes')!)).toBeGreaterThan(16);
    act(() => r.unmount());
  });

  it('a wide screen keeps the preferred size', () => {
    mockDims.width = 900;
    const r = renderBar();
    expect(sizeOf(label(r, 'Macros')!)).toBe(16);
    act(() => r.unmount());
  });
});
