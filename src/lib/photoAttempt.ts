/**
 * The idempotency key of a photo sent for analysis, kept on the phone for 15 minutes while its answer is
 * unknown (no connection, or still running). Sending the same photo again in that time, even after
 * leaving the screen, reuses the key: the server repeats its answer instead of charging another credit
 * (audit, 3 October 2026). Device-only (src/lib/backup.ts DEVICE_ONLY_KV): never in a backup.
 */
export const PHOTO_ATTEMPT_KV = 'photoAttempt';
export const PHOTO_ATTEMPT_TTL_MS = 15 * 60_000;

export type PhotoAttempt = { hash: string; key: string; at: number };

/** The stored key for this photo if it is still fresh, else null. */
export function reusableKey(stored: unknown, hash: string, now: number): string | null {
  if (!stored || typeof stored !== 'object') return null;
  const a = stored as Partial<PhotoAttempt>;
  if (a.hash !== hash || typeof a.key !== 'string' || typeof a.at !== 'number') return null;
  const age = now - a.at;
  return age >= 0 && age < PHOTO_ATTEMPT_TTL_MS ? a.key : null;
}

/** Whether an error leaves the answer unknown (the same key must be used again). */
export const answerUnknown = (code: string | null) => code === 'network' || code === 'in_progress';
