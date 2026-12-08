import { entryByAppId, ENTITLEMENTS } from './serviceCatalog';
import { hasAccess } from './planSync';
import type { ServiceState } from './planService';
import type { Tier } from './types';

/*
 * What the person may use, as a UNION of grants, each with its own end (owner, 7 Dec 2026; audit §5.1 and §7.9):
 *   - the store entitlements `macros_avanzada` / `rutina_avanzada` (tools bought once: no end);
 *   - each coach service the server signed: a plan grants the Versión completa (both Avanzadas) and no ads while it lasts;
 *     a reto grants no ads while it lasts. «Lasts» = a state with access and within its signed «valid until»
 *     (planSync.hasAccess): a plan bought but not yet delivered (form pending, in review) grants nothing yet;
 *   - the RETIRED tiers (Básico, Plus, Coach, Coach months; only QA/test data): no ads, and what they unlocked before, minus
 *     nothing; their photo credits live on the server and never expire.
 * Nothing overwrites another grant: when one ends, the others still count (two overlapping no-ads purchases: ads stay off
 * until the last one ends). Example services (phase A, `example`) never grant anything.
 */

export type AccessService = { product: string; state: ServiceState; validUntil: number | null; example?: boolean };

export type AccessInput = {
  /** Effective old tier (purchased tier + active Coach months), 'free' for everyone without QA/test purchases. */
  legacyTier: Tier;
  /** Active store entitlement ids. */
  entitlements: readonly string[];
  /** The account's bought services as stored on the phone. */
  services: readonly AccessService[];
  now: number;
};

export type Access = {
  macrosAdvanced: boolean;
  trainingAdvanced: boolean;
  noAds: boolean;
  /** Retired Plus/Coach: AI photos without counting credits on the phone (the server still counts them). */
  legacyPhotos: boolean;
  /** Retired Coach: the old «WhatsApp with the coach» path, kept only for whoever already had it. Never sold again. */
  legacyCoachWhatsApp: boolean;
  /** The soonest moment a grant with an end runs out (to re-render then), or null. */
  nextChange: number | null;
};

/**
 * What a locked area shows about its access (Macros Avanzada, src/components/macros/MacrosAdvanced.tsx): granted or not and
 * why. Moved here from the unused store-agnostic contract (src/lib/accessContract.ts, removed with L3-50; CL-095): the
 * real decision is `computeAccess` / `useAccess`, the screen only describes it.
 */
export type AccessDecision = {
  access: 'granted' | 'denied' | 'pending' | 'unknown';
  reason:
    | 'local_capability'
    | 'provider_verified'
    | 'cached_last_verified'
    | 'not_owned'
    | 'provider_pending'
    | 'account_mismatch'
    | 'offline_unverified'
    | 'invalid_snapshot'
    | 'revoked'
    | 'refunded'
    | 'expired';
  verification: 'local' | 'fresh' | 'stale' | 'none';
  needsRefresh: boolean;
};

export function computeAccess(input: AccessInput): Access {
  const { legacyTier, entitlements, now } = input;
  let macros = entitlements.includes(ENTITLEMENTS.macrosAvanzada);
  let training = entitlements.includes(ENTITLEMENTS.rutinaAvanzada);
  let noAds = macros || training || hasFeature(legacyTier, 'noAds');
  // The retired tiers unlocked 30/90-day statistics and comparing (now Macros Avanzada): kept for whoever had them.
  if (hasFeature(legacyTier, 'advancedStats')) macros = true;
  let nextChange: number | null = null;
  for (const s of input.services) {
    if (s.example) continue;
    const entry = entryByAppId(s.product);
    if (!entry || !hasAccess(s, now)) continue;
    if (entry.grantsFullWhileActive) {
      macros = true;
      training = true;
    }
    if (entry.noAdsWhileActive || entry.grantsFullWhileActive) noAds = true;
    if (s.validUntil !== null) nextChange = nextChange === null ? s.validUntil + 1 : Math.min(nextChange, s.validUntil + 1);
  }
  return {
    macrosAdvanced: macros,
    trainingAdvanced: training,
    noAds,
    legacyPhotos: hasFeature(legacyTier, 'aiPhoto'),
    legacyCoachWhatsApp: hasFeature(legacyTier, 'coachAccess'),
    nextChange,
  };
}

/** The effective old tier from what the phone stored (purchased tier and Coach months). */
export function legacyTierOf(purchasedTier: Tier, coachUntil: string | null, now: Date): Tier {
  return resolveTier(purchasedTier, coachUntil, now);
}

/* ---------- The retired tiers (Básico, Plus, Coach and Coach months) ---------- */
/*
 * Moved here from src/lib/tiers.ts (decision of 8 Dec 2026, L3-50; CL-099): the tiers are no longer sold, but whoever bought
 * one (QA/test data, legacy holders) keeps what it gave: no ads, the old statistics (now Macros Avanzada), AI photos without
 * counting on the phone, and the old WhatsApp path for Coach. Coach months already bought or redeemed keep stacking.
 */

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

/**
 * V12: AI photos with Plus/Coach, or with photos left from packs or Coach months (they don't expire when
 * the Coach days end). `remaining` is the server's last count (null = unknown).
 */
export function canUseAiPhotos(tier: Tier, remaining: number | null | undefined): boolean {
  return hasFeature(tier, 'aiPhoto') || (remaining ?? 0) > 0;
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
