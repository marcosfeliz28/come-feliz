import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { ChatUnavailable } from '../chatUnavailable';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { canGoBack: () => true, back: jest.fn(), replace: jest.fn() } }));
jest.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (k: string) => k }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

describe('ChatUnavailable', () => {
  it('shows the status copy and calls onServices from the button', () => {
    const onServices = jest.fn();
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<ChatUnavailable onServices={onServices} />);
    });
    const json = JSON.stringify(r.toJSON());
    for (const k of ['title', 'lede', 'stateTitle', 'detail', 'featureValue']) expect(json).toContain(`chatUnavailable.${k}`);
    const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'chatUnavailable.button' && typeof n.props.onPress === 'function')[0];
    act(() => button.props.onPress());
    expect(onServices).toHaveBeenCalledTimes(1);
    act(() => r.unmount());
  });

  it('has ES and EN copy with the same keys that promises no date, account, messages or purchase', () => {
    expect(Object.keys(es.chatUnavailable).sort()).toEqual(Object.keys(en.chatUnavailable).sort());
    const all = [...Object.values(es.chatUnavailable), ...Object.values(en.chatUnavailable)].join(' ');
    expect(all).not.toMatch(/\d/);
    expect(all).not.toMatch(/pronto|soon|próxim|coming|compra|purchase|cuenta|account|pagar|pay\b/i);
  });
});
