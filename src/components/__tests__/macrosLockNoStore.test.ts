/** Without a RevenueCat key the build cannot sell, so Macros Avanzada is never locked (coordinator decision, 8 Dec 2026). */
jest.mock('../../config', () => {
  const actual = jest.requireActual('../../config');
  return { ...actual, REVENUECAT: { ...actual.REVENUECAT, apiKey: '' }, FEATURES: { ...actual.FEATURES, qaMacrosAdvanced: false } };
});
jest.mock('../../store/access', () => ({ useAccess: () => ({ macrosAdvanced: false }) }));

import { useMacrosAdvanced } from '../MacrosLock';

describe('useMacrosAdvanced without a store to buy from', () => {
  it('unlocks everything while nothing can be sold', () => {
    expect(useMacrosAdvanced()).toBe(true);
  });
});
