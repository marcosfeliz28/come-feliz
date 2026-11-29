import { AI_PROVIDER } from '../config';

/**
 * Explicit permission before any photo goes to the AI provider. It is tied to the consent text
 * version and to the provider: changing either asks again. Separate from ATT and from purchases.
 */
// 3: the text says our server receives the photo with the anonymous purchase ID (audit, 3 October 2026).
export const AI_CONSENT_VERSION = 3;

export type AiConsent = { version: number; provider: string; acceptedAt: string };

export function aiConsentIsCurrent(stored: unknown): boolean {
  const s = stored as Partial<AiConsent> | null;
  return !!s && s.version === AI_CONSENT_VERSION && s.provider === AI_PROVIDER.id;
}

export function newAiConsent(now: Date = new Date()): AiConsent {
  return { version: AI_CONSENT_VERSION, provider: AI_PROVIDER.id, acceptedAt: now.toISOString() };
}

/**
 * The consent as it is NOW, read right before an upload (not the one read when the photo was chosen): false if it was
 * withdrawn in Settings, changed (new text version or provider) or cannot be read. Used by every send, retries included.
 */
export async function aiConsentNow(read: () => Promise<unknown>): Promise<boolean> {
  try {
    return aiConsentIsCurrent(await read());
  } catch {
    return false;
  }
}

/** Runs `upload` only if the consent is current at this moment; otherwise nothing leaves the phone. */
export async function uploadIfConsented<T>(read: () => Promise<unknown>, upload: () => Promise<T>): Promise<{ sent: true; value: T } | { sent: false }> {
  if (!(await aiConsentNow(read))) return { sent: false };
  return { sent: true, value: await upload() };
}
