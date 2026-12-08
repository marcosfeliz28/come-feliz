/// <reference types="jest" />
/*
 * Owner's decisions of 29 November 2026: «Retos y planes» preview on in every build until 7 Dec 2026, now preview builds only (and no real
 * purchase), refunds by email and WhatsApp, and the glute plan as a product behind plansStore.
 */
import { BRAND, FEATURES, PLAN_STORE_PRODUCTS } from '../../config';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { glutesProduct, isProductId, PLAN_WEEKS, PRODUCT_IDS, productKind, REFERENCE_PRICES_USD } from '../plans';

describe('plansPreview: preview builds only (it was on by default until 7 Dec 2026)', () => {
  const load = (value: string | undefined, dev: boolean) => {
    const before = process.env.EXPO_PUBLIC_PLANS_PREVIEW;
    const devBefore = (globalThis as { __DEV__?: boolean }).__DEV__;
    if (value === undefined) delete process.env.EXPO_PUBLIC_PLANS_PREVIEW;
    else process.env.EXPO_PUBLIC_PLANS_PREVIEW = value;
    (globalThis as { __DEV__?: boolean }).__DEV__ = dev;
    try {
      let features!: typeof FEATURES;
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- a fresh copy of the module per environment
        features = (require('../../config') as { FEATURES: typeof FEATURES }).FEATURES;
      });
      return features;
    } finally {
      if (before === undefined) delete process.env.EXPO_PUBLIC_PLANS_PREVIEW;
      else process.env.EXPO_PUBLIC_PLANS_PREVIEW = before;
      (globalThis as { __DEV__?: boolean }).__DEV__ = devBefore;
    }
  };

  it('is OFF in a store build (not __DEV__, no variable; audit of 7 Dec 2026) and on with =1 or in development', () => {
    expect(load(undefined, false).plansPreview).toBe(false);
    // L3-49: code redemption was retired; there is no switch left that could turn it on.
    expect('codeRedemption' in load(undefined, false)).toBe(false);
    expect('codeRedemption' in load('1', false)).toBe(false);
    expect(load('1', false).plansPreview).toBe(true);
    expect(load(undefined, true).plansPreview).toBe(true);
  });

  it('can be turned off with EXPO_PUBLIC_PLANS_PREVIEW=0', () => {
    expect(load('0', false).plansPreview).toBe(false);
  });

  it('still offers no real purchase, chat or coach messages', () => {
    const features = load(undefined, false);
    expect(features.plansStore).toBe(false);
    expect(features.chat).toBe(false);
    expect(features.coachMessages).toBe(false);
  });

  it('the preview labels its content as an example, in both languages', () => {
    expect(es.plans.previewBadge).toContain('contenido de ejemplo');
    // The example notes live only in the preview module (decision of 8 Dec 2026, L1-06), never in src/i18n.
    const preview = jest.requireActual<typeof import('../plansPreviewContent')>('../plansPreviewContent');
    expect(preview.exampleNote('hub', false)).toContain('Contenido de ejemplo');
    expect(preview.exampleNote('hub', true)).toContain('Example content');
    expect(JSON.stringify(es)).not.toContain('exampleNote');
    expect(JSON.stringify(en)).not.toContain('exampleNote');
    expect(en.plans.previewBadge.toLowerCase()).toContain('example content');
  });
});

describe('refunds: email first, WhatsApp as the alternative', () => {
  it('uses the one WhatsApp number of the brand: +1 829 610 1655', () => {
    expect(BRAND.whatsappNumber).toBe('18296101655');
    expect(BRAND.whatsappDisplay.replace(/\D/g, '')).toBe('18296101655');
    expect(BRAND.contactEmail).toBe('marcos.feliz@gmail.com');
  });

  it('has the WhatsApp line in ES and EN, without asking for health data', () => {
    const e = es.plans.product;
    const n = en.plans.product;
    expect(e.refundWhatsApp).toContain('{{phone}}');
    expect(n.refundWhatsApp).toContain('{{phone}}');
    expect(e.refundWhatsApp).toContain('no mandes datos de salud');
    expect(n.refundWhatsApp).toContain('do not send health data');
  });
});

describe('glute plan product', () => {
  it('has a store product per length, with the pattern of the other plans, and all in the ids', () => {
    for (const weeks of PLAN_WEEKS) {
      const id = glutesProduct(weeks);
      expect(id).toBe(`gluteos_${weeks}`);
      expect(isProductId(id)).toBe(true);
      expect(productKind(id)).toBe('plan');
      expect(PLAN_STORE_PRODUCTS[id as keyof typeof PLAN_STORE_PRODUCTS]).toBe(`comefeliz_plan_gluteos_${weeks}`);
    }
  });

  it('every product has a store id and the prices are the ones already written', () => {
    // Every product that can be bought has a store id; the retired 16-week ids have none (never requested).
    expect(Object.keys(PLAN_STORE_PRODUCTS).sort()).toEqual(PRODUCT_IDS.filter((id) => !id.endsWith('_16')).sort());
    expect(REFERENCE_PRICES_USD.glutes).toEqual({ 4: 128, 8: 242, 12: 280 });
  });
});
