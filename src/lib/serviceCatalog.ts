/**
 * The one services catalogue (owner's decisions of 7 Dec 2026; docs/AUDITORIA-INDEPENDIENTE-AREAS-Y-COBRO.md §5.2 and §7),
 * shared by the app (src/), the server (server/src/lib/plans.ts, credits.ts) and the Central (coach-app/). It has NO imports
 * and no prices: it must compile under the three tsconfigs (the server's has noUncheckedIndexedAccess and
 * verbatimModuleSyntax). The reference prices for the QA preview stay in src/lib/plans.ts (REFERENCE_PRICES_USD).
 *
 * Store product id (immutable once created in App Store Connect / Google Play) → what it is:
 *
 * | Store product id               | App id     | Kind         | Line        | Weeks | Grants                                   | Published |
 * |--------------------------------|------------|--------------|-------------|-------|------------------------------------------|-----------|
 * | comefeliz_macros_avanzada      | –          | tool         | –           | –     | macros_avanzada + 10 AI photos           | yes       |
 * | comefeliz_rutina_avanzada      | –          | tool         | –           | –     | rutina_avanzada                          | no        |
 * | comefeliz_completa             | –          | tool         | –           | –     | macros_avanzada + rutina_avanzada + 10   | no (with Rutina Avanzada) |
 * | comefeliz_fotos_30             | –          | photos       | –           | –     | 30 AI photos, never expire               | yes       |
 * | comefeliz_reto_secado          | guide_cut  | reto         | reto        | 4     | no ads while the reto lasts              | yes       |
 * | comefeliz_reto_aumento         | guide_bulk | reto         | reto        | 4     | no ads while the reto lasts              | yes       |
 * | comefeliz_plan_4 / _8 / _12    | plan_N     | plan         | plan        | N     | Versión completa + no ads while it lasts | yes       |
 * | comefeliz_plan_gluteos_4/8/12  | gluteos_N  | plan         | gluteos     | N     | Versión completa + no ads while it lasts | yes       |
 * | comefeliz_rutina_4             | rutina_4   | solo-rutina  | solo-rutina | 4     | Versión completa + no ads while it lasts | yes       |
 * | comefeliz_dieta_4              | dieta_4    | solo-dieta   | solo-dieta  | 4     | Versión completa + no ads while it lasts | yes       |
 *
 * The 10 plan SKUs are PLAN_SKUS below (2 retos, 3 plans, 3 glúteos, solo rutina, solo dieta). 1 month = 4 weeks = 28 days.
 * The app id (guide_cut, plan_4…) is the id the server stores in plan_services.product and signs; it keeps the repo's
 * existing convention. «Published» = shown and offered in the app; an unpublished product exists in code (so a first store
 * version already knows it, audit E11) but is never requested from the store nor shown.
 *
 * Retired (never created in the stores; only QA/test data can have them): comefeliz_basic, comefeliz_plus, comefeliz_coach,
 * comefeliz_coach_1m (old tier ladder), the 16-week plans comefeliz_plan_16 / comefeliz_plan_gluteos_16 and the 100-photo
 * pack comefeliz_fotos_100 (replaced by the 30-photo pack, owner 7 Dec 2026). They are kept here, marked `retired`, ONLY so
 * existing rows and purchases keep mapping safely: the old tiers keep no ads and their photo credits; a 100-photo pack keeps
 * its 100 credits; a 16-week service already stored keeps working until it ends. Never offered, never in PLAN_SKUS.
 *
 * Plans with a coach do NOT include AI photos (owner, 7 Dec 2026): only Macros Avanzada / the Versión completa include 10.
 */

/** RevenueCat entitlement ids (the only two; «no ads» is computed, never an entitlement of its own: audit §5.1). */
export const ENTITLEMENTS = { macrosAvanzada: 'macros_avanzada', rutinaAvanzada: 'rutina_avanzada' } as const;
export type EntitlementId = (typeof ENTITLEMENTS)[keyof typeof ENTITLEMENTS];
export const ENTITLEMENT_IDS: readonly EntitlementId[] = [ENTITLEMENTS.macrosAvanzada, ENTITLEMENTS.rutinaAvanzada];

/** What a product is. A glute plan is kind «plan» with line «gluteos». */
export type CatalogKind = 'tool' | 'reto' | 'plan' | 'solo-rutina' | 'solo-dieta' | 'photos' | 'legacy-tier';
/** The family of a coach service, for the Central and for renewals (re-buying the same line). */
export type ServiceLine = 'reto' | 'plan' | 'gluteos' | 'solo-rutina' | 'solo-dieta';

/** What the server stores in plan_services.kind (its CHECK only allows these two; migration 0013). */
export type StoredServiceKind = 'guide' | 'plan';

export interface CatalogEntry {
  readonly storeId: string;
  readonly kind: CatalogKind;
  /** Coach services only: the id stored and signed by the server (plan_services.product). */
  readonly appId?: string;
  readonly line?: ServiceLine;
  readonly weeks?: number;
  /** Store entitlements this product grants for good (tools). */
  readonly entitlements?: readonly EntitlementId[];
  /** AI photo credits that come with the product (never expire). */
  readonly photos?: number;
  /** Coach services: while the service lasts, Versión completa (both Avanzadas) and no ads. */
  readonly grantsFullWhileActive?: boolean;
  /** Coach services: no ads while the service lasts. */
  readonly noAdsWhileActive?: boolean;
  /** Shown and offered in the app. */
  readonly published: boolean;
  /** Never created in the stores; kept only so old rows map safely. */
  readonly retired?: boolean;
}

/** AI photos included with Macros Avanzada (and so with the Versión completa): owner, 7 Dec 2026. */
export const MACROS_INCLUDED_PHOTOS = 10;
/** AI photos in one pack (owner, 7 Dec 2026: 30). */
export const PHOTO_PACK_SIZE = 30;
/** AI photos of the retired 100-photo pack (QA/test purchases keep them). */
export const LEGACY_PHOTO_PACK_SIZE = 100;
export const WEEK_DAYS = 7;

const plan = (storeId: string, appId: string, kind: CatalogKind, line: ServiceLine, weeks: number, published: boolean, retired = false): CatalogEntry => ({
  storeId,
  appId,
  kind,
  line,
  weeks,
  grantsFullWhileActive: true,
  noAdsWhileActive: true,
  published,
  ...(retired ? { retired: true } : {}),
});

const reto = (storeId: string, appId: string): CatalogEntry => ({ storeId, appId, kind: 'reto', line: 'reto', weeks: 4, noAdsWhileActive: true, published: true });

export const CATALOG: readonly CatalogEntry[] = [
  // Tools (non-consumable, one payment).
  { storeId: 'comefeliz_macros_avanzada', kind: 'tool', entitlements: [ENTITLEMENTS.macrosAvanzada], photos: MACROS_INCLUDED_PHOTOS, published: true },
  // Unpublished until Marcos's programmes exist (owner): Rutina stays free and uncapped meanwhile.
  { storeId: 'comefeliz_rutina_avanzada', kind: 'tool', entitlements: [ENTITLEMENTS.rutinaAvanzada], published: false },
  { storeId: 'comefeliz_completa', kind: 'tool', entitlements: [ENTITLEMENTS.macrosAvanzada, ENTITLEMENTS.rutinaAvanzada], photos: MACROS_INCLUDED_PHOTOS, published: false },
  // AI photos (consumable).
  { storeId: 'comefeliz_fotos_30', kind: 'photos', photos: PHOTO_PACK_SIZE, published: true },
  // Retos, 28 days.
  reto('comefeliz_reto_secado', 'guide_cut'),
  reto('comefeliz_reto_aumento', 'guide_bulk'),
  // Plans with a coach: 1, 2 and 3 months.
  plan('comefeliz_plan_4', 'plan_4', 'plan', 'plan', 4, true),
  plan('comefeliz_plan_8', 'plan_8', 'plan', 'plan', 8, true),
  plan('comefeliz_plan_12', 'plan_12', 'plan', 'plan', 12, true),
  plan('comefeliz_plan_gluteos_4', 'gluteos_4', 'plan', 'gluteos', 4, true),
  plan('comefeliz_plan_gluteos_8', 'gluteos_8', 'plan', 'gluteos', 8, true),
  plan('comefeliz_plan_gluteos_12', 'gluteos_12', 'plan', 'gluteos', 12, true),
  // 1 month each (owner, 7 Dec 2026: published like the other plans).
  plan('comefeliz_rutina_4', 'rutina_4', 'solo-rutina', 'solo-rutina', 4, true),
  plan('comefeliz_dieta_4', 'dieta_4', 'solo-dieta', 'solo-dieta', 4, true),
  // Retired: never created, never offered.
  plan('comefeliz_plan_16', 'plan_16', 'plan', 'plan', 16, false, true),
  plan('comefeliz_plan_gluteos_16', 'gluteos_16', 'plan', 'gluteos', 16, false, true),
  { storeId: 'comefeliz_fotos_100', kind: 'photos', photos: LEGACY_PHOTO_PACK_SIZE, published: false, retired: true },
  { storeId: 'comefeliz_basic', kind: 'legacy-tier', published: false, retired: true },
  { storeId: 'comefeliz_plus', kind: 'legacy-tier', published: false, retired: true },
  { storeId: 'comefeliz_coach', kind: 'legacy-tier', published: false, retired: true },
  { storeId: 'comefeliz_coach_1m', kind: 'legacy-tier', published: false, retired: true },
];

const SERVICE_KINDS: readonly CatalogKind[] = ['reto', 'plan', 'solo-rutina', 'solo-dieta'];

/** Coach services (retos and plans), retired ones included. */
export const SERVICE_ENTRIES: readonly CatalogEntry[] = CATALOG.filter((e) => SERVICE_KINDS.includes(e.kind));

/** The exactly 10 coach-service SKUs (owner, 7 Dec 2026), in order. */
export const PLAN_SKUS: readonly string[] = SERVICE_ENTRIES.filter((e) => !e.retired).map((e) => e.storeId);

/** Tool products (non-consumable). */
export const TOOL_ENTRIES: readonly CatalogEntry[] = CATALOG.filter((e) => e.kind === 'tool');

/** Every product that may ever be created in a store (the 10 plan SKUs, 3 tools and the photo pack). */
export const STORE_SKUS: readonly string[] = CATALOG.filter((e) => !e.retired).map((e) => e.storeId);

export function entryByStoreId(storeId: string): CatalogEntry | null {
  return CATALOG.find((e) => e.storeId === storeId) ?? null;
}

export function entryByAppId(appId: string): CatalogEntry | null {
  return SERVICE_ENTRIES.find((e) => e.appId === appId) ?? null;
}

/** What the server stores in plan_services.kind: a reto is «guide»; every plan line (solo dieta/rutina too) is «plan». */
export function storedKind(entry: CatalogEntry): StoredServiceKind {
  return entry.kind === 'reto' ? 'guide' : 'plan';
}

/** Length in days of a coach service (weeks × 7). */
export function serviceDays(entry: CatalogEntry): number {
  return (entry.weeks ?? 0) * WEEK_DAYS;
}

/** The line of a stored product id (guide_cut → reto, gluteos_8 → gluteos…), or null for an unknown one. */
export function lineOf(appId: string): ServiceLine | null {
  return entryByAppId(appId)?.line ?? null;
}

/** The Central's name of each line (Spanish: the Central is only in Spanish). */
export const LINE_LABELS: Readonly<Record<ServiceLine, string>> = {
  reto: 'Reto',
  plan: 'Plan completo',
  gluteos: 'Plan Glúteos',
  'solo-rutina': 'Solo rutina',
  'solo-dieta': 'Solo dieta',
};

/** «Plan Glúteos · 2 meses (8 semanas)» for a product id; the id itself if unknown. */
export function serviceLabel(appId: string): string {
  const e = entryByAppId(appId);
  if (!e?.line) return appId;
  const months = (e.weeks ?? 0) / 4;
  const length = e.line === 'reto' ? `${serviceDays(e)} días` : `${months === 1 ? '1 mes' : `${months} meses`} (${e.weeks} semanas)`;
  const name = e.appId === 'guide_cut' ? 'Reto Secado' : e.appId === 'guide_bulk' ? 'Reto Aumento' : LINE_LABELS[e.line];
  return `${name} · ${length}${e.retired ? ' · retirado' : ''}`;
}

/** The Central's name of a tool or photo purchase. */
export function toolLabel(storeId: string): string {
  switch (storeId) {
    case 'comefeliz_macros_avanzada':
      return 'Macros Avanzada';
    case 'comefeliz_rutina_avanzada':
      return 'Rutina Avanzada';
    case 'comefeliz_completa':
      return 'Versión completa';
    case 'comefeliz_fotos_30':
      return 'Fotos con IA (30)';
    case 'comefeliz_fotos_100':
      return 'Fotos con IA (100, retirado)';
    case 'comefeliz_basic':
      return 'Básico (retirado)';
    case 'comefeliz_plus':
      return 'Plus (retirado)';
    case 'comefeliz_coach':
      return 'Coach (retirado)';
    case 'comefeliz_coach_1m':
      return 'Coach mensual (retirado)';
    default:
      return storeId;
  }
}
