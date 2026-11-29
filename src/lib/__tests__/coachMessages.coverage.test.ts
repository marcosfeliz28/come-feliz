/// <reference types="jest" />
/*
 * src/lib/coachMessages.ts: the coach's message is asked for at most every 30 minutes, the last one is kept when
 * the server is not there, a dismissed message stays hidden, and the push switch reports what really happened.
 * The storage, the server and the notification library are faked.
 */
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: jest.fn(async (k: string) => (mockKv.has(k) ? mockKv.get(k) : null)),
  kvSet: jest.fn(async (k: string, v: unknown) => void mockKv.set(k, v)),
}));
const mockGetCoachMessage = jest.fn();
const mockRegisterPushToken = jest.fn();
jest.mock('../api', () => ({
  getCoachMessage: (l: string) => mockGetCoachMessage(l),
  registerPushToken: (t: string, l: string) => mockRegisterPushToken(t, l),
}));
const mockEnsurePermission = jest.fn();
jest.mock('../notifications', () => ({ ensurePermission: () => mockEnsurePermission() }));
const mockTurnOff = jest.fn();
jest.mock('../pushPrefs', () => ({ turnOffPushPref: (w: string) => mockTurnOff(w) }));
const mockGetToken = jest.fn();
jest.mock('expo-notifications', () => ({ getExpoPushTokenAsync: (o: unknown) => mockGetToken(o) }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { extra: { eas: { projectId: 'proj-1' } } } } }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { currentCoachMessage, dismissCoachMessage, FETCH_EVERY_MS, needsFetch, setCoachPush } from '../coachMessages';
/* eslint-enable import/first */

const mockConstants = (jest.requireMock('expo-constants') as { default: { expoConfig: unknown } }).default;

const NOW = Date.parse('2026-11-29T12:00:00Z');
const msg = (id = 'm1') => ({ id, text: 'Hoy toma agua', createdAt: '2026-11-29T10:00:00Z', audience: 'all' as const });

beforeEach(() => {
  jest.clearAllMocks();
  mockKv.clear();
  mockEnsurePermission.mockResolvedValue(true);
  mockGetToken.mockResolvedValue({ data: 'ExponentPushToken[abc]' });
  mockRegisterPushToken.mockResolvedValue({ ok: true });
  mockConstants.expoConfig = { extra: { eas: { projectId: 'proj-1' } } };
});

describe('needsFetch (edges)', () => {
  it('exactly 30 minutes old is still fresh; one millisecond more is not', () => {
    expect(needsFetch(NOW - FETCH_EVERY_MS, NOW)).toBe(false);
    expect(needsFetch(NOW - FETCH_EVERY_MS - 1, NOW)).toBe(true);
  });
  it('a future date, NaN, Infinity or a non-number must be fetched again', () => {
    expect(needsFetch(NOW + 1, NOW)).toBe(true);
    expect(needsFetch(NaN, NOW)).toBe(true);
    expect(needsFetch(Infinity, NOW)).toBe(true);
    expect(needsFetch('123', NOW)).toBe(true);
    expect(needsFetch(undefined, NOW)).toBe(true);
    expect(needsFetch(NOW, NOW)).toBe(false);
  });
});

describe('currentCoachMessage', () => {
  it('feature off: null, with no storage or network use', async () => {
    expect(await currentCoachMessage('es', false, NOW)).toBeNull();
    expect(mockGetCoachMessage).not.toHaveBeenCalled();
  });

  it('first time: asks the server, shows the message and saves it with the time', async () => {
    mockGetCoachMessage.mockResolvedValue({ enabled: true, message: msg() });
    expect(await currentCoachMessage('es', true, NOW)).toEqual(msg());
    expect(mockGetCoachMessage).toHaveBeenCalledWith('es');
    expect(mockKv.get('coachMessage')).toEqual({ message: msg(), fetchedAt: NOW });
  });

  it('a fresh saved message is used without asking the server', async () => {
    mockKv.set('coachMessage', { message: msg(), fetchedAt: NOW - 60_000 });
    expect(await currentCoachMessage('en', true, NOW)).toEqual(msg());
    expect(mockGetCoachMessage).not.toHaveBeenCalled();
  });

  it('server says the feature is off: no message, and that is saved too', async () => {
    mockKv.set('coachMessage', { message: msg(), fetchedAt: 0 });
    mockGetCoachMessage.mockResolvedValue({ enabled: false, message: msg() });
    expect(await currentCoachMessage('es', true, NOW)).toBeNull();
    expect(mockKv.get('coachMessage')).toEqual({ message: null, fetchedAt: NOW });
  });

  it('an invalid message from the server is dropped (not shown)', async () => {
    mockGetCoachMessage.mockResolvedValue({ enabled: true, message: { id: 'x', text: '', createdAt: 'ayer', audience: 'all' } });
    expect(await currentCoachMessage('es', true, NOW)).toBeNull();
  });

  it('offline: keeps the last saved message and does not move the fetch time', async () => {
    mockKv.set('coachMessage', { message: msg(), fetchedAt: NOW - 2 * FETCH_EVERY_MS });
    mockGetCoachMessage.mockRejectedValue(new Error('offline'));
    expect(await currentCoachMessage('es', true, NOW)).toEqual(msg());
    expect(mockKv.get('coachMessage')).toEqual({ message: msg(), fetchedAt: NOW - 2 * FETCH_EVERY_MS });
  });

  it('a corrupt saved value (string, array of junk, bad message) is treated as nothing saved', async () => {
    for (const bad of ['junk', 42, true, { message: 'x', fetchedAt: 'y' }]) {
      mockKv.set('coachMessage', bad);
      mockGetCoachMessage.mockRejectedValue(new Error('offline'));
      expect(await currentCoachMessage('es', true, NOW)).toBeNull();
    }
  });

  it('a dismissed message stays hidden, a newer one with another id shows', async () => {
    mockKv.set('coachMessage', { message: msg('m1'), fetchedAt: NOW });
    await dismissCoachMessage('m1');
    expect(mockKv.get('coachMessageDismissed')).toBe('m1');
    expect(await currentCoachMessage('es', true, NOW)).toBeNull();
    mockKv.set('coachMessage', { message: msg('m2'), fetchedAt: NOW });
    expect((await currentCoachMessage('es', true, NOW))?.id).toBe('m2');
  });
});

describe('setCoachPush', () => {
  it('off: removes the coach switch (the shared token only leaves if the chat is off too)', async () => {
    expect(await setCoachPush(false, 'es')).toBe('off');
    expect(mockTurnOff).toHaveBeenCalledWith('coach');
    expect(mockEnsurePermission).not.toHaveBeenCalled();
  });

  it('on: asks permission, registers the token with the project id and remembers the switch', async () => {
    expect(await setCoachPush(true, 'en')).toBe('on');
    expect(mockGetToken).toHaveBeenCalledWith({ projectId: 'proj-1' });
    expect(mockRegisterPushToken).toHaveBeenCalledWith('ExponentPushToken[abc]', 'en');
    expect(mockKv.get('coachPush')).toBe(true);
  });

  it('on without an EAS project id: asks for the token without options', async () => {
    mockConstants.expoConfig = undefined;
    expect(await setCoachPush(true, 'es')).toBe('on');
    expect(mockGetToken).toHaveBeenCalledWith(undefined);
  });

  it('permission denied: «denied», nothing registered or saved', async () => {
    mockEnsurePermission.mockResolvedValue(false);
    expect(await setCoachPush(true, 'es')).toBe('denied');
    expect(mockRegisterPushToken).not.toHaveBeenCalled();
    expect(mockKv.has('coachPush')).toBe(false);
  });

  it('a failure getting the token, registering it or turning off gives «failed», never an exception', async () => {
    mockGetToken.mockRejectedValueOnce(new Error('no token'));
    expect(await setCoachPush(true, 'es')).toBe('failed');
    mockRegisterPushToken.mockRejectedValueOnce(new Error('server'));
    expect(await setCoachPush(true, 'es')).toBe('failed');
    expect(mockKv.has('coachPush')).toBe(false);
    mockTurnOff.mockRejectedValueOnce(new Error('db'));
    expect(await setCoachPush(false, 'es')).toBe('failed');
  });
});
