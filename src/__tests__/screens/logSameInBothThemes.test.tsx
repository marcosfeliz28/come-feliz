/*
 * QA 52 / 54 (agent E, c20): «Registrar comida» still had one layout in light (search card, three ways to add, photo,
 * meals) and another in dark (brand, date, search, Escanear/Dictar, «Añadir alimento»). The theme now changes only the
 * colors: the same headers, controls and texts in the same order.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import LogScreen from '../../app/(tabs)/log';
import i18n from '../../i18n';
import { applyAppearance } from '../../theme';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), canGoBack: () => true },
  useFocusEffect: jest.fn(),
  usePathname: () => '/log',
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({ getEntriesForDate: jest.fn(async () => []) }));

const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(textOf).join(''));

async function outline(scheme: 'light' | 'dark') {
  applyAppearance(scheme);
  let r!: ReactTestRenderer;
  await act(async () => { r = create(<LogScreen />); });
  const texts = r.root.findAll((n) => (n.type as unknown) === 'Text').map(textOf).filter(Boolean);
  const controls = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button').map((n) => String(n.props.accessibilityLabel ?? ''));
  const inputs = r.root.findAll((n) => (n.type as unknown) === 'TextInput').map((n) => n.props.accessibilityLabel);
  await act(async () => r.unmount());
  return { texts, controls, inputs };
}

beforeAll(async () => { await i18n.changeLanguage('es'); });
afterEach(() => applyAppearance('system'));

it('light and dark show the same texts, controls and search field, in the same order', async () => {
  const light = await outline('light');
  const dark = await outline('dark');
  expect(light.texts).toContain(i18n.t('editorial.logTitle'));
  expect(light.controls).toEqual(expect.arrayContaining([i18n.t('editorial.scanRow'), i18n.t('editorial.voiceRow'), i18n.t('editorial.manualRow')]));
  expect(light.inputs).toEqual([i18n.t('editorial.searchLabel')]);
  expect(dark).toEqual(light);
});
