/**
 * Store-agnostic access contract.
 *
 * UI modules ask for a capability and never inspect RevenueCat, StoreKit, Play Billing, prices or
 * product ids. A future adapter can translate provider state into this snapshot without changing
 * the screens that consume it.
 */

export const ACCESS_SCHEMA_VERSION = 1 as const;

export type AccessSubject = {
  /** Simple can use a device-local anonymous subject; linking an account remains optional. */
  kind: 'device_anonymous' | 'linked_account';
  /** Stable opaque id. Never an email, Apple ID, Google account, receipt or payment credential. */
  id: string;
};

export type AccessGrantState = 'active' | 'pending' | 'revoked' | 'refunded' | 'expired';

export type AccessGrant = {
  capability: string;
  state: AccessGrantState;
  providerEntitlementId: string;
  expiresAt?: string | null;
  /** Opaque support reference only; never persist a receipt or payment data here. */
  transactionRef?: string | null;
};

export type AccessSnapshot = {
  schemaVersion: typeof ACCESS_SCHEMA_VERSION;
  source: 'app_store' | 'google_play' | 'revenuecat_test_store';
  subject: AccessSubject;
  observedAt: string;
  /** null means the snapshot has never been confirmed by a provider. */
  verifiedAt: string | null;
  grants: AccessGrant[];
};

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

export type ResolveAccessInput = {
  capability: string;
  subject: AccessSubject;
  snapshot: AccessSnapshot | null;
  online: boolean;
  /** Capabilities whose behavior is free and local, such as macros.simple. */
  localCapabilities?: readonly string[];
  now?: Date;
};

const deniedStates = new Set<AccessGrantState>(['revoked', 'refunded', 'expired']);

/** Deterministic pure resolver shared by every feature area. */
export function resolveAccess({ capability, subject, snapshot, online, localCapabilities = [], now = new Date() }: ResolveAccessInput): AccessDecision {
  if (localCapabilities.includes(capability)) return decision('granted', 'local_capability', 'local', false);

  if (!snapshot || snapshot.schemaVersion !== ACCESS_SCHEMA_VERSION) {
    return online ? decision('denied', 'not_owned', 'fresh', false) : decision('unknown', 'offline_unverified', 'none', false);
  }

  if (!validSubject(subject) || !validSubject(snapshot.subject)) return decision('denied', 'invalid_snapshot', online ? 'fresh' : 'stale', false);
  if (snapshot.subject.kind !== subject.kind || snapshot.subject.id !== subject.id) {
    return decision('denied', 'account_mismatch', online ? 'fresh' : 'stale', false);
  }

  const grant = snapshot.grants.find((candidate) => candidate.capability === capability);
  if (!grant) return online ? decision('denied', 'not_owned', 'fresh', false) : decision('unknown', 'offline_unverified', 'none', false);
  if (grant.state === 'pending') return decision('pending', 'provider_pending', online ? 'fresh' : 'stale', false);
  if (deniedStates.has(grant.state)) return decision('denied', grant.state as 'revoked' | 'refunded' | 'expired', online ? 'fresh' : 'stale', false);

  const expiresAt = parseTime(grant.expiresAt);
  if (expiresAt !== null && expiresAt <= now.getTime()) return decision('denied', 'expired', online ? 'fresh' : 'stale', false);
  if (!online && parseTime(snapshot.verifiedAt) === null) return decision('unknown', 'offline_unverified', 'none', false);

  return online
    ? decision('granted', 'provider_verified', 'fresh', false)
    : decision('granted', 'cached_last_verified', 'stale', true);
}

function validSubject(subject: AccessSubject): boolean {
  return (subject.kind === 'device_anonymous' || subject.kind === 'linked_account') && subject.id.trim().length > 0;
}

function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function decision(
  access: AccessDecision['access'],
  reason: AccessDecision['reason'],
  verification: AccessDecision['verification'],
  needsRefresh: boolean,
): AccessDecision {
  return Object.freeze({ access, reason, verification, needsRefresh });
}

/**
 * Deliberately unpublished configuration: product model and ids stay undecided until product review.
 * Both supported options are documented without selecting or activating either one.
 */
export const MACROS_ADVANCED_BILLING_DRAFT = Object.freeze({
  published: false,
  selectedModel: null as null | 'one_time' | 'subscription',
  supportedModels: ['one_time', 'subscription'] as const,
  productIds: { appStore: null, googlePlay: null } as const,
  developmentEntitlementId: 'macros_advanced_dev',
});
