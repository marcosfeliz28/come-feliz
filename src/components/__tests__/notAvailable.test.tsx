/*
 * UI audit of 8 Dec 2026 (A22, A23): an unknown route (+not-found) and a screen this build does not offer show «No disponible»
 * with Back and Inicio, never expo-router's «Unmatched Route» or a blank page.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import NotFoundScreen from '../../app/+not-found';
import i18n from '../../i18n';
import { Button } from '../ui';

let mockCanGoBack = true;
const mockBack = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  router: { back: () => mockBack(), replace: (href: string) => mockReplace(href), canGoBack: () => mockCanGoBack },
  Stack: { Screen: () => null },
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }) }));

let r: ReactTestRenderer | undefined;
afterEach(async () => {
  await act(async () => r?.unmount());
  r = undefined;
  mockBack.mockClear();
  mockReplace.mockClear();
  mockCanGoBack = true;
});

const button = (title: string) => r!.root.findAllByType(Button).find((b) => b.props.title === title)!;

it.each(['es', 'en'] as const)('says the screen is not available, in plain words (%s)', async (lang) => {
  await i18n.changeLanguage(lang);
  await act(async () => { r = create(<NotFoundScreen />); });
  const json = JSON.stringify(r!.toJSON());
  expect(json).toContain(i18n.t('notAvailable.title'));
  expect(json).toContain(i18n.t('notAvailable.text'));
  expect(json).not.toContain('Unmatched');
  await act(async () => { await i18n.changeLanguage('es'); });
});

it('Back goes back; with nothing to go back to, it goes to Inicio; «Ir a Inicio» always does', async () => {
  await act(async () => { r = create(<NotFoundScreen />); });
  act(() => button(i18n.t('common.back')).props.onPress());
  expect(mockBack).toHaveBeenCalledTimes(1);
  mockCanGoBack = false;
  act(() => button(i18n.t('common.back')).props.onPress());
  expect(mockReplace).toHaveBeenLastCalledWith('/');
  act(() => button(i18n.t('notAvailable.home')).props.onPress());
  expect(mockReplace).toHaveBeenCalledTimes(2);
  expect(mockBack).toHaveBeenCalledTimes(1);
});
