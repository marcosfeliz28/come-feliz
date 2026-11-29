/*
 * Store build (RepDB data stubbed to { exercises: [] }): Ajustes must not credit or link RepDB, since no RepDB content ships.
 * With content (dev and preview builds), the credit is still shown.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import SettingsScreen from '../../app/(tabs)/settings';
import i18n from '../../i18n';
import { REPDB_CREDIT } from '../../lib/exerciseLibrary';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

jest.setTimeout(30000);
// The reanimated Babel plugin guards `style={{ flex: p.value }}` with a call into reanimated, which needs a native module; the app does not animate with it.
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const mockParams: Record<string, string> = {};
jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});


let r: ReactTestRenderer | null = null;
beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  await openTestDb();
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  await act(async () => r?.unmount());
  r = null;
  closeTestDb();
  jest.restoreAllMocks();
});

it('Ajustes does not show the RepDB credit or its link when the Library is empty', async () => {
  await act(async () => {
    r = create(<SettingsScreen />);
  });
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
  const json = JSON.stringify(r!.toJSON());
  expect(json).toContain(i18n.t('settings.fontCredit'));
  expect(json).not.toContain(REPDB_CREDIT);
  expect(json).not.toContain('repdb.co');
});
