/*
 * «Foto con IA»: nothing a failure can do leaves the screen on «analizando» or silent. A consent that cannot be read, a photo that
 * cannot be prepared and a server that does not answer all end in the error note; where trying again makes sense it has «Reintentar»,
 * and the photo stays on screen. No network: the server call, the picker, the image tools and the repo are replaced.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import PhotoScreen from '../../app/photo';
import i18n from '../../i18n';
import { ApiError } from '../../lib/api';
import { newAiConsent } from '../../lib/aiConsent';
import { useApp } from '../../store/app';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: 'file:///meal.jpg', width: 800, height: 600 }] })),
}));
jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: { manipulate: () => ({ resize: () => undefined, renderAsync: async () => ({ saveAsync: async () => ({ base64: 'QUJD' }) }) }) },
}));
const mockDigest = jest.fn();
jest.mock('expo-crypto', () => ({ CryptoDigestAlgorithm: { SHA256: 'SHA-256' }, digestStringAsync: (...a: unknown[]) => mockDigest(...a), randomUUID: () => 'key-1' }));
const mockKv = jest.fn();
jest.mock('../../db/repo', () => ({ kvGet: (...a: unknown[]) => mockKv(...a), kvSet: jest.fn(async () => undefined), kvDelete: jest.fn(async () => undefined), addEntries: jest.fn() }));
const mockAnalyze = jest.fn();
jest.mock('../../lib/api', () => ({ ...jest.requireActual('../../lib/api'), analyzePhoto: (...a: unknown[]) => mockAnalyze(...a), reportAiResult: jest.fn() }));
jest.mock('../../lib/purchases', () => ({ getAppUserId: async () => 'u1', refreshPurchases: async () => undefined }));
jest.mock('../../lib/credits', () => ({ refreshCredits: jest.fn() }));
jest.mock('../../lib/pendingPhotos', () => ({ pendingPhotoUri: async () => null }));

const initialState = useApp.getState();
const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
let r: ReactTestRenderer;
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const has = (text: string) => r.root.findAll((n) => (n.type as unknown) === 'Text').some((n) => textOf(n) === text);
const button = (title: string) =>
  r.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === title).length > 0);
const press = async (title: string) => {
  await act(async () => {
    button(title).props.onPress();
  });
  await flush();
};

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  mockDigest.mockReset().mockResolvedValue('hash');
  mockKv.mockReset().mockImplementation(async (key: string) => (key === 'aiConsent' ? newAiConsent() : null));
  mockAnalyze.mockReset();
  useApp.setState({ ...initialState, credits: { granted: 5, used: 0, remaining: 5 } }, true);
  await act(async () => {
    r = create(<PhotoScreen />);
  });
  await flush();
});
afterEach(() => {
  act(() => r.unmount());
  jest.restoreAllMocks();
});

describe('Foto con IA: a failure is never silent', () => {
  it('the consent cannot be read: the error note appears (nothing is sent)', async () => {
    mockKv.mockRejectedValue(new Error('storage unreadable'));
    await press(i18n.t('photo.pickPhoto'));
    expect(has(i18n.t('photo.errors.generic'))).toBe(true);
    expect(mockAnalyze).not.toHaveBeenCalled();
  });

  it('the photo cannot be prepared: the note offers «Reintentar» and, once it works, the photo is analysed', async () => {
    mockDigest.mockRejectedValueOnce(new Error('crypto'));
    mockAnalyze.mockResolvedValue({ items: [], notes: '', creditsRemaining: 4 });
    await press(i18n.t('photo.pickPhoto'));
    expect(has(i18n.t('photo.errors.generic'))).toBe(true);
    expect(has(i18n.t('photo.preparing'))).toBe(false);
    expect(mockAnalyze).not.toHaveBeenCalled();
    await press(i18n.t('common.retry'));
    expect(mockAnalyze).toHaveBeenCalledTimes(1);
    expect(has(i18n.t('photo.errors.generic'))).toBe(false);
    expect(has(i18n.t('photo.resultsTitle'))).toBe(true);
  });

  it('the server does not answer: the note has «Reintentar», the same key is reused, and the retry shows the result', async () => {
    mockAnalyze.mockRejectedValueOnce(new ApiError('network', 0, 'offline')).mockResolvedValue({ items: [], notes: '', creditsRemaining: 4 });
    await press(i18n.t('photo.pickPhoto'));
    expect(has(i18n.t('photo.errors.network'))).toBe(true);
    await press(i18n.t('common.retry'));
    expect(mockAnalyze).toHaveBeenCalledTimes(2);
    expect(mockAnalyze.mock.calls[1][2]).toBe(mockAnalyze.mock.calls[0][2]);
    expect(has(i18n.t('photo.resultsTitle'))).toBe(true);
  });
});

describe('where the photos left come from (L2-10)', () => {
  it('says the server\'s split, «10 de Macros Avanzada · 30 de paquetes de fotos», and only the total without it', async () => {
    act(() => r.unmount());
    useApp.setState({ credits: { granted: 40, used: 0, remaining: 40, sources: { macros: 10, pack: 30, legacy: 0 } } });
    await act(async () => {
      r = create(<PhotoScreen />);
    });
    await flush();
    expect(has(i18n.t('credits.remaining', { count: 40 }))).toBe(true);
    expect(has('10 de Macros Avanzada · 30 de paquetes de fotos')).toBe(true);
    // After a photo the server says only the new total: the split is not guessed, the total is shown alone.
    mockAnalyze.mockResolvedValue({ items: [], notes: '', creditsRemaining: 39 });
    await press(i18n.t('photo.pickPhoto'));
    expect(useApp.getState().credits).toEqual({ granted: 40, used: 1, remaining: 39 });
    expect(r.root.findAll((n) => (n.type as unknown) === 'Text' && textOf(n).includes('de Macros Avanzada'))).toHaveLength(0);
  });
});
