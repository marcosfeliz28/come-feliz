import { FEATURES, PLANS_PUBLIC_KEY } from '../config';
import { confirmEvents, dropEvents, pendingSyncEvents, saveServerService, saveServerServices } from '../db/planRepo';
import { ApiError, plansEvents, plansSync, type PlanEventPayload, type PlansEventsResult, type PlansSyncResult } from './api';
import { getLinkedAccount } from './accountState';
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
};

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
