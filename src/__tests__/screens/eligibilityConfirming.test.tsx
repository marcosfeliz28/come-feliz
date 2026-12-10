import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import PlanEligibilityScreen from '../../app/plan-eligibility';

jest.setTimeout(30000);

const mockStore = new Map<string, unknown>();
const mockPush = jest.fn();
let mockAccount: { appUserId: string } | null = null;
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, Stack: { Screen: () => null }, useLocalSearchParams: () => ({ product: 'guide_cut' }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansStore: true, plansPreview: true } }));
jest.mock('../../lib/plans', () => ({ ...jest.requireActual('../../lib/plans'), questionsFor: () => [], evaluateEligibility: () => 'eligible' }));
jest.mock('../../db/planRepo', () => ({ createExampleService: jest.fn(), listBoughtServices: async () => [] }));
jest.mock('../../db/repo', () => ({
  kvGet: async (k: string) => mockStore.get(k) ?? null,
  kvSet: async (k: string, v: unknown) => void mockStore.set(k, JSON.parse(JSON.stringify(v))),
  kvDelete: async (k: string) => void mockStore.delete(k),
}));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => mockAccount }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined }));
jest.mock('../../lib/purchases', () => ({ loadPlanProduct: async () => null, purchase: jest.fn() }));

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
let r: ReactTestRenderer;
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
const button = (title: string) => r.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === title).length > 0);
const hasButton = (title: string) => r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === title).length > 0).length > 0;

async function mountConfirming() {
  mockStore.set('planPurchasePending', { product: 'guide_cut', before: [], at: Date.now() });
  await act(async () => {
    r = create(<PlanEligibilityScreen />);
  });
  await flush();
  // Show the result (consent + submit) so the eligible state with the confirming alert renders.
  await act(async () => {
    r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.selected !== undefined)[0]?.props.onPress();
  });
  await act(async () => {
    button('Comprobar requisitos').props.onPress();
  });
  await flush();
}

afterEach(() => {
  act(() => r.unmount());
  mockStore.clear();
  mockPush.mockReset();
});
beforeAll(() => i18n.changeLanguage('es'));
afterAll(() => i18n.changeLanguage('es'));

describe('«Confirmando» without a linked account', () => {
  it('explains that the account must be linked, offers «Ir a Ajustes» and «Revisar de nuevo»', async () => {
    mockAccount = null;
    await mountConfirming();
    expect(textOf()).toContain('Vincula tu cuenta para comprobar la compra');
    expect(hasButton('Revisar de nuevo')).toBe(true);
    await act(async () => {
      button('Ir a Ajustes').props.onPress();
    });
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('with a linked account the usual text stays and there is no Settings button', async () => {
    mockAccount = { appUserId: 'u1' };
    await mountConfirming();
    expect(textOf()).not.toContain('Vincula tu cuenta para comprobar la compra');
    expect(hasButton('Ir a Ajustes')).toBe(false);
    expect(hasButton('Revisar de nuevo')).toBe(true);
  });
});
