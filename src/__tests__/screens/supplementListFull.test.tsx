import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import SupplementScreen from '../../app/supplement';
import i18n from '../../i18n';
import { kvGet, kvSet } from '../../db/repo';
import { MAX_TAKING, SUPPLEMENTS_TAKING_KEY_PREFIX } from '../../lib/supplementsTaking';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

/* The real hook and list on real SQLite: the 61st supplement is refused with a visible notice, not in silence. */
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('../../lib/accountState', () => ({ getActiveAppUserId: async () => 'cf_synthetic' }));
jest.mock('../../store/app', () => {
  const state = { reminders: {}, profile: null };
  return { useApp: Object.assign((pick: (s: typeof state) => unknown) => pick(state), { getState: () => state }) };
});
jest.mock('../../lib/notifications', () => ({ applyReminders: async () => undefined, reminderTexts: () => ({}) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: 'creatine' }),
  useNavigation: () => ({ getState: () => ({ routes: [] }) }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const KEY = `${SUPPLEMENTS_TAKING_KEY_PREFIX}cf_synthetic`;
const listOf = (n: number) => ({ ids: Array.from({ length: n }, (_, i) => `id-${i}`), reminder: { enabled: false, hour: 9, minute: 0 } });
const saved = async () => ((await kvGet(KEY)) as { ids: string[] }).ids;
const settle = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise((done) => setTimeout(done, 0)); });
let r: ReactTestRenderer;
const open = async () => { await act(async () => { r = create(<SupplementScreen />); }); await settle(); };
const tap = async () => { await act(async () => { r.root.findByProps({ testID: 'supplement-take-toggle' }).props.onPress(); }); await settle(); };
const notice = () => r.root.findAll((n) => n.props.testID === 'supplement-list-full');

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => openTestDb());
afterEach(async () => { await act(async () => r.unmount()); closeTestDb(); });

test('with a full list the supplement is not added and the screen says why; after removing one it can be added', async () => {
  await kvSet(KEY, listOf(MAX_TAKING));
  await open();
  expect(notice()).toHaveLength(0);
  await tap();
  expect(await saved()).toHaveLength(MAX_TAKING);
  expect(notice().length).toBeGreaterThan(0);
  expect(notice()[0].props.children).toBe(`Tu lista ya tiene ${MAX_TAKING} suplementos, el máximo. Quita uno para añadir este.`);
  await kvSet(KEY, listOf(MAX_TAKING - 1));
  await tap();
  expect(await saved()).toContain('creatine');
  expect(notice()).toHaveLength(0);
});

test('with room for one more there is no notice', async () => {
  await kvSet(KEY, listOf(MAX_TAKING - 1));
  await open();
  await tap();
  expect(await saved()).toHaveLength(MAX_TAKING);
  expect(notice()).toHaveLength(0);
});
