import Constants from 'expo-constants';

import { API_URL } from '../config';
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
    const d = (data ?? {}) as { error?: string; message?: string; limit?: number };
    throw new ApiError(d.error ?? 'server', res.status, d.message, d.limit);
  }
  return data as T;
}

/**
 * `idempotencyKey` identifies this photo: retrying with the same key never triggers a second
 * analysis (the server returns the stored result, or `in_progress` while it's still running).
 * The caller is identified by its RevenueCat app user id; the server checks the purchases.
 */
export function analyzePhoto(imageBase64: string, locale: Locale, idempotencyKey: string, appUserId: string | null): Promise<AnalyzeResult> {
  return request<AnalyzeResult>(
    '/v1/analyze-photo',
    { image: imageBase64, mediaType: 'image/jpeg', locale },
    { ...(appUserId ? { 'X-App-User-Id': appUserId } : {}), 'Idempotency-Key': idempotencyKey },
    // A bit longer than the server's own 60 s limit for Claude, so we get its answer instead of a timeout.
    75_000,
  );
}

export type CreditsResult = {
  tier: 'free' | 'basic' | 'plus' | 'coach';
  credits: { granted: number; used: number; remaining: number };
  /** false when the server served cached purchases (refresh limit reached). */
  refreshed?: boolean;
  coachUntil: string | null;
};

/** AI photo credits for this user. `refresh` makes the server re-read purchases from RevenueCat. */
export function getCredits(appUserId: string, refresh = false): Promise<CreditsResult> {
  return request<CreditsResult>('/v1/credits', refresh ? { refresh: true } : {}, { 'X-App-User-Id': appUserId }, 15_000);
}
