/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- the platform changes per test and the module keeps a queue, so it is loaded fresh */
/*
 * src/lib/notifications.ts: permission states, the time zone, and the scheduling of reminders (what is skipped
 * because it is already logged, the end of a fast, the comeback notice, one change at a time). The notification
 * library, the database and the store are faked; the clock is fixed on a Sunday morning in New York.
 */
const mockN = {
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
};
const mockDb = {
  getActiveFast: jest.fn(),
  getEntriesInRange: jest.fn(),
  getWaterRange: jest.fn(),
  kvGet: jest.fn(),
  kvSet: jest.fn(),
};

const mockSupp: { time: { hour: number; minute: number } | null; fail: boolean } = { time: null, fail: false };
const mockGoals: { value: { waterMl: number } | null } = { value: { waterMl: 2500 } };
/** The zone the phone reports NOW (expo-localization); null: unknown, so Intl (the engine's zone, New York) answers. */
const mockZone: { value: string | null } = { value: null };

type N = typeof import('../notifications');
function load(os = 'ios'): N {
  let mod!: N;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    jest.doMock('expo-notifications', () => ({
      ...mockN,
      AndroidImportance: { DEFAULT: 3 },
      SchedulableTriggerInputTypes: { DATE: 'date' },
    }));
    jest.doMock('../../db/repo', () => mockDb);
    jest.doMock('../supplementsTaking', () => ({ supplementReminderTime: async () => { if (mockSupp.fail) throw new Error('db'); return mockSupp.time; } }));
    jest.doMock('../../store/app', () => ({ useApp: { getState: () => ({ goals: mockGoals.value }) } }));
    jest.doMock('expo-localization', () => ({ getCalendars: () => [{ timeZone: mockZone.value }] }));
    mod = require('../notifications') as N;
  });
  return mod;
}

const NOW = new Date(2026, 10, 29, 7, 0, 0); // Sunday 29 November 2026, 07:00 local
const texts = {
  breakfast: 'B', lunch: 'L', dinner: 'D', water: 'W', supplements: 'S', body: 'body', channel: 'Recordatorios',
  fastDone: (h: number) => `ayuno ${h}`, comebackTitle: 'CT', comebackBody: 'CB',
};
const off = { enabled: false, hour: 8, minute: 0 };
const settings = (over: Record<string, unknown> = {}) =>
  ({
    breakfast: { ...off }, lunch: { ...off, hour: 12, minute: 30 }, dinner: { ...off, hour: 19 }, water: { enabled: false, everyHours: 2 },
    quiet: { enabled: false, start: 1320, end: 420 }, days: [0, 1, 2, 3, 4, 5, 6], ...over,
  }) as never;

const scheduled = () => mockN.scheduleNotificationAsync.mock.calls.map(([arg]) => arg as { content: { title: string; body: string; data: Record<string, string> }; trigger: { date: Date; channelId: string } });
/** What the phone would report as pending after the calls so far: the scheduled requests with their ids. */
const pendingFromCalls = () =>
  scheduled().map((s, i) => ({ identifier: `kept-${i}`, content: s.content }));
const planned = () => mockDb.kvSet.mock.calls.find(([k]) => k === 'remindersPlanned')?.[1] as { count: number; zone: string; at: string } | undefined;

beforeEach(() => {
  // Only the clock (Date) is fake; every timer stays real.
  jest.useFakeTimers({
    now: NOW,
    doNotFake: ['nextTick', 'setImmediate', 'clearImmediate', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'hrtime', 'performance', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback'],
  });
  jest.clearAllMocks();
  mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
  mockN.requestPermissionsAsync.mockResolvedValue({ granted: true });
  mockN.getAllScheduledNotificationsAsync.mockResolvedValue([]);
  mockN.cancelScheduledNotificationAsync.mockResolvedValue(undefined);
  let idSeq = 0;
  mockN.scheduleNotificationAsync.mockImplementation(async () => `new-${++idSeq}`);
  mockDb.getActiveFast.mockResolvedValue(null);
  mockDb.getEntriesInRange.mockResolvedValue([]);
  mockDb.getWaterRange.mockResolvedValue([]);
  mockDb.kvSet.mockResolvedValue(undefined);
  mockGoals.value = { waterMl: 2500 };
  mockSupp.time = null;
  mockSupp.fail = false;
  mockZone.value = null;
});
afterEach(() => jest.useRealTimers());

describe('startup and texts', () => {
  it('registers the foreground handler on the phone, not on the web', async () => {
    load('ios');
    expect(mockN.setNotificationHandler).toHaveBeenCalledTimes(1);
    const handler = mockN.setNotificationHandler.mock.calls[0]![0] as { handleNotification: () => Promise<Record<string, boolean>> };
    expect(await handler.handleNotification()).toEqual({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true });
    mockN.setNotificationHandler.mockClear();
    load('web');
    expect(mockN.setNotificationHandler).not.toHaveBeenCalled();
  });

  it('reminderTexts reads every text from the translations, the fast one with the hours', () => {
    const t = jest.fn((key: string, opts?: unknown) => (opts ? `${key}:${JSON.stringify(opts)}` : key));
    const r = load().reminderTexts(t as never);
    expect(r.breakfast).toBe('reminders.notif.breakfast');
    expect(r.channel).toBe('reminders.title');
    expect(r.comebackBody).toBe('reminders.notif.comebackBody');
    expect(r.fastDone(16)).toBe('fasting.notifDone:{"hours":16}');
  });
});

describe('notificationAccess and ensurePermission', () => {
  it('maps the phone permission to granted, undetermined, blocked or unavailable', async () => {
    const n = load();
    expect(await n.notificationAccess()).toBe('granted');
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    expect(await n.notificationAccess()).toBe('undetermined');
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    expect(await n.notificationAccess()).toBe('blocked');
    mockN.getPermissionsAsync.mockRejectedValue(new Error('native'));
    expect(await n.notificationAccess()).toBe('unavailable');
    expect(await load('web').notificationAccess()).toBe('unavailable');
  });

  it('only asks again when the phone still allows it', async () => {
    const n = load();
    expect(await n.ensurePermission()).toBe(true);
    expect(mockN.requestPermissionsAsync).not.toHaveBeenCalled();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    expect(await n.ensurePermission()).toBe(false);
    expect(mockN.requestPermissionsAsync).not.toHaveBeenCalled();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    expect(await n.ensurePermission()).toBe(true);
    mockN.requestPermissionsAsync.mockResolvedValue({ granted: false });
    expect(await n.ensurePermission()).toBe(false);
    expect(await load('web').ensurePermission()).toBe(false);
  });
});

describe('deviceTimeZone and loadPlannedInfo', () => {
  it('is the phone zone, or UTC when it cannot be known', () => {
    const n = load();
    expect(n.deviceTimeZone()).toBe('America/New_York');
    const spy = jest.spyOn(Intl, 'DateTimeFormat');
    spy.mockImplementationOnce(() => ({ resolvedOptions: () => ({ timeZone: '' }) }) as never);
    expect(n.deviceTimeZone()).toBe('UTC');
    spy.mockImplementationOnce(() => {
      throw new Error('no Intl');
    });
    expect(n.deviceTimeZone()).toBe('UTC');
    spy.mockRestore();
  });

  it('loadPlannedInfo reads what the last planning stored', async () => {
    mockDb.kvGet.mockResolvedValue({ count: 3, zone: 'UTC', at: 'x' });
    expect(await load().loadPlannedInfo()).toEqual({ count: 3, zone: 'UTC', at: 'x' });
    expect(mockDb.kvGet).toHaveBeenCalledWith('remindersPlanned');
  });
});

describe('applyReminders', () => {
  it('on the web nothing is cancelled or scheduled', async () => {
    await load('web').applyReminders(settings({ breakfast: { enabled: true, hour: 8, minute: 0 } }), texts);
    expect(mockN.getAllScheduledNotificationsAsync).not.toHaveBeenCalled();
    expect(mockDb.kvSet).not.toHaveBeenCalled();
  });

  it('everything off: old reminders are cancelled and the plan says 0', async () => {
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'old-1' }, { identifier: 'old-2' }]);
    await load().applyReminders(settings(), texts);
    expect(mockN.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0])).toEqual(['old-1', 'old-2']);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(planned()).toMatchObject({ count: 0, zone: 'America/New_York' });
  });

  it('reminders on but the phone has not allowed notifications: nothing scheduled and the plan says 0', async () => {
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    await load().applyReminders(settings({ breakfast: { enabled: true, hour: 8, minute: 0 } }), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(planned()?.count).toBe(0);
  });

  it('schedules each enabled meal on the days ahead, skipping what is already logged, on the «reminders» channel', async () => {
    mockDb.getEntriesInRange.mockImplementation(async (from: string) =>
      from === '2026-11-29' ? [{ date: '2026-11-29', meal: 'breakfast' }, { date: '2026-11-30', meal: 'breakfast' }] : [],
    );
    await load().applyReminders(settings({ breakfast: { enabled: true, hour: 8, minute: 0 } }), texts);
    const items = scheduled();
    expect(items.every((i) => i.content.title === 'B' && i.trigger.channelId === 'reminders')).toBe(true);
    const days = items.map((i) => `${i.trigger.date.getMonth() + 1}-${i.trigger.date.getDate()}`);
    expect(days).not.toContain('11-29');
    expect(days).not.toContain('11-30');
    expect(days).toContain('12-1');
    expect(planned()?.count).toBe(items.filter((i) => i.content.title === 'B').length);
  });

  it('a day of the week left out gets no reminder (Sundays off)', async () => {
    await load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 }, days: [1, 2, 3, 4, 5, 6] }), texts);
    expect(scheduled().some((i) => i.trigger.date.getDay() === 0)).toBe(false);
  });

  it('the water goal comes from the profile goals, and water reminders are planned', async () => {
    await load().applyReminders(settings({ water: { enabled: true, everyHours: 3 } }), texts);
    expect(scheduled().some((i) => i.content.title === 'W')).toBe(true);
    expect(mockDb.getWaterRange).toHaveBeenCalledWith('2026-11-29', '2026-12-03');
  });

  it('without goals yet, the water goal is 2000 ml: water already above it is not reminded', async () => {
    mockGoals.value = null;
    mockDb.getWaterRange.mockResolvedValue([{ date: '2026-11-29', ml: 2100 }]);
    await load().applyReminders(settings({ water: { enabled: true, everyHours: 2 } }), texts);
    const todayWater = scheduled().filter((i) => i.content.title === 'W' && i.trigger.date.getDate() === 29);
    expect(todayWater).toEqual([]);
    expect(scheduled().some((i) => i.content.title === 'W' && i.trigger.date.getDate() === 30)).toBe(true);
  });

  it('an end of fast still ahead is scheduled with its own title; one that already ended is not', async () => {
    mockDb.getActiveFast.mockResolvedValue({ id: 1, startedAt: NOW.getTime() - 3_600_000, endedAt: null, targetHours: 16 });
    await load().applyReminders(settings(), texts);
    const [fast] = scheduled();
    expect(fast!.content.title).toBe('ayuno 16');
    expect(fast!.trigger.date.getTime()).toBe(NOW.getTime() - 3_600_000 + 16 * 3_600_000);
    mockN.scheduleNotificationAsync.mockClear();
    mockDb.getActiveFast.mockResolvedValue({ id: 1, startedAt: NOW.getTime() - 20 * 3_600_000, endedAt: null, targetHours: 16 });
    await load().applyReminders(settings(), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('an end of fast is not scheduled without permission', async () => {
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    mockDb.getActiveFast.mockResolvedValue({ id: 1, startedAt: NOW.getTime(), endedAt: null, targetHours: 16 });
    await load().applyReminders(settings(), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('three days after the last logged day a kind comeback notice is scheduled, only if still ahead', async () => {
    mockDb.getEntriesInRange.mockImplementation(async (from: string) => (from === '2026-10-30' ? [{ date: '2026-11-28', meal: 'lunch' }, { date: '2026-11-27', meal: 'lunch' }] : []));
    await load().applyReminders(settings({ lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    const comeback = scheduled().filter((i) => i.content.title === 'CT');
    expect(comeback).toHaveLength(1);
    expect(comeback[0]!.trigger.date.getDate()).toBe(1);
    expect(comeback[0]!.trigger.date.getMonth()).toBe(11);
    mockN.scheduleNotificationAsync.mockClear();
    mockDb.getEntriesInRange.mockImplementation(async (from: string) => (from === '2026-10-30' ? [{ date: '2026-11-01', meal: 'lunch' }] : []));
    await load().applyReminders(settings({ lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    expect(scheduled().some((i) => i.content.title === 'CT')).toBe(false);
  });

  it('on Android the notification channel is created with the translated name', async () => {
    await load('android').applyReminders(settings({ lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    expect(mockN.setNotificationChannelAsync).toHaveBeenCalledWith('reminders', { name: 'Recordatorios', importance: 3 });
    mockN.setNotificationChannelAsync.mockClear();
    await load('ios').applyReminders(settings({ lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    expect(mockN.setNotificationChannelAsync).not.toHaveBeenCalled();
  });

  it('the new schedule is created first and the old reminders are cancelled only afterwards', async () => {
    const order: string[] = [];
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'old-1' }]);
    mockN.scheduleNotificationAsync.mockImplementation(async () => {
      order.push('schedule');
      return 'new';
    });
    mockN.cancelScheduledNotificationAsync.mockImplementation(async (id: string) => void order.push(`cancel:${id}`));
    await load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts);
    expect(order[order.length - 1]).toBe('cancel:old-1');
    expect(order.filter((o) => o === 'schedule').length).toBeGreaterThan(0);
    expect(order.indexOf('cancel:old-1')).toBeGreaterThan(order.lastIndexOf('schedule'));
  });

  it('audit E04: the planned counter is written only after the new schedule is in place, and not at all if it failed', async () => {
    const order: string[] = [];
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'old-1' }]);
    mockN.scheduleNotificationAsync.mockImplementation(async () => 'new');
    mockN.cancelScheduledNotificationAsync.mockImplementation(async (id: string) => void order.push(`cancel:${id}`));
    mockDb.kvSet.mockImplementation(async (k: string) => void order.push(`kv:${k}`));
    await load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts);
    expect(order).toEqual(['cancel:old-1', 'kv:remindersPlanned']);
    expect(planned()?.count).toBeGreaterThan(0);

    mockDb.kvSet.mockClear();
    mockN.scheduleNotificationAsync.mockRejectedValue(new Error('native failure'));
    await expect(load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts)).rejects.toThrow('native failure');
    expect(planned()).toBeUndefined();
  });

  it('if reading the data fails, the old reminders stay untouched', async () => {
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'old-1' }]);
    mockDb.getEntriesInRange.mockRejectedValue(new Error('db'));
    await expect(load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts)).rejects.toThrow('db');
    expect(mockN.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
  });

  it('if scheduling fails midway, what was just created is removed and the old reminders stay', async () => {
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'old-1' }]);
    let n = 0;
    mockN.scheduleNotificationAsync.mockImplementation(async () => {
      if (++n === 3) throw new Error('native failure');
      return `new-${n}`;
    });
    await expect(load().applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts)).rejects.toThrow('native failure');
    const cancelled = mockN.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0]);
    expect(cancelled).toEqual(['new-1', 'new-2']);
    expect(cancelled).not.toContain('old-1');
  });

  it('a second planning with nothing changed keeps every reminder: nothing new, nothing cancelled, no duplicates', async () => {
    const n = load();
    const s = settings({ dinner: { enabled: true, hour: 19, minute: 0 }, water: { enabled: true, everyHours: 2 } });
    await n.applyReminders(s, texts);
    const first = scheduled().length;
    expect(first).toBeGreaterThan(0);
    expect(scheduled().every((i) => typeof i.content.data[n.PLAN_KEY_FIELD] === 'string')).toBe(true);
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(pendingFromCalls());
    mockN.scheduleNotificationAsync.mockClear();
    await n.applyReminders(s, texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mockN.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
    expect(planned()?.count).toBe(first);
  });

  it('a duplicate left by an app closed mid-planning is cancelled; a changed time replaces only what changed', async () => {
    const n = load();
    await n.applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 }, lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    const pending = pendingFromCalls();
    const dup = { ...pending[0]!, identifier: 'dup-0' };
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([...pending, dup]);
    mockN.scheduleNotificationAsync.mockClear();
    await n.applyReminders(settings({ dinner: { enabled: true, hour: 20, minute: 0 }, lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    const cancelled = mockN.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0] as string);
    const dinners = pending.filter((p) => p.content.title === 'D').map((p) => p.identifier);
    expect(cancelled).toEqual(expect.arrayContaining([...dinners, 'dup-0']));
    expect(cancelled.some((id) => pending.find((p) => p.identifier === id)?.content.title === 'L')).toBe(false);
    expect(scheduled().every((i) => i.content.title === 'D' && i.trigger.date.getHours() === 20)).toBe(true);
  });

  it('a language change plans every reminder again with the new words', async () => {
    const n = load();
    await n.applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), texts);
    const pending = pendingFromCalls();
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(pending);
    mockN.scheduleNotificationAsync.mockClear();
    await n.applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 } }), { ...texts, dinner: 'Dinner' });
    expect(scheduled()).toHaveLength(pending.length);
    expect(scheduled().every((i) => i.content.title === 'Dinner')).toBe(true);
    expect(mockN.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0])).toEqual(pending.map((p) => p.identifier));
  });

  it('iOS 64 limit: when old and new together would pass it, the stale reminders are cancelled before scheduling', async () => {
    const order: string[] = [];
    const stale = Array.from({ length: 56 }, (_, i) => ({ identifier: `old-${i}`, content: { title: 'x', body: 'y', data: {} } }));
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(stale);
    mockN.scheduleNotificationAsync.mockImplementation(async () => {
      order.push('schedule');
      return 'new';
    });
    mockN.cancelScheduledNotificationAsync.mockImplementation(async (id: string) => void order.push(`cancel:${id}`));
    await load('ios').applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 }, lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    expect(order.lastIndexOf('cancel:old-55')).toBeLessThan(order.indexOf('schedule'));
    expect(order.filter((o) => o.startsWith('cancel:'))).toHaveLength(56);
    // Android has no such limit: the old ones go only after the new ones are in place.
    order.length = 0;
    await load('android').applyReminders(settings({ dinner: { enabled: true, hour: 19, minute: 0 }, lunch: { enabled: true, hour: 12, minute: 30 } }), texts);
    expect(order.indexOf('cancel:old-0')).toBeGreaterThan(order.lastIndexOf('schedule'));
  });

  it('the comeback notice respects the rest time', async () => {
    mockDb.getEntriesInRange.mockImplementation(async (from: string) => (from === '2026-10-30' ? [{ date: '2026-11-28', meal: 'lunch' }] : []));
    await load().applyReminders(
      settings({ lunch: { enabled: true, hour: 12, minute: 30 }, quiet: { enabled: true, start: 18 * 60, end: 7 * 60 } }),
      texts,
    );
    expect(scheduled().some((i) => i.content.title === 'CT')).toBe(false);
  });

  it('quick successive changes run one after another, and a failure does not block the next one', async () => {
    const order: string[] = [];
    mockN.getAllScheduledNotificationsAsync
      .mockImplementationOnce(async () => {
        await Promise.resolve();
        order.push('first');
        throw new Error('native failure');
      })
      .mockImplementationOnce(async () => {
        order.push('second');
        return [];
      });
    const n = load();
    const a = n.applyReminders(settings(), texts);
    const b = n.applyReminders(settings(), texts);
    await expect(a).rejects.toThrow('native failure');
    await b;
    expect(order).toEqual(['first', 'second']);
  });
});

describe('point 44: the daily supplements reminder', () => {
  it('plans nothing without a time, and with one plans it even when every other reminder is off (generic text, never a supplement name)', async () => {
    const n = load();
    await n.applyReminders(settings(), texts);
    expect(scheduled()).toHaveLength(0);
    mockSupp.time = { hour: 9, minute: 0 };
    await n.applyReminders(settings(), texts);
    const mine = scheduled().filter((s) => s.content.title === 'S');
    expect(mine).toHaveLength(7);
    expect(mine[0]!.content.body).toBe('body');
    expect(mine[0]!.trigger.date.getHours()).toBe(9);
  });

  it('a failing read of the list plans none and does not stop the other reminders', async () => {
    const n = load();
    mockSupp.time = { hour: 9, minute: 0 };
    mockSupp.fail = true;
    await expect(n.applyReminders(settings({ water: { enabled: true, everyHours: 2 } }), texts)).resolves.toBeUndefined();
    expect(scheduled().some((s) => s.content.title === 'S')).toBe(false);
  });
});

describe('the weekly check-in reminder (audit point 60)', () => {
  const mockPlan = jest.fn(async (..._a: unknown[]): Promise<Date[]> => []);
  /** notifications.ts with the slot startup.ts fills, from the same isolated module registry. */
  const loadWithCheckin = (): N => {
    let mod!: N;
    jest.isolateModules(() => {
      jest.doMock('react-native', () => ({ Platform: { OS: 'ios' } }));
      jest.doMock('expo-notifications', () => ({ ...mockN, AndroidImportance: { DEFAULT: 3 }, SchedulableTriggerInputTypes: { DATE: 'date' } }));
      jest.doMock('../../db/repo', () => mockDb);
      jest.doMock('../../store/app', () => ({ useApp: { getState: () => ({ goals: mockGoals.value }) } }));
      (require('../checkinReminderSlot') as typeof import('../checkinReminderSlot')).setCheckinReminderSource((now, quiet) => mockPlan(now, quiet));
      mod = require('../notifications') as N;
    });
    return mod;
  };
  const withCheckin = { ...texts, checkinTitle: 'Chequeo', checkinBody: 'Sin contenido' };

  it('is scheduled with its own words even when meals and water are off, with the rest time passed along', async () => {
    const when = [new Date(2026, 11, 2, 10), new Date(2026, 11, 9, 10)];
    mockPlan.mockResolvedValue(when);
    const quiet = { enabled: true, start: 1320, end: 420 };
    await loadWithCheckin().applyReminders(settings({ quiet }), withCheckin);
    expect(mockPlan).toHaveBeenCalledWith(expect.any(Date), quiet);
    const checkins = scheduled().filter((s) => s.content.title === 'Chequeo');
    expect(checkins.map((s) => s.trigger.date)).toEqual(when);
    expect(checkins[0]!.content.body).toBe('Sin contenido');
  });

  it('nothing without permission, without its texts, or when the plan has none to give', async () => {
    mockPlan.mockResolvedValue([new Date(2026, 11, 2, 10)]);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    await loadWithCheckin().applyReminders(settings(), withCheckin);
    expect(scheduled()).toHaveLength(0);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    await loadWithCheckin().applyReminders(settings(), texts);
    expect(scheduled()).toHaveLength(0);
    // Not registered yet (before start): none.
    await load().applyReminders(settings(), withCheckin);
    expect(scheduled()).toHaveLength(0);
    mockPlan.mockRejectedValue(new Error('db'));
    await loadWithCheckin().applyReminders(settings(), withCheckin);
    expect(scheduled()).toHaveLength(0);
  });
});

describe('the end of a rest between sets (L2-05)', () => {
  const withRest = { ...texts, restTitle: 'Descanso terminado', restBody: 'Sigue' };
  const restRun = (until: number) => ({ v: 1, owner: 'u1', routineId: 'r1', index: 1, restUntil: until, at: NOW.getTime() });
  const rests = () => scheduled().filter((s) => s.content.title === 'Descanso terminado');

  it('a rest ahead gets one notice at its end, marked as a rest; none once it is over or removed', async () => {
    const until = NOW.getTime() + 45_000;
    mockDb.kvGet.mockImplementation(async (k: string) => (k === 'routineRun' ? restRun(until) : null));
    await load().applyReminders(settings(), withRest);
    expect(rests()).toHaveLength(1);
    expect(rests()[0]!.trigger.date).toEqual(new Date(until));
    expect(rests()[0]!.content.data.type).toBe('restEnd');
    mockN.scheduleNotificationAsync.mockClear();
    mockDb.kvGet.mockImplementation(async (k: string) => (k === 'routineRun' ? restRun(NOW.getTime() - 1000) : null));
    await load().applyReminders(settings(), withRest);
    expect(rests()).toHaveLength(0);
    mockDb.kvGet.mockImplementation(async () => null);
    await load().applyReminders(settings(), withRest);
    expect(rests()).toHaveLength(0);
  });

  it('respects the settings: no permission (never asked from here), quiet hours, or no texts: no notice', async () => {
    const until = NOW.getTime() + 45_000;
    mockDb.kvGet.mockImplementation(async (k: string) => (k === 'routineRun' ? restRun(until) : null));
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    await load().applyReminders(settings(), withRest);
    expect(rests()).toHaveLength(0);
    expect(mockN.requestPermissionsAsync).not.toHaveBeenCalled();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    // 07:00 is inside a rest time of 22:00–07:30.
    await load().applyReminders(settings({ quiet: { enabled: true, start: 1320, end: 450 } }), withRest);
    expect(rests()).toHaveLength(0);
    await load().applyReminders(settings(), texts);
    expect(rests()).toHaveLength(0);
  });

  it('while the rest clock is on screen the notice shows no banner (the clock vibrates instead)', async () => {
    let mod!: typeof import('../restTimer');
    jest.isolateModules(() => {
      jest.doMock('react-native', () => ({ Platform: { OS: 'android' }, AppState: { currentState: 'active' } }));
      jest.doMock('expo-notifications', () => ({ ...mockN, AndroidImportance: { DEFAULT: 3 }, SchedulableTriggerInputTypes: { DATE: 'date' } }));
      jest.doMock('../../db/repo', () => mockDb);
      jest.doMock('../supplementsTaking', () => ({ supplementReminderTime: async () => null }));
      jest.doMock('../../store/app', () => ({ useApp: { getState: () => ({ goals: null }) } }));
      require('../notifications');
      mod = require('../restTimer') as typeof import('../restTimer');
    });
    const handler = mockN.setNotificationHandler.mock.calls.at(-1)![0] as { handleNotification: (n: unknown) => Promise<Record<string, boolean>> };
    const rest = { request: { content: { data: { type: 'restEnd' } } } };
    expect((await handler.handleNotification(rest)).shouldShowBanner).toBe(true);
    mod.setRestClockShowing(true);
    expect(await handler.handleNotification(rest)).toMatchObject({ shouldShowBanner: false, shouldShowList: false });
    expect((await handler.handleNotification({ request: { content: { data: { type: 'reto' } } } })).shouldShowBanner).toBe(true);
    mod.setRestClockShowing(false);
  });
});

describe('the plan-end notice (L3-21)', () => {
  const mockPlanEnd = jest.fn(async (..._a: unknown[]): Promise<{ serviceId: string; endDate: string; at: Date }[]> => []);
  const mockCapacity = jest.fn(async (..._a: unknown[]): Promise<Date | null> => null);
  const loadWithPlans = (): N => {
    let mod!: N;
    jest.isolateModules(() => {
      jest.doMock('react-native', () => ({ Platform: { OS: 'ios' } }));
      jest.doMock('expo-notifications', () => ({ ...mockN, AndroidImportance: { DEFAULT: 3 }, SchedulableTriggerInputTypes: { DATE: 'date' } }));
      jest.doMock('../../db/repo', () => mockDb);
      jest.doMock('../../store/app', () => ({ useApp: { getState: () => ({ goals: mockGoals.value }) } }));
      (require('../planNotices') as typeof import('../planNotices')).setPlanNoticeSource({ planEnd: (now, quiet) => mockPlanEnd(now, quiet), capacity: (now, quiet) => mockCapacity(now, quiet) });
      mod = require('../notifications') as N;
    });
    return mod;
  };
  const withPlanEnd = { ...texts, planEndTitle: 'Fin', planEndBody: (d: string) => `termina ${d}` };

  it('is scheduled once with the plan\'s last day, marked so a tap opens «Mi plan»', async () => {
    const at = new Date(2026, 11, 26, 10);
    mockPlanEnd.mockResolvedValue([{ serviceId: 's1', endDate: '2026-12-31', at }]);
    await loadWithPlans().applyReminders(settings({ planEnd: true }), withPlanEnd);
    const ends = scheduled().filter((s) => s.content.title === 'Fin');
    expect(ends).toHaveLength(1);
    expect(ends[0]!.trigger.date).toEqual(at);
    expect(ends[0]!.content.body).toBe('termina 2026-12-31');
    expect(ends[0]!.content.data.type).toBe('plan_end');
  });

  it('nothing with its switch off, without permission, without its texts, or when the read fails', async () => {
    mockPlanEnd.mockResolvedValue([{ serviceId: 's1', endDate: '2026-12-31', at: new Date(2026, 11, 26, 10) }]);
    await loadWithPlans().applyReminders(settings({ planEnd: false }), withPlanEnd);
    expect(scheduled()).toHaveLength(0);
    await loadWithPlans().applyReminders(settings({ planEnd: true }), texts);
    expect(scheduled()).toHaveLength(0);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    await loadWithPlans().applyReminders(settings({ planEnd: true }), withPlanEnd);
    expect(scheduled()).toHaveLength(0);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    mockPlanEnd.mockRejectedValue(new Error('db'));
    await loadWithPlans().applyReminders(settings({ planEnd: true }), withPlanEnd);
    expect(scheduled()).toHaveLength(0);
  });

  it('reminderTexts gives the title and the line with the date in the reminders\' language', () => {
    const t = jest.fn((key: string, opts?: Record<string, unknown>) => (key === 'reminders.notif.locale' ? 'es' : opts ? `${key}:${JSON.stringify(opts)}` : key));
    const r = load().reminderTexts(t as never);
    expect(r.planEndTitle).toBe('reminders.notif.planEndTitle');
    expect(r.planEndBody!('2026-12-31')).toBe('reminders.notif.planEndBody:{"date":"jueves, 31 de diciembre"}');
  });

  it('L3-22: «Avísame el lunes» is planned at the time the source gives (the server\'s resetsAt), with words that promise no slot', async () => {
    const at = new Date(2026, 11, 14, 7, 0);
    mockPlanEnd.mockResolvedValue([]);
    mockCapacity.mockResolvedValue(at);
    const quiet = { enabled: true, start: 1320, end: 420 };
    const withCapacity = { ...texts, capacityTitle: 'Semana nueva', capacityBody: 'No te guardamos cupo' };
    await loadWithPlans().applyReminders(settings({ quiet }), withCapacity);
    expect(mockCapacity).toHaveBeenCalledWith(expect.any(Date), quiet);
    const notices = scheduled().filter((s) => s.content.title === 'Semana nueva');
    expect(notices.map((s) => s.trigger.date)).toEqual([at]);
    expect(notices[0]!.content.data.type).toBe('plan_capacity');
    // Without permission or without its texts: none.
    mockN.scheduleNotificationAsync.mockClear();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    await loadWithPlans().applyReminders(settings(), withCapacity);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    await loadWithPlans().applyReminders(settings(), texts);
    expect(scheduled()).toHaveLength(0);
  });
});

describe('time-zone change with the app alive (QA 54 step 11)', () => {
  // Jest's engine zone is New York (UTC−5 in winter); the phone now reports Santo Domingo (UTC−4), as after a trip: the
  // local Date fields the plan uses still carry New York's offset, like Hermes after ACTION_TIMEZONE_CHANGED.
  const SD = 'America/Santo_Domingo';
  const hourIn = (zone: string, d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);

  it('meal reminders ring at the meal time of the zone the phone is in now, and the plan records that zone', async () => {
    mockZone.value = SD;
    await load('android').applyReminders(settings({ breakfast: { enabled: true, hour: 7, minute: 55 }, dinner: { enabled: true, hour: 19, minute: 12 } }), texts);
    const items = scheduled();
    expect(items.length).toBeGreaterThan(0);
    for (const i of items) expect(hourIn(SD, i.trigger.date)).toBe(i.content.title === 'B' ? '07:55' : '19:12');
    // The key carries the moved instant, so the next planning recognises these alarms instead of the old ones.
    for (const i of items) expect(i.content.data.cfPlanKey).toContain(`|${i.trigger.date.getTime()}|`);
    expect(planned()?.zone).toBe(SD);
  });

  it('the alarms planned in the old zone are replaced, never doubled', async () => {
    const n = load('android');
    const meal = settings({ breakfast: { enabled: true, hour: 7, minute: 55 } });
    await n.applyReminders(meal, texts); // planned in New York
    const before = pendingFromCalls();
    expect(scheduled().every((i) => hourIn('America/New_York', i.trigger.date) === '07:55')).toBe(true);
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(before);
    mockN.scheduleNotificationAsync.mockClear();
    mockN.cancelScheduledNotificationAsync.mockClear();
    mockZone.value = SD; // the app comes back to the front in Santo Domingo
    await n.applyReminders(meal, texts);
    const after = scheduled();
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((i) => hourIn(SD, i.trigger.date) === '07:55')).toBe(true);
    // Each old alarm is cancelled, so only the new ones stay pending.
    expect(mockN.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0]).sort()).toEqual(before.map((p) => p.identifier).sort());
  });

  it('the end of a fast is an absolute instant and does not move', async () => {
    mockZone.value = SD;
    mockDb.getActiveFast.mockResolvedValue({ id: 1, startedAt: NOW.getTime() - 3_600_000, endedAt: null, targetHours: 16 });
    await load().applyReminders(settings(), texts);
    const [fast] = scheduled();
    expect(fast!.trigger.date.getTime()).toBe(NOW.getTime() - 3_600_000 + 16 * 3_600_000);
  });

  it('toCurrentZone: identity when the zones agree, moves wall-clock requests only, drops one that falls in the past', () => {
    const n = load();
    const content = { title: 'B', body: 'b' };
    const wall = { tag: 'breakfast', key: 'k1', content, date: new Date(2026, 10, 29, 7, 30), wall: true };
    const abs = { tag: 'fast', key: 'k2', content, date: new Date(2026, 10, 29, 9, 0) };
    const same = n.toCurrentZone([wall, abs], 'America/New_York', NOW.getTime());
    expect(same[0]).toBe(wall);
    expect(same[1]).toBe(abs);
    // 07:30 in Santo Domingo is 06:30 in New York: already past at 07:00 New York time, so it is dropped.
    expect(n.toCurrentZone([wall, abs], SD, NOW.getTime())).toEqual([abs]);
    const later = { ...wall, date: new Date(2026, 10, 29, 9, 0) };
    const [moved] = n.toCurrentZone([later], SD, NOW.getTime());
    expect(hourIn(SD, moved!.date)).toBe('09:00');
    expect(moved!.key).toBe(`breakfast|${moved!.date.getTime()}|B|b`);
  });
});
