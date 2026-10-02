import * as Notifications from 'expo-notifications';
import type { TFunction } from 'i18next';
import { Platform } from 'react-native';

import { getActiveFast, getEntriesInRange, getWaterRange } from '../db/repo';
import { useApp, type ReminderSettings } from '../store/app';
import { addDays, todayKey } from './dates';
import { fastStatus } from './fasting';
import { MEAL_DAYS, planReminders, WATER_DAYS } from './reminderPlan';

export type ReminderTexts = {
  breakfast: string;
  lunch: string;
  dinner: string;
  water: string;
  body: string;
  channel: string;
  /** «Terminaste tu ayuno de 16 horas». */
  fastDone: (hours: number) => string;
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
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensurePermission(): Promise<boolean> {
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

async function reschedule(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  // The end of a running fast (improvement 11), if it is still ahead and the person allowed notifications.
  const fast = await getActiveFast();
  const fastEnd = fast ? fastStatus(fast, Date.now()) : null;
  if (fast && fastEnd && !fastEnd.reached && (await Notifications.getPermissionsAsync()).granted) {
    await ensureChannel(texts.channel);
    await Notifications.scheduleNotificationAsync({
      content: { title: texts.fastDone(fast.targetHours), body: texts.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(fastEnd.endsAt), channelId: 'reminders' },
    });
  }

  const anyEnabled =
    settings.breakfast.enabled || settings.lunch.enabled || settings.dinner.enabled || settings.water.enabled;
  if (!anyEnabled) return;
  await ensureChannel(texts.channel);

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

  await Promise.all(
    plan.map((r) =>
      Notifications.scheduleNotificationAsync({
        content: { title: texts[r.kind], body: texts.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: 'reminders' },
      }),
    ),
  );
}
