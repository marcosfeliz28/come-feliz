import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import ChatRoute from '../../app/chat';
import i18n from '../../i18n';
import type { ChatDeps } from '../../lib/chatClient';
import { generateBoxKeys } from '../../lib/e2e';

jest.setTimeout(30_000);

let mockDeps: ChatDeps;
const mockOwner = { appUserId: 'fixture-account' };

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
  useFocusEffect: (effect: () => void | (() => void)) =>
    jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => mockReact.createElement('Icon') };
});
jest.mock('expo-audio', () => {
  const recorder = {};
  return { useAudioRecorder: () => recorder, useAudioRecorderState: () => ({ durationMillis: 0 }) };
});
jest.mock('../../config', () => ({
  BRAND: { coachName: 'Coach', whatsappNumber: '0000000000' },
  FEATURES: { chat: true, plansPreview: false },
}));
jest.mock('../../lib/accountState', () => ({
  getLinkedAccount: async () => mockOwner,
  subscribeLinkedAccount: () => () => {},
}));
jest.mock('../../lib/chatDeps', () => ({ get chatDeps() { return mockDeps; } }));
jest.mock('../../lib/chatAudio', () => ({
  CHAT_RECORDING: {},
  askMicrophone: jest.fn(),
  cancelChatRecording: jest.fn(),
  checkRecording: jest.fn(),
  finishChatRecording: jest.fn(),
  playChatAudio: jest.fn(),
  reachedLimit: () => false,
  secondsElapsed: () => 0,
  secondsLeft: () => 0,
  startChatRecording: jest.fn(),
  stopChatAudio: jest.fn(),
}));
jest.mock('../../lib/chatFiles', () => ({ clearChatPdfCache: jest.fn(), saveChatPdf: jest.fn(), viewChatPdf: jest.fn() }));
jest.mock('../../lib/chatPush', () => ({ registerChatPush: jest.fn() }));
jest.mock('../../lib/pushPrefs', () => ({ turnOffPushPref: jest.fn() }));
jest.mock('../../lib/api', () => ({ ApiError: Error }));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: jest.fn() }));

const random = (size: number) => globalThis.crypto.getRandomValues(new Uint8Array(size));
const coach = generateBoxKeys(random);
const phone = generateBoxKeys(random);

let renderer: ReactTestRenderer | null = null;
const flush = () => act(async () => {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
});
const field = (label: string): ReactTestInstance =>
  renderer!.root.find((node) => typeof node.type === 'string' && node.props.accessibilityLabel === label && typeof node.props.onChangeText === 'function');
const button = (label: string): ReactTestInstance =>
  renderer!.root.find((node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === label && typeof node.props.onPress === 'function');
const bubbles = (label: string): ReactTestInstance[] =>
  renderer!.root.findAll((node) => (node.type as unknown) === 'View' && node.props.accessible === true && node.props.accessibilityLabel === label);
const alerts = (): ReactTestInstance[] =>
  renderer!.root.findAll((node) => (node.type as unknown) === 'Text' && node.props.accessibilityRole === 'alert');
const press = async (label: string) => {
  await act(async () => {
    button(label).props.onPress();
    await Promise.resolve();
    await Promise.resolve();
  });
  await flush();
};

function fixture() {
  const rows = new Map<string, import('../../lib/chatClient').ChatWireMessage>();
  const send = jest.fn<ReturnType<ChatDeps['send']>, Parameters<ChatDeps['send']>>(async (id, kind, box) => {
    if (!rows.has(id)) {
      rows.set(id, { seq: rows.size + 1, id, sender: 'client', kind, box, createdAt: 1, readAt: null });
    }
    return { seq: rows.get(id)!.seq, createdAt: 1 };
  });
  mockDeps = {
    random,
    keys: async () => phone,
    info: async () => ({ coachBoxKey: coach.publicKey, myKey: phone.publicKey }),
    registerKey: async () => {},
    send,
    list: async (after) => ({ messages: [...rows.values()].filter((message) => message.seq > after), more: false }),
    file: async () => { throw new Error('not applicable'); },
    read: async () => {},
  };
  return { rows, send };
}

beforeAll(() => i18n.changeLanguage('es'));
afterAll(() => i18n.changeLanguage('es'));
afterEach(() => {
  if (renderer) act(() => renderer!.unmount());
  renderer = null;
});

test('the real chat view retries the same envelope and renders one bubble after a lost acknowledgement', async () => {
  const { rows, send: transport } = fixture();
  const store = transport.getMockImplementation()!;
  transport.mockImplementationOnce(async (...args) => {
    await store(...args);
    throw new Error('lost acknowledgement fixture');
  });

  await act(async () => { renderer = create(<ChatRoute />); });
  await flush();

  await act(async () => { field('Tu mensaje').props.onChangeText('mismo texto'); });
  await press('Enviar');

  expect(field('Tu mensaje').props.value).toBe('mismo texto');
  expect(alerts()).toHaveLength(1);
  expect(rows.size).toBe(1);
  expect(bubbles('T\u00fa: mismo texto')).toHaveLength(0);

  await press('Reintentar');

  expect(transport.mock.calls[1]).toEqual(transport.mock.calls[0]);
  expect(rows.size).toBe(1);
  expect(field('Tu mensaje').props.value).toBe('');
  expect(alerts()).toHaveLength(0);
  expect(bubbles('T\u00fa: mismo texto')).toHaveLength(1);

  await act(async () => { field('Tu mensaje').props.onChangeText('mismo texto'); });
  await press('Enviar');

  expect(transport.mock.calls[2]![0]).not.toBe(transport.mock.calls[0]![0]);
  expect(rows.size).toBe(2);
  expect(bubbles('T\u00fa: mismo texto')).toHaveLength(2);
});
