import { ed25519 } from '@noble/curves/ed25519';

import { fromBase64Url } from './base64';
import { isProductId, type ProductId } from './plans';
import { isServiceState, type ServiceState } from './planService';
import { maybeCoachId, type CoachId } from './coaches';

/*
 * «Retos y planes», phase B, on the phone (docs/FASE_B.md): what the server sends, the check of its
 * signature, the clock rule and whether a service may be used. Pure functions; the database side is in
 * src/db/planRepo.ts and the network side in planSyncRunner.ts.
 */

export type ServerMark = { target: string; done: boolean };

export type ServerService = {
  id: string;
  product: ProductId;
  kind: 'guide' | 'plan';
  state: ServiceState;
  round: number;
  template: string | null;
  startDate: string | null;
  endDate: string | null;
  pausesUsed: number;
  pausedAt: number | null;
  epoch: number;
  validUntil: number;
  serverTime: number;
  signature: string;
  marks: ServerMark[];
  /**
   * Who attends a plan (audit point 65): a display label sent outside the signed text (server/src/routes/plans.ts), so
   * it never decides access; an older server leaves it out.
   */
  coach?: CoachId;
  /**
   * Display only, outside the signed text too: when the plan's 2-business-day delivery countdown started (its own form's
   * arrival, or the payment of a renewal that reuses the earlier form), null while a form is still needed; older servers
   * leave it out.
   */
  dueFrom?: number | null;
  /** Display only: this plan renews an earlier one of the same line (so a form asked again says why). */
  renewal?: boolean;
  /** Display only (DM-03): a renewal whose last form was more than 6 months old, so a new form is asked. */
  formTooOld?: boolean;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[A-Za-z0-9_-]{8,64}$/;
const TARGET = /^(?:meal:\d{1,3}:(?:breakfast|lunch|snack|dinner)|set:\d{1,3}:\d{1,2}:\d{1,2}|day:\d{1,3})$/;

const int = (v: unknown, min = 0): v is number => Number.isInteger(v) && (v as number) >= min;
const dateOrNull = (v: unknown): v is string | null => v === null || (typeof v === 'string' && DATE.test(v));

/** A service as the server sent it, or null if any field is not what the app expects. */
export function parseServerService(raw: unknown): ServerService | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string' || !ID.test(s.id) || !isProductId(s.product) || !isServiceState(s.state)) return null;
  if (s.kind !== 'guide' && s.kind !== 'plan') return null;
  if (!int(s.round, 1) || !int(s.pausesUsed) || !int(s.epoch) || !int(s.validUntil) || !int(s.serverTime)) return null;
  if (!dateOrNull(s.startDate) || !dateOrNull(s.endDate)) return null;
  if (s.template !== null && typeof s.template !== 'string') return null;
  if (s.pausedAt !== null && !int(s.pausedAt)) return null;
  if (typeof s.signature !== 'string' || !Array.isArray(s.marks)) return null;
  const marks: ServerMark[] = [];
  for (const m of s.marks) {
    if (!m || typeof m !== 'object') return null;
    const { target, done } = m as Record<string, unknown>;
    if (typeof target !== 'string' || !TARGET.test(target) || typeof done !== 'boolean') return null;
    marks.push({ target, done });
  }
  return {
    id: s.id,
    product: s.product,
    kind: s.kind,
    state: s.state,
    round: s.round as number,
    template: (s.template as string | null) ?? null,
    startDate: s.startDate as string | null,
    endDate: s.endDate as string | null,
    pausesUsed: s.pausesUsed as number,
    pausedAt: (s.pausedAt as number | null) ?? null,
    epoch: s.epoch as number,
    validUntil: s.validUntil as number,
    serverTime: s.serverTime as number,
    signature: s.signature,
    marks,
    ...(maybeCoachId(s.coach) ? { coach: maybeCoachId(s.coach)! } : {}),
    ...(s.dueFrom === null || int(s.dueFrom, 1) ? { dueFrom: s.dueFrom as number | null } : {}),
    ...(typeof s.renewal === 'boolean' ? { renewal: s.renewal } : {}),
    ...(typeof s.formTooOld === 'boolean' ? { formTooOld: s.formTooOld } : {}),
  };
}

/** The exact text the server signs (server/src/lib/plans.ts, signedText). */
export function serviceSignedText(appUserId: string, s: Pick<ServerService, 'id' | 'product' | 'state' | 'startDate' | 'endDate' | 'validUntil' | 'epoch' | 'serverTime'>): string {
  return [
    'come-feliz/plan-service/v1',
    appUserId,
    s.id,
    s.product,
    s.state,
    s.startDate ?? '',
    s.endDate ?? '',
    String(s.validUntil),
    String(s.epoch),
    String(s.serverTime),
  ].join('\n');
}

export { fromBase64Url };

/**
 * Whether the server signed this service for this account. A missing or wrong public key, signature or
 * account is «not signed»: such a service is never stored.
 */
export function verifyServiceSignature(appUserId: string, s: ServerService, publicKey: string): boolean {
  const key = fromBase64Url(publicKey);
  const signature = fromBase64Url(s.signature);
  if (!key || key.length !== 32 || !signature || signature.length !== 64) return false;
  try {
    return ed25519.verify(signature, new TextEncoder().encode(serviceSignedText(appUserId, s)), key);
  } catch {
    return false;
  }
}

/** The phone's clock does not rule: if it is behind the last time signed by the server, that one is used. */
export function effectiveNow(deviceNow: number, lastServerTime: number | null): number {
  return lastServerTime !== null && lastServerTime > deviceNow ? lastServerTime : deviceNow;
}

/** States in which the service can be shown and used (server: ACCESS_STATES). */
export const ACCESS_STATES: readonly ServiceState[] = ['assigned', 'delivered', 'active', 'paused'];

/** Whether the service may be used now: a state with access and within its signed «valid until». */
export function hasAccess(s: { state: ServiceState; validUntil: number | null }, now: number): boolean {
  return ACCESS_STATES.includes(s.state) && s.validUntil !== null && now <= s.validUntil;
}

export type EventRejection = 'bad_event' | 'not_found' | 'stale_epoch' | 'not_markable' | 'bad_day' | 'id_in_use';

/** At most this many events per request (server: MAX_EVENTS_PER_REQUEST). */
export const EVENTS_PER_REQUEST = 200;

export function chunks<T>(list: readonly T[], size = EVENTS_PER_REQUEST): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
