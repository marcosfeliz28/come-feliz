import { useSyncExternalStore } from 'react';
import { readAccountIdentityEpoch, subscribeAccountIdentityEpoch } from './accountIdentityEpoch';

const subscribe = (refresh: () => void) => subscribeAccountIdentityEpoch(refresh);
const snapshot = () => readAccountIdentityEpoch()?.version ?? null;

/** Stable, identifier-free React snapshot; null hides owner-bound content during transition. */
export function useAccountEpochVersion(): number | null {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
