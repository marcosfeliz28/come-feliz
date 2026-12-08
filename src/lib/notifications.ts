import * as Notifications from 'expo-notifications';
import type { TFunction } from 'i18next';
import { AppState, Platform } from 'react-native';

import { getActiveFast, getEntriesInRange, getWaterRange, kvGet, kvSet } from '../db/repo';
import { useApp, type ReminderSettings } from '../store/app';
import { addDays, todayKey } from './dates';
import { fastStatus } from './fasting';
import { supplementReminderTime } from './supplementsTaking';
import { checkinReminderSource } from './checkinReminderSlot';
import { comebackAt, inQuietHours, MEAL_DAYS, planReminders, WATER_DAYS } from './reminderPlan';
import { REST_NOTICE_TYPE, restClockShowing, restEndAt } from './restTimer';
import { RETO_TIP_TYPE, retoTipSource } from './retoTips';
import { CAPACITY_NOTICE_TYPE, PLAN_END_NOTICE_TYPE, planNoticeSource } from './planNotices';
import { formatDateLongInline } from './format';
import { currentTimeZone, toZoneWallClock } from './wallClock';
import type { Locale } from './types';

export type ReminderTexts = {
  breakfast: string;
  lunch: string;
  dinner: string;
  water: string;
  /** Generic on purpose (point 44): the lock screen never shows which supplements a person takes. */
  supplements: string;
  body: string;
  channel: string;
  /** «Terminaste tu ayuno de 16 horas». */
  fastDone: (hours: number) => string;
  /** One kind notice after a few days without logging (improvement 14). */
  comebackTitle: string;
  comebackBody: string;
  /** The weekly check-in (point 60): no content, only that it is the day. Without them, none is planned. */
  checkinTitle?: string;
  checkinBody?: string;
  /** The end of a rest between sets (L2-05, restTimer.ts). Without them, none is planned. */
  restTitle?: string;
  restBody?: string;
  /** «Día N de tu reto»: the title of the challenge's daily tip (retoTips.ts). Without it, none is planned. */
  retoTitle?: (day: number) => string;
  /** «Tu plan termina pronto» and its line with the plan's last day (L3-21, planNotices.ts). Without them, none is planned. */
  planEndTitle?: string;
  planEndBody?: (endDate: string) => string;
  /** «Empezó una semana nueva de cupos» (L3-22): no slot is promised. Without them, none is planned. */
  capacityTitle?: string;
  capacityBody?: string;
  /** The language of these texts: the tip (written in both) is sent in the same one. */
  locale?: Locale;
};

/** The notification texts in the app's language. */
export const reminderTexts = (t: TFunction): ReminderTexts => ({
  breakfast: t('reminders.notif.breakfast'),
  lunch: t('reminders.notif.lunch'),
  dinner: t('reminders.notif.dinner'),
  water: t('reminders.notif.water'),
  supplements: t('reminders.notif.supplements'),
  body: t('reminders.notif.body'),
  channel: t('reminders.title'),
  fastDone: (hours) => t('fasting.notifDone', { hours }),
  comebackTitle: t('reminders.notif.comebackTitle'),
  comebackBody: t('reminders.notif.comebackBody'),
  checkinTitle: t('reminders.notif.checkinTitle'),
  checkinBody: t('reminders.notif.checkinBody'),
  restTitle: t('reminders.notif.restTitle'),
  restBody: t('reminders.notif.restBody'),
  retoTitle: (day) => t('reminders.notif.retoTitle', { day }),
  planEndTitle: t('reminders.notif.planEndTitle'),
  planEndBody: (endDate) => t('reminders.notif.planEndBody', { date: formatDateLongInline(endDate, t('reminders.notif.locale') === 'en' ? 'en' : 'es') }),
  capacityTitle: t('reminders.notif.capacityTitle'),
  capacityBody: t('reminders.notif.capacityBody'),
  locale: t('reminders.notif.locale') === 'en' ? 'en' : 'es',
});

// The web version has no scheduled notifications (the browser can't wake the page up): nothing is set up there.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      // The end of a rest while its clock is on screen: the clock already vibrates and speaks, no banner on top (L2-05).
      const data = (notification as { request?: { content?: { data?: Record<string, unknown> | null } } } | undefined)?.request?.content?.data;
      const quiet = data?.type === REST_NOTICE_TYPE && AppState.currentState === 'active' && restClockShowing();
      return { shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: !quiet, shouldShowList: !quiet };
    },
  });
}

/**
 * Whether reminders can actually go off (redesign of 2 October 2026, REC01): a switch that is on is
 * only a wish until the phone allows notifications. 'blocked' can no longer be asked for in the app
 * (the person goes to the phone's settings); 'unavailable' is the web version, which has none.
 */
export type NotificationAccess = 'granted' | 'undetermined' | 'blocked' | 'unavailable';

export async function notificationAccess(): Promise<NotificationAccess> {
  if (Platform.OS === 'web') return 'unavailable';
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return 'granted';
    return current.canAskAgain ? 'undetermined' : 'blocked';
  } catch {
    return 'unavailable';
  }
}

/** What the last planning really scheduled, and in which time zone (kept so the screen can say it). */
export type PlannedInfo = { count: number; zone: string; at: string };
const PLANNED_KEY = 'remindersPlanned';

export const loadPlannedInfo = () => kvGet<PlannedInfo>(PLANNED_KEY);

/**
 * The phone's time zone (IANA name, e.g. America/Santo_Domingo), read fresh from the native side on every call: after a
 * zone change with the app alive, the JS engine's own idea of the zone is stale (src/lib/wallClock.ts).
 */
export const deviceTimeZone = () => currentTimeZone();

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function ensureChannel(name: string) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name,
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

let queue: Promise<void> = Promise.resolve();

/**
 * Cancels every scheduled reminder and schedules the enabled ones again for the next days, skipping
 * what is already logged (src/lib/reminderPlan.ts), plus the end of a running fast. Calls are queued,
 * so quick successive changes can't interleave: the last call always wins.
 */
export function applyReminders(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
  const run = queue.then(() => reschedule(settings, texts));
  queue = run.catch(() => undefined);
  return run;
}

/**
 * `data`: what a tap needs besides the plan key (the challenge's day, retoTips.ts). `wall`: the date was built from a
 * wall-clock time (8:00, the meal times, the rest time) with local Date fields, so it follows the phone's current zone
 * (wallClock.ts); without it the date is an absolute instant (the end of a fast or a rest, the server's `resetsAt`).
 */
type Request = { tag: string; key: string; content: { title: string; body: string }; date: Date; data?: Record<string, unknown>; wall?: boolean };

/** Where each scheduled reminder carries its plan key (content.data), so the next planning can recognise it. */
export const PLAN_KEY_FIELD = 'cfPlanKey';
/**
 * iOS keeps only the 64 soonest pending notifications and silently drops the rest. Scheduling the whole new plan
 * next to the old one (up to 2 × 56) lost the tail of the new plan once the old one was cancelled.
 */
export const IOS_PENDING_LIMIT = 64;

/** Same moment, same words: the same reminder (the text is in the key, so a language change plans it again). */
const planKey = (tag: string, date: Date, content: { title: string; body: string }) =>
  `${tag}|${date.getTime()}|${content.title}|${content.body}`;

const request = (tag: string, content: { title: string; body: string }, date: Date, data?: Record<string, unknown>): Request => ({
  tag,
  key: planKey(tag, date, content),
  content,
  date,
  ...(data ? { data } : {}),
});

/** A request whose date is a wall-clock time (see Request.wall). */
const wallRequest = (tag: string, content: { title: string; body: string }, date: Date, data?: Record<string, unknown>): Request => ({
  ...request(tag, content, date, data),
  wall: true,
});

/**
 * QA 54 step 11: after a time-zone change with the app alive, the plan's local Date fields still use the old zone's
 * offset, so every reminder came one hour off until the app restarted. Each wall-clock request is moved to the same
 * wall-clock time in the zone the phone reports now (its key follows, so the old alarm is replaced); one that falls in
 * the past after the move is dropped. Absolute instants are left alone. Nothing moves when the zones agree.
 */
export function toCurrentZone<R extends Request>(requests: R[], zone: string, now: number): R[] {
  const out: R[] = [];
  for (const r of requests) {
    if (!r.wall) {
      out.push(r);
      continue;
    }
    const date = toZoneWallClock(r.date, zone);
    if (date === r.date) out.push(r);
    else if (date.getTime() > now) out.push({ ...r, date, key: planKey(r.tag, date, r.content) });
  }
  return out;
}

/**
 * Plans first, replaces after: the new schedule is built completely (every read can fail without
 * touching what is already scheduled). Reminders already scheduled exactly as planned are kept as they are;
 * only the missing ones are scheduled and only once they all are, the ones no longer in the plan (and any
 * duplicate) are cancelled. If scheduling fails midway, the ones just created are removed and the old
 * reminders stay. On iOS, when old and new together would pass the 64 limit, what is no longer in the plan
 * is cancelled first, so the system never drops part of the new plan.
 */
async function reschedule(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
  // Nothing to plan on the web: the screen says reminders are only on the phone (notificationAccess).
  if (Platform.OS === 'web') return;
  const requests: Request[] = [];
  // The end of a running fast (improvement 11), if it is still ahead and the person allowed notifications.
  const fast = await getActiveFast();
  const fastEnd = fast ? fastStatus(fast, Date.now()) : null;
  if (fast && fastEnd && !fastEnd.reached && (await Notifications.getPermissionsAsync()).granted) {
    requests.push(request('fast', { title: texts.fastDone(fast.targetHours), body: texts.body }, new Date(fastEnd.endsAt)));
  }

  // The end of a rest between sets (L2-05): the same permission and quiet hours as the other reminders; a failed read plans none.
  const restEnd = texts.restTitle && texts.restBody ? await restEndAt(Date.now()).catch(() => null) : null;
  if (restEnd !== null && texts.restTitle && texts.restBody) {
    const at = new Date(restEnd);
    if (!inQuietHours(at.getHours() * 60 + at.getMinutes(), settings.quiet) && (await Notifications.getPermissionsAsync()).granted) {
      requests.push(request('rest', { title: texts.restTitle, body: texts.restBody }, at, { type: REST_NOTICE_TYPE }));
    }
  }

  // The daily supplements reminder (point 44): its time is read from the phone's own list; a failed read plans none.
  const supplementTime = await supplementReminderTime().catch(() => null);
  const anyEnabled =
    settings.breakfast.enabled || settings.lunch.enabled || settings.dinner.enabled || settings.water.enabled || supplementTime !== null;
  // Without permission nothing is scheduled, and the screen says so instead of counting wishes.
  const allowed = anyEnabled && (await Notifications.getPermissionsAsync()).granted;
  let planned = 0;
  if (allowed) {
    // Smart reminders (improvement 27): skip the meals already logged and the water once the goal is met.
    const now = new Date();
    const today = todayKey(now);
    const [entries, water] = await Promise.all([
      getEntriesInRange(today, addDays(today, MEAL_DAYS)),
      getWaterRange(today, addDays(today, WATER_DAYS)),
    ]);
    const loggedMeals: Record<string, string[]> = {};
    for (const e of entries) (loggedMeals[e.date] ??= []).push(e.meal);
    const waterMl = Object.fromEntries(water.map((w) => [w.date, w.ml]));
    const plan = planReminders({ settings, now, loggedMeals, waterMl, waterGoalMl: useApp.getState().goals?.waterMl ?? 2000, supplements: supplementTime });
    for (const r of plan) requests.push(wallRequest(r.kind, { title: texts[r.kind], body: texts.body }, r.at));
    planned = plan.length;
    // The return message (improvement 14): one notice 3 days after the last logged day, if that is still ahead,
    // and never in the rest time or on a day without reminders.
    const recent = await getEntriesInRange(addDays(today, -30), today);
    const lastLogged = recent.reduce<string | null>((last, e) => (last === null || e.date > last ? e.date : last), null);
    const comeback = comebackAt(lastLogged, now, settings);
    if (comeback) requests.push(wallRequest('comeback', { title: texts.comebackTitle, body: texts.comebackBody }, comeback));
  }

  // The weekly check-in (point 60): its own switch, not the meals' or the water's, but the same rest time and the same
  // permission. Two weeks ahead at most, so the total stays under iOS's 64. A failing read plans none.
  if (texts.checkinTitle && texts.checkinBody) {
    const checkinSource = checkinReminderSource();
    const times = checkinSource ? await checkinSource(new Date(), settings.quiet).catch(() => [] as Date[]) : [];
    if (times.length > 0 && (await Notifications.getPermissionsAsync()).granted) {
      for (const at of times) requests.push(wallRequest('checkin', { title: texts.checkinTitle, body: texts.checkinBody }, at));
    }
  }

  // The challenge's daily tip (owner, 8 Dec 2026): its own switch, the same permission; the next RETO_TIP_DAYS days at 8:00 (or
  // when the rest time ends). A challenge that ended or was removed plans none, so its notices are cancelled below with the rest.
  if (settings.retoTips && texts.retoTitle) {
    const retoSource = retoTipSource();
    const notices = retoSource ? await retoSource(new Date(), settings.quiet, texts.locale ?? 'es').catch(() => []) : [];
    if (notices.length > 0 && (await Notifications.getPermissionsAsync()).granted) {
      for (const n of notices) requests.push(wallRequest('reto', { title: texts.retoTitle(n.day), body: n.body }, n.at, { type: RETO_TIP_TYPE, day: n.day }));
    }
  }

  // The plan-end notice (L3-21): its own switch, the same permission and rest time; once per plan (planNotices.ts). A failing
  // read plans none.
  if (settings.planEnd && texts.planEndTitle && texts.planEndBody) {
    const notices = (await planNoticeSource()?.planEnd(new Date(), settings.quiet).catch(() => [])) ?? [];
    if (notices.length > 0 && (await Notifications.getPermissionsAsync()).granted) {
      for (const n of notices) requests.push(wallRequest('planEnd', { title: texts.planEndTitle, body: texts.planEndBody(n.endDate) }, n.at, { type: PLAN_END_NOTICE_TYPE }));
    }
  }

  // «Avísame el lunes» (L3-22): asked for with a tap, so no switch; the same permission, at the server's `resetsAt` (or when
  // the rest time ends). A failing read plans none.
  if (texts.capacityTitle && texts.capacityBody) {
    const at = (await planNoticeSource()?.capacity(new Date(), settings.quiet).catch(() => null)) ?? null;
    if (at && (await Notifications.getPermissionsAsync()).granted) {
      requests.push(request('capacity', { title: texts.capacityTitle, body: texts.capacityBody }, at, { type: CAPACITY_NOTICE_TYPE }));
    }
  }

  // The zone the phone is in NOW (not the one the JS engine cached at launch), for the wall-clock reminders and the record.
  const zone = deviceTimeZone();
  const inZone = toCurrentZone(requests, zone, Date.now());
  requests.length = 0;
  requests.push(...inZone);

  // iOS keeps only the IOS_PENDING_LIMIT soonest: the plan itself keeps the soonest ones, so what iOS keeps is what was planned
  // (the far meal reminders left out are planned again the next time, as the days go by).
  if (Platform.OS === 'ios' && requests.length > IOS_PENDING_LIMIT) {
    requests.sort((a, b) => a.date.getTime() - b.date.getTime());
    requests.length = IOS_PENDING_LIMIT;
  }

  // What is already pending: a reminder planned exactly the same way stays; everything else is stale.
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const byKey = new Map<string, string[]>();
  const stale: string[] = [];
  for (const n of pending) {
    const key = (n as { content?: { data?: Record<string, unknown> | null } }).content?.data?.[PLAN_KEY_FIELD];
    if (typeof key === 'string') {
      const ids = byKey.get(key) ?? [];
      ids.push(n.identifier);
      byKey.set(key, ids);
    } else stale.push(n.identifier);
  }
  const missing: Request[] = [];
  for (const r of requests) {
    const ids = byKey.get(r.key);
    if (ids && ids.length > 0) ids.shift();
    else missing.push(r);
  }
  // Duplicates (an app closed mid-planning) and reminders no longer in the plan.
  for (const ids of byKey.values()) stale.push(...ids);

  const cancel = (ids: string[]) => Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
  const staleFirst = Platform.OS === 'ios' && pending.length + missing.length > IOS_PENDING_LIMIT;
  if (staleFirst) await cancel(stale.splice(0));

  if (missing.length > 0) await ensureChannel(texts.channel);
  const created: string[] = [];
  try {
    for (const r of missing) {
      created.push(
        await Notifications.scheduleNotificationAsync({
          content: { ...r.content, data: { ...r.data, [PLAN_KEY_FIELD]: r.key } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: 'reminders' },
        }),
      );
    }
  } catch (error) {
    await cancel(created);
    throw error;
  }
  await cancel(stale);
  // The time zone the plan was made in: after a trip or a time change the plan is made again the
  // next time the app comes to the front (src/lib/startup.ts), in the new zone.
  await kvSet(PLANNED_KEY, { count: planned, zone, at: new Date().toISOString() } satisfies PlannedInfo);
}
