import Constants from 'expo-constants';

import { API_URL } from '../config';
import { dropSession, getSessionToken, type SessionResponse } from './session';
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
};

export type AnalyzeResult = { items: AiItem[]; notes?: string; remainingToday?: number; creditsRemaining?: number };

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
 * POST with `Authorization: Bearer <session>`. If the server says the session expired or is invalid,
 * gets a new one and retries once (safe for analyze-photo: the retry reuses its Idempotency-Key).
 */
async function authorized<T>(path: string, body: unknown, headers: Record<string, string>, timeoutMs: number): Promise<T> {
  const token = await sessionToken();
  try {
    return await request<T>(path, body, { ...headers, Authorization: `Bearer ${token}` }, timeoutMs);
  } catch (error) {
    if (!(error instanceof ApiError) || (error.code !== 'session_expired' && error.code !== 'session_invalid')) throw error;
    dropSession(token);
    const fresh = await sessionToken();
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
    // A bit longer than the server's own 30 s limit for Claude, so we get its answer instead of a timeout.
    40_000,
  );
}

export type CreditsResult = {
  tier: 'free' | 'basic' | 'plus' | 'coach';
  credits: { granted: number; used: number; remaining: number };
  /** false when the server served cached purchases (refresh limit reached). */
  refreshed?: boolean;
  coachUntil: string | null;
};

/** AI photo credits for this device's user. `refresh` makes the server re-read purchases from RevenueCat. */
export function getCredits(refresh = false): Promise<CreditsResult> {
  return authorized<CreditsResult>('/v1/credits', refresh ? { refresh: true } : {}, {}, 15_000);
}
