import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { INTAKE_DRAFT_KV } from '../../lib/intakeDraft';
import IntakeScreen from '../../app/intake';

// A failed read of the plan or of the saved draft must end in the error note with «Reintentar», never in «not found» or a blank,
// and it must never let the next edit write over the draft that is still saved.
jest.setTimeout(30000);

const mockStore = new Map<string, unknown>();
let mockGetFails = false;
let mockServiceFails = false;
const mockSend = jest.fn();
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, Stack: { Screen: () => null }, useLocalSearchParams: () => ({ serviceId: 'svc1' }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansStore: true, plansPreview: true } }));
jest.mock('../../db/planRepo', () => ({
  getService: async () => {
    if (mockServiceFails) throw new Error('db');
    return { id: 'svc1', state: 'form_pending' };
  },
}));
jest.mock('../../db/repo', () => ({
  kvGet: async (k: string) => {
    if (mockGetFails) throw new Error('storage unreadable');
    return mockStore.get(k) ?? null;
  },
  kvSet: async (k: string, v: unknown) => {
    mockStore.set(k, JSON.parse(JSON.stringify(v)));
  },
  kvDelete: async (k: string) => void mockStore.delete(k),
}));
// The screen's draft store is the phone's secure storage (src/lib/intakeDraftSecure.ts, tested on its own); here it runs over the
// in-memory kv mock above, so the cases can seed and inspect the draft and make its reads or writes fail.
jest.mock('../../lib/intakeDraftSecure', () => {
  const repo = jest.requireMock<typeof import('../../db/repo')>('../../db/repo');
  return { intakeDraftStore: { get: repo.kvGet, set: repo.kvSet, remove: repo.kvDelete } };
});
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'u1' }) }));
jest.mock('../../lib/chatDeps', () => ({ chatDeps: {} }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined }));
jest.mock('../../lib/intakeSend', () => ({ sendIntake: (...a: unknown[]) => mockSend(...a) }));

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
let r: ReactTestRenderer;
const mount = async () => {
  await act(async () => {
    r = create(<IntakeScreen />);
  });
  await flush();
};
const textOf = () => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
const retry = () => r.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === 'Reintentar').length > 0);

beforeAll(() => i18n.changeLanguage('es'));
afterEach(() => {
  act(() => r.unmount());
  mockStore.clear();
  mockGetFails = false;
  mockServiceFails = false;
});
afterAll(() => i18n.changeLanguage('es'));

const DRAFT = { v: 1, serviceId: 'svc1', step: 1, answers: { objetivo: 'Ganar músculo' } };

describe('intake: a failed read', () => {
  it('of the plan shows the note with «Reintentar» (not «not found»), and the retry opens the form', async () => {
    mockServiceFails = true;
    await mount();
    expect(textOf()).toContain(i18n.t('common.loadError'));
    expect(textOf()).not.toContain(i18n.t('intake.notFound'));
    expect(textOf().join(' ')).not.toMatch(/Pregunta \d de 8/);
    mockServiceFails = false;
    await act(async () => retry().props.onPress());
    await flush();
    expect(textOf()).not.toContain(i18n.t('common.loadError'));
    expect(textOf()).toContain('Pregunta 1 de 8');
  });

  it('of the saved draft shows the note and keeps the draft untouched; the retry brings the answers back', async () => {
    mockStore.set(INTAKE_DRAFT_KV, DRAFT);
    mockGetFails = true;
    await mount();
    expect(textOf()).toContain(i18n.t('common.loadError'));
    expect(textOf()).not.toContain('Pregunta 1 de 8');
    // Nothing was written over the saved draft while it could not be read.
    expect(mockStore.get(INTAKE_DRAFT_KV)).toEqual(DRAFT);
    mockGetFails = false;
    await act(async () => retry().props.onPress());
    await flush();
    expect(textOf()).not.toContain(i18n.t('common.loadError'));
    expect(textOf()).toContain('Pregunta 2 de 8');
    expect(mockStore.get(INTAKE_DRAFT_KV)).toMatchObject({ answers: { objetivo: 'Ganar músculo' } });
  });
});
