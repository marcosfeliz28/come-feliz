/// <reference types="jest" />
import { allSupplements } from '../supplementCatalog';
import { isEvidenceFirst, isPdfUrl, keepQuantities, latinNames, primarySource, sourceType, splitItalic, splitTitle } from '../supplementDisplay';

describe('supplementDisplay', () => {
  it('joins a number and its unit with a no-break space', () => {
    expect(keepQuantities('600 UI (15 mcg) por 6 meses')).toBe('600 UI (15 mcg) por 6 meses');
    expect(keepQuantities('ages 19 to 70')).toBe('ages 19 to 70');
  });

  it('finds Latin names among the other names and italicizes them in a text', () => {
    expect(latinNames({ aka: ['shatavari', 'Asparagus racemosus', 'Vitamin D'] })).toEqual(['Asparagus racemosus']);
    expect(splitItalic('Raíz de Asparagus racemosus, una hierba', ['Asparagus racemosus'])).toEqual([
      { text: 'Raíz de ', italic: false },
      { text: 'Asparagus racemosus', italic: true },
      { text: ', una hierba', italic: false },
    ]);
    expect(splitItalic('Sin nombre', [])).toEqual([{ text: 'Sin nombre', italic: false }]);
  });

  it('classifies sources and picks the primary one', () => {
    expect(sourceType({ name: 'x', url: 'https://pubmed.ncbi.nlm.nih.gov/1/' })).toBe('publication');
    expect(sourceType({ name: 'x', url: 'https://medlineplus.gov/x', kind: 'oficial' })).toBe('document');
    expect(sourceType({ name: 'x', url: 'https://a.example/x.pdf', kind: 'fabricante' })).toBe('label');
    expect(isPdfUrl('https://a.example/x.pdf?y=1')).toBe(true);
    const label = { name: 'l', url: 'https://a.example/l', kind: 'fabricante' as const };
    const official = { name: 'o', url: 'https://medlineplus.gov/o' };
    expect(primarySource({ sources: [label, official] })).toBe(official);
  });

  it('every catalog entry has a source to show as primary', () => {
    for (const s of allSupplements()) expect(primarySource(s)).toBeDefined();
  });
});

describe('evidence-first layout helpers', () => {
  test('splitTitle moves a closing parenthetical to the subtitle, capitalized, and leaves other names whole', () => {
    expect(splitTitle('Espirulina (alga azul-verde)')).toEqual({ title: 'Espirulina', subtitle: 'Alga azul-verde' });
    expect(splitTitle('Valeriana')).toEqual({ title: 'Valeriana', subtitle: null });
    expect(splitTitle('Zinc, magnesio y vitamina B6')).toEqual({ title: 'Zinc, magnesio y vitamina B6', subtitle: null });
  });
  test('only the two entries with an evidence-first design use it', () => {
    expect(['spirulina', 'valerian', 'whey-protein'].map(isEvidenceFirst)).toEqual([true, true, false]);
  });
});
