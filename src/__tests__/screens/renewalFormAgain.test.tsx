/*
 * The Coach tab with a renewal whose earlier form was deleted (server: back to «form_pending», `renewal: true` saved by the
 * sync as planRenewal:<id>): the card asks for the form again, says why, and «Llenar formulario» opens that renewal's form.
 * A renewal still reusing the earlier form shows «llega a más tardar el …» from the date the sync saved.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CoachScreen from '../../app/(tabs)/coach';
import i18n from '../../i18n';
import { useApp } from '../../store/app';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
const mockPush = jest.fn();
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../config', () => {
  const real = jest.requireActual('../../config');
  return { ...real, FEATURES: { ...real.FEATURES, plansPreview: true, plansStore: true, codeRedemption: false } };
});
let mockState = 'form_pending';
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({ kvGet: async (k: string) => mockKv.get(k) ?? null, kvSet: async () => undefined, kvDelete: async () => undefined }));
jest.mock('../../db/planRepo', () => ({
  listBoughtServices: async () => [
    { id: 'svc_renewal_1234', product: 'plan_8', state: mockState, template: null, startDate: null, example: false, createdAt: 1, updatedAt: 1, endDate: null, epoch: 0, validUntil: null, serverTime: 1, round: 1, pausedAt: null },
  ],
  getExampleService: async () => null,
}));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'u1' }) }));

let r: ReactTestRenderer;
const texts = () => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string).join(' | ');
async function mount() {
  await act(async () => {
    r = create(<CoachScreen />);
  });
  await act(async () => {
    await new Promise((res) => setTimeout(res, 0));
  });
}

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockKv.clear();
  mockPush.mockReset();
  useApp.setState({ ready: true } as never);
});
afterEach(() => act(() => r.unmount()));

it('a renewal asked for its form again says why and opens its form', async () => {
  mockState = 'form_pending';
  mockKv.set('planRenewal:svc_renewal_1234', true);
  await mount();
  const text = texts();
  expect(text).toContain(i18n.t('planStatus.formPending.renewalAgain'));
  expect(text).not.toMatch(/sin formulario/i);
  const fill = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => m.props.children === i18n.t('planStatus.formPending.action')).length > 0)[0];
  act(() => fill.props.onPress());
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/intake', params: { serviceId: 'svc_renewal_1234' } });
});

it('a first plan waiting for its form does not say it is a renewal', async () => {
  mockState = 'form_pending';
  await mount();
  expect(texts()).toContain(i18n.t('planStatus.formPending.title'));
  expect(texts()).not.toContain(i18n.t('planStatus.formPending.renewalAgain'));
});

it('a renewal reusing the earlier form shows the delivery date the sync saved', async () => {
  mockState = 'in_review';
  mockKv.set('planRenewal:svc_renewal_1234', true);
  mockKv.set('planDueBy:svc_renewal_1234', '2026-12-10');
  await mount();
  expect(texts()).toMatch(/Llega a más tardar el .*10/);
});

it('DM-03: a renewal whose last form is more than 6 months old asks for a new one and says why (not «se borraron»)', async () => {
  mockState = 'form_pending';
  mockKv.set('planRenewal:svc_renewal_1234', true);
  mockKv.set('planFormTooOld:svc_renewal_1234', true);
  await mount();
  const text = texts();
  expect(text).toContain(i18n.t('planStatus.formPending.formTooOld'));
  expect(i18n.t('planStatus.formPending.formTooOld')).toContain('más de 6 meses');
  expect(text).not.toContain(i18n.t('planStatus.formPending.renewalAgain'));
  expect(text).toContain(i18n.t('planStatus.formPending.action'));
});
