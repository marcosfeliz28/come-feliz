import { FEATURES } from '../config';
import { getBoughtGuide, getExampleService, lastServerTime, type PlanService } from '../db/planRepo';
import { getLinkedAccount } from './accountState';
import { guideDay } from './guideExample';
import { loadStoredTemplate } from './guideTemplateRuntime';
import { tipText } from './guideTips';
import { effectiveNow, hasAccess } from './planSync';
import { productKind } from './plans';
import type { QuietHours } from './reminderPlan';
import { retoTipNotices, type RetoTipNotice } from './retoTips';
import type { Locale } from './types';

/*
 * The phone side of «Mensajes diarios del reto» (retoTips.ts): which challenge is running, the same one the challenge screen
 * shows (src/app/guide.tsx: the bought one, else the example), and its tips in the reminders' language. Read by notifications.ts
 * each time the reminders are planned; nothing here touches the network.
 */

/** The challenge that is running: started (active, with its day 1) and, when bought, still within its signed «valid until». */
async function runningChallenge(): Promise<PlanService | null> {
  if (!FEATURES.plansPreview && !FEATURES.plansStore) return null;
  const account = FEATURES.plansStore ? ((await getLinkedAccount())?.appUserId ?? null) : null;
  const bought = account ? await getBoughtGuide(account) : null;
  // The example challenge only in the preview; a store build that sells retos plans the bought one's tips.
  const s = bought ?? (FEATURES.plansPreview ? await getExampleService() : null);
  if (!s || productKind(s.product) !== 'guide' || s.state !== 'active' || !s.startDate) return null;
  if (bought && !hasAccess(bought, effectiveNow(Date.now(), await lastServerTime()))) return null;
  return s;
}

/** The next daily notices of the running challenge, or none (no challenge running, it is over, or its days have no tips). */
export async function retoTipPlan(now: Date, quiet: QuietHours | undefined, locale: Locale): Promise<RetoTipNotice[]> {
  const challenge = await runningChallenge();
  if (!challenge?.startDate) return [];
  // The challenge Marcos published (checked and stored), before reading its tips: never the example's over his days.
  await loadStoredTemplate();
  const goal = challenge.product === 'guide_bulk' ? 'bulk' : 'cut';
  return retoTipNotices({ startDate: challenge.startDate, now, quiet, tipFor: (day) => tipText(guideDay(goal, day).tip, locale) });
}
