/*
 * QA 62 (L1-15): Suplementos shows a progress shell at once and reads the heavy catalog after that first paint; the Coach row
 * shows a spinner and ignores a second tap while the screen opens.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import SupplementsScreen from '../../app/supplements';
import * as catalog from '../../lib/supplementCatalog';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
}));
jest.mock('../../lib/useSupplementsTaking', () => ({ useSupplementsTaking: () => ({ state: 'unavailable', reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('paints the loading shell first, without reading the catalog, then the list', () => {
  // Own test file = own module registry: the catalog has not been read yet.
  expect(catalog.isCatalogLoaded()).toBe(false);
  let r!: ReactTestRenderer;
  act(() => { r = create(<SupplementsScreen />); });
  expect(r.root.findAllByProps({ testID: 'supplements-loading' }).length).toBeGreaterThan(0);
  expect(r.root.findAllByProps({ testID: 'supplements-list' }).length).toBe(0);
  expect(catalog.isCatalogLoaded()).toBe(false);
  act(() => { jest.advanceTimersByTime(100); });
  expect(catalog.isCatalogLoaded()).toBe(true);
  expect(r.root.findAllByProps({ testID: 'supplements-loading' }).length).toBe(0);
  expect(r.root.findAllByProps({ testID: 'supplements-list' }).length).toBeGreaterThan(0);
  act(() => r.unmount());
});
