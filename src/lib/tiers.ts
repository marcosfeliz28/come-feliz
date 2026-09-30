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

export type CoachAccess = {
  token: string;
  /** ISO date. */
  expiresAt: string;
  clientName?: string;
};

export function coachAccessActive(access: CoachAccess | null | undefined, now: Date = new Date()): boolean {
  if (!access) return false;
  const exp = Date.parse(access.expiresAt);
  return Number.isFinite(exp) && exp > now.getTime();
}

/** The user's effective tier: the best of their purchases and an active coach code. */
export function resolveTier(purchasedTier: Tier, coach: CoachAccess | null | undefined, now: Date = new Date()): Tier {
  return coachAccessActive(coach, now) ? maxTier(purchasedTier, 'coach') : purchasedTier;
}
