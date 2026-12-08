import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { View } from 'react-native';

import { AppNavigationShell } from '../AppNavigationShell';
import { GlobalBottomNav } from '../GlobalBottomNav';
import i18n from '../../i18n';

const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({ router: { navigate: (...args: unknown[]) => mockNavigate(...args) } }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => React.createElement('Icon') };
});

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  return renderer;
}

afterEach(() => mockNavigate.mockClear());

describe('global bottom navigation mount', () => {
  it('is mounted by the navigation shell used by the root layout', () => {
    const shell = render(<AppNavigationShell pathname="/" hasProfile={false}><View testID="scene" /></AppNavigationShell>);
    expect(shell.root.findAll((node) => typeof node.type === 'string' && node.props.accessibilityRole === 'tab')).toHaveLength(5);
    act(() => shell.unmount());
  });

  it('renders on Home but not inside areas with local controls', () => {
    const home = render(<GlobalBottomNav pathname="/" hasProfile={false} />);
    const direct = home.root.findAll((node) => typeof node.type === 'string' && node.props.accessibilityRole === 'tab');
    expect(direct).toHaveLength(5);
    expect(home.root.findAll((node) => typeof node.type === 'string' && node.props.accessibilityRole === 'button' && node.props.accessibilityState?.expanded === false)).toHaveLength(1);
    act(() => home.unmount());

    for (const pathname of ['/routines', '/coach-area/coach', '/library']) {
      const local = render(<GlobalBottomNav pathname={pathname} hasProfile />);
      expect(local.toJSON()).toBeNull();
      act(() => local.unmount());
    }
  });

  it.each(['/today', '/macros'])('shows the same five tabs and More on %s (UI audit A3, A4), Macros lit only on /macros', (pathname) => {
    const bar = render(<GlobalBottomNav pathname={pathname} hasProfile />);
    const tabs = bar.root.findAll((node) => typeof node.type === 'string' && node.props.accessibilityRole === 'tab');
    expect(tabs).toHaveLength(5);
    expect(tabs.map((node) => node.props.accessibilityLabel)).toEqual(['tabs.macros', 'tabs.exercises', 'tabs.log', 'tabs.plans', 'tabs.coach'].map((key) => i18n.t(key)));
    expect(tabs.map((node) => !!node.props.accessibilityState?.selected)).toEqual([pathname === '/macros', false, false, false, false]);
    act(() => bar.unmount());
  });

  it('opens guest-safe Macros directly and guards a personal destination', () => {
    const home = render(<GlobalBottomNav pathname="/" hasProfile={false} />);
    const direct = Array.from(
      new Map(
        home.root
          .findAll((node) => node.props.accessibilityRole === 'tab' && typeof node.props.onPress === 'function' && typeof node.props.accessibilityLabel === 'string')
          .map((node) => [node.props.accessibilityLabel as string, node]),
      ).values(),
    );
    const macros = direct[0];
    act(() => macros.props.onPress());
    expect(mockNavigate).toHaveBeenLastCalledWith('/macros');

    const exercise = direct[1];
    act(() => exercise.props.onPress());
    expect(mockNavigate).toHaveBeenLastCalledWith({ pathname: '/onboarding', params: { returnTo: '/training' } });
    act(() => home.unmount());
  });

  it('keeps the visible Registrar label and original route', () => {
    const home = render(<GlobalBottomNav pathname="/" hasProfile />);
    const registrar = home.root.findAll(
      (node) => node.props.accessibilityRole === 'tab' && node.props.accessibilityLabel === i18n.t('tabs.log') && typeof node.props.onPress === 'function',
    )[0];
    expect(registrar).toBeTruthy();
    act(() => registrar.props.onPress());
    expect(mockNavigate).toHaveBeenLastCalledWith('/log');
    act(() => home.unmount());
  });

  it('keeps More fixed and forwards Settings with its menu context', () => {
    const progress = render(<GlobalBottomNav pathname="/progress" hasProfile />);
    const more = progress.root.findAll(
      (node) => node.props.accessibilityState?.expanded === false && typeof node.props.onPress === 'function',
    )[0];
    act(() => more.props.onPress());
    const settings = progress.root.findAll(
      (node) => node.props.accessibilityLabel === i18n.t('tabs.settings') && typeof node.props.onPress === 'function',
    )[0];
    act(() => settings.props.onPress());
    expect(mockNavigate).toHaveBeenLastCalledWith({ pathname: '/settings', params: { fromTabMenu: '1' } });
    act(() => progress.unmount());
  });
});

describe('«Más» highlighted (QA 41: «M…» on Ajustes at Normal)', () => {
  const moreCell = (r: ReactTestRenderer) =>
    r.root.findAll((node) => typeof node.type === 'string' && ['Más opciones', 'More options'].includes(node.props.accessibilityLabel as string))[0];
  const flat = (style: unknown) => (Array.isArray(style) ? Object.assign({}, ...style.flat(Infinity)) : style) as Record<string, unknown>;

  it('keeps the same text room selected and unselected: the 2 dp border comes out of the padding', () => {
    const plain = render(<GlobalBottomNav pathname="/" hasProfile />);
    const a = flat(moreCell(plain).props.style);
    act(() => plain.unmount());
    const selected = render(<GlobalBottomNav pathname="/settings" hasProfile />);
    const b = flat(moreCell(selected).props.style);
    act(() => selected.unmount());
    expect(a.borderWidth).toBe(0);
    expect(b.borderWidth).toBe(2);
    expect(b.width).toBe(a.width);
    const room = (s: Record<string, unknown>) => (s.width as number) - 2 * (s.paddingHorizontal as number) - 2 * (s.borderWidth as number);
    expect(room(b)).toBe(room(a));
    expect(a.paddingHorizontal).toBe(8); // the plain look does not change
  });
});
