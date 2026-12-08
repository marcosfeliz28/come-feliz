import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

import { kvGet, kvSet } from '../db/repo';
import { getCoachMessage, registerPushToken } from './api';
import { sanitizeLiveMessage, type LiveMessage } from './coachTips';
import { ensurePermission } from './notifications';
import { turnOffPushPref } from './pushPrefs';
import type { Locale } from './types';

/**
 * Messages from the coach (the owner's decision, 2 October 2026):
 *   - Marcos writes a message in the server's panel, for everyone or only whoever keeps the retired Coach tier; the app
 *     shows it on Today and, if the person turned it on, it also arrives as a notification;
 *   - when there is none, Today shows one of the 200 reserve messages (src/data/coachTips.ts), one
 *     per day, the same for everybody, going through the topics in turn.
 * The server part is off until it is deployed (FEATURES.coachMessages, docs/API.md).
 */

export { tipOfDay, type LiveMessage } from './coachTips';

/** How often the app asks the server for a new message (on opening or coming back to the app). */
export const FETCH_EVERY_MS = 30 * 60 * 1000;

type Cached = { message: LiveMessage | null; fetchedAt: number };

/** Whether the saved message must be asked for again: never fetched, too old, or dated in the future (a clock or file that can't be trusted). */
export function needsFetch(fetchedAt: unknown, now: number): boolean {
  return typeof fetchedAt !== 'number' || !Number.isFinite(fetchedAt) || fetchedAt > now || now - fetchedAt > FETCH_EVERY_MS;
}

/**
 * The coach's current message: from the server at most every 30 minutes, otherwise the last one
 * received. Null when there is none, the feature is off or the person closed it.
 */
export async function currentCoachMessage(locale: Locale, enabled: boolean, now = Date.now()): Promise<LiveMessage | null> {
  if (!enabled) return null;
  const [cachedRaw, dismissed] = await Promise.all([kvGet<unknown>('coachMessage'), kvGet<unknown>('coachMessageDismissed')]);
  const cached = cachedRaw && typeof cachedRaw === 'object' ? (cachedRaw as Partial<Cached>) : {};
  let message = sanitizeLiveMessage(cached.message);
  if (needsFetch(cached.fetchedAt, now)) {
    try {
      const res = await getCoachMessage(locale);
      message = res.enabled ? sanitizeLiveMessage(res.message) : null;
      await kvSet('coachMessage', { message, fetchedAt: now });
    } catch {
      // Offline or the server isn't there: keep what we had.
    }
  }
  return message && message.id !== dismissed ? message : null;
}

export const dismissCoachMessage = (id: string) => kvSet('coachMessageDismissed', id);

/** Turns the coach's notifications on (asks permission, sends this phone's push token) or off. */
export async function setCoachPush(on: boolean, locale: Locale): Promise<'on' | 'off' | 'denied' | 'failed'> {
  try {
    if (!on) {
      // The same token also carries «Marcos te respondió»: it leaves the server only if the chat's switch is off too.
      await turnOffPushPref('coach');
      return 'off';
    }
    if (!(await ensurePermission())) return 'denied';
    const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    await registerPushToken(token, locale);
    await kvSet('coachPush', true);
    return 'on';
  } catch {
    return 'failed';
  }
}
