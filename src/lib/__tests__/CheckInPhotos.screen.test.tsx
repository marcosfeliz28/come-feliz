/*
 * «Enviar chequeo» with photos and measurements (audit point 60): photos go only when the client turns «Enviar las
 * fotos» on, sealed and uploaded before the text that names them; with it off they stay on the phone (progress photos)
 * and nothing about them is sent. A photo that fails stops the check-in.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Switch } from 'react-native';

import CheckInScreen from '../../app/checkin';
import { parseCheckIn } from '../checkin';

jest.mock('../../config', () => ({ FEATURES: { chat: true }, BRAND: { coachName: 'QA' } }));
jest.mock('../../db/repo', () => ({ countCheckInLoggedDays: jest.fn(async () => 2), latestWeight: jest.fn(async () => null), kvGet: jest.fn(async () => null), kvSet: jest.fn() }));
jest.mock('../../store/app', () => ({ useApp: Object.assign((pick: (s: unknown) => unknown) => pick({ profile: { units: 'metric' }, reminders: { quiet: { enabled: false, start: 0, end: 0 } } }), { getState: () => ({ reminders: {} }) }) }));
jest.mock('../../lib/chatDeps', () => ({ checkInChatDeps: () => ({}) }));
jest.mock('../../components/CheckInReminderCard', () => ({ CheckInReminderCard: () => null }));
const mockSendChatText = jest.fn(async (..._a: unknown[]) => undefined);
jest.mock('../../lib/chatClient', () => ({ startChat: async () => ({ me: {}, coachKey: 'k' }), sendChatText: (...a: unknown[]) => mockSendChatText(...a) }));
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => ({ appUserId: 'fixture-A' }),
}));
jest.mock('expo-router', () => ({ router: { canGoBack: () => false, back: jest.fn(), replace: jest.fn() }, useLocalSearchParams: () => ({}) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string, o?: { count?: number }) => (o?.count !== undefined ? `${key}:${o.count}` : key) }) }));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
jest.mock('../../lib/dates', () => ({ ...jest.requireActual('../../lib/dates'), todayKey: () => '2026-12-04' }));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: async () => ({ canceled: false, assets: [{ uri: 'file:///progreso.jpg', width: 3000, height: 4000 }] }),
  requestCameraPermissionsAsync: async () => ({ granted: false }),
  launchCameraAsync: jest.fn(),
}));
jest.mock('../../lib/checkinPhotoPrep', () => ({ prepareCheckInPhoto: async () => new Uint8Array([0xff, 0xd8, 0xff, 1]) }));
const ref = { id: 'photo_id_000000000001', size: 4, parts: 1, sha256: 'a'.repeat(64) };
const mockUpload = jest.fn(async (..._a: unknown[]) => ref);
jest.mock('../../lib/checkinPhotos', () => ({ ...jest.requireActual('../../lib/checkinPhotos'), uploadCheckInPhoto: (...a: unknown[]) => mockUpload(...a) }));
const mockAddLocal = jest.fn(async (..._a: unknown[]) => undefined);
jest.mock('../../lib/progressPhotos', () => ({ addProgressPhoto: (...a: unknown[]) => mockAddLocal(...a) }));
jest.mock('../../lib/notifications', () => ({ applyReminders: async () => undefined, reminderTexts: () => ({}) }));
jest.mock('../../lib/checkinReminderSource', () => ({ markCheckinSent: async () => undefined }));

let screen: ReactTestRenderer;
afterEach(async () => {
  await act(async () => screen?.unmount());
  jest.clearAllMocks();
});

const press = async (title: string) => {
  const node = screen.root.findAllByProps({ title }).find((item) => typeof item.props.onPress === 'function');
  if (!node) throw Error('Button not found: ' + title);
  await act(async () => {
    await node.props.onPress();
  });
};
const type = async (label: string, value: string) => {
  const node = screen.root.findAllByProps({ label }).find((n) => typeof n.props.onChangeText === 'function')!;
  await act(async () => node.props.onChangeText(value));
};
const sentText = () => String(mockSendChatText.mock.calls[0]?.[2]);

it('with «Enviar las fotos» on: uploaded sealed first, then the text names them with the measurements', async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  await type('checkin.measure.waist', '82,5');
  await act(async () => screen.root.findAllByType(Switch).find((s) => s.props.accessibilityLabel === 'checkin.photos.send')!.props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  expect(mockUpload).toHaveBeenCalledTimes(1);
  expect(mockUpload.mock.invocationCallOrder[0]!).toBeLessThan(mockSendChatText.mock.invocationCallOrder[0]!);
  expect(parseCheckIn(sentText())).toMatchObject({ waistCm: 82.5, photos: [ref] });
  expect(mockAddLocal).not.toHaveBeenCalled();
});

it('with it off: nothing about the photos is sent, and they stay in the phone\'s progress photos', async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  await press('checkin.send');
  await press('checkin.send');
  expect(mockUpload).not.toHaveBeenCalled();
  expect(parseCheckIn(sentText())).not.toHaveProperty('photos');
  expect(mockAddLocal).toHaveBeenCalledWith({ uri: 'file:///progreso.jpg', width: 3000, height: 4000 }, '2026-12-04');
});

it('a photo that fails stops the check-in: nothing is sent', async () => {
  mockUpload.mockRejectedValueOnce(new Error('network'));
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  await act(async () => screen.root.findAllByType(Switch).find((s) => s.props.accessibilityLabel === 'checkin.photos.send')!.props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(JSON.stringify(screen.toJSON())).toContain('checkin.photos.error');
});
