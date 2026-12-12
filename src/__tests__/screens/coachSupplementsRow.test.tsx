/* QA 62 (L1-15): the Suplementos row of Coach shows progress at once and a second tap does not navigate twice. */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import CoachScreen from '../../app/(tabs)/coach';

const mockPush = jest.fn();
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn]),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => { jest.useFakeTimers(); mockPush.mockClear(); });
afterEach(() => jest.useRealTimers());

it('spinner at once, one navigation even with repeated taps', () => {
  let r!: ReactTestRenderer;
  act(() => { r = create(<CoachScreen />); });
  const row = () => r.root.findAll((n) => typeof n.props.onPress === 'function' && String(n.props.accessibilityLabel ?? '').startsWith(`${i18n.t('supplements.title')}.`))[0];
  expect(r.root.findAllByProps({ testID: 'soft-row-progress' }).length).toBe(0);
  act(() => row().props.onPress());
  expect(r.root.findAllByProps({ testID: 'soft-row-progress' }).length).toBeGreaterThan(0);
  expect(row().props.accessibilityState).toEqual({ busy: true });
  act(() => row().props.onPress());
  act(() => row().props.onPress());
  act(() => { jest.advanceTimersByTime(200); });
  expect(mockPush).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledWith('/supplements');
  act(() => { jest.advanceTimersByTime(5000); });
  expect(r.root.findAllByProps({ testID: 'soft-row-progress' }).length).toBe(0);
  act(() => r.unmount());
});
