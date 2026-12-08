import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import Home from '../../app/index';
import i18n from '../../i18n';

const mockPush = jest.fn();
let mockProfile: object | null = {};
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (state: unknown) => unknown) => selector({ profile: mockProfile }),
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual<typeof import('react-native')>('react-native').View,
  useSafeAreaInsets: () => ({ top: 24, bottom: 32, left: 0, right: 0 }),
}));

let screen: ReactTestRenderer | undefined;
const controls = () => screen!.root.findAll((n) =>
  n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && typeof n.props.style === 'function');
beforeEach(async () => { mockPush.mockClear(); mockProfile = {}; await i18n.changeLanguage('es'); });
afterEach(async () => { await act(async () => screen?.unmount()); screen = undefined; });

it('prioritizes the day and treats food logging and Macros as distinct actions', async () => {
  await act(async () => { screen = create(<Home />); });
  expect(controls().map((n) => n.props.accessibilityLabel)).toEqual([
    'Tu día', 'Registrar comida', 'Entrenar', 'Macros', 'Planes', 'Coach', 'Progreso', 'Ajustes',
  ]);
  for (const button of controls()) expect(button.props.style({ pressed: false }).minHeight).toBeGreaterThanOrEqual(48);
  for (const button of controls()) await act(async () => { button.props.onPress(); });
  expect(mockPush.mock.calls.map(([href]) => href)).toEqual(['/today', '/log', '/training', '/macros', '/plans', '/coach', '/progress', '/settings']);
});

it('does not mount private data for guests and keeps Macros available in English', async () => {
  mockProfile = null;
  await i18n.changeLanguage('en');
  await act(async () => { screen = create(<Home />); });
  const options = controls();
  expect(options[0].props.accessibilityLabel).toBe('Log food');
  expect(options.some((n) => n.props.accessibilityLabel === 'Your day')).toBe(false);
  await act(async () => { options[0].props.onPress(); });
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/onboarding', params: { returnTo: '/log' } });
  await act(async () => { options.find((n) => n.props.accessibilityLabel === 'Macros')!.props.onPress(); });
  expect(mockPush).toHaveBeenLastCalledWith('/macros');
});

it('separates the headings from the options: «¿Qué quieres hacer?» and «Más opciones» are headers, the actions are not', async () => {
  await act(async () => { screen = create(<Home />); });
  const headers = screen!.root
    .findAll((n) => n.props.accessibilityRole === 'header' && typeof n.props.children === 'string')
    .map((n) => n.props.children as string);
  expect(headers).toEqual(expect.arrayContaining([i18n.t('homeCompact.question'), i18n.t('homeCompact.moreOptions')]));
  for (const button of controls()) expect(headers).not.toContain(button.props.accessibilityLabel);
});
