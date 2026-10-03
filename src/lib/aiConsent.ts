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
