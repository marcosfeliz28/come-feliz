import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import SupplementScreen from '../../app/supplement';
import { listIsInStack, openSupplementList } from '../../lib/supplementNav';

const mockRouter = { push: jest.fn(), back: jest.fn(), replace: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true };
let mockRoutes: { name: string }[] = [];
jest.mock('expo-router', () => ({
  get router() {
    return mockRouter;
  },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: 'creatine' }),
  useRootNavigationState: () => ({ routes: mockRoutes }),
}));
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } }, reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => jest.clearAllMocks());

const pressExplore = () => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<SupplementScreen />);
  });
  const btn = r.root.findAll((n) => n.props.accessibilityLabel === i18n.t('supplements.ed.exploreMore') && typeof n.props.onPress === 'function')[0];
  act(() => btn.props.onPress());
  act(() => r.unmount());
};

test('(a) list already in the stack (Coach > lista > ficha): pops back to it, no second list', () => {
  mockRoutes = [{ name: '(tabs)' }, { name: 'supplements' }, { name: 'supplement' }];
  pressExplore();
  expect(mockRouter.dismissTo).toHaveBeenCalledWith('/supplements');
  expect(mockRouter.navigate).not.toHaveBeenCalled();
  expect(mockRouter.push).not.toHaveBeenCalled();
  expect(mockRouter.replace).not.toHaveBeenCalled();
});

test('(b) entry opened with no list (deep link / Relacionados): replaces the entry with the list', () => {
  mockRoutes = [{ name: 'index' }, { name: 'supplement' }];
  pressExplore();
  expect(mockRouter.replace).toHaveBeenCalledWith('/supplements');
  expect(mockRouter.dismissTo).not.toHaveBeenCalled();
  expect(mockRouter.navigate).not.toHaveBeenCalled();
  expect(mockRouter.push).not.toHaveBeenCalled();
});

test('helpers: stack detection and branching', () => {
  expect(listIsInStack(null)).toBe(false);
  expect(listIsInStack({ routes: [{ name: 'supplement' }] })).toBe(false);
  expect(listIsInStack({ routes: [{ name: 'supplements' }, { name: 'supplement' }] })).toBe(true);
  const nav = { dismissTo: jest.fn(), replace: jest.fn() };
  openSupplementList(nav, true);
  openSupplementList(nav, false);
  expect(nav.dismissTo).toHaveBeenCalledTimes(1);
  expect(nav.replace).toHaveBeenCalledTimes(1);
});
