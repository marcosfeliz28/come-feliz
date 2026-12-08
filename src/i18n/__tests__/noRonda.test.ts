/// <reference types="jest" />
/*
 * L3-48 (CL-091): the challenge's sheet does not use the internal word «ronda» (nor «round» in English), and does not
 * promise another menu: there is one validated version per challenge today.
 */
import { en } from '../en';
import { es } from '../es';

const all = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(all) : v && typeof v === 'object' ? Object.values(v).flatMap(all) : []);

describe('L3-48: no «ronda» on the challenge sheet', () => {
  it('no plan or challenge text says «ronda» or promises another version', () => {
    expect(all(es.plans).filter((s) => /\bronda/i.test(s))).toEqual([]);
    expect(all(en.plans).filter((s) => /\bround\b|\brounds\b/i.test(s))).toEqual([]);
    expect(all(es.plans.product.guideIncludes).filter((s) => /otra versi[oó]n/i.test(s))).toEqual([]);
  });

  it('the list still says what the challenge includes, the same in both languages', () => {
    expect(es.plans.product.guideIncludes).toHaveLength(en.plans.product.guideIncludes.length);
    expect(es.plans.product.guideIncludes.length).toBeGreaterThanOrEqual(3);
  });
});
