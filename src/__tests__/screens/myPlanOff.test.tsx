/*
 * QA encargo 45 (P3): with the chat off (FEATURES.chat false, as in the `qa` profile) «Mi plan» was blank. It shows a short
 * notice instead, asks nothing of the server and shows no plan data.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

const mockLinked = jest.fn(async () => ({ appUserId: 'cf_owner' }));
const mockPlans = jest.fn(async () => ({ plans: [] }));
const mockSession = jest.fn(async () => ({}));
const mockServices = jest.fn(async () => []);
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
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: false, plansStore: true } }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: () => mockLinked() }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: () => mockServices() }));
jest.mock('../../lib/api', () => ({
  ApiError: class extends Error {},
  chatFile: jest.fn(),
  chatInfo: jest.fn(),
  chatList: jest.fn(),
  chatRead: jest.fn(),
  chatRegisterKey: jest.fn(),
  chatSend: jest.fn(),
  chatPlans: () => mockPlans(),
  plansActivate: jest.fn(),
  plansPause: jest.fn(),
  plansResume: jest.fn(),
}));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => ({ planSession: () => mockSession(), openCoachPlans: () => [] }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: () => mockSync(), storeServiceAnswer: jest.fn() }));
jest.mock('../../lib/personalRoutineUi', () => ({ personalRoutineOwnerSource: { current: async () => 'cf_owner' } }));
jest.mock('../../lib/planRoutineImport', () => ({ importPlanRoutines: jest.fn(), planVersionImported: async () => false }));

const flush = () => act(async () => { await new Promise((res) => setTimeout(res, 0)); });
let r: ReactTestRenderer;
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));

afterEach(() => {
  act(() => r.unmount());
  jest.clearAllMocks();
});

describe('«Mi plan» with the chat off (QA encargo 45)', () => {
  it.each(['es', 'en'])('shows a short notice in %s, not a blank screen, and asks nothing of the server', async (lng) => {
    await i18n.changeLanguage(lng);
    await act(async () => {
      r = create(<MyPlanScreen />);
    });
    await flush();
    const texts = textOf();
    expect(texts).toContain(i18n.t('myPlan.title'));
    expect(texts).toContain(i18n.t('myPlan.offTitle'));
    expect(texts).toContain(i18n.t('myPlan.offText'));
    // No plan data and no plan controls (a press would mean a plan card or a button).
    // Only the page's own «‹ Atrás» and brand (to Inicio) of the editorial back bar answer a press.
    const navigation = [i18n.t('common.back'), i18n.t('common.home')];
    expect(r.root.findAll((n) => typeof n.props.onPress === 'function' && !navigation.includes(n.props.accessibilityLabel))).toHaveLength(0);
    for (const call of [mockLinked, mockPlans, mockSession, mockServices, mockSync]) expect(call).not.toHaveBeenCalled();
  });
});
