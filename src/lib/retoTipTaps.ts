import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { kvGet, kvSet } from '../db/repo';
import { planNoticeRoute } from './planNotices';
import { retoTipRoute } from './retoTips';

/*
 * A tap on «Día N de tu reto» (retoTips.ts) opens the challenge on that day. Local notifications only, so it works without a
 * push token, in store builds and in the QA app with QA_LOCAL_NOTIFICATIONS=1; not tied to the chat's switch (chatPush.ts).
 */

/** A tap older than this is not opened again at startup (the person has moved on since). */
const RECENT_TAP_MS = 24 * 60 * 60 * 1000;
/** The last tap already opened at startup, so a later start does not open it again. */
const HANDLED_KV = 'retoTipTapHandled';

const dataOf = (response: Notifications.NotificationResponse) => response.notification.request.content.data;

/** A challenge's tip opens that day; a plan notice (planNotices.ts, L3-21) opens «Mi plan». */
const routeOf = (data: unknown) => retoTipRoute(data) ?? planNoticeRoute(data);

/** Listens to taps while the app runs. Returns the cleanup. */
export function listenRetoTipTaps(): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const route = routeOf(dataOf(response));
    if (!route) return;
    void kvSet(HANDLED_KV, response.notification.request.identifier).catch(() => undefined);
    router.navigate(route);
  });
  return () => sub.remove();
}

/** At startup, opens the challenge day of the notice the app was opened from (the app was closed). Never throws. */
export async function openLastRetoTipTap(now = Date.now()): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const last = await Notifications.getLastNotificationResponseAsync();
    if (!last) return;
    const route = routeOf(dataOf(last));
    if (!route) return;
    const sentAt = last.notification.date;
    if (typeof sentAt !== 'number' || !Number.isFinite(sentAt) || now - sentAt > RECENT_TAP_MS || sentAt > now + 60_000) return;
    const id = last.notification.request.identifier;
    if ((await kvGet<string>(HANDLED_KV).catch(() => null)) === id) return;
    await kvSet(HANDLED_KV, id).catch(() => undefined);
    router.navigate(route);
  } catch {
    // The phone can't tell how the app was opened: it stays on its first screen.
  }
}
