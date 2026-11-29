import * as Notifications from 'expo-notifications';
import type { TFunction } from 'i18next';
import { Platform } from 'react-native';

import { getActiveFast, getEntriesInRange, getWaterRange, kvGet, kvSet } from '../db/repo';
import { useApp, type ReminderSettings } from '../store/app';
import { addDays, todayKey } from './dates';
import { fastStatus } from './fasting';
import { comebackAt, MEAL_DAYS, planReminders, WATER_DAYS } from './reminderPlan';

export type ReminderTexts = {
  breakfast: string;
  lunch: string;
  dinner: string;
  water: string;
  body: string;
  channel: string;
  /** «Terminaste tu ayuno de 16 horas». */
  fastDone: (hours: number) => string;
  /** One kind notice after a few days without logging (improvement 14). */
  comebackTitle: string;
  comebackBody: string;
};

/** The notification texts in the app's language. */
export const reminderTexts = (t: TFunction): ReminderTexts => ({
  breakfast: t('reminders.notif.breakfast'),
  lunch: t('reminders.notif.lunch'),
  dinner: t('reminders.notif.dinner'),
  water: t('reminders.notif.water'),
  body: t('reminders.notif.body'),
  channel: t('reminders.title'),
  fastDone: (hours) => t('fasting.notifDone', { hours }),
  comebackTitle: t('reminders.notif.comebackTitle'),
  comebackBody: t('reminders.notif.comebackBody'),
});

// The web version has no scheduled notifications (the browser can't wake the page up): nothing is set up there.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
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

/** The phone's time zone (IANA name, e.g. America/Santo_Domingo). */
export const deviceTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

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

type Request = { content: { title: string; body: string }; date: Date };

/**
 * Plans first, replaces after: the new schedule is built completely (every read can fail without
 * touching what is already scheduled); then the new notifications are scheduled and only once they all
 * are, the old ones are cancelled. If scheduling fails midway, the ones just created are removed and
 * the old reminders stay.
 */
async function reschedule(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
  // Nothing to plan on the web: the screen says reminders are only on the phone (notificationAccess).
  if (Platform.OS === 'web') return;
  const requests: Request[] = [];
  // The end of a running fast (improvement 11), if it is still ahead and the person allowed notifications.
  const fast = await getActiveFast();
  const fastEnd = fast ? fastStatus(fast, Date.now()) : null;
  if (fast && fastEnd && !fastEnd.reached && (await Notifications.getPermissionsAsync()).granted) {
    requests.push({ content: { title: texts.fastDone(fast.targetHours), body: texts.body }, date: new Date(fastEnd.endsAt) });
  }

  const anyEnabled =
    settings.breakfast.enabled || settings.lunch.enabled || settings.dinner.enabled || settings.water.enabled;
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
    const plan = planReminders({ settings, now, loggedMeals, waterMl, waterGoalMl: useApp.getState().goals?.waterMl ?? 2000 });
    for (const r of plan) requests.push({ content: { title: texts[r.kind], body: texts.body }, date: r.at });
    planned = plan.length;
    // The return message (improvement 14): one notice 3 days after the last logged day, if that is still ahead.
    const recent = await getEntriesInRange(addDays(today, -30), today);
    const lastLogged = recent.reduce<string | null>((last, e) => (last === null || e.date > last ? e.date : last), null);
    const comeback = comebackAt(lastLogged, now);
    if (comeback) requests.push({ content: { title: texts.comebackTitle, body: texts.comebackBody }, date: comeback });
  }

  const previous = (await Notifications.getAllScheduledNotificationsAsync()).map((n) => n.identifier);
  if (requests.length > 0) await ensureChannel(texts.channel);
  const created: string[] = [];
  try {
    for (const r of requests) {
      created.push(
        await Notifications.scheduleNotificationAsync({
          content: r.content,
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: 'reminders' },
        }),
      );
    }
  } catch (error) {
    await Promise.all(created.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
    throw error;
  }
  await Promise.all(previous.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
  // The time zone the plan was made in: after a trip or a time change the plan is made again the
  // next time the app comes to the front (src/lib/startup.ts), in the new zone.
  await kvSet(PLANNED_KEY, { count: planned, zone: deviceTimeZone(), at: new Date().toISOString() } satisfies PlannedInfo);
}
