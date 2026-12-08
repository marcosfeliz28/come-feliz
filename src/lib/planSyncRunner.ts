import { FEATURES, PLANS_PUBLIC_KEY } from '../config';
import { confirmEvents, dropEvents, pendingSyncEvents, saveServerService, saveServerServices } from '../db/planRepo';
import { ApiError, plansEvents, plansSync, type PlanEventPayload, type PlansEventsResult, type PlansSyncResult } from './api';
import { getLinkedAccount } from './accountState';
import { kvDelete, kvSet } from '../db/repo';
import { planDeliveryDate, planDueKey } from './planDelivery';
import { chunks, parseServerService, verifyServiceSignature, type ServerService } from './planSync';
import type { PlanEvent } from '../db/planRepo';

/*
 * «Retos y planes», phase B: one sync with the server (docs/FASE_B.md, section «Sincronización»). First the
 * queue of marks goes out (confirmed events leave it, refused ones are dropped), then the account's
 * services come back, each checked against the server's signature before anything is stored. A service
 * that fails the check stops the whole save: nothing local is removed because of an answer we cannot trust.
 * One sync at a time.
 */

export type PlanSyncStatus = 'off' | 'no_account' | 'ok' | 'offline' | 'error' | 'bad_signature';
export type PlanSyncOutcome = { status: PlanSyncStatus; purchasesChecked?: boolean; at: number };

export type PlanSyncDeps = {
  enabled: boolean;
  publicKey: string;
  now: () => number;
  account: () => Promise<string | null>;
  pending: (account: string) => Promise<PlanEvent[]>;
  sendEvents: (events: PlanEventPayload[]) => Promise<PlansEventsResult>;
  confirm: (ids: string[], at: number) => Promise<void>;
  drop: (ids: readonly string[]) => Promise<void>;
  fetchServices: () => Promise<PlansSyncResult>;
  save: (account: string, services: readonly ServerService[], now: number) => Promise<void>;
  /** Remembers each plan's display labels (who attends it, audit point 65; renewal; due date); a failure never fails the sync. */
  saveCoaches?: (services: readonly ServerService[]) => Promise<void>;
};

/** The kv key that holds who attends one plan (like planDueKey: one small value per purchase). */
export function planCoachKey(serviceId: string): string {
  return `planCoach:${serviceId}`;
}

/** The kv key that says a plan renews an earlier one (display only: a form asked again says why). */
export function planRenewalKey(serviceId: string): string {
  return `planRenewal:${serviceId}`;
}

/** The kv key that says a renewal asked for a new form because the last one is more than 6 months old (DM-03). */
export function planFormTooOldKey(serviceId: string): string {
  return `planFormTooOld:${serviceId}`;
}

/**
 * The display labels of each plan, from the last sync: who attends it, whether it renews an earlier plan, and the date it
 * arrives at the latest (2 business days from `dueFrom`: its form, or the payment of a renewal that reuses the earlier form).
 */
export async function saveServiceLabels(services: readonly ServerService[]): Promise<void> {
  for (const s of services) {
    if (s.coach) await kvSet(planCoachKey(s.id), s.coach);
    if (s.renewal === true) await kvSet(planRenewalKey(s.id), true);
    if (s.formTooOld === true) await kvSet(planFormTooOldKey(s.id), true);
    else if (s.formTooOld === false) await kvDelete(planFormTooOldKey(s.id));
    if (s.state === 'in_review' && typeof s.dueFrom === 'number') await kvSet(planDueKey(s.id), planDeliveryDate(s.dueFrom));
    // A renewal asked for its form again has no date until the new form arrives (a date from the old form would be wrong).
    if (s.state === 'form_pending' && s.dueFrom === null) await kvDelete(planDueKey(s.id));
  }
}

const defaults: PlanSyncDeps = {
  enabled: FEATURES.plansStore,
  publicKey: PLANS_PUBLIC_KEY,
  now: Date.now,
  account: async () => (await getLinkedAccount())?.appUserId ?? null,
  pending: pendingSyncEvents,
  sendEvents: plansEvents,
  confirm: confirmEvents,
  drop: dropEvents,
  fetchServices: plansSync,
  save: saveServerServices,
  saveCoaches: saveServiceLabels,
};

/** Each service checked: parsed and signed by the server for this account; null if any one is not. */
export function verifiedServices(account: string, raw: readonly unknown[], publicKey: string): ServerService[] | null {
  const out: ServerService[] = [];
  for (const item of raw) {
    const s = parseServerService(item);
    if (!s || !verifyServiceSignature(account, s, publicKey)) return null;
    out.push(s);
  }
  return out;
}

export async function runPlanSync(deps: PlanSyncDeps): Promise<PlanSyncOutcome> {
  const at = deps.now();
  if (!deps.enabled || !deps.publicKey) return { status: 'off', at };
  try {
    const account = await deps.account();
    if (!account) return { status: 'no_account', at };
    for (const group of chunks(await deps.pending(account))) {
      const res = await deps.sendEvents(group.map((e) => ({ id: e.id, serviceId: e.serviceId, target: e.target, done: e.done, epoch: e.epoch, at: e.createdAt })));
      await deps.confirm(res.accepted, deps.now());
      await deps.drop(res.rejected.map((r) => r.id));
    }
    const answer = await deps.fetchServices();
    // An answer without a list cannot be trusted: storing «no services» would delete the bought ones from the phone.
    if (!Array.isArray(answer.services)) return { status: 'error', at };
    const services = verifiedServices(account, answer.services, deps.publicKey);
    if (!services) return { status: 'bad_signature', at };
    // The account may have changed while we waited: never store one account's services under another.
    if ((await deps.account()) !== account) return { status: 'no_account', at };
    await deps.save(account, services, deps.now());
    await deps.saveCoaches?.(services).catch(() => undefined);
    return { status: 'ok', purchasesChecked: answer.purchasesChecked === true, at };
  } catch (error) {
    return { status: error instanceof ApiError && (error.code === 'network' || error.status === 0) ? 'offline' : 'error', at };
  }
}

let running: Promise<PlanSyncOutcome> | null = null;

/** Syncs now, or joins the sync already running. Never throws. */
export function syncPlans(deps: PlanSyncDeps = defaults): Promise<PlanSyncOutcome> {
  if (!running) {
    running = runPlanSync(deps).finally(() => {
      running = null;
    });
  }
  return running;
}

/** Stores one service the server just answered with (activate, pause, resume), if its signature checks out. */
export async function storeServiceAnswer(raw: unknown, deps: Pick<PlanSyncDeps, 'account' | 'publicKey' | 'now'> = defaults): Promise<ServerService | null> {
  const account = await deps.account();
  if (!account) return null;
  const services = verifiedServices(account, [raw], deps.publicKey);
  if (!services) return null;
  await saveServerService(account, services[0], deps.now());
  return services[0];
}
