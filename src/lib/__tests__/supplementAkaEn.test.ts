/// <reference types="jest" />
import batch01 from '../../data/supplements/batch-01.json';
import { allSupplements } from '../supplementCatalog';
import { latinNames, shownAka } from '../supplementDisplay';
import { parseSupplements, searchSupplements } from '../supplements';

const spirulina = () => {
  const s = allSupplements().find((x) => x.id === 'spirulina');
  if (!s) throw new Error('spirulina missing from the catalog');
  return s;
};

describe('search terms by language (akaEn)', () => {
  it('shows only English terms on the English screen and keeps the Spanish ones in Spanish', () => {
    const s = spirulina();
    const en = shownAka(s, 'en').join(', ');
    expect(en).not.toMatch(/alga espirulina|algas verdeazules/);
    expect(en).toMatch(/blue-green algae/);
    expect(shownAka(s, 'es')).toEqual(['alga espirulina', 'Spirulina platensis', 'algas verdeazules']);
  });

  it('keeps the scientific name in italics in both languages', () => {
    expect(latinNames(spirulina())).toEqual(['Spirulina platensis']);
  });

  it('falls back to aka in English when there is no akaEn', () => {
    expect(shownAka({ aka: ['shatavari'] }, 'en')).toEqual(['shatavari']);
    expect(shownAka({}, 'en')).toEqual([]);
  });

  it('still finds the supplement by the old Spanish aliases and by the English ones, in both languages', () => {
    const list = allSupplements();
    for (const locale of ['es', 'en'] as const) {
      for (const q of ['algas verdeazules', 'alga espirulina', 'blue-green algae', 'spirulina algae']) {
        expect(searchSupplements(list, q, null, locale).map((x) => x.id)).toContain('spirulina');
      }
    }
  });

  it('validates akaEn like aka', () => {
    const base = parseSupplements([spirulinaRaw()])[0];
    expect(base.akaEn).toEqual(['spirulina algae', 'Spirulina platensis', 'blue-green algae']);
    expect(() => parseSupplements([{ ...spirulinaRaw(), akaEn: [] }])).toThrow(/akaEn/);
  });
});

function spirulinaRaw(): Record<string, unknown> {
  const raw = (batch01 as Record<string, unknown>[]).find((x) => x.id === 'spirulina');
  if (!raw) throw new Error('spirulina missing from batch-01');
  return raw;
}
