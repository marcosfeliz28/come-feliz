/*
 * L3-32: the phone's half of the guided key check. Three steps: this phone's safety code (the same function the Central uses),
 * a text ready to copy or send by WhatsApp, and what the coach does with it. Nothing on the phone accepts a new coach key.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Linking } from 'react-native';

import KeyCheckScreen from '../../app/key-check';
import { bothThemes } from '../../testSupport/themeOutline';
import i18n from '../../i18n';
import { generateBoxKeys, safetyCode } from '../../lib/e2e';
import { keyCheckMessage, safetyCodeParam } from '../../lib/keyCheck';

let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({ useLocalSearchParams: () => mockParams, Stack: { Screen: () => null }, router: { back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: true } }));
let seed = 1;
const mockKeys = generateBoxKeys((n) => Uint8Array.from({ length: n }, () => (seed = (seed * 31 + 7) % 251)));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: async () => mockKeys }));

let r: ReactTestRenderer;
const mount = async () => {
  await act(async () => {
    r = create(<KeyCheckScreen />);
  });
  await act(async () => undefined);
};
const texts = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
const press = async (title: string) => {
  const node = r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.title === title)[0]!;
  await act(async () => node.props.onPress());
};

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockParams = {};
});
afterEach(() => act(() => r?.unmount()));

describe('«Código de seguridad del chat» (L3-32)', () => {
  it('shows this phone\'s code, the three steps and the text ready to send by WhatsApp', async () => {
    const code = safetyCode(mockKeys.publicKey);
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await mount();
    const all = texts();
    expect(all).toContain(code);
    expect(all.filter((x) => x.startsWith('Paso '))).toHaveLength(3);
    const message = keyCheckMessage(i18n.t.bind(i18n), code, null);
    expect(message).toContain(code);
    expect(all).toContain(message);
    await press(i18n.t('keyCheck.whatsapp'));
    expect(open).toHaveBeenCalledWith(`https://wa.me/18296101655?text=${encodeURIComponent(message)}`);
    open.mockRestore();
  });

  it('with the code this phone received for the coach\'s key, the text asks the coach to confirm it too', async () => {
    mockParams = { coach: '1234 5678 9012 3456 7890 1234' };
    await mount();
    expect(texts().join(' | ')).toContain('¿Coincide con el de tu Central?');
    expect(texts()).toContain(i18n.t('keyCheck.coachCode', { code: '1234 5678 9012 3456 7890 1234' }));
  });

  it('only a well-formed safety code is taken from the link', () => {
    expect(safetyCodeParam('1234 5678 9012 3456 7890 1234')).toBe('1234 5678 9012 3456 7890 1234');
    expect(safetyCodeParam(['1234 5678 9012 3456 7890 1234'])).toBe('1234 5678 9012 3456 7890 1234');
    expect(safetyCodeParam('<b>1234</b>')).toBeNull();
    expect(safetyCodeParam(undefined)).toBeNull();
  });
});

it('light and dark show the same texts and buttons (editorial sub-screen, UI audit of 8 Dec 2026)', async () => {
  const { light, dark } = await bothThemes(() => <KeyCheckScreen />);
  expect(light.texts).toContain(i18n.t('keyCheck.title'));
  expect(light.texts).toContain(i18n.t('keyCheck.step1Text'));
  expect(dark).toEqual(light);
});
