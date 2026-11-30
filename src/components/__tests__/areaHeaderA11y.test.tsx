import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { MacrosSwitch, SettingsGear } from '../areaHeader';

const mockPush = jest.fn();
const mockNavigate = jest.fn();
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a), navigate: (...a: unknown[]) => mockNavigate(...a), back: jest.fn(), canGoBack: () => true } }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => mockReact.createElement('Icon') };
});

const mounted: ReactTestRenderer[] = [];
beforeEach(() => i18n.changeLanguage('es'));
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  jest.clearAllMocks();
});
function render(el: React.ReactElement): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}

describe('area header (bottom bar redesign, 30 Nov 2026)', () => {
  test('the gear is a button named «Ajustes», at least 44 x 44, and opens /settings', () => {
    const r = render(<SettingsGear />);
    const buttons = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons[0].props.accessibilityLabel).toBe('Ajustes');
    const style = typeof buttons[0].props.style === 'function' ? buttons[0].props.style({ pressed: false }) : buttons[0].props.style;
    expect(style.width).toBeGreaterThanOrEqual(44);
    expect(style.height).toBeGreaterThanOrEqual(44);
    act(() => buttons[0].props.onPress());
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  test('«Hoy | Progreso» marks the current screen and navigates to the other one', () => {
    const r = render(<MacrosSwitch value="today" />);
    const radios = r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.accessibilityState === 'object' && !!n.props.accessibilityState && 'selected' in n.props.accessibilityState);
    expect(radios).toHaveLength(2);
    expect(radios.map((n) => n.props.accessibilityState.selected)).toEqual([true, false]);
    const press = (label: string) => r.root.findAll((n) => typeof n.props.onPress === 'function' && (n.props.label === label || n.props.accessibilityLabel === label || (typeof n.type !== 'string' && n.findAll((m) => m.children.includes(label)).length > 0)))[0].props.onPress();
    act(() => press('Progreso'));
    expect(mockNavigate).toHaveBeenCalledWith('/progress');
    act(() => press('Hoy'));
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });
});
