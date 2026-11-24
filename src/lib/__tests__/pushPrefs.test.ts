/// <reference types="jest" />
/*
 * The two push switches share one token (src/lib/pushPrefs.ts). The rule that decides when it leaves the server is
 * checked as a pure function, and the saved flags are checked with the storage and the server call mocked.
 */
import { shouldUnregister, turnOffPushPref } from '../pushPrefs';

const mockStore = new Map<string, unknown>();
const mockUnregister = jest.fn(async () => ({ ok: true }));

jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => (mockStore.has(key) ? mockStore.get(key) : null),
  kvSet: async (key: string, value: unknown) => {
    mockStore.set(key, value);
  },
}));
jest.mock('../api', () => ({ unregisterPushToken: () => mockUnregister() }));

describe('when the push token leaves the server', () => {
  it('only when both switches are off', () => {
    expect(shouldUnregister(false, false)).toBe(true);
    expect(shouldUnregister(true, false)).toBe(false);
    expect(shouldUnregister(false, true)).toBe(false);
    expect(shouldUnregister(true, true)).toBe(false);
  });
});

describe('turning a switch off', () => {
  beforeEach(() => {
    mockStore.clear();
    mockUnregister.mockClear();
  });

  it('the chat switch off while the coach switch is on: the flag goes off, the token stays', async () => {
    mockStore.set('coachPush', true);
    mockStore.set('chatPush', true);
    await turnOffPushPref('chat');
    expect(mockStore.get('chatPush')).toBe(false);
    expect(mockUnregister).not.toHaveBeenCalled();
  });

  it('the coach switch off while the chat switch is on: the token stays', async () => {
    mockStore.set('coachPush', true);
    mockStore.set('chatPush', true);
    await turnOffPushPref('coach');
    expect(mockStore.get('coachPush')).toBe(false);
    expect(mockUnregister).not.toHaveBeenCalled();
  });

  it('the last switch off: the token is removed from the server', async () => {
    mockStore.set('coachPush', false);
    mockStore.set('chatPush', true);
    await turnOffPushPref('chat');
    expect(mockUnregister).toHaveBeenCalledTimes(1);
  });
});
