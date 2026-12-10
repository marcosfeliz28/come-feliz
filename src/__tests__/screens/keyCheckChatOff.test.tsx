/*
 * QA 61: «Llave» with the chat off drew a bare screen under the old stack bar. It now draws the editorial frame (hidden stack bar,
 * «Atrás», brand and title), empty of steps.
 */
import { act, create } from 'react-test-renderer';

import KeyCheckScreen from '../../app/key-check';
import i18n from '../../i18n';

const mockHidden = jest.fn();
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({}),
  Stack: { Screen: (p: { options?: { headerShown?: boolean } }) => (mockHidden(p.options?.headerShown), null) },
  router: { back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: false } }));

it('with the chat off it still draws the editorial frame', async () => {
  await i18n.changeLanguage('es');
  let r!: ReturnType<typeof create>;
  await act(async () => {
    r = create(<KeyCheckScreen />);
  });
  const texts = r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
  expect(mockHidden).toHaveBeenCalledWith(false);
  expect(texts).toContain(i18n.t('common.back'));
  expect(texts).toContain(i18n.t('keyCheck.title'));
  await act(async () => r.unmount());
});
