import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ChatRoute from '../../app/chat';
import type { ChatDeps } from '../../lib/chatClient';
import { generateBoxKeys, seal } from '../../lib/e2e';
import { encodeText } from '../../lib/chatPayload';

let mockOwner = 'A';
let mockChange: (a: {appUserId: string}) => void;
let mockDeps: ChatDeps;
let mockView: import('../../components/chatView').ChatViewProps;
jest.mock('expo-router', () => ({
  router: {}, Stack: { Screen: () => null },
  useFocusEffect: (effect: () => void | (() => void)) => jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));
jest.mock('expo-audio', () => {
  const recorder = {};
  return { useAudioRecorder: () => recorder, useAudioRecorderState: () => ({durationMillis: 0}) };
});
jest.mock('../../config', () => ({ BRAND: {}, FEATURES: { chat: true } }));
jest.mock('../../lib/accountState', () => ({
  getLinkedAccount: async () => ({ appUserId: mockOwner }),
  subscribeLinkedAccount: (listener: typeof mockChange) => { mockChange = listener; return () => {}; },
}));
jest.mock('../../lib/chatDeps', () => ({ get chatDeps() { return mockDeps; } }));
jest.mock('../../lib/chatAudio', () => ({ secondsElapsed: () => 0, secondsLeft: () => 0, stopChatAudio: jest.fn() }));
jest.mock('../../lib/chatFiles', () => ({ clearChatPdfCache: jest.fn() }));
jest.mock('../../lib/chatPush', () => ({}));
jest.mock('../../lib/pushPrefs', () => ({}));
jest.mock('../../lib/api', () => ({ ApiError: Error }));
jest.mock('../../db/repo', () => ({ kvGet: async () => null }));
jest.mock('../../components/chatUnavailable', () => ({ ChatUnavailable: () => null }));
jest.mock('../../components/chatView', () => ({
  ChatView: (props: typeof mockView) => { mockView = props; return null; },
}));

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const coach = generateBoxKeys(random);
const phone = generateBoxKeys(random);
const type = (value: string) => act(async () => mockView.onChangeText(value));
const send = () => act(async () => mockView.onSend());
const change = (id: string) => { mockOwner = id; mockChange({appUserId: id}); };
let route: ReactTestRenderer;
function fixture() {
  const rows = new Map<string, import('../../lib/chatClient').ChatWireMessage>();
  const send = jest.fn<ReturnType<ChatDeps['send']>, Parameters<ChatDeps['send']>>(async (id, kind, box) => {
    if (!rows.has(id)) rows.set(id, {seq: rows.size + 1, id, sender:'client', kind, box, createdAt: 1, readAt:null});
    return {seq: rows.get(id)!.seq, createdAt: 1};
  });
  mockDeps = {
    random, keys: async () => phone, info: async () => ({coachBoxKey:coach.publicKey, myKey:phone.publicKey}),
    registerKey: async () => {}, send,
    list: async (after) => ({messages: [...rows.values()].filter((m) => m.seq > after), more:false}),
    file: async () => { throw Error('not applicable'); }, read: async () => {},
  };
  return {rows, send};
}
beforeEach(() => { mockOwner = 'A'; });
afterEach(async () => { await act(async () => route?.unmount()); jest.useRealTimers(); });
async function open() { await act(async () => { route = create(<ChatRoute />); }); }

it('retries a persisted text without another row, then allows another intentional same-text send', async () => {
  const { rows, send: transport } = fixture();
  const original = transport.getMockImplementation()!;
  transport.mockImplementationOnce(async (...args) => { await original(...args); throw Error('lost ack'); });
  await open();
  await type('same text');
  await send();
  expect(mockView.sendError).toBe(true);
  expect(rows.size).toBe(1);
  await send();
  expect(mockView.sendError).toBe(false);
  expect(mockView.messages.map((m) => m.text)).toEqual(['same text']);
  expect(transport.mock.calls[1]).toEqual(transport.mock.calls[0]);
  await type('same text');
  await send();
  expect(mockView.messages.map((m) => m.text)).toEqual(['same text', 'same text']);
  expect(transport.mock.calls[2]![0]).not.toBe(transport.mock.calls[0]![0]);
});

it('discards late send and history results across A to B to A', async () => {
  jest.useFakeTimers();
  const { send: transport } = fixture();
  const old = {seq: 1,id:'old',sender:'coach' as const,kind:'text' as const,createdAt:1,readAt:null,
    box: seal(encodeText('stale history'), coach, [phone.publicKey], random)};
  let finishList!: () => void;
  let finishSend!: () => void;
  const list = jest.fn<ReturnType<ChatDeps['list']>, Parameters<ChatDeps['list']>>()
    .mockResolvedValue({messages:[],more:false});
  mockDeps.list = list;
  await open();
  list.mockImplementationOnce(() => new Promise((resolve) => { finishList = () => resolve({messages:[old],more:true}); }));
  await act(async () => { jest.advanceTimersByTime(15_000); });
  expect(finishList).toBeDefined();
  transport.mockImplementationOnce(() => new Promise((resolve) => { finishSend = () => resolve({seq:1,createdAt:1}); }));
  await type('old draft');
  await send();
  expect(mockView.sending).toBe(true);
  await act(async () => { change('B'); });
  await act(async () => { change('A'); jest.advanceTimersByTime(15_000); });
  await type('new draft');
  await act(async () => { finishList(); finishSend(); });
  expect(mockView.state).toBe('ready');
  expect(mockView.text).toBe('new draft');
  expect(mockView.messages).toEqual([]);
  expect(mockView.hasOlder).toBe(false);
  expect(transport).toHaveBeenCalledTimes(1);
});
