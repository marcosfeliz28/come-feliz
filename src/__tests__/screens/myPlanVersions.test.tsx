/*
 * «Mi plan» with a new version of the plan (audit point 48): the latest version shows its number and Marcos's note
 * «Qué cambió»; the earlier versions are listed on demand and open read only (no «Anotar», no «Agregar a Mis rutinas»).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import MyPlanScreen from '../../app/my-plan';

jest.setTimeout(30000);

const plan = (version?: number, changes?: string) => ({
  v: 2,
  kind: 'full',
  title: 'Plan de 4 semanas',
  ...(version ? { version } : {}),
  ...(changes ? { changes } : {}),
  days: [{ label: version ? 'Día 1 nuevo' : 'Día 1 viejo', exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', exercise: 'squat' }] }],
});
const mockVersions = jest.fn(async (_id: string) => ({ versions: [{ version: 2, createdAt: Date.UTC(2026, 10, 2) }, { version: 1, createdAt: Date.UTC(2026, 9, 5) }] }));
const mockVersion = jest.fn(async (_id: string, version: number) => ({ version, box: { v: version }, createdAt: Date.UTC(2026, 9, 5) }));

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
  chatPlans: async () => ({ plans: [{ id: 'svcplan_svc-1', box: {}, updatedAt: 2, version: 2 }] }),
  chatPlanVersions: (id: string) => mockVersions(id),
  chatPlanVersion: (id: string, v: number) => mockVersion(id, v),
  plansActivate: jest.fn(),
  plansPause: jest.fn(),
  plansResume: jest.fn(),
}));
jest.mock('../../lib/chatKeys', () => ({ chatKeys: jest.fn(), chatRandom: jest.fn(), coachKeyPin: {} }));
jest.mock('../../lib/chatClient', () => {
  const actual = jest.requireActual('../../lib/chatClient');
  return {
    planSession: async () => ({}),
    openCoachPlans: (list: { id: string; updatedAt: number; version: number }[]) => list.map((p) => ({ id: p.id, updatedAt: p.updatedAt, version: p.version, ok: true, plan: plan(2, 'Cambié la cena del martes.') })),
    openPlanVersion: (id: string, v: { version: number; createdAt: number }) => ({ id, updatedAt: v.createdAt, version: v.version, ok: true, plan: plan() }),
    planChanges: actual.planChanges,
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
const press = async (title: string) => {
  const target = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && [m.props.children].flat().join('').startsWith(title)).length > 0);
  await act(async () => target.props.onPress());
  await flush();
};
const count = (text: string) => textOf().filter((t) => t === text).length;

beforeAll(() => i18n.changeLanguage('es'));
afterEach(() => act(() => r.unmount()));

describe('«Mi plan»: new versions of the plan (point 48)', () => {
  it('shows the latest version with «Qué cambió», and an earlier one read only', async () => {
    await mount();
    expect(textOf()).toEqual(expect.arrayContaining(['Versión 2', 'Qué cambió', 'Cambié la cena del martes.', 'Día 1 nuevo', 'Agregar a Mis rutinas']));
    expect(count('Anotar peso y repeticiones')).toBe(1);

    await press('Ver versiones anteriores');
    expect(mockVersions).toHaveBeenCalledWith('svcplan_svc-1');
    // Only the earlier ones are listed: version 2 is the one on screen.
    const items = textOf().filter((t) => t.startsWith('Versión 1 · ') || t.startsWith('Versión 2 · '));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatch(/^Versión 1 · /);

    await press('Versión 1 · ');
    expect(mockVersion).toHaveBeenCalledWith('svcplan_svc-1', 1);
    expect(textOf()).toEqual(expect.arrayContaining(['Versión 1: Plan de 4 semanas', 'Día 1 viejo']));
    expect(textOf().some((t) => t.startsWith('Versión 1 del ') && t.includes('solo para consultar'))).toBe(true);
    // Read only: still a single «Anotar» (the latest version's) and a single «Agregar a Mis rutinas».
    expect(count('Anotar peso y repeticiones')).toBe(1);
    expect(count('Agregar a Mis rutinas')).toBe(1);

    await press('Cerrar esta versión');
    expect(textOf()).not.toContain('Día 1 viejo');
  });
});
