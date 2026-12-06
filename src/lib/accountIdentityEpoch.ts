import {
  getAccountTransitionVersion,
  isAccountTransitioning,
  subscribeAccountTransition,
} from './accountState';

/**
 * Read-only snapshot of accountState's existing process-local identity epoch.
 * It carries no account id and cannot mutate the underlying transition state.
 */
export type AccountIdentityEpoch = Readonly<{ version: number }>;

/** Null means the identity context is changing and owner-scoped work must fail closed. */
export function readAccountIdentityEpoch(): AccountIdentityEpoch | null {
  if (isAccountTransitioning()) return null;
  const version = getAccountTransitionVersion();
  if (isAccountTransitioning() || getAccountTransitionVersion() !== version) return null;
  return Object.freeze({ version });
}

/** A captured snapshot is usable only while no transition is open and its epoch still matches. */
export function isAccountIdentityEpochCurrent(snapshot: AccountIdentityEpoch): boolean {
  return !isAccountTransitioning() && getAccountTransitionVersion() === snapshot.version;
}

/**
 * Emits null as soon as the existing transition begins, then the new readable epoch when it ends.
 * The adapter deliberately exposes no begin/end or other mutation capability.
 */
export function subscribeAccountIdentityEpoch(
  listener: (snapshot: AccountIdentityEpoch | null) => void,
): () => void {
  return subscribeAccountTransition((phase) => {
    listener(phase === 'begin' ? null : readAccountIdentityEpoch());
  });
}
