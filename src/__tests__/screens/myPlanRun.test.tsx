/*
 * «Mi plan» starts, pauses and resumes a delivered personalized plan (audit point 47): the screen calls the server
 * (plansActivate / plansPause / plansResume) and stores its signed answer; nothing changes on the phone by itself.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Alert } from 'react-native';

import i18n from '../../i18n';
import { todayKey, addDays } from '../../lib/dates';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

type Svc = Record<string, unknown>;
let mockServices: Svc[] = [];
const mockActivate = jest.fn(async (..._a: unknown[]) => ({ serverTime: 1, service: { signed: 'activate' } }));
const mockPause = jest.fn(async (..._a: unknown[]) => ({ serverTime: 1, service: { signed: 'pause' } }));
const mockResume = jest.fn(async (..._a: unknown[]) => ({ serverTime: 1, service: { signed: 'resume' } }));
const mockStore = jest.fn(async (_raw: unknown) => ({ id: 'svc-1' }) as unknown);
const mockSync = jest.fn(async () => ({ status: 'ok', at: 1 }));

jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Stack: { Screen: () => null }, router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn]) };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: true, plansStore: true } }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'cf_owner' }) }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: async () => mockServices }));
jest.mock('../../lib/api', () => ({
  ApiError: class extends Error {},
  chatFile: jest.fn(),
  chatInfo: jest.fn(),
  chatList: jest.fn(),
  chatRead: jest.fn(),
  chatRegisterKey: jest.fn(),
  chatSend: jest.fn(),
  chatPlans: async () => ({ plans: [] }),
  plansActivate: (...a: unknown[]) => mockActivate(...a),
  plansPause: (...a: unknown[]) => mockPause(...a),
  plansResume: (...a: unknown[]) => mockResume(...a),
}));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => ({ planSession: async () => ({}), openCoachPlans: () => [] }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: () => mockSync(), storeServiceAnswer: (raw: unknown) => mockStore(raw) }));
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
const press = async (title: string) => {
  const target = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && [m.props.children].flat().join('') === title).length > 0);
  await act(async () => target.props.onPress());
  await flush();
};
const service = (over: Svc): Svc => ({ id: 'svc-1', product: 'plan_8', state: 'delivered', startDate: null, endDate: null, pausedAt: null, pausesUsed: 0, ...over });

beforeAll(() => i18n.changeLanguage('es'));
afterEach(() => {
  act(() => r.unmount());
  jest.clearAllMocks();
});

describe('«Mi plan»: day 1, pause and resume (point 47)', () => {
  it('a delivered plan starts tomorrow through the server, and its signed answer is stored', async () => {
    mockServices = [service({})];
    await mount();
    expect(textOf()).toEqual(expect.arrayContaining(['Empieza tu plan', 'Empezar mi plan']));
    await press('Día 1 mañana');
    await press('Empezar mi plan');
    expect(mockActivate).toHaveBeenCalledWith('svc-1', addDays(todayKey(), 1));
    expect(mockStore).toHaveBeenCalledWith({ signed: 'activate' });
  });

  it('a running plan shows its week and pauses after the confirmation', async () => {
    const today = todayKey();
    mockServices = [service({ state: 'active', startDate: addDays(today, -8), endDate: addDays(today, 47) })];
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => buttons?.[1]?.onPress?.());
    await mount();
    expect(textOf()).toContain('Semana 2 de 8');
    await press('Pausar mi plan');
    expect(alert).toHaveBeenCalled();
    await flush();
    expect(mockPause).toHaveBeenCalledWith('svc-1');
    expect(mockStore).toHaveBeenCalledWith({ signed: 'pause' });
    alert.mockRestore();
  });

  it('a paused plan resumes', async () => {
    const today = todayKey();
    mockServices = [service({ state: 'paused', startDate: addDays(today, -10), endDate: addDays(today, 45), pausedAt: Date.now() - 2 * 86_400_000, pausesUsed: 1 })];
    await mount();
    await press('Reanudar mi plan');
    expect(mockResume).toHaveBeenCalledWith('svc-1');
  });

  it('a refused change says so and changes nothing', async () => {
    mockServices = [service({})];
    mockActivate.mockRejectedValueOnce(new Error('wrong_state'));
    await mount();
    await press('Empezar mi plan');
    expect(mockStore).not.toHaveBeenCalled();
    expect(textOf()).toContain('No se pudo cambiar tu plan. Revisa tu conexión e inténtalo otra vez.');
  });
});

describe('«Mi plan»: «Renovar 1 mes» (L2-21)', () => {
  const push = () => (jest.requireMock('expo-router') as { router: { push: jest.Mock } }).router.push;

  it('a plan in its last week offers the 1-month purchase of the same line, through the product sheet', async () => {
    const today = todayKey();
    mockServices = [service({ product: 'gluteos_12', state: 'active', startDate: addDays(today, -80), endDate: addDays(today, 3) })];
    await mount();
    expect(textOf()).toContain('Abre la compra de 1 mes de este mismo plan. No se renueva solo: cada renovación es una compra nueva.');
    await press('Renovar 1 mes');
    expect(push()).toHaveBeenCalledWith({ pathname: '/plan-product', params: { line: 'gluteos', weeks: '4' } });
  });

  it('a finished Solo dieta renews with its one SKU', async () => {
    const today = todayKey();
    mockServices = [service({ product: 'dieta_4', state: 'finished', startDate: addDays(today, -40), endDate: addDays(today, -12) })];
    await mount();
    await press('Renovar 1 mes');
    expect(push()).toHaveBeenCalledWith({ pathname: '/plan-product', params: { line: 'solo-dieta', weeks: '4' } });
  });

  it('no button far from the end, and none for a reto', async () => {
    const today = todayKey();
    mockServices = [service({ state: 'active', startDate: addDays(today, -8), endDate: addDays(today, 47) }), service({ id: 'svc-2', product: 'guide_cut', state: 'finished', endDate: addDays(today, -1) })];
    await mount();
    expect(textOf()).not.toContain('Renovar 1 mes');
  });
});

describe('«Mi plan»: the store-review demo plan (L2-27)', () => {
  it('a sandbox plan the server delivered as «review_demo» shows the labelled sample, and can be started as usual', async () => {
    mockServices = [service({ product: 'plan_4', template: 'review_demo' })];
    await mount();
    const texts = textOf();
    expect(texts).toEqual(expect.arrayContaining(['DEMOSTRACIÓN', 'Plan de demostración', 'Empezar mi plan', 'Día 1']));
    expect(texts.join(' ')).toContain('No la preparó una coach, no usa tus respuestas de salud y no es un plan personalizado.');
    // Read only: nothing to log from the sample, and no «empty» note under it.
    expect(texts).not.toContain('Anotar peso y repeticiones');
    expect(texts.join(' ')).not.toContain(i18n.t('myPlan.empty', { coach: 'Marcos Feliz' }).slice(0, 25));
  });

  it('any other plan never shows it (and keeps the «empty» note while its plan is not readable)', async () => {
    mockServices = [service({ product: 'plan_4', template: null })];
    await mount();
    expect(textOf()).not.toContain('Plan de demostración');
    expect(textOf().join(' ')).toContain(i18n.t('myPlan.empty', { coach: 'Marcos Feliz' }).slice(0, 25));
  });
});
