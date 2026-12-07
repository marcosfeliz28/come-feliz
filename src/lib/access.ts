import { entryByAppId, ENTITLEMENTS } from './serviceCatalog';
import { hasAccess } from './planSync';
import { hasFeature, resolveTier } from './tiers';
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


