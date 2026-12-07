import { FEATURES } from '../config';
import { listBoughtServices } from '../db/planRepo';
import { kvGet, kvSet } from '../db/repo';
import { getLinkedAccount } from './accountState';
import { checkinReminderTimes, sanitizeCheckinReminder, type CheckinReminder } from './checkinReminder';
import { productKind } from './plans';
import type { QuietHours } from './reminderPlan';

/*
 * The phone side of the weekly check-in reminder (point 60): the setting, which week was already sent, and the plan
 * that is running. Both kv keys stay on this phone (backup.ts, DEVICE_ONLY_KV). Read by notifications.ts each time the
 * reminders are planned; nothing here touches the network.
 */

export const CHECKIN_REMINDER_KV = 'checkinReminder';
export const CHECKIN_SENT_KV = 'checkinSent';

export async function loadCheckinReminder(): Promise<CheckinReminder> {
  return sanitizeCheckinReminder(await kvGet<unknown>(CHECKIN_REMINDER_KV).catch(() => null));
}

export async function saveCheckinReminder(settings: CheckinReminder): Promise<void> {
  await kvSet(CHECKIN_REMINDER_KV, sanitizeCheckinReminder(settings));
}

/** Remembers that this account sent the check-in of `week` (its Monday): that week's reminder is no longer needed. */
export async function markCheckinSent(owner: string, week: string): Promise<void> {
  await kvSet(CHECKIN_SENT_KV, { owner, week });
}

/** The personalized plan that is running for the linked account (active, with its day 1), if any. */
async function runningPlan(): Promise<{ owner: string; startDate: string; endDate: string | null } | null> {
  if (!FEATURES.chat || !FEATURES.plansStore) return null;
  const account = await getLinkedAccount();
  if (!account) return null;
  const running = (await listBoughtServices(account.appUserId)).find((s) => productKind(s.product) === 'plan' && s.state === 'active' && s.startDate);
  return running?.startDate ? { owner: account.appUserId, startDate: running.startDate, endDate: running.endDate } : null;
}

/** When the next check-in reminders go off, or none (no plan running, the reminder off). */
export async function checkinReminderPlan(now: Date, quiet: QuietHours | undefined): Promise<Date[]> {
  const settings = await loadCheckinReminder();
  if (!settings.enabled) return [];
  const plan = await runningPlan();
  if (!plan) return [];
  const sent = await kvGet<{ owner?: unknown; week?: unknown }>(CHECKIN_SENT_KV).catch(() => null);
  const sentWeek = sent && sent.owner === plan.owner && typeof sent.week === 'string' ? sent.week : null;
  return checkinReminderTimes({ settings, startDate: plan.startDate, endDate: plan.endDate, now, quiet, sentWeek });
}
