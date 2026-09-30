import type { Tier } from './types';

export const TIER_ORDER: Tier[] = ['free', 'basic', 'plus', 'coach'];

export type Feature = 'noAds' | 'fullHistory' | 'advancedStats' | 'aiPhoto' | 'coachAccess';

/** Minimum tier that unlocks each feature. */
export const FEATURE_TIER: Record<Feature, Tier> = {
  noAds: 'basic',
  fullHistory: 'basic',
  advancedStats: 'basic',
  aiPhoto: 'plus',
  coachAccess: 'coach',
};

export const tierRank = (tier: Tier) => TIER_ORDER.indexOf(tier);

export function hasFeature(tier: Tier, feature: Feature): boolean {
  return tierRank(tier) >= tierRank(FEATURE_TIER[feature]);
}

export function maxTier(...tiers: Tier[]): Tier {
  return tiers.reduce((best, t) => (tierRank(t) > tierRank(best) ? t : best), 'free');
}

/** Highest tier among active RevenueCat entitlement ids. */
export function tierFromEntitlements(activeIds: string[], ids = { basic: 'basic', plus: 'plus', coach: 'coach' }): Tier {
  if (activeIds.includes(ids.coach)) return 'coach';
  if (activeIds.includes(ids.plus)) return 'plus';
  if (activeIds.includes(ids.basic)) return 'basic';
  return 'free';
}

/** Days of Coach access granted by each `comefeliz_coach_1m` purchase (must match the server). */
export const COACH_MONTH_DAYS = 30;

const DAY_MS = 86_400_000;

/**
 * End of the Coach access bought or redeemed with official store codes. Each purchase adds
 * `days` from its date, or from the current end if still active, so months stack.
 */
export function coachUntilFrom(
  purchases: { productIdentifier: string; purchaseDate: string }[],
  productId: string,
  days = COACH_MONTH_DAYS,
): string | null {
  const dates = purchases
    .filter((p) => p.productIdentifier === productId)
    .map((p) => Date.parse(p.purchaseDate))
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);
  let until = 0;
  for (const t of dates) until = Math.max(until, t) + days * DAY_MS;
  return until > 0 ? new Date(until).toISOString() : null;
}

export function coachTimeActive(coachUntil: string | null | undefined, now: Date = new Date()): coachUntil is string {
  if (!coachUntil) return false;
  const t = Date.parse(coachUntil);
  return Number.isFinite(t) && t > now.getTime();
}

/** The user's effective tier: the best of their one-time purchases and active Coach months. */
export function resolveTier(purchasedTier: Tier, coachUntil: string | null | undefined, now: Date = new Date()): Tier {
  return coachTimeActive(coachUntil, now) ? maxTier(purchasedTier, 'coach') : purchasedTier;
}
