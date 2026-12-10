/*
 * «Versión completa» and «Arma tu plato» opened once on an emulator with «Algo salió mal» (QA 55, item 9) and did not repeat. What can
 * go wrong on the first render is covered here: a store module that throws before it returns a promise (or answers with nothing), an
 * answer that arrives after the screen is gone and a day that cannot be formatted. None of them
 * may crash the screen, and a real store error still shows its note with «Reintentar» (nothing is hidden).
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import PlateScreen from '../../app/plate';
import PremiumScreen from '../../app/premium';
import i18n from '../../i18n';
import { usePlateDraft } from '../../store/plateDraft';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  useFocusEffect: () => undefined,
  useLocalSearchParams: () => ({}),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({ kvGet: jest.fn(async () => null), kvSet: jest.fn(async () => undefined), kvDelete: jest.fn(async () => undefined), addEntries: jest.fn() }));
jest.mock('../../lib/useRestorePurchases', () => ({ useRestorePurchases: () => ({ restoring: false, doRestore: async () => undefined }) }));
jest.mock('../../lib/credits', () => ({ refreshCredits: jest.fn() }));
const mockLoad = jest.fn();
jest.mock('../../lib/purchases', () => ({
  loadProducts: () => mockLoad(),
  offeredTools: () => ['macrosAvanzada', 'completa'],
  purchase: jest.fn(),
  purchasesAvailable: () => true,
  restore: jest.fn(),
}));

const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
let r: ReactTestRenderer;
const has = (text: string) => r.root.findAll((n) => (n.type as unknown) === 'Text').some((n) => textOf(n) === text);
const render = async (el: React.ReactElement) => {
  await act(async () => {
    r = create(el);
  });
  await flush();
};

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockLoad.mockReset();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  act(() => r?.unmount());
  jest.restoreAllMocks();
  usePlateDraft.setState({ meal: 'lunch', date: '', items: [], restored: false });
});

describe('Versión completa', () => {
  it('a store module that throws at once ends in the prices note with Reintentar, not in a crashed screen', async () => {
    mockLoad.mockImplementation(() => {
      throw new Error('store module not ready');
    });
    await render(<PremiumScreen />);
    expect(has(i18n.t('premium.productsError'))).toBe(true);
    expect(has(i18n.t('common.retry'))).toBe(true);
    expect(console.warn).toHaveBeenCalledWith('Products', expect.any(Error));
  });

  it('a store that rejects still says so (the real error is not hidden), and Reintentar asks again', async () => {
    let offline = true;
    mockLoad.mockImplementation(() => (offline ? Promise.reject(new Error('offline')) : Promise.resolve({ macrosAvanzada: { identifier: 'm', priceString: 'US$4.99' }, photoPack: { identifier: 'p', priceString: 'US$3.99' } })));
    await render(<PremiumScreen />);
    expect(has(i18n.t('premium.productsError'))).toBe(true);
    offline = false;
    const retries = r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('common.retry')).length > 0);
    await act(async () => {
      retries.forEach((b) => b.props.onPress());
    });
    await flush();
    expect(has(i18n.t('premium.productsError'))).toBe(false);
  });

  it('an empty answer or a product without a price does not crash and offers no purchase', async () => {
    mockLoad.mockResolvedValue(undefined);
    await render(<PremiumScreen />);
    expect(has(i18n.t('premium.productsError'))).toBe(true);
    act(() => r.unmount());
    mockLoad.mockResolvedValue({ macrosAvanzada: { identifier: 'm' } });
    await render(<PremiumScreen />);
    expect(r.root.findAll((n) => (n.type as unknown) === 'Text').some((n) => textOf(n).startsWith('Comprar'))).toBe(false);
  });

  it('an answer that arrives after the screen is gone sets nothing', async () => {
    let finish: (v: object) => void = () => undefined;
    mockLoad.mockReturnValue(new Promise((res) => (finish = res)));
    await render(<PremiumScreen />);
    act(() => r.unmount());
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await act(async () => {
      finish({});
      await new Promise((res) => setTimeout(res, 0));
    });
    expect(error).not.toHaveBeenCalled();
  });
});

describe('Arma tu plato', () => {
  it('opens with an empty plate', async () => {
    await render(<PlateScreen />);
    expect(has(i18n.t('plateBuilder.empty'))).toBe(true);
  });

  it('a day that cannot be formatted does not crash it', async () => {
    usePlateDraft.setState({ date: 'not-a-day', items: [] });
    await render(<PlateScreen />);
    expect(has(i18n.t('plateBuilder.empty'))).toBe(true);
  });

  it('a food of the draft is listed', async () => {
    usePlateDraft.setState({
      meal: 'lunch',
      date: '2026-12-10',
      items: [{ date: '2026-12-10', meal: 'lunch', foodKey: 'arroz', name: 'Arroz', grams: 100, servingLabel: '100 g', quantity: 1, kcal: 130, protein: 2, carbs: 28, fat: 0, group: null }],
    });
    await render(<PlateScreen />);
    expect(has('Arroz')).toBe(true);
  });
});
