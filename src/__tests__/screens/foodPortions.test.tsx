import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import FoodScreen from '../../app/food';
import i18n from '../../i18n';

jest.setTimeout(30000);

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ key: 'local:b-arroz-blanco-hervido' }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
// The test has no SQLite: the screen logs that saved portions could not be read and keeps the catalog ones.
beforeEach(() => void jest.spyOn(console, 'warn').mockImplementation(() => undefined));
afterEach(() => {
  jest.restoreAllMocks();
  act(() => r.unmount());
});

describe('Detalle de alimento: portions', () => {
  it('each portion is a radio that says whether it is the chosen one (aria-checked on web)', async () => {
    await i18n.changeLanguage('es');
    await act(async () => {
      r = create(<FoodScreen />);
    });
    await act(async () => {
      await new Promise((res) => setTimeout(res, 50));
    });
    // The meal chips are radios too (QA 52: a chip's choice is a checked radio); here only the portions count.
    const meals = ['breakfast', 'lunch', 'dinner', 'snack'].map((m) => i18n.t(`meals.${m}`));
    const textOf = (n: ReactTestInstance | string): string => (typeof n === 'string' ? n : n.children.map(textOf).join(''));
    const portionRadios = () => r.root.findAll((n) => typeof n.type !== 'string' && n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function' && !meals.includes(textOf(n)));
    const radios = portionRadios();
    expect(radios.length).toBeGreaterThanOrEqual(2);
    for (const n of radios) {
      expect(typeof n.props.accessibilityState.checked).toBe('boolean');
      expect(n.props['aria-checked']).toBe(n.props.accessibilityState.checked);
    }
    expect(radios.filter((n) => n.props['aria-checked'] === true)).toHaveLength(1);
    // Choosing another portion moves the check.
    const other = radios.find((n) => n.props['aria-checked'] === false)!;
    await act(async () => {
      (other.props.onPress as () => void)();
    });
    const after = portionRadios();
    expect(after.filter((n) => n.props['aria-checked'] === true)).toHaveLength(1);
    expect(after.find((n) => n.props['aria-checked'] === true)!.props.accessibilityState.checked).toBe(true);
  });
});
