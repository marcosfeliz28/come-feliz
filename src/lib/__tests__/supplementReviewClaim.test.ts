/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { allSupplements } from '../supplementCatalog';

// Owner, 29 Dec 2026: while no professional has reviewed the sheets, the app must not say that one is doing it.
it('the supplements never claim a professional review while no sheet is marked as reviewed', () => {
  expect(allSupplements().filter((s) => s.reviewed)).toHaveLength(0);
  expect(JSON.stringify(es.supplements)).not.toMatch(/revisi[oó]n (por un )?profesional|revisad[oa] por/i);
  expect(JSON.stringify(en.supplements)).not.toMatch(/professional review|(under review|being reviewed|reviewed) by/i);
});

// Same decision for the food traffic light (1 Jan 2027): nothing in the app's texts says a professional is reviewing it.
it('no app text claims that something is under professional review', () => {
  expect(JSON.stringify(es)).not.toMatch(/en revisi[oó]n (por un )?profesional|en revisi[oó]n por un profesional/i);
  expect(JSON.stringify(en)).not.toMatch(/under professional review|under review by a/i);
});
