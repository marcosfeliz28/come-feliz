/*
 * L2-22: «Antes de cambiar de teléfono». Four steps (backup, progress photos, the plan's PDF, the account), each with where it
 * stands from what this phone really knows, and a button to the screen that does it. Nothing is said to be done that the app
 * cannot check.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import NewPhoneScreen from '../../app/new-phone';
import i18n from '../../i18n';
import { LAST_BACKUP_KV, newPhoneStatus } from '../../lib/newPhone';
import { bothThemes } from '../../testSupport/themeOutline';

const mockPush = jest.fn();
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: (...a: unknown[]) => mockPush(...a) },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({ kvGet: jest.fn(async (k: string) => mockKv.get(k) ?? null) }));
let mockPhotos: unknown[] | Error = [];
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(async () => { if (mockPhotos instanceof Error) throw mockPhotos; return mockPhotos; }) }));
let mockAccount: { appUserId: string; provider: 'apple' | 'google'; linkedAt: string } | null = null;
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn(async () => mockAccount) }));
let mockServices: { product: string; state: string }[] = [];
jest.mock('../../db/planRepo', () => ({ listBoughtServices: jest.fn(async () => mockServices) }));

let r: ReactTestRenderer;
const mount = async () => {
  await act(async () => {
    r = create(<NewPhoneScreen />);
  });
  await act(async () => undefined);
};
const line = (key: string) => {
  const node = r.root.findAll((n) => n.props.testID === `new-phone-${key}` && (n.type as unknown) === 'Text')[0]!;
  return [node.props.children].flat().join('');
};
const buttons = () => r.root.findAll((n) => typeof n.props.onPress === 'function' && typeof n.props.title === 'string').map((n) => n.props.title as string);

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  mockKv.clear();
  mockPhotos = [];
  mockAccount = null;
  mockServices = [];
  mockPush.mockClear();
});
afterEach(() => act(() => r?.unmount()));

describe('«Antes de cambiar de teléfono» (L2-22)', () => {
  it('nothing done yet: each step says so and offers where to do it; with nothing to save, it says that instead', async () => {
    await mount();
    expect(line('backup')).toBe(i18n.t('newPhone.backup.todo'));
    expect(line('photos')).toBe(i18n.t('newPhone.photos.none'));
    expect(line('plan')).toBe(i18n.t('newPhone.plan.none'));
    expect(line('account')).toBe(i18n.t('newPhone.account.todo'));
    expect(buttons()).toEqual([i18n.t('newPhone.backup.action'), i18n.t('newPhone.account.action')]);
    await act(async () => r.root.findAll((n) => n.props.title === i18n.t('newPhone.account.action') && typeof n.props.onPress === 'function')[0]!.props.onPress());
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('with a backup prepared, photos, a delivered plan and a linked account: the real state of each', async () => {
    mockKv.set(LAST_BACKUP_KV, '2026-12-07');
    mockPhotos = [{}, {}, {}];
    mockAccount = { appUserId: 'u1', provider: 'google', linkedAt: '' };
    mockServices = [{ product: 'plan_4', state: 'delivered' }];
    await mount();
    expect(line('backup')).toContain('lunes, 7 de diciembre');
    expect(line('photos')).toBe(i18n.t('newPhone.photos.todo', { count: 3 }));
    // The app cannot know whether the PDF was saved: it says what to do, never «done».
    expect(line('plan')).toBe(i18n.t('newPhone.plan.todo'));
    expect(line('account')).toBe(i18n.t('newPhone.account.done', { provider: 'Google' }));
    expect(buttons()).toEqual([i18n.t('newPhone.backup.action'), i18n.t('newPhone.photos.action'), i18n.t('newPhone.plan.action')]);
    await act(async () => r.root.findAll((n) => n.props.title === i18n.t('newPhone.plan.action') && typeof n.props.onPress === 'function')[0]!.props.onPress());
    expect(mockPush).toHaveBeenCalledWith('/my-plan');
  });
});

describe('newPhoneStatus', () => {
  it('a failed read leaves its step to do, never done', async () => {
    mockPhotos = new Error('files');
    mockAccount = { appUserId: 'u1', provider: 'apple', linkedAt: '' };
    (jest.requireMock('../../db/planRepo') as { listBoughtServices: jest.Mock }).listBoughtServices.mockRejectedValueOnce(new Error('db'));
    mockKv.set(LAST_BACKUP_KV, 'not a date');
    const s = await newPhoneStatus();
    expect(s.photos.state).toBe('todo');
    expect(s.plan.state).toBe('todo');
    expect(s.backup).toEqual({ state: 'todo', date: null });
  });

  it('a reto or a plan not delivered yet has no PDF to download', async () => {
    mockAccount = { appUserId: 'u1', provider: 'apple', linkedAt: '' };
    mockServices = [{ product: 'guide_cut', state: 'active' }, { product: 'plan_8', state: 'in_review' }];
    expect((await newPhoneStatus()).plan.state).toBe('none');
  });
});

it('light and dark show the same texts and buttons (editorial sub-screen, UI audit of 8 Dec 2026)', async () => {
  mockPhotos = [{}, {}];
  const { light, dark } = await bothThemes(() => <NewPhoneScreen />);
  expect(light.texts).toContain(i18n.t('newPhone.title'));
  expect(light.controls).toContain(`button:${i18n.t('newPhone.backup.action')}`);
  expect(dark).toEqual(light);
});
