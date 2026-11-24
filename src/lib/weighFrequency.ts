import { daysBetween } from './dates';

/*
 * «¿Cada cuánto quieres pesarte?» (Ajustes). Decides how often the weight row shows on Today. Nothing is
 * scheduled: the app has no weight reminder, so there is nothing else to switch off. Kept on the phone
 * (kv `weighFrequency`, included in the backup like the other settings).
 */

export const WEIGH_FREQUENCIES = ['daily', 'weekly', 'never'] as const;
export type WeighFrequency = (typeof WEIGH_FREQUENCIES)[number];
export const DEFAULT_WEIGH_FREQUENCY: WeighFrequency = 'daily';
export const WEIGH_KV = 'weighFrequency';

/** What was stored, or the default when it is missing or unknown. */
export function sanitizeWeighFrequency(raw: unknown): WeighFrequency {
  return (WEIGH_FREQUENCIES as readonly unknown[]).includes(raw) ? (raw as WeighFrequency) : DEFAULT_WEIGH_FREQUENCY;
}

/**
 * Whether Today shows the weight row. «Never»: never. «Daily»: always. «Weekly»: only when there is no
 * weigh-in in the last 7 days (today and the 6 days before). A weigh-in dated after today counts as recent.
 */
export function shouldShowWeightRow(frequency: WeighFrequency, lastWeightDate: string | null, today: string): boolean {
  if (frequency === 'never') return false;
  if (frequency === 'daily') return true;
  if (lastWeightDate === null) return true;
  return daysBetween(lastWeightDate, today) >= 7;
}
