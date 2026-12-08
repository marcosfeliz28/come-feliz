import { FEATURES } from '../config';
import { listBoughtServices } from '../db/planRepo';
import { kvGet, kvSet } from '../db/repo';
import { getLinkedAccount } from './accountState';
import { planEndNotices, type PlanEndNotice, type PlanNoticeSource } from './planNotices';
import { productKind } from './plans';
import type { QuietHours } from './reminderPlan';

/*
 * The phone side of the plan notices (planNotices.ts): the linked account's bought plans, and the plans whose end notice
 * already went off. The kv key stays on this phone (backup.ts, DEVICE_ONLY_KV). Read by notifications.ts each time the
 * reminders are planned; nothing here touches the network.
 */

/** Plans (service ids) whose plan-end notice moment has passed: never planned again (L3-21, «una sola vez»). */
export const PLAN_END_NOTICE_KV = 'planEndNoticeDone';
/** Only the latest ones are kept: a plan id is never reused, and old plans are long over. */
const MAX_DONE = 50;

async function doneIds(): Promise<string[]> {
  const raw = await kvGet<unknown>(PLAN_END_NOTICE_KV).catch(() => null);
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
}

/** The plan-end notices of the linked account's running plans (none without plans in this build). */
export async function planEndNoticePlan(now: Date, quiet: QuietHours | undefined): Promise<PlanEndNotice[]> {
  if (!FEATURES.chat || !FEATURES.plansStore) return [];
  const account = await getLinkedAccount();
  if (!account) return [];
  const services = (await listBoughtServices(account.appUserId)).map((s) => ({ id: s.id, kind: productKind(s.product), state: s.state, endDate: s.endDate }));
  const done = await doneIds();
  const { notices, passed } = planEndNotices({ services, now, quiet, done });
  if (passed.length > 0) await kvSet(PLAN_END_NOTICE_KV, [...done, ...passed].slice(-MAX_DONE));
  return notices;
}

export const planNoticePlan: PlanNoticeSource = { planEnd: planEndNoticePlan };
