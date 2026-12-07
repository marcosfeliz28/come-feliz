import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import ChatRoute from '../../app/chat';
import type { ChatDeps } from '../../lib/chatClient';
import { generateBoxKeys, seal } from '../../lib/e2e';
import { encodeText } from '../../lib/chatPayload';

const A = 'cf_' + 'A'.repeat(43);
const B = 'cf_' + 'B'.repeat(43);
let mockOwner = A;
let mockVersion = 0;
const mockOutbox = new Map<string, string>();
let mockAllowWrite = true;
let mockMic: jest.Mock;
let mockStartRecording: jest.Mock;
let mockFinishRecording: jest.Mock;
let mockCancelRecording: jest.Mock;
let mockChange: (a: {appUserId: string}) => void;
let mockDeps: ChatDeps;
let mockView: import('../../components/chatView').ChatViewProps;
jest.mock('expo-router', () => ({
  router: {}, Stack: { Screen: () => null },
  useFocusEffect: (effect: () => void | (() => void)) => jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
}));
jest.mock('expo-audio', () => {
  const recorder = {};
  return { useAudioRecorder: () => recorder, useAudioRecorderState: () => ({durationMillis: 1500}) };
});
jest.mock('../../config', () => ({ BRAND: {}, FEATURES: { chat: true } }));
jest.mock('../../lib/accountState', () => ({
  APP_USER_ID_RE: /^cf_[A-Za-z0-9_-]{43}$/,
  getLinkedAccount: async () => ({ appUserId: mockOwner }),
  subscribeLinkedAccount: (listener: typeof mockChange) => { mockChange = listener; return () => {}; },
  getAccountTransitionVersion: () => mockVersion,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => {},
}));
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
  getItemAsync: async (key: string) => mockOutbox.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    if (!mockAllowWrite) throw new Error('storage fixture unavailable');
    mockOutbox.set(key, value);
  },
  deleteItemAsync: async (key: string) => { mockOutbox.delete(key); },
}));
jest.mock('../../lib/chatDeps', () => ({ get chatDeps() { return mockDeps; } }));
jest.mock('../../lib/chatAudio', () => ({
  CHAT_RECORDING: {},
  secondsElapsed: () => 0,
  secondsLeft: () => 0,
  stopChatAudio: jest.fn(),
  reachedLimit: () => false,
  checkRecording: () => 'ok',
  askMicrophone: (...args: unknown[]) => mockMic(...args),
  startChatRecording: (...args: unknown[]) => mockStartRecording(...args),
  finishChatRecording: (...args: unknown[]) => mockFinishRecording(...args),
  cancelChatRecording: (...args: unknown[]) => mockCancelRecording(...args),
}));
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
const change = (id: string) => { mockOwner = id; mockVersion++; mockChange({appUserId: id}); };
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
    coachKeyPin: { pinned: coach.publicKey, get: async () => { throw new Error('unused'); }, set: async () => { throw new Error('unused'); } },
  };
  return {rows, send};
}
beforeEach(() => {
  mockOwner = A;
  mockVersion = 0;
  mockOutbox.clear();
  mockAllowWrite = true;
  mockMic = jest.fn(async () => 'granted');
  mockStartRecording = jest.fn(async () => {});
  mockFinishRecording = jest.fn(async () => new Uint8Array([1, 2, 3]));
  mockCancelRecording = jest.fn(async () => {});
});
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
  await act(async () => { change(B); });
  await act(async () => { change(A); jest.advanceTimersByTime(15_000); });
  await type('new draft');
  await act(async () => { finishList(); finishSend(); });
  expect(mockView.state).toBe('ready');
  expect(mockView.text).toBe('new draft');
  expect(mockView.messages).toEqual([]);
  expect(mockView.hasOlder).toBe(false);
  expect(transport).toHaveBeenCalledTimes(1);
});

it('fails closed if the sealed envelope cannot be persisted', async () => {
  const { send: transport } = fixture();
  await open();
  await type('not yet sent');
  mockAllowWrite = false;
  await send();
  expect(mockView.text).toBe('not yet sent');
  expect(mockView.sendError).toBe(true);
  expect(transport).not.toHaveBeenCalled();
  expect(mockOutbox.size).toBe(0);
  mockAllowWrite = true;
  await send();
  expect(transport).toHaveBeenCalledTimes(1);
  expect(mockView.text).toBe('');
});

it('does not hand the pending text from A to B', async () => {
  const { send: transport } = fixture();
  transport.mockRejectedValueOnce(new Error('fixture network loss'));
  await open();
  await type('owner A sealed');
  await send();
  expect(mockView.hasPendingText).toBe(true);
  await act(async () => { change(B); });
  await act(async () => { mockView.onRetryLoad(); });
  expect(mockView.hasPendingText).toBe(false);
  expect(mockView.text).toBe('');
  await type('owner B new');
  await send();
  expect(transport.mock.calls[1]![0]).not.toBe(transport.mock.calls[0]![0]);
  expect(transport.mock.calls.map(([, , , owner]) => owner)).toEqual([A, B]);
  expect([...mockOutbox.keys()].every((key) => key.includes(A))).toBe(true);
});

it('never starts voice recording if the linked owner changes while awaiting permission', async () => {
  const { send: transport } = fixture();
  await open();
  let allow!: (access: string) => void;
  mockMic.mockImplementationOnce(() => new Promise(resolve => { allow = resolve; }));
  await act(async () => { mockView.onRecord(); });
  expect(allow).toBeDefined();
  await act(async () => { change(B); });
  await act(async () => { allow('granted'); });
  expect(mockStartRecording).not.toHaveBeenCalled();
  expect(transport).not.toHaveBeenCalled();
});

it('discards voice if owner changes and returns during recording finalization', async () => {
  const { send: transport } = fixture();
  await open();
  await act(async () => { mockView.onRecord(); });
  expect(mockView.recording).toBe(true);
  let finish!: (bytes: Uint8Array) => void;
  mockFinishRecording.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  await act(async () => { mockView.onStopSend(); });
  expect(finish).toBeDefined();
  await act(async () => { change(B); change(A); mockView.onRetryLoad(); });
  await act(async () => { finish(new Uint8Array([1, 2, 3])); });
  expect(transport).not.toHaveBeenCalled();
  expect(mockView.audioNote).toBeNull();
});

it('voice transport receives the captured profile and pre-dispatch epoch guard', async () => {
  const { send: transport } = fixture();
  await open();
  await act(async () => { mockView.onRecord(); });
  await act(async () => { mockView.onStopSend(); });
  expect(transport).toHaveBeenCalledTimes(1);
  const [,kind,,owner,guard] = transport.mock.calls[0]!;
  expect(kind).toBe('audio');
  expect(owner).toBe(A);
  expect(guard?.()).toBe(true);
  await act(async () => { change(B); change(A); });
  expect(guard?.()).toBe(false);
});
