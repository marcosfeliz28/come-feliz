import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { allSupplements } from '../../lib/supplementCatalog';
import SupplementsScreen from '../../app/supplements';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockCanGoBack = true;
jest.mock('expo-router', () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: () => mockBack(), replace: (...a: unknown[]) => mockReplace(...a), canGoBack: () => mockCanGoBack },
  Stack: { Screen: () => null },
}));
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

test('labels category packshots as references and explains third-party status in Spanish and English', async () => {
  const renderedCount = (value: string) => r.root.findAll((n) => n.children.includes(value)).length;
  render();
  expect(renderedCount('Envase de referencia')).toBe(9);
  expect(renderedCount('Envases de terceros; sin patrocinio ni recomendación. Afirmaciones del fabricante no verificadas.')).toBe(1);
  expect(new Set(r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.endsWith('. Envase de referencia')).map((n) => n.props.accessibilityLabel))).toHaveProperty('size', 9);

  await act(async () => { await i18n.changeLanguage('en'); });
  expect(renderedCount('Packaging reference')).toBe(9);
  expect(renderedCount('Third-party packages; no sponsorship or recommendation. Manufacturer claims have not been verified.')).toBe(1);
  expect(new Set(r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.endsWith('. Packaging reference')).map((n) => n.props.accessibilityLabel))).toHaveProperty('size', 9);

  await act(async () => { await i18n.changeLanguage('es'); });
});

test('«Atrás» goes back through the stack (which keeps this screen, so the category and the search stay); without history it goes home', () => {
  render();
  const first = allSupplements()[0];
  act(() => search().props.onChangeText(first.name.es));
  const press = () => act(() => r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('common.back') && typeof n.props.onPress === 'function')[0].props.onPress());
  mockCanGoBack = true;
  press();
  expect(mockBack).toHaveBeenCalledTimes(1);
  // the same mounted screen still holds the search
  expect(search().props.value).toBe(first.name.es);
  mockCanGoBack = false;
  press();
  expect(mockReplace).toHaveBeenCalledWith('/');
});
