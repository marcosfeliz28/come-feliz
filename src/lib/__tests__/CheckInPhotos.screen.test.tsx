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
// eslint-disable-next-line @typescript-eslint/no-require-imports
const features = () => (require('../../config') as { FEATURES: { chat: boolean } }).FEATURES;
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
jest.mock('expo-router', () => ({ Stack: { Screen: () => null }, router: { canGoBack: () => false, back: jest.fn(), replace: jest.fn() }, useLocalSearchParams: () => ({}) }));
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
let screen: ReactTestRenderer;
afterEach(async () => {
  await act(async () => screen?.unmount());
  jest.clearAllMocks();
  features().chat = true;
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
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  expect(mockUpload).toHaveBeenCalledTimes(1);
  expect(mockUpload.mock.invocationCallOrder[0]!).toBeLessThan(mockSendChatText.mock.invocationCallOrder[0]!);
  // The text names exactly the photo that was uploaded (same id, the size of the prepared JPEG).
  const sent = parseCheckIn(sentText());
  expect(sent).toMatchObject({ waistCm: 82.5, photos: [{ id: mockUpload.mock.calls[0]![3], size: 4, parts: 1 }] });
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
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(JSON.stringify(screen.toJSON())).toContain('checkin.photos.error');
});

it('in a build without the chat the photos are kept on the phone and the send switch is not offered', async () => {
  features().chat = false;
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  expect(screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send').length > 0).toBe(false);
  await press('checkin.send');
  await press('checkin.send');
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(mockAddLocal).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(screen.toJSON())).toContain('checkin.photos.savedLocal');
});

it('answers too long for one message: nothing is uploaded or sent, and the screen says so', async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  const long = '"'.repeat(500);
  await type('checkin.hardest', long);
  await type('checkin.proud', long);
  await type('checkin.question', long);
  await press('checkin.send');
  await press('checkin.send');
  expect(mockUpload).not.toHaveBeenCalled();
  expect(mockSendChatText).not.toHaveBeenCalled();
  expect(JSON.stringify(screen.toJSON())).toContain('checkin.tooLong');
});

it('L3-11: an optional angle per photo travels with its reference and in the readable text; untagged photos send as before', async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  const chip = () => screen.root.findAllByProps({ label: 'checkin.photos.angle.side' }).find((n) => typeof n.props.onPress === 'function')!;
  await act(async () => chip().props.onPress());
  expect(chip().props.selected).toBe(true);
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  const sent = parseCheckIn(sentText());
  expect(sent?.photos?.[0]).toMatchObject({ angle: 'side' });
  expect(sentText()).toContain('checkin.msgPhotos:1 (checkin.photos.angle.side)');
});

it('L3-11: tapping the chosen angle again clears it (never required)', async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await press('checkin.photos.library');
  const chip = () => screen.root.findAllByProps({ label: 'checkin.photos.angle.front' }).find((n) => typeof n.props.onPress === 'function')!;
  await act(async () => chip().props.onPress());
  await act(async () => chip().props.onPress());
  expect(chip().props.selected).toBe(false);
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  await press('checkin.send');
  await press('checkin.send');
  expect(parseCheckIn(sentText())?.photos?.[0]).not.toHaveProperty('angle');
});
