import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import HomeScreen from '../../app/index';

const mockPush = jest.fn();
let mockProfile: object | null = null;

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 360, height: 800, scale: 2, fontScale: 1 }),
}));
jest.mock('react-native-safe-area-context', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children?: React.ReactNode }) => mockReact.createElement(View, props, children),
    useSafeAreaInsets: () => ({ top: 33, bottom: 32, left: 0, right: 0 }),
  };
});
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => mockReact.createElement('Icon') };
});
jest.mock('../../store/app', () => ({ useApp: (selector: (state: { profile: object | null }) => unknown) => selector({ profile: mockProfile }) }));

let renderer: ReactTestRenderer;

beforeEach(() => {
  i18n.changeLanguage('es');
  mockProfile = null;
  act(() => {
    renderer = create(<HomeScreen />);
  });
});

afterEach(() => {
  act(() => renderer.unmount());
  jest.clearAllMocks();
});

test('Inicio keeps its primary and secondary targets compact and tappable at 360 dp', () => {
  const cards = renderer.root.findAll(
    (node) =>
      node.props.accessibilityRole === 'button' &&
      typeof node.props.accessibilityLabel === 'string' &&
      typeof node.props.style === 'function',
  );

  expect(cards.map((node) => node.props.accessibilityLabel)).toEqual([
    'Registrar comida',
    'Entrenar',
    'Macros',
    'Planes',
    'Coach',
    'Progreso',
    'Ajustes',
  ]);

  for (const card of cards) {
    const style = card.props.style({ pressed: false });
    expect(style.width).toBeUndefined();
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
    expect(style.minHeight).toBeLessThanOrEqual(64);
    expect(style.paddingHorizontal).toBe(12);
  }

  expect(
    renderer.root.findAllByProps({
      children: 'No se muestran registros, medidas, mensajes ni planes privados en modo invitado.',
    }).length,
  ).toBeGreaterThan(0);
});

test('primary targets preserve the inline object picture, text and chevron without a fixed width', () => {
  for (const name of ['Registrar comida', 'Entrenar', 'Macros']) {
    const row = renderer.root.findAll(
      (node) => node.props.accessibilityLabel === name && typeof node.props.style === 'function',
    )[0];
    expect(row.props.style({ pressed: false })).toMatchObject({ flexDirection: 'row', alignItems: 'center' });
    // The line icon is a realistic object picture since 11 Dec 2026; the chevron stays an icon.
    expect(row.findAll((node) => (node.type as unknown) === 'Icon')).toHaveLength(1);
    expect(row.findAll((node) => node.props.resizeMode === 'contain' && node.props.source != null).length).toBeGreaterThan(0);
  }
});

test('guest Inicio opens Macros Simple directly instead of onboarding', () => {
  const macros = renderer.root.findAll(
    (node) => node.props.accessibilityLabel === 'Macros' && typeof node.props.onPress === 'function',
  )[0];

  act(() => macros.props.onPress());
  expect(mockPush).toHaveBeenCalledWith('/macros');
});

test('guest Inicio routes Registrar comida to setup with the private diary as its return destination', () => {
  const log = renderer.root.findAll(
    (node) => node.props.accessibilityLabel === 'Registrar comida' && typeof node.props.onPress === 'function',
  )[0];
  act(() => log.props.onPress());
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/onboarding', params: { returnTo: '/log' } });
});

test('a returning person has a visible Tu día entry while a guest does not', () => {
  expect(renderer.root.findAllByProps({ accessibilityLabel: 'Tu día' })).toHaveLength(0);

  act(() => {
    mockProfile = {};
    renderer.update(<HomeScreen />);
  });

  const today = renderer.root.findByProps({ accessibilityLabel: 'Tu día' });
  expect(today.props.accessibilityRole).toBe('button');
  const style = today.props.style({ pressed: false });
  expect(style.minHeight).toBeGreaterThanOrEqual(48);

  act(() => today.props.onPress());
  expect(mockPush).toHaveBeenCalledWith('/today');
});
