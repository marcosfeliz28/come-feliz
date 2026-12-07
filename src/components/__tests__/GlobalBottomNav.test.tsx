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

    for (const pathname of ['/macros', '/routines', '/coach-area/coach', '/library']) {
      const local = render(<GlobalBottomNav pathname={pathname} hasProfile />);
      expect(local.toJSON()).toBeNull();
      act(() => local.unmount());
    }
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
