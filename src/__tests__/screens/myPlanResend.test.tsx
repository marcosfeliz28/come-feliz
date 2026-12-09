/*
 * «Mi plan» after a change of the client's chat key (L1-17): a plan sealed for the key of the previous phone is not shown
 * as «No se pudo abrir», the phone asks once for it to be sent again (only its public key) and, once the server confirms,
 * says «Tu plan se está volviendo a enviar…» with the way to the safety code. A failed request says so and can be retried;
 * a plan that fails for another reason (changed, other sender) never asks.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

const mockOldKey = { current: true as boolean | undefined };
const mockResend = jest.fn(async (_publicKey: string): Promise<{ needed: boolean; plans: string[] }> => ({ needed: true, plans: ['svcplan_svc-1'] }));

jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, Stack: { Screen: () => null }, useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn]) };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: true, plansStore: false } }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'cf_owner' }) }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: async () => [] }));
jest.mock('../../lib/api', () => ({
  ApiError: class extends Error {},
  chatFile: jest.fn(),
  chatInfo: jest.fn(),
  chatList: jest.fn(),
  chatRead: jest.fn(),
  chatRegisterKey: jest.fn(),
  chatSend: jest.fn(),
  chatPlans: async () => ({ plans: [{ id: 'svcplan_svc-1', box: {}, updatedAt: 2, version: 1 }] }),
  chatPlanVersions: jest.fn(),
  chatPlanVersion: jest.fn(),
  chatPlanResend: (publicKey: string) => mockResend(publicKey),
  plansActivate: jest.fn(),
  plansPause: jest.fn(),
  plansResume: jest.fn(),
}));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => {
  const actual = jest.requireActual('../../lib/chatClient');
  return {
    planSession: async () => ({ coachKey: 'coach', me: { publicKey: 'new-phone-key', secretKey: 'never-sent' } }),
    openCoachPlans: (list: { id: string; updatedAt: number; version: number }[]) => list.map((p) => ({ id: p.id, updatedAt: p.updatedAt, version: p.version, ok: false, oldKey: mockOldKey.current })),
    openPlanVersion: jest.fn(),
    planChanges: actual.planChanges,
    requestPlanResend: actual.requestPlanResend,
  };
});
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined, storeServiceAnswer: async () => null }));
jest.mock('../../lib/personalRoutineUi', () => ({ personalRoutineOwnerSource: { current: async () => 'cf_owner' } }));
jest.mock('../../lib/planRoutineImport', () => ({ importPlanRoutines: jest.fn(), planVersionImported: async () => false }));

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
let r: ReactTestRenderer;
const mount = async () => {
  await act(async () => {
    r = create(<MyPlanScreen />);
  });
  await flush();
  await flush();
};
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
const has = (start: string) => textOf().some((t) => t.startsWith(start));
const press = async (title: string) => {
  const target = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && [m.props.children].flat().join('').startsWith(title)).length > 0);
  await act(async () => target.props.onPress());
  await flush();
};

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockResend.mockClear();
  mockOldKey.current = true;
});
afterEach(() => act(() => r.unmount()));

describe('«Mi plan»: re-send after a key change (L1-17)', () => {
  it('asks once with the public key only and, once confirmed, says the plan is being sent again', async () => {
    await mount();
    expect(mockResend).toHaveBeenCalledTimes(1);
    expect(mockResend).toHaveBeenCalledWith('new-phone-key');
    expect(has('Tu plan se está volviendo a enviar a tu llave nueva')).toBe(true);
    expect(has('No se pudo abrir este plan.')).toBe(false);
    expect(has('Comprobar')).toBe(true);
  });

  it('a failed request says so, and «Reintentar» asks again', async () => {
    mockResend.mockRejectedValueOnce(new Error('network'));
    await mount();
    expect(has('No se pudo pedir que te vuelvan a enviar el plan.')).toBe(true);
    expect(has('Tu plan se está volviendo a enviar a tu llave nueva')).toBe(false);
    await press('Reintentar');
    expect(mockResend).toHaveBeenCalledTimes(2);
    expect(has('Tu plan se está volviendo a enviar a tu llave nueva')).toBe(true);
  });

  it('the server finds nothing to re-send: the plain «could not open» note', async () => {
    mockResend.mockResolvedValueOnce({ needed: false, plans: [] });
    await mount();
    expect(has('No se pudo abrir este plan.')).toBe(true);
    expect(has('Tu plan se está volviendo a enviar a tu llave nueva')).toBe(false);
  });

  it('a plan that failed for another reason never asks', async () => {
    mockOldKey.current = undefined;
    await mount();
    expect(mockResend).not.toHaveBeenCalled();
    expect(has('No se pudo abrir este plan.')).toBe(true);
  });
});
