import { computeAccess, type AccessService } from '../access';
import { accessLabelKey } from '../accessLabel';
import { planConflict } from '../plans';
import { sanitizeEntitlements } from '../../store/app';

/* What the person may use: a union of grants, each with its own end (synthetic data only). */
const NOW = Date.parse('2026-12-07T15:00:00Z');
const DAY = 86_400_000;
const none = { legacyTier: 'free' as const, entitlements: [] as string[], services: [] as AccessService[], now: NOW };

describe('computeAccess', () => {
  it('nothing bought: ads, no Avanzada', () => {
    expect(computeAccess(none)).toEqual({ macrosAdvanced: false, trainingAdvanced: false, noAds: false, legacyPhotos: false, legacyCoachWhatsApp: false, nextChange: null });
  });

  it('Macros Avanzada: Macros only, no ads; the Versión completa gives both entitlements', () => {
    expect(computeAccess({ ...none, entitlements: ['macros_avanzada'] })).toMatchObject({ macrosAdvanced: true, trainingAdvanced: false, noAds: true });
    expect(computeAccess({ ...none, entitlements: ['macros_avanzada', 'rutina_avanzada'] })).toMatchObject({ macrosAdvanced: true, trainingAdvanced: true, noAds: true });
  });

  it('a running coach plan gives the Versión completa and no ads while it lasts; a reto, no ads only', () => {
    const plan: AccessService = { product: 'plan_8', state: 'active', validUntil: NOW + DAY };
    expect(computeAccess({ ...none, services: [plan] })).toMatchObject({ macrosAdvanced: true, trainingAdvanced: true, noAds: true, nextChange: NOW + DAY + 1 });
    for (const product of ['gluteos_4', 'rutina_4', 'dieta_4']) {
      expect(computeAccess({ ...none, services: [{ ...plan, product }] })).toMatchObject({ macrosAdvanced: true, trainingAdvanced: true, noAds: true });
    }
    const reto: AccessService = { product: 'guide_cut', state: 'active', validUntil: NOW + DAY };
    expect(computeAccess({ ...none, services: [reto] })).toMatchObject({ macrosAdvanced: false, trainingAdvanced: false, noAds: true });
  });

  it('a plan paid but not delivered yet, an expired validity, an example or a refund grant nothing', () => {
    const base: AccessService = { product: 'plan_4', state: 'active', validUntil: NOW + DAY };
    for (const s of [
      { ...base, state: 'form_pending' as const, validUntil: NOW },
      { ...base, state: 'in_review' as const },
      { ...base, validUntil: NOW - 1 },
      { ...base, example: true },
      { ...base, state: 'refunded' as const },
      { ...base, state: 'finished' as const },
      { ...base, product: 'not_a_product' },
    ]) {
      expect(computeAccess({ ...none, services: [s] })).toMatchObject({ macrosAdvanced: false, noAds: false });
    }
  });

  it('two overlapping no-ads grants: when one ends, ads stay off until the last one ends', () => {
    const reto: AccessService = { product: 'guide_bulk', state: 'active', validUntil: NOW + 2 * DAY };
    const plan: AccessService = { product: 'plan_4', state: 'active', validUntil: NOW + 5 * DAY };
    const both = { ...none, services: [reto, plan] };
    expect(computeAccess(both)).toMatchObject({ noAds: true, nextChange: NOW + 2 * DAY + 1 });
    // The reto ended: the plan still removes ads.
    expect(computeAccess({ ...both, now: NOW + 3 * DAY })).toMatchObject({ noAds: true, macrosAdvanced: true });
    // Both ended: ads come back, unless a tool bought for good is there.
    expect(computeAccess({ ...both, now: NOW + 6 * DAY }).noAds).toBe(false);
    expect(computeAccess({ ...both, entitlements: ['macros_avanzada'], now: NOW + 6 * DAY })).toMatchObject({ noAds: true, macrosAdvanced: true, trainingAdvanced: false });
  });

  it('the retired tiers map safely: no ads and what they unlocked, photos for Plus/Coach, never anything new', () => {
    expect(computeAccess({ ...none, legacyTier: 'basic' })).toMatchObject({ noAds: true, macrosAdvanced: true, trainingAdvanced: false, legacyPhotos: false, legacyCoachWhatsApp: false });
    expect(computeAccess({ ...none, legacyTier: 'plus' })).toMatchObject({ noAds: true, legacyPhotos: true, legacyCoachWhatsApp: false });
    expect(computeAccess({ ...none, legacyTier: 'coach' })).toMatchObject({ noAds: true, legacyPhotos: true, legacyCoachWhatsApp: true });
  });
});

describe('planConflict: never two plans at once', () => {
  it('another line open → other_line; the same line not started → not_started; the same line running → renewal', () => {
    expect(planConflict('plan_4', [])).toBeNull();
    expect(planConflict('gluteos_4', [{ product: 'plan_8', state: 'active' }])).toBe('other_line');
    expect(planConflict('rutina_4', [{ product: 'plan_4', state: 'in_review' }])).toBe('other_line');
    expect(planConflict('plan_4', [{ product: 'plan_8', state: 'form_pending' }])).toBe('not_started');
    expect(planConflict('plan_4', [{ product: 'plan_8', state: 'delivered' }])).toBe('not_started');
    expect(planConflict('plan_4', [{ product: 'plan_8', state: 'active' }])).toBeNull();
    expect(planConflict('plan_4', [{ product: 'plan_8', state: 'paused' }])).toBeNull();
    // Finished, refunded or not viable plans are not open; retos never conflict.
    expect(planConflict('gluteos_8', [{ product: 'plan_8', state: 'finished' }, { product: 'plan_4', state: 'refunded' }, { product: 'plan_4', state: 'not_viable' }])).toBeNull();
    expect(planConflict('guide_cut', [{ product: 'plan_8', state: 'active' }])).toBeNull();
    expect(planConflict('plan_4', [{ product: 'guide_cut', state: 'active' }])).toBeNull();
  });
});

describe('labels and stored values', () => {
  it('«Tu plan» names what the person has', () => {
    expect(accessLabelKey({ macrosAdvanced: true, trainingAdvanced: true }, 'free')).toBe('tiers.completa');
    expect(accessLabelKey({ macrosAdvanced: true, trainingAdvanced: false }, 'free')).toBe('tiers.macrosAvanzada');
    expect(accessLabelKey({ macrosAdvanced: true, trainingAdvanced: false }, 'basic')).toBe('tiers.basic');
    expect(accessLabelKey({ macrosAdvanced: false, trainingAdvanced: false }, 'free')).toBe('tiers.free');
  });

  it('stored entitlements: only known ids, anything else dropped without error', () => {
    expect(sanitizeEntitlements(['rutina_avanzada', 'x', 3, 'macros_avanzada'])).toEqual(['macros_avanzada', 'rutina_avanzada']);
    expect(sanitizeEntitlements('basic')).toEqual([]);
    expect(sanitizeEntitlements(null)).toEqual([]);
  });
});
