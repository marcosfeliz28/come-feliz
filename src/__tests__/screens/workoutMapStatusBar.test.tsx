/*
 * QA 21-dic (OUKITEL, Android 14): on the exercise map, with a zone selected, scrolling the list up put the zone name and count
 * behind the clock and icons of the translucent status bar. Every editorial screen covers the top inset with TopInsetCover
 * (src/components/TopInsetCover.tsx); the map, which has its own ScrollView, did not.
 */
import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import WorkoutMapScreen from '../../app/workout-map';
import i18n from '../../i18n';
import { applyAppearance } from '../../theme';

let mockTop = 36;
let mockFontScale = 1;
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 720, scale: 1, fontScale: mockFontScale }),
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ side: 'front', zone: 'pecho' }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: mockTop, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../components/Sw15BodyMap', () => ({ Sw15BodyMap: () => null }));

let tree: ReactTestRenderer;
afterEach(async () => {
  await act(async () => tree.unmount());
  applyAppearance('system');
  mockTop = 36;
  mockFontScale = 1;
});

const cases: [string, 'light' | 'dark', number, number][] = [
  ['light, normal letters', 'light', 1, 36],
  ['light, very large letters', 'light', 2, 36],
  ['dark, normal letters', 'dark', 1, 36],
  ['dark, very large letters', 'dark', 2, 36],
  ['dark, tall status bar', 'dark', 1, 48],
];

it.each(cases)('covers the top inset behind the clock and icons: %s', async (_name, scheme, fontScale, top) => {
  await i18n.changeLanguage('es');
  applyAppearance(scheme);
  mockTop = top;
  mockFontScale = fontScale;
  await act(async () => { tree = create(<WorkoutMapScreen />); });
  const cover = tree.root.findByProps({ testID: 'top-inset-cover' });
  const style = StyleSheet.flatten(cover.props.style);
  expect(style).toMatchObject({ position: 'absolute', top: 0, height: top });
  expect(style.backgroundColor).toBe(scheme === 'light' ? '#F7F5F1' : '#10201B');
  expect(cover.props.pointerEvents).toBe('none');
  // The cover is a sibling of the list, not inside it: it stays put while the list scrolls under it.
  const scroll = tree.root.findAll((node) => node.props.contentContainerStyle !== undefined && node.props.testID === undefined)[0]!;
  expect(scroll.parent?.findAllByProps({ testID: 'top-inset-cover' }).length).toBeGreaterThan(0);
  expect(StyleSheet.flatten(scroll.props.contentContainerStyle).paddingTop).toBe(top);
});

it('draws no cover when there is no top inset (web, no notch)', async () => {
  mockTop = 0;
  await act(async () => { tree = create(<WorkoutMapScreen />); });
  expect(tree.root.findAllByProps({ testID: 'top-inset-cover' })).toHaveLength(0);
});
