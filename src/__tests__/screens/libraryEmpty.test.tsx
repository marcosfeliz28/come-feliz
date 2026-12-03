/*
 * Store build: the RepDB data is replaced by { exercises: [] } (metro.store-stubs.js), so the Library has no content. The entry
 * points to /exercises are hidden, the RepDB credit disappears (Ajustes and the Library), and /exercises says so honestly.
 */
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ExercisesScreen from '../../app/exercises';
import TrainingScreen from '../../app/(tabs)/training';
import PlansScreen from '../../app/(tabs)/plans';
import i18n from '../../i18n';
import { libraryAvailable, REPDB_CREDIT } from '../../lib/exerciseLibrary';

jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));

const mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansStore: true, plansPreview: true } }));
jest.mock('../../db/repo', () => {
  const registry = new Map<string, jest.Mock>();
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks = registry;
  return new Proxy(
    {},
    {
      get: (_target, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!registry.has(name)) registry.set(name, jest.fn());
        return registry.get(name);
      },
    },
  );
});
jest.mock('../../db/planRepo', () => ({ getExampleService: jest.fn(), listBoughtServices: jest.fn(), getBoughtGuide: jest.fn(), listMarks: jest.fn(), lastServerTime: jest.fn() }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn() }));
jest.mock('../../lib/guideTemplateRuntime', () => ({ refreshTemplate: jest.fn() }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(async () => undefined) }));
jest.mock('../../lib/openfoodfacts', () => ({ searchProducts: jest.fn() }));
jest.mock('../../lib/genericFoods', () => ({
  ...jest.requireActual('../../lib/genericFoods'),
  genericDb: jest.fn(() => Promise.reject(new Error('no generic list in this test'))),
}));


const flush = () => act(async () => { await new Promise((res) => setTimeout(res, 0)); });
let r: ReactTestRenderer | null = null;
const mount = async (el: ReactElement) => {
  await act(async () => { r = create(el); });
  await flush();
};
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const screenText = () => r!.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => textOf(n));
const has = (text: string) => screenText().some((s) => s.includes(text));

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks?.forEach((f) => f.mockReset());
  Object.values(jest.requireMock<Record<string, jest.Mock>>('../../db/planRepo')).forEach((f) => f.mockReset());
  jest.requireMock<{ getLinkedAccount: jest.Mock }>('../../lib/accountState').getLinkedAccount.mockResolvedValue(null);
  jest.requireMock<Record<string, jest.Mock>>('../../db/planRepo').getExampleService.mockResolvedValue(null);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  jest.restoreAllMocks();
});

describe('Biblioteca sin contenido (tienda)', () => {
  it('libraryAvailable is false with the stubbed empty data', () => {
    expect(libraryAvailable()).toBe(false);
  });

  it('/plans does not offer the Library', async () => {
    await mount(<PlansScreen />);
    expect(has(i18n.t('plans.library.title'))).toBe(false);
    expect(has(i18n.t('coachS2.resources'))).toBe(false);
  });

  it('Explorar opens the own library but never offers the empty RepDB library', async () => {
    await mount(<TrainingScreen />);
    const label = i18n.t('areas.training.explore.tiles.exercises');
    expect(has(label)).toBe(true);
    const ownLibrary = r!.root.findAll((node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
    expect(ownLibrary).toBeDefined();
    jest.mocked(router.push).mockClear();
    act(() => ownLibrary!.props.onPress());
    expect(router.push).toHaveBeenCalledWith('/workout-library');
    expect(router.push).not.toHaveBeenCalledWith('/exercises');
    expect(has(i18n.t('plans.library.title'))).toBe(false);
  });

  it('/exercises shows an honest empty state: no «0 ejercicios», no search message, no RepDB credit or note', async () => {
    await mount(<ExercisesScreen />);
    expect(has(i18n.t('plans.library.unavailable'))).toBe(true);
    expect(has(i18n.t('plans.library.empty'))).toBe(false);
    expect(has(REPDB_CREDIT)).toBe(false);
    expect(has(i18n.t('plans.library.note'))).toBe(false);
    expect(r!.root.findAll((n) => n.props.accessibilityRole === 'link')).toHaveLength(0);
  });
});
