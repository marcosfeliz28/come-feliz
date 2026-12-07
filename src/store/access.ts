import { useMemo } from 'react';

import { computeAccess, legacyTierOf, type Access } from '../lib/access';
import { useApp } from './app';

/**
 * What the person may use now (src/lib/access.ts): the union of the tools bought, the plans and retos that are running and
 * the retired tiers. Re-evaluated whenever `clock` ticks (startup re-renders when the soonest grant ends). Missing values
 * (an older store snapshot) count as nothing bought.
 */
export function useAccess(): Access {
  const purchasedTier = useApp((s) => s.purchasedTier) ?? 'free';
  const coachUntil = useApp((s) => s.coachUntil) ?? null;
  const entitlements = useApp((s) => s.toolEntitlements);
  const services = useApp((s) => s.accessServices);
  const clock = useApp((s) => s.clock) ?? Date.now();
  return useMemo(
    () =>
      computeAccess({
        legacyTier: legacyTierOf(purchasedTier, coachUntil, new Date(clock)),
        entitlements: entitlements ?? [],
        services: services ?? [],
        now: clock,
      }),
    [purchasedTier, coachUntil, entitlements, services, clock],
  );
}
