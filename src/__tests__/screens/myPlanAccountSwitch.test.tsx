/*
 * «Mi plan» loads the coach's plans from the server; the linked account can change while that answer is on its way. The late
 * answer belongs to the previous account: it must neither fix the new account's macros, nor be stored as theirs, nor be shown.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { addDays, todayKey } from '../../lib/dates';
import { MACRO_PLAN_KV } from '../../lib/personalizedMacros';
import { useApp } from '../../store/app';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

let mockFocus = 0;
let mockAccount: { appUserId: string } | null = { appUserId: 'cf_A' };
let mockAnswer: Promise<{ plans: unknown[] }> = Promise.resolve({ plans: [] });
let mockServices: unknown[] = [];
const mockKvSet = jest.fn(async (..._a: unknown[]) => undefined);

jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Stack: { Screen: () => null }, router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn, mockFocus]) };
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

/** Opens «Mi plan» as account A with its plan still on its way, runs `meanwhile`, and then lets the answer arrive. */
const openAsA = async (meanwhile: () => void) => {
  const today = todayKey();
  mockAccount = { appUserId: 'cf_A' };
  mockServices = [{ id: 'svc-1', product: 'plan_8', state: 'active', startDate: addDays(today, -8), endDate: addDays(today, 47), pausedAt: null, pausesUsed: 0 }];
  let arrive!: (v: { plans: unknown[] }) => void;
  mockAnswer = new Promise((resolve) => { arrive = resolve; });
  await act(async () => { r = create(<MyPlanScreen />); });
  await flush();
  meanwhile();
  await act(async () => arrive({ plans: [planOfA] }));
  await flush();
  await flush();
};
const stored = () => mockKvSet.mock.calls.filter(([key]) => key === MACRO_PLAN_KV).map(([, value]) => value);
const texts = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join('')).join('|');

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockKvSet.mockClear();
  setPreviewPlan.mockClear();
  useApp.setState({ macroOverlay: null, setPreviewPlan });
});
afterEach(() => act(() => r.unmount()));

describe('«Mi plan»: the account changes while its plans are loading', () => {
  it('control: the same account gets its macros fixed and stored as its own', async () => {
    await openAsA(() => undefined);
    expect(setPreviewPlan).toHaveBeenCalledWith(expect.objectContaining({ id: 'svc-1', macros }));
    expect(stored()).toEqual([expect.objectContaining({ owner: 'cf_A' })]);
    expect(texts()).toContain('Plan de Ana');
  });

  it.each([['switch to another account', { appUserId: 'cf_B' }], ['unlink', null]])('%s: the late plan is not applied, stored or shown', async (_n, next) => {
    await openAsA(() => { mockAccount = next; });
    expect(setPreviewPlan).not.toHaveBeenCalled();
    expect(stored()).toEqual([]);
    expect(texts()).not.toContain('Plan de Ana');
  });
});

describe('«Mi plan»: the previous account\'s plans are not shown while the new account loads', () => {
  it('A is open and ready; the account becomes B and the screen is focused again: A\'s plan disappears right away', async () => {
    await openAsA(() => undefined);
    expect(texts()).toContain('Plan de Ana');
    mockAccount = { appUserId: 'cf_B' };
    let arrive!: (v: { plans: unknown[] }) => void;
    mockAnswer = new Promise((resolve) => { arrive = resolve; });
    mockFocus += 1;
    await act(async () => { r.update(<MyPlanScreen />); });
    await flush();
    expect(texts()).not.toContain('Plan de Ana');
    await act(async () => arrive({ plans: [] }));
    await flush();
    expect(texts()).not.toContain('Plan de Ana');
  });
});
