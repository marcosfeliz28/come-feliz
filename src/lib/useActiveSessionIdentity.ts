import { useEffect, useState } from 'react';

import { getActiveAppUserId, subscribeLinkedAccount } from './accountState';

/**
 * Resolves the identity that scopes local and remote private data. `undefined` means the check is
 * still in flight; `null` means this runtime cannot establish an identity. Account changes trigger
 * a fresh read so protected navigators can unmount before data for another identity is rendered.
 */
export function useActiveSessionIdentity(enabled = true): string | null | undefined {
  const [appUserId, setAppUserId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let alive = true;
    let generation = 0;
    const refresh = () => {
      const current = ++generation;
      void getActiveAppUserId()
        .then((value) => {
          if (alive && current === generation) setAppUserId(value);
        })
        .catch((error: unknown) => {
          console.warn('Active session identity unavailable', error);
          if (alive && current === generation) setAppUserId(null);
        });
    };
    refresh();
    const unsubscribe = subscribeLinkedAccount(refresh);
    return () => {
      alive = false;
      generation += 1;
      unsubscribe();
    };
  }, [enabled]);

  return appUserId;
}
