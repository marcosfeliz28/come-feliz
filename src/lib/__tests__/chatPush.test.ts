/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- the flag is set per load, so the module is required fresh */
/*
 * «Marcos te respondió» on the phone (src/lib/chatPush.ts). The notification module is native, so it is mocked here.
 * The feature flag is changed per test (jest.isolateModules), so the same file checks the off and the on case.
 */
jest.mock('expo-notifications', () => ({
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[test]' })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponseAsync: jest.fn(async () => null),
}));
jest.mock('expo-constants', () => ({ expoConfig: { extra: { eas: { projectId: 'project-test' } } } }));
jest.mock('expo-router', () => ({ router: { navigate: jest.fn() } }));

type PushModule = typeof import('../chatPush');

/** Loads chatPush with the chat flag set, and the mocks of its collaborators fresh for that load. */
function load(chat: boolean) {
  let mod!: PushModule;
  let notifications!: typeof import('expo-notifications');
  let api!: typeof import('../api');
  let notificationsLib!: typeof import('../notifications');
  let router!: typeof import('expo-router').router;
  jest.isolateModules(() => {
    jest.doMock('../../config', () => ({ FEATURES: { chat } }));
    jest.doMock('../api', () => ({ registerPushToken: jest.fn(async () => ({ ok: true })) }));
    jest.doMock('../notifications', () => ({ ensurePermission: jest.fn(async () => true) }));
    mod = require('../chatPush') as PushModule;
    notifications = require('expo-notifications');
    api = require('../api');
    notificationsLib = require('../notifications');
    router = (require('expo-router') as typeof import('expo-router')).router;
  });
  return { mod, notifications, api, notificationsLib, router };
}

describe('which screen a notification opens', () => {
  const { pushRouteFor } = load(false).mod;

  it('a chat reply goes to the chat; a plan or a status change goes to the coach tab', () => {
    expect(pushRouteFor('chat')).toBe('/chat');
    expect(pushRouteFor('plan')).toBe('/coach');
    expect(pushRouteFor('status')).toBe('/coach');
  });

  it('any other notification (the coach messages, unknown types, no data) opens nothing new', () => {
    expect(pushRouteFor('coach_message')).toBeNull();
    expect(pushRouteFor('')).toBeNull();
    expect(pushRouteFor(undefined)).toBeNull();
    expect(pushRouteFor(null)).toBeNull();
    expect(pushRouteFor({ type: 'chat' })).toBeNull();
  });
});

describe('registering the chat notifications', () => {
  it('with the chat off, nothing is asked and nothing is sent', async () => {
    const { mod, notificationsLib, notifications, api } = load(false);
    await expect(mod.registerChatPush('es')).resolves.toBe('off');
    expect(notificationsLib.ensurePermission).not.toHaveBeenCalled();
    expect(notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    expect(api.registerPushToken).not.toHaveBeenCalled();
  });

  it('with the chat on: asks permission, then registers this phone token with its locale', async () => {
    const { mod, notificationsLib, notifications, api } = load(true);
    await expect(mod.registerChatPush('en')).resolves.toBe('on');
    expect(notificationsLib.ensurePermission).toHaveBeenCalledTimes(1);
    expect(notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: 'project-test' });
    expect(api.registerPushToken).toHaveBeenCalledWith('ExponentPushToken[test]', 'en');
  });

  it('refused permission: nothing is registered', async () => {
    const { mod, notificationsLib, api } = load(true);
    (notificationsLib.ensurePermission as jest.Mock).mockResolvedValueOnce(false);
    await expect(mod.registerChatPush('es')).resolves.toBe('denied');
    expect(api.registerPushToken).not.toHaveBeenCalled();
  });

  it('a failure on the way is reported, not thrown', async () => {
    const { mod, api } = load(true);
    (api.registerPushToken as jest.Mock).mockRejectedValueOnce(new Error('offline'));
    await expect(mod.registerChatPush('es')).resolves.toBe('failed');
  });
});

describe('a tap on the notification', () => {
  it('opens the route for the type and removes its listener on cleanup', () => {
    const { mod, notifications, router } = load(true);
    const remove = jest.fn();
    (notifications.addNotificationResponseReceivedListener as jest.Mock).mockReturnValueOnce({ remove });

    const stop = mod.listenChatPushTaps();
    const listener = (notifications.addNotificationResponseReceivedListener as jest.Mock).mock.calls[0]![0] as (r: unknown) => void;

    listener({ notification: { request: { content: { data: { type: 'chat' } } } } });
    listener({ notification: { request: { content: { data: { type: 'status' } } } } });
    listener({ notification: { request: { content: { data: { type: 'coach_message' } } } } });
    expect(router.navigate).toHaveBeenNthCalledWith(1, '/chat');
    expect(router.navigate).toHaveBeenNthCalledWith(2, '/coach');
    expect(router.navigate).toHaveBeenCalledTimes(2);

    stop();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

describe('the notification the app was opened from', () => {
  const NOW = Date.parse('2026-11-24T12:00:00Z');
  const response = (type: string, sentAt: number) => ({ notification: { date: sentAt, request: { content: { data: { type } } } } });

  it('a recent chat reply opens the chat at startup', async () => {
    const { mod, notifications, router } = load(true);
    (notifications.getLastNotificationResponseAsync as jest.Mock).mockResolvedValueOnce(response('chat', NOW - 60_000));
    await mod.openLastChatPushTap(NOW);
    expect(router.navigate).toHaveBeenCalledWith('/chat');
  });

  it('an old tap, a tap of another type, or no tap at all opens nothing', async () => {
    const { mod, notifications, router } = load(true);
    const last = notifications.getLastNotificationResponseAsync as jest.Mock;
    last.mockResolvedValueOnce(response('chat', NOW - 25 * 60 * 60 * 1000));
    await mod.openLastChatPushTap(NOW);
    last.mockResolvedValueOnce(response('coach_message', NOW - 60_000));
    await mod.openLastChatPushTap(NOW);
    last.mockResolvedValueOnce(null);
    await mod.openLastChatPushTap(NOW);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('a failure reading the last tap is swallowed', async () => {
    const { mod, notifications, router } = load(true);
    (notifications.getLastNotificationResponseAsync as jest.Mock).mockRejectedValueOnce(new Error('native'));
    await expect(mod.openLastChatPushTap(NOW)).resolves.toBeUndefined();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
