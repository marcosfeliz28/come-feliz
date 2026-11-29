/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- the module keeps its key in memory, so every test loads it fresh */
/*
 * src/lib/chatKeys.ts: the phone's chat key is created once, kept in the secure storage, reused from memory,
 * and replaced when what is stored cannot be read. The secure storage and the random source are faked.
 */
const mockStore = new Map<string, string>();
const mockSecure = {
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string, _options?: unknown) => void mockStore.set(k, v)),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
};
jest.mock('expo-secure-store', () => mockSecure);
jest.mock('expo-crypto', () => ({
  getRandomBytes: (n: number) => Uint8Array.from({ length: n }, (_, i) => (i * 7 + 3) % 256),
}));

type KeysModule = typeof import('../chatKeys');
const load = (): KeysModule => {
  let mod!: KeysModule;
  jest.isolateModules(() => {
    mod = require('../chatKeys') as KeysModule;
  });
  return mod;
};

beforeEach(() => {
  mockStore.clear();
  jest.clearAllMocks();
});

describe('chatRandom', () => {
  it('gives the number of bytes asked', () => {
    expect(load().chatRandom(32)).toHaveLength(32);
    expect(load().chatRandom(0)).toHaveLength(0);
  });
});

describe('chatKeys', () => {
  it('creates a key on first use and stores only the secret, for this device only', async () => {
    const { chatKeys } = load();
    const keys = await chatKeys();
    expect(keys.secretKey).toBeTruthy();
    expect(keys.publicKey).toBeTruthy();
    expect(mockSecure.setItemAsync).toHaveBeenCalledTimes(1);
    const [, value, options] = mockSecure.setItemAsync.mock.calls[0]!;
    expect(value).toBe(keys.secretKey);
    expect(options).toEqual({ keychainAccessible: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' });
  });

  it('later calls use the key in memory, without reading the storage again', async () => {
    const { chatKeys } = load();
    const first = await chatKeys();
    expect(await chatKeys()).toBe(first);
    expect(mockSecure.getItemAsync).toHaveBeenCalledTimes(1);
    expect(mockSecure.setItemAsync).toHaveBeenCalledTimes(1);
  });

  it('a new run of the app reads the stored secret and derives the same public key (nothing is written)', async () => {
    const created = await load().chatKeys();
    mockSecure.setItemAsync.mockClear();
    const again = await load().chatKeys();
    expect(again).toEqual(created);
    expect(mockSecure.setItemAsync).not.toHaveBeenCalled();
  });

  it('a stored value that cannot be read is replaced by a new key, never an exception', async () => {
    const { chatKeys } = load();
    mockStore.set('come-feliz.chat-box-key.v1', '!!! not a key !!!');
    const keys = await chatKeys();
    expect(keys.secretKey).not.toBe('!!! not a key !!!');
    expect(mockStore.get('come-feliz.chat-box-key.v1')).toBe(keys.secretKey);
  });
});
