/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { REVENUECAT } from '../../config';
import { offeredTools } from '../../lib/purchases';
import { entryByStoreId } from '../../lib/serviceCatalog';
import { noCardKey } from '../NoCardNote';

describe('L3-24: paying without a credit card', () => {
  it('each platform gets its own line, and nothing on the web or elsewhere', () => {
    expect(noCardKey('ios')).toBe('premium.noCardIos');
    expect(noCardKey('android')).toBe('premium.noCardAndroid');
    for (const os of ['web', 'windows', 'macos', '']) expect(noCardKey(os)).toBeNull();
  });

  it('the iPhone line never names the other platform, nor the Android line Apple (Apple 2.3.10)', () => {
    for (const dict of [es, en]) {
      expect(dict.premium.noCardIos).toContain('Apple');
      expect(dict.premium.noCardIos).not.toMatch(/google|play|android/i);
      expect(dict.premium.noCardAndroid).toContain('Google Play');
      expect(dict.premium.noCardAndroid).not.toMatch(/apple|app store|iphone|ios\b/i);
    }
  });

  it('only points at the store’s own checkout: no payment outside it, no promise', () => {
    const all = [es.premium.noCardIos, es.premium.noCardAndroid, en.premium.noCardIos, en.premium.noCardAndroid].join(' ');
    expect(all).not.toMatch(/web|transfer|paypal|whatsapp|efectivo|cash|fuera|outside|garantiz|guarantee|https?:/i);
    expect(es.premium.noCardIos).toBe('¿No tienes tarjeta de crédito? Al comprar, revisa qué otros métodos de pago acepta tu cuenta de Apple.');
    expect(en.premium.noCardAndroid).toBe('No credit card? At checkout, check which other payment methods your Google Play account accepts.');
  });

  it('sits next to published products only: Macros Avanzada and the 30-photo pack', () => {
    expect(offeredTools()).toEqual(['macrosAvanzada']);
    expect(entryByStoreId(REVENUECAT.tools.macrosAvanzada)?.published).toBe(true);
    expect(entryByStoreId(REVENUECAT.photoPack)?.published).toBe(true);
    expect(entryByStoreId(REVENUECAT.tools.completa)?.published).toBe(false);
  });
});
