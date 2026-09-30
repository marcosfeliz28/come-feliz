import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { ReminderSettings } from '../store/app';

export type ReminderTexts = { breakfast: string; lunch: string; dinner: string; water: string; body: string };

const WATER_HOURS = [10, 12, 14, 16, 18, 20];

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

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Recordatorios',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** Cancels every scheduled reminder and schedules the enabled ones again. */
export async function applyReminders(settings: ReminderSettings, texts: ReminderTexts): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const anyEnabled =
    settings.breakfast.enabled || settings.lunch.enabled || settings.dinner.enabled || settings.water.enabled;
  if (!anyEnabled) return;
  await ensureChannel();

  const daily = (title: string, hour: number, minute: number) =>
    Notifications.scheduleNotificationAsync({
      content: { title, body: texts.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'reminders' },
    });

  const jobs: Promise<string>[] = [];
  for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
    const r = settings[meal];
    if (r.enabled) jobs.push(daily(texts[meal], r.hour, r.minute));
  }
  if (settings.water.enabled) {
    for (const hour of WATER_HOURS) jobs.push(daily(texts.water, hour, 0));
  }
  await Promise.all(jobs);
}
