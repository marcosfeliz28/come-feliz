import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { allSupplements } from '../../lib/supplementCatalog';
import SupplementsScreen from '../../app/supplements';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a) }, Stack: { Screen: () => null } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
const render = () => {
  act(() => {
    r = create(<SupplementsScreen />);
  });
};
afterEach(() => act(() => r.unmount()));
beforeAll(() => i18n.changeLanguage('es'));

const rowCount = () => r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.props.disabled === false).length;
const search = () => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.ed.searchLabel') && typeof n.props.onChangeText === 'function')[0];

test('virtualized: only the first rows render, not the whole catalog', () => {
  render();
  const total = allSupplements().length;
  expect(total).toBeGreaterThan(100);
  const rows = rowCount();
  expect(rows).toBeGreaterThanOrEqual(12);
  expect(rows).toBeLessThan(total / 4);
  expect(r.root.findByProps({ testID: 'supplements-list' })).toBeTruthy();
});

test('search narrows the list and a miss shows the empty state', () => {
  render();
  const first = allSupplements()[0];
  act(() => search().props.onChangeText(first.name.es));
  const rows = rowCount();
  expect(rows).toBeGreaterThanOrEqual(1);
  expect(rows).toBeLessThan(12);
  act(() => search().props.onChangeText('zzzzqqqq-no-existe'));
  expect(rowCount()).toBe(0);
  expect(r.root.findAll((n) => n.children.includes(i18n.t('supplements.ed.noMatchTitle'))).length).toBeGreaterThan(0);
});
