import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { FEATURES } from '../config';
import { registerPushToken } from './api';
import { ensurePermission } from './notifications';
import type { Locale } from './types';

/*
 * «Marcos te respondió» (docs/CENTRAL_COACH.md, batch C3). The server sends the notification without the text
 * (server/src/routes/chat.ts, notifyClient) with data.type 'chat', 'plan' or 'status'. The phone asks for permission
 * and registers its Expo token only when the person turns on the switch in the chat (off by default). The token is
 * the same one the coach messages use (coachMessages.ts); its switch and this one are kept apart in pushPrefs.ts.
 */

/** A tap older than this is not opened again at startup (the person has moved on since). */
const RECENT_TAP_MS = 24 * 60 * 60 * 1000;

/** Where a tap on a notification of the chat or the coach goes; null for any other notification. */
export function pushRouteFor(type: unknown): '/chat' | '/coach' | null {
  if (type === 'chat') return '/chat';
  if (type === 'plan' || type === 'status') return '/coach';
  return null;
}

export type ChatPushResult = 'on' | 'denied' | 'failed' | 'off';

/** Asks for notification permission and registers this phone's token. Only called when the person turns the chat switch on. */
export async function registerChatPush(locale: Locale): Promise<ChatPushResult> {
  if (!FEATURES.chat || Platform.OS === 'web') return 'off';
  try {
    if (!(await ensurePermission())) return 'denied';
    const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    await registerPushToken(token, locale);
    return 'on';
  } catch {
    return 'failed';
  }
}

/**
 * Opens the screen a tapped notification points to. Returns the cleanup for the listener. The root layout installs it
 * once, so a tap works on any screen while the app is running.
 */
export function listenChatPushTaps(): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const route = pushRouteFor(response.notification.request.content.data?.type);
    if (route) router.navigate(route);
  });
  return () => sub.remove();
}

/**
 * At startup, opens the screen of the notification the app was opened from (the app was closed when it was tapped).
 * Only a recent notification of the chat, the plan or the status counts. Never throws.
 */
export async function openLastChatPushTap(now = Date.now()): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const last = await Notifications.getLastNotificationResponseAsync();
    if (!last) return;
    const sentAt = last.notification.date;
    if (typeof sentAt !== 'number' || !Number.isFinite(sentAt) || now - sentAt > RECENT_TAP_MS || sentAt > now + 60_000) return;
    const route = pushRouteFor(last.notification.request.content.data?.type);
    if (route) router.navigate(route);
  } catch {
    // The phone can't tell how the app was opened: it stays on its first screen.
  }
}
