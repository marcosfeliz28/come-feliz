import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CheckInScreen from '../../app/checkin';
import { FEATURES } from '../../config';
import { countCheckInLoggedDays, latestWeight } from '../../db/repo';
import { parseCheckIn } from '../checkin';

jest.mock('../../config', () => ({ FEATURES: { chat: false }, BRAND: { coachName: 'QA' } }));
jest.mock('../../db/repo', () => ({ countCheckInLoggedDays: jest.fn(), latestWeight: jest.fn() }));
jest.mock('../../store/app', () => ({ useApp: () => 'metric' }));
jest.mock('../../lib/chatDeps', () => ({ chatDeps: {} }));
const mockSendChatText = jest.fn();
jest.mock('../../lib/chatClient', () => ({ startChat: async () => ({}), sendChatText: (...args: unknown[]) => mockSendChatText(...args) }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({appUserId: 'fixture'}) }));
const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockHistory = false;
let mockFrom: string | string[] | undefined;
jest.mock('expo-router', () => ({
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
  Object.assign(FEATURES, { chat: false });
});

it('does not read the diary or weight when Chat is disabled', async () => {
  await act(async () => { screen = create(<CheckInScreen />); });
  expect(screen.toJSON()).toBeNull();
  expect(countCheckInLoggedDays).not.toHaveBeenCalled();
  expect(latestWeight).not.toHaveBeenCalled();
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
  const toggle = screen.root.findAllByProps({ accessibilityLabel: 'checkin.shareWeight' })
    .find((item) => typeof item.props.onValueChange === 'function');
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
