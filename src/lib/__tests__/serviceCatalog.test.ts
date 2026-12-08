import { PLAN_STORE_PRODUCTS, REVENUECAT } from '../../config';
import { filterByCoach } from '../coaches';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { PRODUCT_IDS, PURCHASABLE_PRODUCT_IDS, productLine, storeProductOf } from '../plans';
import {
  CATALOG,
  ENTITLEMENT_IDS,
  entryByStoreId,
  lineOf,
  MACROS_INCLUDED_PHOTOS,
  PLAN_SKUS,
  SERVICE_ENTRIES,
  serviceDays,
  serviceLabel,
  STORE_SKUS,
  storedKind,
  toolLabel,
} from '../serviceCatalog';

/* The one services catalogue (owner's decisions of 7 Dec 2026), checked with synthetic data only. */
describe('services catalogue', () => {
  it('the 10 coach-service SKUs match exactly, in order', () => {
    expect(PLAN_SKUS).toEqual([
      'comefeliz_reto_secado',
      'comefeliz_reto_aumento',
      'comefeliz_plan_4',
      'comefeliz_plan_8',
      'comefeliz_plan_12',
      'comefeliz_plan_gluteos_4',
      'comefeliz_plan_gluteos_8',
      'comefeliz_plan_gluteos_12',
      'comefeliz_rutina_4',
      'comefeliz_dieta_4',
    ]);
    expect(new Set(PLAN_SKUS).size).toBe(10);
  });

  it('every product that may ever be created: the 10 SKUs, the 3 tools and the photo pack; never a retired one', () => {
    expect([...STORE_SKUS].sort()).toEqual(
      [...PLAN_SKUS, 'comefeliz_macros_avanzada', 'comefeliz_rutina_avanzada', 'comefeliz_completa', 'comefeliz_fotos_30'].sort(),
    );
    for (const retired of ['comefeliz_basic', 'comefeliz_plus', 'comefeliz_coach', 'comefeliz_coach_1m', 'comefeliz_plan_16', 'comefeliz_plan_gluteos_16', 'comefeliz_fotos_100']) {
      expect(STORE_SKUS).not.toContain(retired);
      expect(entryByStoreId(retired)?.retired).toBe(true);
    }
    expect(new Set(CATALOG.map((e) => e.storeId)).size).toBe(CATALOG.length);
  });

  it('kinds, lines, weeks and grants', () => {
    const k = (id: string) => entryByStoreId(id);
    expect(k('comefeliz_reto_secado')).toMatchObject({ kind: 'reto', line: 'reto', weeks: 4, appId: 'guide_cut', noAdsWhileActive: true });
    expect(k('comefeliz_reto_secado')?.grantsFullWhileActive).toBeUndefined();
    expect(serviceDays(k('comefeliz_reto_aumento')!)).toBe(28);
    expect(k('comefeliz_plan_12')).toMatchObject({ kind: 'plan', line: 'plan', weeks: 12, grantsFullWhileActive: true, published: true });
    expect(k('comefeliz_plan_gluteos_8')).toMatchObject({ kind: 'plan', line: 'gluteos', weeks: 8, appId: 'gluteos_8' });
    expect(k('comefeliz_rutina_4')).toMatchObject({ kind: 'solo-rutina', line: 'solo-rutina', weeks: 4, published: true });
    expect(k('comefeliz_dieta_4')).toMatchObject({ kind: 'solo-dieta', line: 'solo-dieta', weeks: 4, published: true });
    expect(k('comefeliz_macros_avanzada')).toMatchObject({ kind: 'tool', entitlements: ['macros_avanzada'], photos: MACROS_INCLUDED_PHOTOS, published: true });
    expect(k('comefeliz_rutina_avanzada')).toMatchObject({ kind: 'tool', entitlements: ['rutina_avanzada'], published: false });
    expect(k('comefeliz_completa')).toMatchObject({ kind: 'tool', entitlements: ['macros_avanzada', 'rutina_avanzada'], photos: 10 });
    expect(k('comefeliz_fotos_30')).toMatchObject({ kind: 'photos', photos: 30, published: true });
    expect(k('comefeliz_fotos_100')).toMatchObject({ kind: 'photos', photos: 100, retired: true });
    // Plans with a coach include no AI photos (owner, 7 Dec 2026).
    for (const e of SERVICE_ENTRIES) expect(e.photos).toBeUndefined();
    expect(MACROS_INCLUDED_PHOTOS).toBe(10);
    expect(ENTITLEMENT_IDS).toEqual(['macros_avanzada', 'rutina_avanzada']);
    // The services table only allows guide/plan: solo rutina and solo dieta are stored as plans.
    expect(SERVICE_ENTRIES.map((e) => storedKind(e))).toEqual(SERVICE_ENTRIES.map((e) => (e.kind === 'reto' ? 'guide' : 'plan')));
  });

  it('the app ids, the store map and the config come from the catalogue', () => {
    expect([...PRODUCT_IDS].sort()).toEqual(SERVICE_ENTRIES.map((e) => e.appId).sort());
    expect(PURCHASABLE_PRODUCT_IDS.map(storeProductOf)).toEqual(PLAN_SKUS);
    expect(Object.values(PLAN_STORE_PRODUCTS).sort()).toEqual([...PLAN_SKUS].sort());
    expect(Object.values(REVENUECAT.tools).sort()).toEqual(['comefeliz_completa', 'comefeliz_macros_avanzada', 'comefeliz_rutina_avanzada']);
    expect(REVENUECAT.entitlements).toEqual({ macrosAvanzada: 'macros_avanzada', rutinaAvanzada: 'rutina_avanzada' });
    expect(productLine('gluteos_12')).toBe('gluteos');
    expect(lineOf('nope')).toBeNull();
  });

  it('labels for the Central', () => {
    expect(serviceLabel('gluteos_8')).toBe('Plan Glúteos · 2 meses (8 semanas)');
    expect(serviceLabel('plan_4')).toBe('Plan completo · 1 mes (4 semanas)');
    expect(serviceLabel('guide_cut')).toBe('Reto Secado · 28 días');
    expect(serviceLabel('rutina_4')).toBe('Solo rutina · 1 mes (4 semanas)');
    expect(serviceLabel('plan_16')).toBe('Plan completo · 4 meses (16 semanas) · retirado');
    expect(serviceLabel('unknown_9')).toBe('unknown_9');
    expect(toolLabel('comefeliz_completa')).toBe('Versión completa');
    expect(toolLabel('comefeliz_plus')).toBe('Plus (retirado)');
  });
});

describe('each coach sees only their own clients (the Central filter; the server keeps one shared Central key)', () => {
  it('Marcos and Génesis each see only the clients they attend; «all» sees everyone', () => {
    const rows = [{ client: 'c1' }, { client: 'c2' }, { client: 'c3' }];
    const byClient = new Map([['c1', 'marcos'], ['c2', 'genesis']] as const);
    expect(filterByCoach(rows, byClient, 'genesis').map((r) => r.client)).toEqual(['c2']);
    // A client nobody assigned yet is the default coach's.
    expect(filterByCoach(rows, byClient, 'marcos').map((r) => r.client)).toEqual(['c1', 'c3']);
    expect(filterByCoach(rows, byClient, 'all')).toHaveLength(3);
  });
});

describe('DM-05: 1 month = 4 weeks = 28 days (owner, 8 Dec 2026)', () => {
  const k = (sku: string) => entryByStoreId(sku)!;
  it('plans last 28, 56 or 84 days, and their label says «N mes(es) (4N semanas)»', () => {
    expect([serviceDays(k('comefeliz_plan_4')), serviceDays(k('comefeliz_plan_8')), serviceDays(k('comefeliz_plan_12'))]).toEqual([28, 56, 84]);
    expect([serviceDays(k('comefeliz_plan_gluteos_4')), serviceDays(k('comefeliz_plan_gluteos_8')), serviceDays(k('comefeliz_plan_gluteos_12'))]).toEqual([28, 56, 84]);
    expect([serviceDays(k('comefeliz_rutina_4')), serviceDays(k('comefeliz_dieta_4'))]).toEqual([28, 28]);
    expect(serviceLabel('plan_12')).toBe('Plan completo · 3 meses (12 semanas)');
    expect(serviceLabel('dieta_4')).toBe('Solo dieta · 1 mes (4 semanas)');
  });

  it('the plan copy never says a number of months without its weeks', () => {
    for (const dict of [es.plans, en.plans, es.coachS2, en.coachS2]) {
      const text = JSON.stringify(dict);
      // Every plan length («1, 2 o 3 meses», «1 mes», «1 month») carries its weeks in brackets («más de 6 meses» is not one).
      const bare = text.match(/\b[1-3](?:, [1-3])?(?: o | or )?[1-3]? (?:mes(?:es)?|months?)\b(?! \()/g) ?? [];
      expect(bare).toEqual([]);
    }
    expect(es.coachS2.soloRutinaRow).toContain('1 mes (4 semanas)');
    expect(en.coachS2.soloDietaRow).toContain('1 month (4 weeks)');
    expect(es.coachS2.glutesPlanRow).toContain('1, 2 o 3 meses (4, 8 o 12 semanas)');
    expect(en.coachS2.glutesPlanRow).toContain('1, 2 or 3 months (4, 8 or 12 weeks)');
  });
});

