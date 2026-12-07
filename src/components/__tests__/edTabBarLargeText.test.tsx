/*
 * QA 35 (ZTE, 360 dp wide): with the app text at «Muy grande» the bar grew its labels, pushed Planes and Coach off the
 * rail and cut More to «M…». The bar labels now follow the preference only while every destination still fits; the
 * More menu keeps the preferred size. At Normal nothing changes.
 */
import { StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { sw16Layout } from '../../lib/bottomTabs';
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
const cellWidths = (r: ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && (n.props.accessibilityRole === 'tab' || n.props.accessibilityLabel === 'Más opciones'))
    .map((n) => StyleSheet.flatten(n.props.style).minWidth);

beforeAll(async () => { await i18n.changeLanguage('es'); });
afterEach(() => {
  applyTextSize('normal');
  mockDims.width = 360;
});

describe('bottom bar with large app text', () => {
  it.each(['large', 'xlarge'] as const)('at %s on a 360 dp phone the bar looks exactly as at Normal', (size) => {
    const normal = renderBar();
    const normalSizes = BAR.map((text) => sizeOf(label(normal, text)));
    const normalWidths = cellWidths(normal);
    expect(normalSizes).toEqual([16, 16, 16, 16, 16, 16]);
    act(() => normal.unmount());

    applyTextSize(size);
    const big = renderBar();
    expect(BAR.map((text) => sizeOf(label(big, text)))).toEqual(normalSizes);
    expect(cellWidths(big)).toEqual(normalWidths);
    for (const text of BAR) {
      expect(label(big, text).props.numberOfLines).toBe(1);
      expect(label(big, text).props.adjustsFontSizeToFit).toBeUndefined();
    }
    expect(cellWidths(big).every((w) => w >= 48)).toBe(true);
    act(() => big.unmount());
  });

  it('the More menu keeps the preferred (larger) size', () => {
    applyTextSize('xlarge');
    const r = renderBar();
    const more = r.root.findAll((n) => n.props.accessibilityLabel === 'Más opciones' && typeof n.props.onPress === 'function')[0];
    act(() => more.props.onPress());
    expect(sizeOf(label(r, 'Ajustes'))).toBeGreaterThan(16);
    act(() => r.unmount());
  });

  it('grows the labels where they still fit without scrolling (wide screen)', () => {
    mockDims.width = 900;
    applyTextSize('xlarge');
    const r = renderBar();
    const size = sizeOf(label(r, 'Macros'));
    expect(size).toBeGreaterThan(16);
    expect(sw16Layout(BAR.slice(0, 5), 900, 1, 'Más', size).scrollDirect).toBe(false);
    act(() => r.unmount());
  });
});
