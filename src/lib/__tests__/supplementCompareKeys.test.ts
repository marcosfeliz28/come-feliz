import { compareKeys, searchSupplements, supplementName } from '../supplements';
import { allSupplements } from '../supplementCatalog';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

describe('compareKeys (plain order on normalized keys)', () => {
  it('orders like code points', () => {
    expect(compareKeys('a', 'b')).toBeLessThan(0);
    expect(compareKeys('b', 'a')).toBeGreaterThan(0);
    expect(compareKeys('a', 'a')).toBe(0);
    expect(compareKeys('omega 3', 'omega 6')).toBeLessThan(0);
  });
  it.each(['es', 'en'] as const)('the whole catalog sorts the same as localeCompare in %s', (loc) => {
    const all = allSupplements();
    const keyed = all.map((s) => ({ id: s.id, k: norm(supplementName(s, loc)) }));
    const withLocale = [...keyed].sort((a, b) => a.k.localeCompare(b.k, loc)).map((x) => x.id);
    const withPlain = [...keyed].sort((a, b) => compareKeys(a.k, b.k, loc)).map((x) => x.id);
    expect(withPlain).toEqual(withLocale);
    expect(searchSupplements(all, '', null, loc).map((s) => s.id)).toEqual(withLocale);
  });
});
