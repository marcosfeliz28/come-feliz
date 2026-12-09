import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CheckInScreen from '../../app/checkin';
import { FEATURES } from '../../config';
import { countCheckInLoggedDays, latestWeight } from '../../db/repo';
import { parseCheckIn } from '../checkin';

jest.mock('../../config', () => ({ FEATURES: { chat: false }, BRAND: { coachName: 'QA' } }));
jest.mock('../../db/repo', () => ({ countCheckInLoggedDays: jest.fn(), latestWeight: jest.fn() }));
jest.mock('../../store/app', () => ({ useApp: () => 'metric' }));
jest.mock('../../lib/chatDeps', () => ({ checkInChatDeps: () => ({}) }));
const mockSendChatText = jest.fn();
const mockStartChat = jest.fn(async () => ({}));
jest.mock('../../lib/chatClient', () => ({ startChat: () => mockStartChat(), sendChatText: (...args: unknown[]) => mockSendChatText(...args) }));
// The check-in draft (L2-04) has its own tests (CheckInDraft.screen.test.tsx): here its photos keep their address and the
// draft store is a fresh in-memory one per test.
jest.mock('../../lib/checkinDraftPhotos', () => ({ keepDraftPhoto: (p: unknown) => p, existingDraftPhotos: (p: unknown) => p, clearDraftPhotos: () => undefined }));
jest.mock('../../lib/checkinDraft', () => {
  const mockDraft = new Map<string, unknown>();
  return {
    ...jest.requireActual('../../lib/checkinDraft'),
    checkInDraftStore: { get: async (k: string) => mockDraft.get(k) ?? null, set: async (k: string, v: unknown) => void mockDraft.set(k, v), remove: async (k: string) => void mockDraft.delete(k) },
    mockDraft,
  };
});
beforeEach(() => (jest.requireMock('../../lib/checkinDraft') as { mockDraft: Map<string, unknown> }).mockDraft.clear());
let mockEpoch = 0;
let mockSwitching = false;
const mockAccountListeners = new Set<(phase: 'begin' | 'end') => void>();
const mockBegin = () => {
  mockEpoch += 1;
  mockSwitching = true;
  for (const fn of mockAccountListeners) fn('begin');
};
const mockEnd = () => {
  mockSwitching = false;
  for (const fn of mockAccountListeners) fn('end');
};
let mockOwner = 'fixture-A';
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => mockEpoch,
  isAccountTransitioning: () => mockSwitching,
  subscribeAccountTransition: (fn: (phase: 'begin' | 'end') => void) => {
    mockAccountListeners.add(fn);
    return () => { mockAccountListeners.delete(fn); };
  },
  getLinkedAccount: async () => ({ appUserId: mockOwner }),
}));
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockHistory = false;
let mockFrom: string | string[] | undefined;
// L3-41: the recent-apps protection follows focus (tested in secureScreen.test.ts); not part of this screen's logic.
jest.mock('../secureScreen', () => ({ useSecureScreen: () => undefined }));
// The editorial shell reduced to its «‹ Atrás» (the page's onBack), the title and the content.
jest.mock('../../components/edSubScreen', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Pressable, Text, View } = jest.requireActual<typeof import('react-native')>('react-native');
  const EdSubScreen = ({ title, onBack, children }: { title?: string; onBack?: () => void; children?: import('react').ReactNode }) =>
    createElement(View, null,
      onBack ? createElement(Pressable as unknown as string, { title: 'common.back', accessibilityLabel: 'common.back', onPress: onBack }) : null,
      title ? createElement(Text, null, title) : null,
      children);
  return { EdSubScreen, EdPanel: View, EdSubLoading: () => null };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  router: { canGoBack: () => mockHistory, back: () => mockBack(), replace: (href: unknown) => mockReplace(href) },
  useLocalSearchParams: () => ({from: mockFrom}),
}));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
jest.mock('../../lib/dates', () => ({
  ...jest.requireActual('../../lib/dates'),
  todayKey: () => '2026-12-04',
}));

let screen: ReactTestRenderer;
afterEach(async () => {
  await act(async () => screen?.unmount());
  jest.clearAllMocks();
  mockHistory = false;
  mockFrom = undefined;
  mockSwitching = false;
  mockOwner = 'fixture-A';
  Object.assign(FEATURES, { chat: false });
});

const texts = () => screen.root.findAll((node) => typeof node.props.text === 'string' || typeof node.props.title === 'string')
  .map((node) => String(node.props.text ?? node.props.title));

it('without Chat in the build the form still renders (never a blank screen) and «Enviar» explains, sending nothing', async () => {
  jest.mocked(latestWeight).mockResolvedValue(null);
  jest.mocked(countCheckInLoggedDays).mockResolvedValue(2);
  mockFrom = 'coach';
  await act(async () => { screen = create(<CheckInScreen />); });
  expect(screen.toJSON()).not.toBeNull();
  // The approved form: feeling 1–5, optional weight, compact questions and who receives it.
  expect(screen.root.findAll((node) => Array.isArray(node.props.options) && node.props.options.length === 5)).not.toHaveLength(0);
  expect(screen.root.findAllByProps({ label: 'checkin.question' }).length).toBeGreaterThan(0);
  expect(texts()).toContain('checkin.recipient');
  expect(JSON.stringify(screen.toJSON())).toContain('checkin.noWeight');
  await press('checkin.send');
  await press('checkin.send');
  expect(mockStartChat).not.toHaveBeenCalled();
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(texts()).toContain('checkin.unavailable');
  await press('common.back');
  expect(mockReplace).toHaveBeenCalledWith('/coach');
});

it('requests the seven-day diary count and still reads weight when Chat is enabled', async () => {
  Object.assign(FEATURES, { chat: true });
  jest.mocked(latestWeight).mockResolvedValue(null);
  jest.mocked(countCheckInLoggedDays).mockResolvedValue(3);
  await act(async () => { screen = create(<CheckInScreen />); });
  expect(countCheckInLoggedDays).toHaveBeenCalledWith('2026-12-04');
  expect(latestWeight).toHaveBeenCalledTimes(1);
}, 30000);
const press = async (title: string) => {
  const node = screen.root.findAllByProps({title}).find((item) => typeof item.props.onPress === 'function');
  if (!node) throw Error('Button not found: ' + title);
  await act(async () => { node.props.onPress(); });
};

it('confirms without sending immediately and returns to Chat after success without history', async () => {
  Object.assign(FEATURES, { chat: true });
  mockFrom = 'chat';
  await act(async () => { screen = create(<CheckInScreen />); });
  await press('checkin.send');
  expect(mockSendChatText).not.toHaveBeenCalled();
  await press('common.cancel');
  expect(mockSendChatText).not.toHaveBeenCalled();
  await press('checkin.send');
  await press('checkin.send');
  expect(mockSendChatText).toHaveBeenCalledTimes(1);
  await press('common.back');
  expect(mockReplace).toHaveBeenCalledWith('/chat');
});

it('uses real back history before consulting a potentially duplicated origin parameter', async () => {
  Object.assign(FEATURES, { chat: true });
  mockHistory = true;
  mockFrom = ['chat', 'coach'];
  await act(async () => { screen = create(<CheckInScreen />); });
  await press('common.back');
  expect(mockBack).toHaveBeenCalledTimes(1);
  expect(mockReplace).not.toHaveBeenCalled();
});

it.each([false, true])('comparte el peso solo con la casilla activada (%s)', async (includeWeight) => {
  Object.assign(FEATURES, { chat: true });
  mockFrom = 'coach';
  jest.mocked(latestWeight).mockResolvedValue({ kg: 82.5, date: '2026-12-04' } as Awaited<ReturnType<typeof latestWeight>>);
  jest.mocked(countCheckInLoggedDays).mockResolvedValue(3);
  await act(async () => { screen = create(<CheckInScreen />); });
  // One switch row (QA 52): named on the row; the native Switch inside carries the value.
  const row = screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.shareWeight')[0];
  const toggle = row?.findAll((n) => typeof n.props.onValueChange === 'function')[0];
  expect(toggle?.props.value).toBe(false);
  if (includeWeight) await act(async () => toggle!.props.onValueChange(true));
  await press('checkin.send');
  expect(mockSendChatText).not.toHaveBeenCalled();
  await press('checkin.send');
  expect(mockSendChatText).toHaveBeenCalledTimes(1);
  const payload = parseCheckIn(mockSendChatText.mock.calls[0][2]);
  expect(payload).toEqual({ v: 1, week: '2026-11-30', feeling: 3, daysLogged: 3,
    ...(includeWeight ? { weightKg: 82.5 } : {}) });
  await press('common.back');
  expect(mockReplace).toHaveBeenCalledWith('/coach');
});

it('reinicia el formulario y cancela un envio sin despacho al cambiar de perfil', async () => {
  Object.assign(FEATURES, { chat: true });
  const unblocked = {} as Awaited<ReturnType<typeof mockStartChat>>;
  let complete!: (session: typeof unblocked) => void;
  mockStartChat.mockImplementationOnce(() => new Promise((done) => { complete = done; }));
  await act(async () => { screen = create(<CheckInScreen />); });
  const input = () => screen.root.findAllByProps({ label: 'checkin.question' })
    .find((node) => typeof node.props.onChangeText === 'function');
  await act(async () => input()!.props.onChangeText('Borrador ficticio A'));
  await press('checkin.send');
  await press('checkin.send');
  expect(mockStartChat).toHaveBeenCalledTimes(1);
  await act(async () => mockBegin());
  // While switching: an explanatory state with no owner's data, never a blank screen.
  expect(screen.toJSON()).not.toBeNull();
  expect(texts()).toContain('checkin.switching');
  expect(input()).toBeUndefined();
  mockOwner = 'fixture-B';
  await act(async () => mockEnd());
  await act(async () => complete(unblocked));
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(input()?.props.value).toBe('');
});
