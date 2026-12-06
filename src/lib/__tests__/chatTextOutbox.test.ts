import { prepareChatText, type ChatDeps } from '../chatClient';
import { confirmChatOutbox, readChatOutbox, reserveChatOutbox } from '../chatTextOutbox';
import { generateBoxKeys } from '../e2e';

const mockVault = new Map<string, string>();
const mockSet = jest.fn(async (key: string, value: string) => {
  if (value.length > 1500) throw new Error('value too large for device');
  mockVault.set(key, value);
});
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device',
  getItemAsync: async (key: string) => mockVault.get(key) ?? null,
  setItemAsync: (key: string, value: string) => mockSet(key, value),
  deleteItemAsync: async (key: string) => { mockVault.delete(key); },
}));
jest.mock('../accountState', () => ({ APP_USER_ID_RE: /^cf_[A-Za-z0-9_-]{43}$/ }));

const owner = 'cf_' + 'A'.repeat(43);
const otherOwner = 'cf_' + 'B'.repeat(43);
const random: ChatDeps['random'] = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const me = generateBoxKeys(random);
const coachKey = generateBoxKeys(random).publicKey;
const session = { me, coachKey };
const prepare = (text = 'fictitious') => prepareChatText({ random } as ChatDeps, session, text, owner);
const current = () => true;

beforeEach(() => { mockVault.clear(); mockSet.mockClear(); });

it('round-trips a maximum Unicode sealed envelope within the per-value limit', async () => {
  const pending = prepare('🌴'.repeat(4000));
  await reserveChatOutbox(owner, me.publicKey, () => pending, current);
  expect(mockVault.size).toBeGreaterThan(10);
  expect([...mockVault.values()].join('')).not.toContain('🌴');
  expect(await readChatOutbox(owner, me.publicKey)).toEqual(pending);
  expect(await readChatOutbox(otherOwner, me.publicKey)).toBeNull();
  await expect(readChatOutbox(owner, generateBoxKeys(random).publicKey)).rejects.toThrow('chat_pending_unavailable');
});

it('serializes reservations and confirms only a matching id', async () => {
  const a = prepare('a');
  const b = prepare('b');
  const result = await Promise.all([
    reserveChatOutbox(owner, me.publicKey, () => a, current),
    reserveChatOutbox(owner, me.publicKey, () => b, current),
  ]);
  expect(result).toEqual([{ pending: a, created: true }, { pending: a, created: false }]);
  await confirmChatOutbox(owner, b.id);
  expect(await readChatOutbox(owner, me.publicKey)).toEqual(a);
  await confirmChatOutbox(owner, a.id);
  expect(mockVault.size).toBe(0);
});

it('never returns an uncommitted envelope after an interrupted chunk write', async () => {
  mockSet.mockRejectedValueOnce(new Error('fixture disk unavailable'));
  await expect(reserveChatOutbox(owner, me.publicKey, () => prepare(), current)).rejects.toThrow('fixture disk unavailable');
  expect(await readChatOutbox(owner, me.publicKey)).toBeNull();
  expect(mockVault.size).toBe(0);
});

it('keeps the same payload if the pointer was stored before an uncertain native error', async () => {
  const p = prepare();
  const good = mockSet.getMockImplementation()!;
  mockSet.mockImplementation(async (key, value) => {
    await good(key, value);
    if (key.endsWith(owner)) throw new Error('uncertain fixture acknowledgement');
  });
  try {
    await expect(reserveChatOutbox(owner, me.publicKey, () => p, current)).rejects.toThrow('uncertain fixture acknowledgement');
    expect(await readChatOutbox(owner, me.publicKey)).toEqual(p);
  } finally {
    mockSet.mockImplementation(good);
  }
});
