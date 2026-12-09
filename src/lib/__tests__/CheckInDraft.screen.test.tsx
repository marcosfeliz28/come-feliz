/*
 * L2-04: the weekly check-in keeps a draft. Closing the app half way (unmount, mount again) brings back the answers and
 * the photos chosen; the draft goes once the check-in is sent, and a second tap never sends it twice. A draft of another
 * owner or of an older week is ignored.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Switch } from 'react-native';

import CheckInScreen from '../../app/checkin';
import { CHECKIN_DRAFT_KV, loadCheckInDraft, saveCheckInDraft, type CheckInDraft } from '../checkinDraft';

jest.mock('../../config', () => ({ FEATURES: { chat: true }, BRAND: { coachName: 'QA' } }));
jest.mock('../../db/repo', () => ({ countCheckInLoggedDays: jest.fn(async () => 2), latestWeight: jest.fn(async () => null), kvGet: jest.fn(async () => null), kvSet: jest.fn(), kvDelete: jest.fn() }));
jest.mock('../../store/app', () => ({ useApp: Object.assign((pick: (s: unknown) => unknown) => pick({ profile: { units: 'metric' }, reminders: {} }), { getState: () => ({ reminders: {} }) }) }));
jest.mock('../../lib/chatDeps', () => ({ checkInChatDeps: () => ({}) }));
jest.mock('../../components/CheckInReminderCard', () => ({ CheckInReminderCard: () => null }));
let mockSendGate: Promise<void> = Promise.resolve();
const mockSendChatText = jest.fn(async (..._a: unknown[]) => mockSendGate);
jest.mock('../../lib/chatClient', () => ({ startChat: async () => ({ me: {}, coachKey: 'k' }), sendChatText: (...a: unknown[]) => mockSendChatText(...a) }));
let mockOwner = 'fixture-A';
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => ({ appUserId: mockOwner }),
  getActiveAppUserId: async () => mockOwner,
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
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
jest.mock('../../lib/dates', () => ({ ...jest.requireActual('../../lib/dates'), todayKey: () => '2026-12-04' }));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: async () => ({ canceled: false, assets: [{ uri: 'file:///picked.jpg', width: 3000, height: 4000 }] }),
  requestCameraPermissionsAsync: async () => ({ granted: false }),
  launchCameraAsync: jest.fn(),
}));
const mockKeep = jest.fn((p: { uri: string }) => ({ ...p, uri: 'file:///cache/chequeo-borrador/1.jpg' }));
const mockExisting = jest.fn((list: unknown[]) => list);
const mockClearPhotos = jest.fn();
jest.mock('../../lib/checkinDraftPhotos', () => ({
  keepDraftPhoto: (p: { uri: string }) => mockKeep(p),
  existingDraftPhotos: (l: unknown[]) => mockExisting(l),
  clearDraftPhotos: () => mockClearPhotos(),
}));
const mockStore = new Map<string, unknown>();
jest.mock('../../lib/checkinDraft', () => ({
  ...jest.requireActual('../../lib/checkinDraft'),
  checkInDraftStore: {
    get: async (k: string) => mockStore.get(k) ?? null,
    set: async (k: string, v: unknown) => void mockStore.set(k, JSON.parse(JSON.stringify(v))),
    remove: async (k: string) => void mockStore.delete(k),
  },
}));
jest.mock('../../lib/checkinPhotoPrep', () => ({ prepareCheckInPhoto: async () => new Uint8Array([0xff, 0xd8, 0xff, 1]) }));
jest.mock('../../lib/checkinPhotos', () => ({ ...jest.requireActual('../../lib/checkinPhotos'), uploadCheckInPhoto: jest.fn(async () => ({ id: 'photo_id_000000000001', size: 4, parts: 1, sha256: 'a'.repeat(64) })) }));
jest.mock('../../lib/progressPhotos', () => ({ addProgressPhoto: jest.fn(async () => undefined) }));
jest.mock('../../lib/notifications', () => ({ applyReminders: async () => undefined, reminderTexts: () => ({}) }));
jest.mock('../../lib/checkinReminderSource', () => ({ markCheckinSent: async () => undefined }));

const memory = {
  get: async (k: string) => mockStore.get(k) ?? null,
  set: async (k: string, v: unknown) => void mockStore.set(k, v),
  remove: async (k: string) => void mockStore.delete(k),
};
let screen: ReactTestRenderer;
const wait = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const mount = async () => {
  await act(async () => {
    screen = create(<CheckInScreen />);
  });
  await wait(0);
};
const field = (label: string) => screen.root.findAllByProps({ label }).find((n) => typeof n.props.onChangeText === 'function')!;
const type = async (label: string, value: string) => {
  await act(async () => field(label).props.onChangeText(value));
};
const press = async (title: string) => {
  const node = screen.root.findAllByProps({ title }).find((item) => typeof item.props.onPress === 'function');
  if (!node) throw Error('Button not found: ' + title);
  await act(async () => {
    await node.props.onPress();
  });
};

beforeEach(() => {
  mockStore.clear();
  mockOwner = 'fixture-A';
  mockSendGate = Promise.resolve();
});
afterEach(async () => {
  await act(async () => screen?.unmount());
  jest.clearAllMocks();
});

it('closing half way keeps the answers and the photos chosen; they are back when the screen opens again', async () => {
  await mount();
  await type('checkin.hardest', 'Las cenas');
  await type('checkin.measure.waist', '82,5');
  await press('checkin.photos.library');
  await act(async () => screen.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityLabel === 'checkin.photos.send')[0]!.findByType(Switch).props.onValueChange(true));
  await wait(350);
  expect(mockStore.get(CHECKIN_DRAFT_KV)).toMatchObject({ owner: 'fixture-A', week: '2026-11-30', hardest: 'Las cenas', waist: '82,5', sendPhotos: true, photos: [{ uri: 'file:///cache/chequeo-borrador/1.jpg' }] });
  // The app is closed.
  await act(async () => screen.unmount());
  await mount();
  expect(field('checkin.hardest').props.value).toBe('Las cenas');
  expect(field('checkin.measure.waist').props.value).toBe('82,5');
  expect(screen.root.findAll((n) => n.props.accessibilityLabel === 'checkin.photos.photoA11y' && n.props.source?.uri === 'file:///cache/chequeo-borrador/1.jpg').length).toBeGreaterThan(0);
  expect(mockExisting).toHaveBeenCalled();
});

it('an untouched form keeps no draft and never overwrites one before it was read', async () => {
  await saveCheckInDraft(memory, 'fixture-A', '2026-11-30', draftWith({ proud: 'Caminé' }));
  await mount();
  await wait(350);
  expect(mockStore.get(CHECKIN_DRAFT_KV)).toMatchObject({ proud: 'Caminé' });
  expect(field('checkin.proud').props.value).toBe('Caminé');
});

it('sending deletes the draft (and its photo copies), and a second tap does not send twice', async () => {
  await mount();
  await type('checkin.question', '¿Puedo cambiar el arroz?');
  await wait(350);
  expect(mockStore.has(CHECKIN_DRAFT_KV)).toBe(true);
  let open!: () => void;
  mockSendGate = new Promise<void>((r) => (open = r));
  await press('checkin.send');
  // Confirm, then tap again while it is still sending.
  const confirm = screen.root.findAllByProps({ title: 'checkin.send' }).filter((n) => typeof n.props.onPress === 'function');
  await act(async () => {
    confirm[0]!.props.onPress();
  });
  await press('checkin.send');
  const again = screen.root.findAllByProps({ title: 'checkin.send' }).filter((n) => typeof n.props.onPress === 'function');
  await act(async () => {
    again[0]?.props.onPress();
  });
  await act(async () => open());
  await wait(350);
  expect(mockSendChatText).toHaveBeenCalledTimes(1);
  expect(mockStore.has(CHECKIN_DRAFT_KV)).toBe(false);
  expect(mockClearPhotos).toHaveBeenCalled();
});

it('another owner\'s draft, or one of an older week, is not offered', async () => {
  await saveCheckInDraft(memory, 'fixture-B', '2026-11-30', draftWith({ hardest: 'de B' }));
  expect(await loadCheckInDraft(memory, 'fixture-A', '2026-11-30')).toBeNull();
  await saveCheckInDraft(memory, 'fixture-A', '2026-11-23', draftWith({ hardest: 'semana pasada' }));
  expect(await loadCheckInDraft(memory, 'fixture-A', '2026-11-30')).toBeNull();
  expect(await loadCheckInDraft(memory, 'fixture-A', '2026-11-23')).toMatchObject({ hardest: 'semana pasada' });
  await mount();
  expect(field('checkin.hardest').props.value).toBe('');
});

function draftWith(part: Partial<CheckInDraft>): CheckInDraft {
  return { feeling: 3, shareWeight: false, hardest: '', proud: '', question: '', waist: '', hip: '', photos: [], sendPhotos: false, ...part };
}
