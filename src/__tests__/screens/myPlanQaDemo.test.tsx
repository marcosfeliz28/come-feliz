/*
 * «qa-compras» QA build (docs/QA-COMPRAS-PERFIL.md): with EXPO_PUBLIC_QA_DEMO_PLAN=1 and the offline profile, «Mi plan» shows a
 * local demo plan marked DEMO with no chat, no account, no server; the reto reminders and «Repetir el reto» stay available
 * (plansPreview). Without the flag nothing of it exists.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';

jest.setTimeout(30000);

const QA_COMPRAS_ENV: Record<string, string> = {
  APP_VARIANT: 'qa',
  EXPO_PUBLIC_API_URL: '',
  EXPO_PUBLIC_REVENUECAT_IOS_KEY: '',
  EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: '',
  EXPO_PUBLIC_PREVIEW_CONTENT: '1',
  EXPO_PUBLIC_PLANS_PREVIEW: '0',
  EXPO_PUBLIC_INCLUDE_REPDB: '0',
  EXPO_PUBLIC_QA_DEMO_PLAN: '1',
};
const ENV_KEYS = ['EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_REVENUECAT_IOS_KEY', 'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY', 'EXPO_PUBLIC_PREVIEW_CONTENT', 'EXPO_PUBLIC_PLANS_PREVIEW', 'EXPO_PUBLIC_INCLUDE_REPDB', 'EXPO_PUBLIC_QA_DEMO_PLAN', 'EXPO_PUBLIC_CHAT_ENABLED'];

const mockBuild = { on: false };
const mockNet = { linked: jest.fn(), plans: jest.fn(), services: jest.fn() };
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Stack: { Screen: () => null }, router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useFocusEffect: (fn: () => void) => mockReact.useEffect(fn, [fn]) };
});
jest.mock('../../config', () => {
  const actual = jest.requireActual<typeof import('../../config')>('../../config');
  const demo = jest.requireActual<typeof import('../../lib/qaDemoPlan')>('../../lib/qaDemoPlan');
  // Live getters (set by hand: an object spread would read them once, when the factory runs).
  const features = { ...actual.FEATURES, plansPreview: true, plansStore: false, chat: false };
  Object.defineProperty(features, 'qaDemoPlan', { get: () => mockBuild.on, enumerable: true });
  const config = { ...actual, FEATURES: features };
  Object.defineProperty(config, 'QA_DEMO_PLAN', { get: () => (mockBuild.on ? demo : null), enumerable: true });
  return config;
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: () => mockNet.linked() }));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: () => mockNet.services() }));
jest.mock('../../lib/api', () => ({
  ApiError: class extends Error {},
  chatFile: jest.fn(), chatInfo: jest.fn(), chatList: jest.fn(), chatRead: jest.fn(), chatRegisterKey: jest.fn(), chatSend: jest.fn(),
  chatPlans: () => mockNet.plans(),
  plansActivate: jest.fn(), plansPause: jest.fn(), plansResume: jest.fn(),
}));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => ({ planSession: jest.fn(), openCoachPlans: () => [] }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(), storeServiceAnswer: jest.fn() }));
jest.mock('../../lib/personalRoutineUi', () => ({ personalRoutineOwnerSource: { current: async () => 'cf_owner' } }));
jest.mock('../../lib/planRoutineImport', () => ({ importPlanRoutines: jest.fn(), planVersionImported: async () => false }));
jest.mock('../../lib/notifications', () => ({
  applyReminders: jest.fn(async () => undefined),
  deviceTimeZone: () => 'America/Santo_Domingo',
  ensurePermission: async () => true,
  loadPlannedInfo: async () => null,
  notificationAccess: async () => 'granted',
  reminderTexts: () => ({}),
}));

let r: ReactTestRenderer;

/** The two screens with the build the config module says (mocked below; the config itself is checked in the last tests). */
function setBuild(on: boolean) {
  mockBuild.on = on;
}
async function mount(screen: 'my-plan' | 'reminders') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded after the build flag is set
  const Screen = (screen === 'my-plan' ? require('../../app/my-plan') : require('../../app/reminders')).default;
  await act(async () => { r = create(<Screen />); });
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
}
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));

/** What config.ts computes for a set of build variables (fresh module registry, config only, as macrosQaBuild does). */
function configWith(env: Record<string, string>): { qaDemoPlan: boolean; chat: boolean; plansStore: boolean; plansPreview: boolean; hasModule: boolean } {
  const previous = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  for (const k of ENV_KEYS) delete process.env[k];
  Object.assign(process.env, env);
  try {
    let out!: ReturnType<typeof configWith>;
    jest.isolateModules(() => {
      const c = jest.requireActual<typeof import('../../config')>('../../config');
      out = { qaDemoPlan: c.FEATURES.qaDemoPlan, chat: c.FEATURES.chat, plansStore: c.FEATURES.plansStore, plansPreview: c.FEATURES.plansPreview, hasModule: c.QA_DEMO_PLAN !== null };
    });
    return out;
  } finally {
    for (const k of ENV_KEYS) {
      if (previous[k] === undefined) delete process.env[k];
      else process.env[k] = previous[k];
    }
  }
}

beforeAll(() => i18n.changeLanguage('es'));
afterEach(() => {
  act(() => r?.unmount());
  jest.clearAllMocks();
});

describe('«qa-compras»: local demo plan', () => {
  it('with the flag, «Mi plan» shows the DEMO plan with no server, account or chat call', async () => {
    setBuild(true);
    await mount('my-plan');
    const text = textOf().join('\n');
    expect(text).toContain('DEMOSTRACIÓN');
    expect(text).toContain('Plan de demostración');
    expect(text).toContain('DEMO · Cliente Ejemplo (DEMO)');
    expect(text).toContain('Sin servidor, sin compra, sin cobro');
    expect(text).not.toContain(i18n.t('myPlan.offTitle'));
    for (const call of Object.values(mockNet)) expect(call).not.toHaveBeenCalled();
    // Read only: nothing but the editorial back bar answers a press.
    const navigation = [i18n.t('common.back'), i18n.t('common.home')];
    expect(r.root.findAll((n) => typeof n.props.onPress === 'function' && !navigation.includes(n.props.accessibilityLabel))).toHaveLength(0);
  });

  it('with the flag, the daily reto notices and «Repetir el reto» stay available', async () => {
    setBuild(true);
    await mount('reminders');
    expect(JSON.stringify(r.toJSON())).toContain('Mensajes diarios del reto');
    expect(i18n.t('plans.guide.repeat')).toBe('Repetir el reto');
    expect(configWith(QA_COMPRAS_ENV)).toMatchObject({ qaDemoPlan: true, plansPreview: true, plansStore: false, chat: false });
  });

  it('without the flag «Mi plan» keeps its notice and no demo plan exists', async () => {
    setBuild(false);
    await mount('my-plan');
    const text = textOf().join('\n');
    expect(text).toContain(i18n.t('myPlan.offTitle'));
    expect(text).not.toContain('DEMOSTRACIÓN');
    expect(text).not.toContain('Cliente Ejemplo');
  });

  it('the config enables it only with the whole offline profile', () => {
    expect(configWith(QA_COMPRAS_ENV)).toMatchObject({ qaDemoPlan: true, hasModule: true });
    for (const env of [
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_QA_DEMO_PLAN: '' },
      { EXPO_PUBLIC_QA_DEMO_PLAN: '1' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_API_URL: 'https://example.invalid' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_REVENUECAT_IOS_KEY: 'k' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: 'k' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_CHAT_ENABLED: '1' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_PLANS_PREVIEW: '1' },
      { ...QA_COMPRAS_ENV, EXPO_PUBLIC_INCLUDE_REPDB: '1' },
    ]) expect(configWith(env)).toMatchObject({ qaDemoPlan: false, hasModule: false });
  });

  it('the flag is set only in the qa-compras profile of eas.json and every other profile stays off', () => {
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    for (const [name, build] of Object.entries(eas.build)) {
      expect(build.env?.EXPO_PUBLIC_QA_DEMO_PLAN).toBe(name === 'qa-compras' ? '1' : undefined);
      expect(configWith(build.env ?? {}).qaDemoPlan).toBe(name === 'qa-compras');
    }
  });
});
