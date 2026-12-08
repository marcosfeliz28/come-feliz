/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- notifications.ts keeps a queue and the platform changes per test, so it is loaded fresh */
/*
 * «Mensajes diarios del reto» (owner request, 8 Dec 2026): the example's 28 + 28 tips (length, both languages, no banned
 * words), tips in published content (optional, so older content stays valid), the 8:00 notices of the next days, the tap
 * route, scheduling and cancelling through notifications.ts, and the on/off switch.
 */
import { exampleTemplate, guideDay, GUIDE_DAYS, setPublishedTemplate, templateCatalog } from '../guideExample';
import { fillTipsFromExample, parseGuideTemplate, type GuideTemplate } from '../guideTemplate';
import { EXAMPLE_TIP_CHARS, EXAMPLE_TIPS, parseDayTip, TIP_MAX_CHARS, tipText } from '../guideTips';
import { RETO_TIP_DAYS, RETO_TIP_HOUR, retoDayParam, retoTipMinutes, retoTipNotices, retoTipRoute } from '../retoTips';
import { sanitizeReminders } from '../validate';
import { DEFAULT_REMINDERS } from '../../store/app';

const cat = templateCatalog();
afterEach(() => setPublishedTemplate(null));

describe('the example tips', () => {
  const all = (['cut', 'bulk'] as const).flatMap((goal) => EXAMPLE_TIPS[goal].map((tip, i) => ({ goal, day: i + 1, tip })));

  it('one per day for Secado and Aumento, in Spanish and English, at most 140 characters, and different between the two', () => {
    expect(EXAMPLE_TIPS.cut).toHaveLength(GUIDE_DAYS);
    expect(EXAMPLE_TIPS.bulk).toHaveLength(GUIDE_DAYS);
    for (const { tip } of all) {
      for (const text of [tip.es, tip.en]) {
        expect(text.trim()).toBe(text);
        expect(text.length).toBeGreaterThan(20);
        expect(text.length).toBeLessThanOrEqual(EXAMPLE_TIP_CHARS);
      }
    }
    expect(new Set(all.map((x) => x.tip.es)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.tip.en)).size).toBe(all.length);
  });

  it('no medical claims, nothing guaranteed or cured, no skipping meals, no training through pain', () => {
    const banned = [/garantiz/i, /\bcura/i, /\bcurar/i, /médic/i, /medic/i, /guarante/i, /\bcures?\b/i, /\bdoctor/i, /sáltate|salta(r)? (la|una) comida|skip (a |your )?meal/i, /aunque (te )?duela|through (the )?pain|no pain/i, /\bayun/i, /\bfast(ing)?\b/i];
    for (const { goal, day, tip } of all) {
      for (const text of [tip.es, tip.en]) {
        for (const word of banned) expect({ goal, day, text, hit: word.test(text) }).toEqual({ goal, day, text, hit: false });
      }
    }
    // Pain means stopping (owner: «si sientes dolor, para» is fine).
    expect(all.some(({ tip }) => /si sientes dolor[^.]*para/i.test(tip.es))).toBe(true);
  });

  it('the review sheet for Marcos lists every tip as the app has it', () => {
    const fs = require('node:fs') as { readFileSync(p: string, enc: string): string };
    // Jest runs from the project root.
    const sheet = fs.readFileSync(`${process.cwd()}/docs/RETOS-CONSEJOS-DIARIOS-PARA-REVISAR.md`, 'utf8');
    for (const { tip } of all) {
      expect(sheet).toContain(tip.es);
      expect(sheet).toContain(tip.en);
    }
  });

  it('day 28 celebrates and week 4 names its progression', () => {
    for (const goal of ['cut', 'bulk'] as const) {
      expect(EXAMPLE_TIPS[goal][27]!.es).toMatch(/Día 28/);
      expect(EXAMPLE_TIPS[goal][21]!.es).toMatch(/Semana 4/);
    }
  });

  it('each day of the example carries its own goal tip', () => {
    for (let day = 1; day <= GUIDE_DAYS; day++) {
      expect(guideDay('cut', day).tip).toEqual(EXAMPLE_TIPS.cut[day - 1]);
      expect(guideDay('bulk', day).tip).toEqual(EXAMPLE_TIPS.bulk[day - 1]);
    }
  });
});

describe('tips in published content', () => {
  it('the example template round-trips with its tips; Aumento derived from Secado keeps its own (tipBulk)', () => {
    const t = parseGuideTemplate(exampleTemplate(), cat);
    expect(t.cut[0]!.tip).toEqual(EXAMPLE_TIPS.cut[0]);
    expect(t.cut[0]!.tipBulk).toEqual(EXAMPLE_TIPS.bulk[0]);
    // As the Central publishes it: no own Aumento days.
    const own = parseGuideTemplate({ ...exampleTemplate(), id: 'marcos-tips', bulk: undefined }, cat);
    setPublishedTemplate(own);
    expect(guideDay('cut', 5).tip).toEqual(EXAMPLE_TIPS.cut[4]);
    expect(guideDay('bulk', 5).tip).toEqual(EXAMPLE_TIPS.bulk[4]);
  });

  it('older content without tips stays valid and shows none (never the example tips over other days)', () => {
    const example = exampleTemplate();
    const strip = ({ rest, meals, routine }: GuideTemplate['cut'][number]) => ({ rest, meals, routine });
    const old = { v: 1, id: 'marcos-old', title: 'Reto', cut: example.cut.map(strip), messages: example.cut.map(() => '') };
    const t = parseGuideTemplate(old, cat);
    expect(t.cut.every((d) => d.tip === undefined && d.tipBulk === undefined)).toBe(true);
    setPublishedTemplate(t);
    expect(guideDay('cut', 1).tip).toBeUndefined();
    expect(guideDay('bulk', 1).tip).toBeUndefined();
  });

  it('a tip must have both strings and at most 160 characters each; empty counts as none', () => {
    expect(parseDayTip(undefined)).toBeUndefined();
    expect(parseDayTip({ es: '  ', en: '' })).toBeUndefined();
    expect(parseDayTip({ es: ' Hola ', en: '' })).toEqual({ es: 'Hola', en: '' });
    expect(parseDayTip({ es: 'x'.repeat(TIP_MAX_CHARS), en: 'y' })).toEqual({ es: 'x'.repeat(TIP_MAX_CHARS), en: 'y' });
    expect(parseDayTip({ es: 'x'.repeat(TIP_MAX_CHARS + 1), en: 'y' })).toBeNull();
    expect(parseDayTip({ es: 'solo' })).toBeNull();
    expect(parseDayTip('texto')).toBeNull();
    const base = exampleTemplate();
    const withTip = (tip: unknown) => ({ ...base, cut: [{ ...base.cut[0]!, tip }, ...base.cut.slice(1)] });
    expect(() => parseGuideTemplate(withTip({ es: 'x'.repeat(161), en: 'ok' }), cat)).toThrow('bad_template:day1.tip');
    expect(() => parseGuideTemplate({ ...base, cut: [{ ...base.cut[0]!, tipBulk: 3 }, ...base.cut.slice(1)] }, cat)).toThrow('bad_template:day1.tipBulk');
  });

  it('tipText falls back to the other language when one is empty', () => {
    expect(tipText({ es: 'Hola', en: '' }, 'en')).toBe('Hola');
    expect(tipText({ es: 'Hola', en: 'Hi' }, 'en')).toBe('Hi');
    expect(tipText(undefined, 'es')).toBe('');
  });

  it('the Central fills the tips of content published before tips existed, and leaves content with tips as it is', () => {
    const example = exampleTemplate();
    const strip = ({ rest, meals, routine }: GuideTemplate['cut'][number]) => ({ rest, meals, routine });
    const old: GuideTemplate = { v: 1, id: 'marcos-old', title: 'Reto', cut: example.cut.map(strip) };
    const { template, filled } = fillTipsFromExample(old, example);
    expect(filled).toBe(GUIDE_DAYS * 2);
    expect(template.cut[0]!.tip).toEqual(EXAMPLE_TIPS.cut[0]);
    expect(template.cut[0]!.tipBulk).toEqual(EXAMPLE_TIPS.bulk[0]);
    expect(fillTipsFromExample(template, example).filled).toBe(0);
    // Published with tips, one of them cleared on purpose: it does not come back.
    const withTips: GuideTemplate = { ...old, cut: old.cut.map((d, i) => (i === 2 ? { ...d, tip: { es: 'Mío', en: 'Mine' } } : d)) };
    const kept = fillTipsFromExample(withTips, example);
    expect(kept.filled).toBe(0);
    expect(kept.template).toBe(withTips);
    expect(kept.template.cut[0]!.tip).toBeUndefined();
  });
});

describe('the 8:00 notices of the next days', () => {
  const tipFor = (day: number) => `tip ${day}`;

  it('the next 7 days at 8:00 local, numbered from the start day', () => {
    const now = new Date(2026, 11, 8, 7, 0); // 07:00, before today's notice
    const notices = retoTipNotices({ startDate: '2026-12-06', now, tipFor });
    expect(notices).toHaveLength(RETO_TIP_DAYS);
    expect(notices.map((n) => n.day)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(notices[0]!.at).toEqual(new Date(2026, 11, 8, RETO_TIP_HOUR, 0));
    expect(notices[6]!.at).toEqual(new Date(2026, 11, 14, 8, 0));
    expect(notices.every((n) => n.at.getHours() === 8 && n.at.getMinutes() === 0)).toBe(true);
    expect(notices[0]!.body).toBe('tip 3');
  });

  it('a moment already past is not planned; a challenge starting tomorrow begins with day 1', () => {
    const after8 = new Date(2026, 11, 8, 9, 30);
    expect(retoTipNotices({ startDate: '2026-12-06', now: after8, tipFor })[0]!.day).toBe(4);
    const tomorrow = retoTipNotices({ startDate: '2026-12-09', now: after8, tipFor });
    expect(tomorrow[0]).toEqual({ day: 1, at: new Date(2026, 11, 9, 8, 0), body: 'tip 1' });
    expect(tomorrow).toHaveLength(6);
  });

  it('stops at day 28 and plans nothing once the challenge is over', () => {
    const now = new Date(2026, 11, 8, 6, 0);
    const end = retoTipNotices({ startDate: addDaysKey('2026-12-08', -25), now, tipFor }); // today is day 26
    expect(end.map((n) => n.day)).toEqual([26, 27, 28]);
    expect(retoTipNotices({ startDate: addDaysKey('2026-12-08', -28), now, tipFor })).toEqual([]); // day 29: over
  });

  it('a day without a tip sends nothing; inside the rest time it waits for the rest time to end', () => {
    const now = new Date(2026, 11, 8, 6, 0);
    expect(retoTipNotices({ startDate: '2026-12-08', now, tipFor: (d) => (d % 2 ? 'odd' : '  ') }).map((n) => n.day)).toEqual([1, 3, 5, 7]);
    const quiet = { enabled: true, start: 22 * 60, end: 9 * 60 };
    expect(retoTipMinutes(quiet)).toBe(9 * 60);
    expect(retoTipMinutes({ ...quiet, enabled: false })).toBe(8 * 60);
    expect(retoTipMinutes({ enabled: true, start: 22 * 60, end: 7 * 60 })).toBe(8 * 60);
    expect(retoTipNotices({ startDate: '2026-12-08', now, quiet, tipFor })[0]!.at).toEqual(new Date(2026, 11, 8, 9, 0));
  });

  it('a tap opens the challenge on that day; anything else is not ours', () => {
    expect(retoTipRoute({ type: 'reto', day: 5 })).toEqual({ pathname: '/guide', params: { day: '5' } });
    expect(retoTipRoute({ type: 'reto', day: 29 })).toBeNull();
    expect(retoTipRoute({ type: 'chat' })).toBeNull();
    expect(retoTipRoute(null)).toBeNull();
    expect(retoDayParam('7')).toBe(7);
    expect(retoDayParam(['12'])).toBe(12);
    expect(retoDayParam('0')).toBeNull();
    expect(retoDayParam('29')).toBeNull();
    expect(retoDayParam('3x')).toBeNull();
    expect(retoDayParam(undefined)).toBeNull();
  });
});

function addDaysKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

describe('the switch «Mensajes diarios del reto»', () => {
  it('on by default, also for settings saved before it existed; only an explicit off turns it off', () => {
    expect(DEFAULT_REMINDERS.retoTips).toBe(true);
    expect(sanitizeReminders(undefined, DEFAULT_REMINDERS).retoTips).toBe(true);
    expect(sanitizeReminders({ breakfast: { enabled: true, hour: 7, minute: 0 } }, DEFAULT_REMINDERS).retoTips).toBe(true);
    expect(sanitizeReminders({ retoTips: false }, DEFAULT_REMINDERS).retoTips).toBe(false);
    expect(sanitizeReminders({ retoTips: 'no' }, DEFAULT_REMINDERS).retoTips).toBe(true);
  });
});

/* ---------- scheduling through notifications.ts ---------- */

const mockN = {
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
};
const mockDb = { getActiveFast: jest.fn(), getEntriesInRange: jest.fn(), getWaterRange: jest.fn(), kvGet: jest.fn(), kvSet: jest.fn() };
const mockSource = jest.fn();

type N = typeof import('../notifications');
function loadNotifications(os = 'ios', withSource = true): N {
  let mod!: N;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    jest.doMock('expo-notifications', () => ({ ...mockN, AndroidImportance: { DEFAULT: 3 }, SchedulableTriggerInputTypes: { DATE: 'date' } }));
    jest.doMock('../../db/repo', () => mockDb);
    jest.doMock('../supplementsTaking', () => ({ supplementReminderTime: async () => null }));
    jest.doMock('../../store/app', () => ({ useApp: { getState: () => ({ goals: { waterMl: 2000 } }) } }));
    if (withSource) (require('../retoTips') as typeof import('../retoTips')).setRetoTipSource((now, quiet, locale) => mockSource(now, quiet, locale));
    mod = require('../notifications') as N;
  });
  return mod;
}

const NOW = new Date(2026, 11, 8, 7, 0); // Tuesday 8 December 2026, 07:00 local
const texts = {
  breakfast: 'B', lunch: 'L', dinner: 'D', water: 'W', supplements: 'S', body: 'body', channel: 'Recordatorios',
  fastDone: (h: number) => `ayuno ${h}`, comebackTitle: 'CT', comebackBody: 'CB',
  retoTitle: (day: number) => `Día ${day} de tu reto`,
};
const off = { enabled: false, hour: 8, minute: 0 };
const settings = (over: Record<string, unknown> = {}) =>
  ({
    breakfast: { ...off }, lunch: { ...off, hour: 12, minute: 30 }, dinner: { ...off, hour: 19 }, water: { enabled: false, everyHours: 2 },
    quiet: { enabled: false, start: 1320, end: 420 }, days: [0, 1, 2, 3, 4, 5, 6], retoTips: true, ...over,
  }) as never;
type Scheduled = { content: { title: string; body: string; data: Record<string, unknown> }; trigger: { date: Date } };
const scheduled = () => mockN.scheduleNotificationAsync.mock.calls.map(([arg]) => arg as Scheduled);
const retos = () => scheduled().filter((s) => s.content.data.type === 'reto');

describe('scheduling the daily tips', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, doNotFake: ['nextTick', 'setImmediate', 'clearImmediate', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'] });
    jest.clearAllMocks();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([]);
    mockN.cancelScheduledNotificationAsync.mockResolvedValue(undefined);
    let id = 0;
    mockN.scheduleNotificationAsync.mockImplementation(async () => `new-${++id}`);
    mockDb.getActiveFast.mockResolvedValue(null);
    mockDb.getEntriesInRange.mockResolvedValue([]);
    mockDb.getWaterRange.mockResolvedValue([]);
    mockDb.kvSet.mockResolvedValue(undefined);
    // A Secado challenge that started two days ago, with the example's tips.
    mockSource.mockImplementation(async (now: Date, quiet: unknown) =>
      retoTipNotices({ startDate: '2026-12-06', now, quiet: quiet as never, tipFor: (d) => EXAMPLE_TIPS.cut[d - 1]!.es }),
    );
  });
  afterEach(() => jest.useRealTimers());

  it('one per day at 8:00 for the next 7 days, «Día N de tu reto» with the tip, even with every other reminder off', async () => {
    await loadNotifications().applyReminders(settings(), texts);
    const r = retos();
    expect(r).toHaveLength(7);
    expect(r.map((s) => s.content.title)).toEqual([3, 4, 5, 6, 7, 8, 9].map((d) => `Día ${d} de tu reto`));
    expect(r[0]!.content.body).toBe(EXAMPLE_TIPS.cut[2]!.es);
    expect(r[0]!.content.data).toMatchObject({ type: 'reto', day: 3 });
    expect(r.map((s) => s.trigger.date)).toEqual([8, 9, 10, 11, 12, 13, 14].map((d) => new Date(2026, 11, d, 8, 0)));
  });

  it('planned again the same way, nothing changes; once the challenge ends or is removed, every notice is cancelled', async () => {
    const n = loadNotifications();
    await n.applyReminders(settings(), texts);
    const pending = scheduled().map((s, i) => ({ identifier: `kept-${i}`, content: s.content }));
    mockN.scheduleNotificationAsync.mockClear();
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(pending);
    await n.applyReminders(settings(), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mockN.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
    // The challenge is over (or removed): the source has nothing to give.
    mockSource.mockResolvedValue([]);
    await n.applyReminders(settings(), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mockN.cancelScheduledNotificationAsync.mock.calls.map(([id]) => id).sort()).toEqual(pending.map((p) => p.identifier).sort());
  });

  it('the switch off cancels them; no permission, no texts or no source plans none', async () => {
    const n = loadNotifications();
    await n.applyReminders(settings(), texts);
    const pending = scheduled().map((s, i) => ({ identifier: `kept-${i}`, content: s.content }));
    mockN.scheduleNotificationAsync.mockClear();
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(pending);
    await n.applyReminders(settings({ retoTips: false }), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mockN.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(7);

    mockN.getAllScheduledNotificationsAsync.mockResolvedValue([]);
    mockN.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    await n.applyReminders(settings(), texts);
    expect(mockN.scheduleNotificationAsync).not.toHaveBeenCalled();
    // The planning never asks for permission itself.
    expect(mockN.requestPermissionsAsync).not.toHaveBeenCalled();
    mockN.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    const { retoTitle: _omit, ...withoutReto } = texts;
    await n.applyReminders(settings(), withoutReto);
    await loadNotifications('ios', false).applyReminders(settings(), texts);
    mockSource.mockRejectedValue(new Error('db'));
    await n.applyReminders(settings(), texts);
    expect(retos()).toHaveLength(0);
  });

  it('the tip goes in the language of the texts (Spanish when they do not say)', async () => {
    await loadNotifications().applyReminders(settings(), { ...texts, locale: 'en' });
    expect(mockSource).toHaveBeenLastCalledWith(expect.any(Date), expect.anything(), 'en');
    await loadNotifications().applyReminders(settings(), texts);
    expect(mockSource).toHaveBeenLastCalledWith(expect.any(Date), expect.anything(), 'es');
    const t = jest.fn((key: string) => (key === 'reminders.notif.locale' ? 'en' : key));
    expect(loadNotifications().reminderTexts(t as never).locale).toBe('en');
  });

  it('the language of the texts is in the key: another language plans them again', async () => {
    const n = loadNotifications();
    await n.applyReminders(settings(), texts);
    const pending = scheduled().map((s, i) => ({ identifier: `kept-${i}`, content: s.content }));
    mockN.scheduleNotificationAsync.mockClear();
    mockN.getAllScheduledNotificationsAsync.mockResolvedValue(pending);
    await n.applyReminders(settings(), { ...texts, retoTitle: (d: number) => `Day ${d} of your challenge` });
    expect(retos()).toHaveLength(7);
    expect(retos()[0]!.content.title).toBe('Day 3 of your challenge');
  });

  it('on iOS the plan never passes 64: the soonest are kept, the daily tips among them', async () => {
    const all = settings({
      breakfast: { enabled: true, hour: 7, minute: 30 },
      lunch: { enabled: true, hour: 12, minute: 30 },
      dinner: { enabled: true, hour: 19, minute: 0 },
      water: { enabled: true, everyHours: 2 },
    });
    // 54 meal and water reminders plus 14 days of tips (a longer window than the app uses) would be 68.
    mockSource.mockImplementation(async (now: Date) => retoTipNotices({ startDate: '2026-12-06', now, days: 14, tipFor: (d) => `tip ${d}` }));
    await loadNotifications('ios').applyReminders(all, texts);
    expect(scheduled().length).toBe(64);
    // The 4 furthest away are left for a later planning; the next 7 days of tips are all there.
    expect(retos().map((s) => s.content.data.day)).toEqual(expect.arrayContaining([3, 4, 5, 6, 7, 8, 9]));
    const last = Math.max(...scheduled().map((s) => s.trigger.date.getTime()));
    expect(new Date(last) < new Date(2026, 11, 19, 8, 0)).toBe(true);
    // Android has no such limit: everything planned.
    mockN.scheduleNotificationAsync.mockClear();
    await loadNotifications('android').applyReminders(all, texts);
    expect(scheduled().length).toBeGreaterThan(64);
  });
});
