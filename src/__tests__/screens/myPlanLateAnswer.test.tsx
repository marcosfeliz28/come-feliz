/*
 * «Mi plan», account A → B: B's plans have already loaded when A's late answer arrives. It must be dropped without touching B's.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { useApp } from '../../store/app';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

/** What the screen runs each time it gets the focus. */
const mockLoad: { current: () => void } = { current: () => undefined };
let mockAccount: { appUserId: string } | null = { appUserId: 'cf_A' };
let mockAnswer: Promise<{ plans: unknown[] }> = Promise.resolve({ plans: [] });
const mockServices: unknown[] = [];
const mockKvSet = jest.fn(async (..._a: unknown[]) => undefined);

jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Stack: { Screen: () => null }, router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useFocusEffect: (fn: () => void) => { mockLoad.current = fn; mockReact.useEffect(fn, [fn]); } };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: true, plansStore: true } }));
jest.mock('../../db/repo', () => ({ ...jest.requireActual('../../db/repo'), kvSet: (...a: unknown[]) => mockKvSet(...a), kvDelete: jest.fn(async () => undefined) }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => mockAccount }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: async () => mockServices }));
jest.mock('../../lib/api', () => ({ ApiError: class extends Error {}, chatPlans: () => mockAnswer }));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => ({ planSession: async () => ({}), planChanges: () => null, openCoachPlans: (plans: unknown[]) => plans }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => ({ status: 'ok', at: 1 }), storeServiceAnswer: jest.fn() }));
jest.mock('../../lib/personalRoutineUi', () => ({ personalRoutineOwnerSource: { current: async () => null } }));
jest.mock('../../lib/planRoutineImport', () => ({ importPlanRoutines: jest.fn(), planVersionImported: async () => false }));

const macros = { kcal: 2100, protein: 150, carbs: 220, fat: 60 };
const planOfA = { id: 'svcplan_svc-1', ok: true, updatedAt: 1, version: 1, plan: { v: 2, title: 'Plan de Ana', macros, weeks: [], days: [], meals: [], routines: [] } };
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const setPreviewPlan = jest.fn();
let r: ReactTestRenderer;

const texts = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join('')).join('|');

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => useApp.setState({ macroOverlay: null, setPreviewPlan }));
afterEach(() => act(() => r.unmount()));

it('the late answer of the previous account leaves the new account’s plans on screen', async () => {
  let arriveA!: (v: { plans: unknown[] }) => void;
  mockAnswer = new Promise((resolve) => { arriveA = resolve; });
  await act(async () => { r = create(<MyPlanScreen />); });
  await flush();
  mockAccount = { appUserId: 'cf_B' };
  mockAnswer = Promise.resolve({ plans: [{ ...planOfA, id: 'svcplan_svc-2', plan: { ...planOfA.plan, title: 'Plan de Beto' } }] });
  await act(async () => mockLoad.current());
  await flush();
  expect(texts()).toContain('Plan de Beto');
  await act(async () => arriveA({ plans: [planOfA] }));
  await flush();
  expect(texts()).not.toContain('Plan de Ana');
  expect(texts()).toContain('Plan de Beto');
});
