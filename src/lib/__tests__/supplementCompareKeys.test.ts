import { compareKeys, searchSupplements } from '../supplements';
import { allSupplements } from '../supplementCatalog';

describe('compareKeys (one collator per language)', () => {
  const sample = ['zinc', 'ácido fólico', 'acai', 'omega 3', 'Omega 3', 'b12', 'b6', 'creatina', 'cafeína', 'café'];
  it.each(['es', 'en'] as const)('gives the same order as localeCompare in %s', (loc) => {
    const a = [...sample].sort((x, y) => compareKeys(x, y, loc));
    const b = [...sample].sort((x, y) => x.localeCompare(y, loc));
    expect(a).toEqual(b);
  });
  it('keeps the by-name list order stable and complete', () => {
    const all = allSupplements();
    const out = searchSupplements(all, '', null, 'es');
    expect(out).toHaveLength(all.length);
    expect(new Set(out.map((s) => s.id)).size).toBe(all.length);
  });
  it('falls back to localeCompare when Intl.Collator is missing', () => {
    const real = Intl.Collator;
    delete (Intl as unknown as { Collator?: unknown }).Collator;
    try {
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const m = require('../supplements') as typeof import('../supplements');
        expect(m.compareKeys('a', 'b', 'en')).toBeLessThan(0);
      });
    } finally {
      (Intl as unknown as { Collator: unknown }).Collator = real;
    }
  });
});
