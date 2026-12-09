import Constants from 'expo-constants';

import { API_URL } from '../config';
import type { AiReportPayload } from './aiReport';
import type { ChatWireMessage } from './chatClient';
import type { SealedBox } from './e2e';
import { dropSession, getSessionToken, sessionBelongsTo, type SessionResponse } from './session';
import type { Locale } from './types';

/** Client for the Cloudflare Worker. Contract: docs/API.md */

export type AiItem = {
  name: string;
  portion: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: 'low' | 'medium' | 'high';
  /** The server found the numbers physically impossible (V10): shown unselected, for review. */
  check?: 'inconsistent';
};

export type AnalyzeResult = {
  items: AiItem[];
  notes?: string;
  remainingToday?: number | null;
  creditsRemaining?: number | null;
};

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
    message?: string,
    public limit?: number,
    /** The whole error body (e.g. `reason` and `serverTime` of a rejected session). */
    public data?: Record<string, unknown>,
  ) {
    super(message ?? code);
  }
}

const appVersion = Constants.expoConfig?.version ?? '1.0.0';

async function request<T>(path: string, body: unknown, headers: Record<string, string> = {}, timeoutMs = 60_000): Promise<T> {
  if (!API_URL) throw new ApiError('not_configured', 0);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Version': appVersion, ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('network', 0);
  } finally {
    clearTimeout(timer);
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON body; handled below.
  }
  if (!res.ok) {
    const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown> & { error?: string; message?: string; limit?: number };
    throw new ApiError(d.error ?? 'server', res.status, d.message, d.limit, d);
  }
  return data as T;
}

async function fetchSession(body: unknown): Promise<SessionResponse> {
  const res = await request<Partial<SessionResponse>>('/v1/session', body, {}, 15_000);
  if (typeof res?.token !== 'string' || typeof res.expiresAt !== 'string') throw new ApiError('server', 200);
  return { token: res.token, expiresAt: res.expiresAt };
}

async function sessionToken(): Promise<string> {
  const token = await getSessionToken(fetchSession);
  if (!token) throw new ApiError('session_required', 401);
  return token;
}

/**
 * A request guard: an `appUserId` string (the renewed session must still belong to that profile)
 * or a predicate (the mounted view that started the request must still be current).
 */
type RequestGuard = string | (() => boolean) | { owner: string; isCurrent: () => boolean };

/**
 * POST with `Authorization: Bearer <session>`. If the server says the session expired or is invalid,
 * gets a new one and retries once (safe for analyze-photo: the retry reuses its Idempotency-Key).
 */
async function authorized<T>(path: string, body: unknown, headers: Record<string, string>, timeoutMs: number, guard?: RequestGuard): Promise<T> {
  const isCurrent = typeof guard === 'function' ? guard : typeof guard === 'object' ? guard.isCurrent : undefined;
  const owner = typeof guard === 'string' ? guard : typeof guard === 'object' ? guard.owner : undefined;
  const assertCurrent = () => { if (isCurrent && !isCurrent()) throw new ApiError('account_changed', 409); };
  const assertOwner = (token: string) => { if (owner !== undefined && !sessionBelongsTo(token, owner)) throw new ApiError('account_changed', 401); };
  assertCurrent();
  const token = await sessionToken();
  assertCurrent();
  assertOwner(token);
  try {
    return await request<T>(path, body, { ...headers, Authorization: `Bearer ${token}` }, timeoutMs);
  } catch (error) {
    if (!(error instanceof ApiError) || (error.code !== 'session_expired' && error.code !== 'session_invalid')) throw error;
    assertCurrent();
    dropSession(token);
    const fresh = await sessionToken();
    assertCurrent();
    assertOwner(fresh);
    return request<T>(path, body, { ...headers, Authorization: `Bearer ${fresh}` }, timeoutMs);
  }
}

/**
 * `idempotencyKey` identifies this photo: retrying with the same key never triggers a second
 * analysis (the server returns the stored result, or `in_progress` while it's still running).
 * The caller is identified by its session (this device's key); the server checks the purchases.
 * `_appUserId` is no longer sent (kept for existing callers).
 */
export function analyzePhoto(imageBase64: string, locale: Locale, idempotencyKey: string, _appUserId?: string | null): Promise<AnalyzeResult> {
  return authorized<AnalyzeResult>(
    '/v1/analyze-photo',
    { image: imageBase64, mediaType: 'image/jpeg', locale },
    { 'Idempotency-Key': idempotencyKey },
    // Longer than the server's worst case (RevenueCat 8 s + Claude 30 s + storage, about 41 s),
    // so we get its answer instead of a timeout. With CLAUDE_TIMEOUT_MS = 15 s this can drop to 35 s.
    50_000,
  );
}

export type CreditsResult = {
  tier: 'free' | 'basic' | 'plus' | 'coach';
  credits: { granted: number; used: number; remaining: number };
  /** What is left of each origin (L2-10); older servers leave it out. */
  creditSources?: { macros: number; pack: number; legacy: number };
  /** false when the server served cached purchases (refresh limit reached). */
  refreshed?: boolean;
  coachUntil: string | null;
};

/** AI photo credits for this device's user. `refresh` makes the server re-read purchases from RevenueCat. */
export function getCredits(refresh = false): Promise<CreditsResult> {
  return authorized<CreditsResult>('/v1/credits', refresh ? { refresh: true } : {}, {}, 15_000);
}

/* ---------- messages from the coach (docs/API.md «Mensajes del coach») ---------- */

export type CoachMessageResult = {
  enabled: boolean;
  message: { id: string; text: string; createdAt: string; audience: 'all' | 'coach' } | null;
};

/** The coach's current message for this user (all users, or only Coach clients), in their language. */
export function getCoachMessage(locale: Locale): Promise<CoachMessageResult> {
  return authorized<CoachMessageResult>('/v1/coach/messages', { locale }, {}, 15_000);
}

/** Saves this phone's Expo push token so the coach's messages also arrive as notifications. */
export function registerPushToken(token: string, locale: Locale): Promise<{ ok: boolean }> {
  return authorized<{ ok: boolean }>('/v1/push/register', { token, locale }, {}, 15_000);
}

/** Forgets this phone's push token on the server. */
export function unregisterPushToken(): Promise<{ ok: boolean }> {
  return authorized<{ ok: boolean }>('/v1/push/unregister', {}, {}, 15_000);
}

/* ---------- optional linked account (docs/API.md «Cuenta vinculada») ---------- */

export type AccountProviderName = 'apple' | 'google';
export type IdentityProof = { provider: AccountProviderName; idToken: string; nonce: string; authorizationCode?: string };

const CF_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;

function checkAppUserId<T extends { appUserId?: unknown }>(res: T): T & { appUserId: string } {
  if (typeof res?.appUserId !== 'string' || !CF_ID_RE.test(res.appUserId)) throw new ApiError('server', 200);
  return res as T & { appUserId: string };
}

/** Single-use nonce (10 minutes) for linking or deleting. Fails with `not_configured` if the server can't use `provider`. */
export async function accountNonce(provider: AccountProviderName): Promise<string> {
  const res = await authorized<{ nonce?: unknown }>('/v1/account/nonce', { provider }, {}, 15_000);
  if (typeof res?.nonce !== 'string') throw new ApiError('server', 200);
  return res.nonce;
}

/** Links the verified identity to this device. `switched`: the app must now use `appUserId`. */
export async function linkAccountRequest(proof: IdentityProof): Promise<{ appUserId: string; switched: boolean }> {
  const res = checkAppUserId(await authorized<{ appUserId?: unknown; switched?: unknown }>('/v1/account/link', proof, {}, 20_000));
  return { appUserId: res.appUserId, switched: res.switched === true };
}

/** Removes this device from its linked account. Returns the device's own id. */
export async function unlinkAccountRequest(): Promise<{ appUserId: string }> {
  const res = checkAppUserId(await authorized<{ appUserId?: unknown }>('/v1/account/unlink', {}, {}, 15_000));
  return { appUserId: res.appUserId };
}

/** Deletes the linked account (needs a fresh sign-in). Returns the device's own id. */
export async function deleteAccountRequest(proof: IdentityProof): Promise<{ appUserId: string }> {
  const res = checkAppUserId(await authorized<{ appUserId?: unknown }>('/v1/account/delete', proof, {}, 25_000));
  return { appUserId: res.appUserId };
}

export type AccountDevice = { deviceId: string; thisDevice: boolean; createdAt: number; lastSeen: number };

const DEVICE_ID_RE = /^[A-Za-z0-9_-]{16}$/;

/** The phones registered in the linked account (most recently used first). */
export async function listDevicesRequest(): Promise<AccountDevice[]> {
  const res = await authorized<{ devices?: unknown }>('/v1/account/devices', {}, {}, 15_000);
  if (!Array.isArray(res?.devices)) throw new ApiError('server', 200);
  return res.devices.flatMap((d: unknown): AccountDevice[] => {
    const v = (d ?? {}) as Partial<AccountDevice>;
    if (typeof v.deviceId !== 'string' || !DEVICE_ID_RE.test(v.deviceId)) return [];
    return [
      {
        deviceId: v.deviceId,
        thisDevice: v.thisDevice === true,
        createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0,
        lastSeen: typeof v.lastSeen === 'number' ? v.lastSeen : 0,
      },
    ];
  });
}

/**
 * Removes a phone from the linked account (needs a fresh sign-in). The account and its purchases
 * stay. Returns the id this phone uses now (its standalone id if it removed itself).
 */
export async function revokeDeviceRequest(deviceId: string, proof: IdentityProof): Promise<{ appUserId: string; thisDevice: boolean }> {
  const res = checkAppUserId(await authorized<{ appUserId?: unknown; thisDevice?: unknown }>('/v1/account/revoke', { deviceId, ...proof }, {}, 20_000));
  return { appUserId: res.appUserId, thisDevice: res.thisDevice === true };
}

/* ---------- «Retos y planes», phase B (docs/FASE_B.md; docs/API.md) ---------- */

/** Services come as the server sent them: planSync.parseServerService checks each one and its signature. */
export type PlansSyncResult = { serverTime: number; accountEpoch: number; purchasesChecked: boolean; services: unknown[] };
export type PlansServiceResult = { serverTime: number; service: unknown };
export type PlansEventsResult = { serverTime: number; accepted: string[]; rejected: { id: string; reason: string }[] };
export type PlanEventPayload = { id: string; serviceId: string; target: string; done: boolean; epoch: number; at: number };

export function plansSync(): Promise<PlansSyncResult> {
  return authorized<PlansSyncResult>('/v1/plans/sync', {}, {}, 20_000);
}

/**
 * «Borrar todos mis datos de este teléfono» on a phone without a linked account: the server deletes what it holds for this
 * device id (AI photo reports, notifications token, photo counters, cached store answer). Refused (`account_linked`) for a
 * linked account, whose data goes with the account deletion.
 */
export function deviceDeleteData(): Promise<{ deleted: true }> {
  return authorized<{ deleted: true }>('/v1/device/delete-data', {}, {}, 15_000);
}

export type PlansCapacityResult = { serverTime: number; limit: number; used: number; full: boolean; resetsAt: number; held: boolean; limited: boolean };

/** Whether a new coach plan can be bought this week; with `hold`, holds a slot for 30 minutes (server lib/planCapacity.ts). */
export function plansCapacity(product: string, hold: boolean): Promise<PlansCapacityResult> {
  return authorized<PlansCapacityResult>('/v1/plans/capacity', { product, hold }, {}, 15_000);
}

/**
 * Gives back this account's weekly slot when the store's payment was cancelled or certainly failed (server
 * lib/planCapacity.ts releaseHold; decision of 8 Dec 2026, L1-07). Idempotent; the server picks the hold by the session.
 */
export function plansReleaseHold(): Promise<{ serverTime: number; released: boolean }> {
  return authorized<{ serverTime: number; released: boolean }>('/v1/plans/capacity/release', {}, {}, 15_000);
}

export function plansActivate(serviceId: string, startDate: string): Promise<PlansServiceResult> {
  return authorized<PlansServiceResult>('/v1/plans/activate', { serviceId, startDate }, {}, 15_000);
}

export function plansPause(serviceId: string): Promise<PlansServiceResult> {
  return authorized<PlansServiceResult>('/v1/plans/pause', { serviceId }, {}, 15_000);
}

export function plansResume(serviceId: string): Promise<PlansServiceResult> {
  return authorized<PlansServiceResult>('/v1/plans/resume', { serviceId }, {}, 15_000);
}

export function plansEvents(events: PlanEventPayload[]): Promise<PlansEventsResult> {
  return authorized<PlansEventsResult>('/v1/plans/events', { events }, {}, 20_000);
}

export function plansDelete(serviceId: string): Promise<{ ok: boolean; epoch: number }> {
  return authorized<{ ok: boolean; epoch: number }>('/v1/plans/delete', { serviceId }, {}, 15_000);
}

/**
 * The client's health form for a purchased plan (docs/FASE_C_PLAN_PERSONALIZADO.md): `box` is the answers, sealed
 * for Marcos and for this phone (src/lib/intakeSend.ts). The server stores it without reading it and moves the
 * service to `in_review`. Errors: `key_required` (the chat key is not on the server yet), `wrong_state`, 404, 429.
 */
export function plansIntake(serviceId: string, box: SealedBox): Promise<{ ok: boolean; state: string; serverTime: number; intakeAt?: number }> {
  return authorized<{ ok: boolean; state: string; serverTime: number; intakeAt?: number }>('/v1/plans/intake', { serviceId, box }, {}, 30_000);
}

/** «Reportar un problema con este resultado» of the AI photo (src/lib/aiReport.ts). Never sends the photo. */
export function reportAiResult(payload: AiReportPayload): Promise<{ ok: boolean }> {
  return authorized<{ ok: boolean }>('/v1/ai/report', payload, {}, 15_000);
}

/* ---------- Chat with the coach (docs/CENTRAL_COACH.md, server routes/chat.ts) ---------- */

export type { ChatWireMessage };

export function chatInfo(isCurrent?: () => boolean): Promise<{ coachBoxKey: string; myKey: string | null; coach?: { id?: unknown; name?: unknown } }> {
  return authorized('/v1/chat/info', {}, {}, 15_000, isCurrent);
}

export function chatRegisterKey(publicKey: string, isCurrent?: () => boolean): Promise<{ ok: boolean }> {
  return authorized('/v1/chat/key', { publicKey }, {}, 15_000, isCurrent);
}

export function chatSend(id: string, kind: 'text' | 'audio', box: SealedBox, guard?: RequestGuard, isCurrent?: () => boolean): Promise<{ seq: number; createdAt: number }> {
  const requestGuard = typeof guard === 'string' && isCurrent ? { owner: guard, isCurrent } : guard;
  return authorized('/v1/chat/send', { id, kind, box }, {}, 30_000, requestGuard);
}

export function chatList(after: number, window?: { latest?: boolean; before?: number }): Promise<{ messages: ChatWireMessage[]; more: boolean }> {
  return authorized('/v1/chat/list', window?.latest ? { latest: true } : window?.before ? { before: window.before } : { after }, {}, 20_000);
}

export function chatRead(upTo: number): Promise<{ ok: boolean }> {
  return authorized('/v1/chat/read', { upTo }, {}, 15_000);
}

/** One sealed part of a check-in photo (point 60). */
export function chatPhotoPart(id: string, idx: number, total: number, box: SealedBox, guard?: RequestGuard): Promise<{ ok: boolean }> {
  return authorized('/v1/chat/photo-part', { id, idx, total, box }, {}, 60_000, guard);
}

export function chatFile(id: string, idx: number): Promise<{ box: SealedBox; total: number }> {
  return authorized('/v1/chat/file', { id, idx }, {}, 30_000);
}

/** One sealed part of the PDF of a delivered plan (audit point 53): not gated by the chat's plan rule, like chatPlans. */
export function chatPlanFile(id: string, idx: number): Promise<{ box: SealedBox; total: number }> {
  return authorized('/v1/chat/plan-file', { id, idx }, {}, 30_000);
}

export function chatPlans(): Promise<{ plans: { id: string; kind: 'diet' | 'routine' | 'full'; box: SealedBox; createdAt: number; updatedAt: number; version?: number }[] }> {
  return authorized('/v1/chat/plans', {}, {}, 20_000);
}

/**
 * L1-17: «Mi plan» found a plan not sealed for this phone's chat key; the server checks it and records the key so the
 * coach re-sends the plan (server/src/routes/chat.ts, handleChatPlanResend). Only the public key travels.
 */
export function chatPlanResend(publicKey: string): Promise<{ needed: boolean; plans: string[] }> {
  return authorized('/v1/chat/plan-resend', { publicKey }, {}, 15_000);
}

/** The versions of one plan, newest first, without content (point 48). */
export function chatPlanVersions(id: string): Promise<{ versions: { version: number; createdAt: number }[] }> {
  return authorized('/v1/chat/plan-versions', { id }, {}, 20_000);
}

/** One version of a plan, sealed as Marcos sent it. */
export function chatPlanVersion(id: string, version: number): Promise<{ version: number; box: SealedBox; createdAt: number }> {
  return authorized('/v1/chat/plan-version', { id, version }, {}, 20_000);
}
