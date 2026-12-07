import { useEffect, useState } from 'react';

import { getActiveAppUserId, isAccountTransitioning, subscribeAccountTransition, subscribeLinkedAccount } from './accountState';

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
      if (isAccountTransitioning()) {
        setAppUserId(undefined);
        return;
      }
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
    const unsubscribeLinked = subscribeLinkedAccount(refresh);
    const unsubscribeTransition = subscribeAccountTransition((phase) => {
      if (phase === 'begin') {
        generation += 1;
        setAppUserId(undefined);
      } else refresh();
    });
    return () => {
      alive = false;
      generation += 1;
      unsubscribeLinked();
      unsubscribeTransition();
    };
  }, [enabled]);

  return appUserId;
}
