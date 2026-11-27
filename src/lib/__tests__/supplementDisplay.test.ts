/// <reference types="jest" />
import { allSupplements } from '../supplementCatalog';
import { isEvidenceFirst, isPdfUrl, keepCitationTail, keepGroups, keepQuantities, latinNames, primarySource, sourceType, splitItalic, splitTitle } from '../supplementDisplay';

describe('supplementDisplay', () => {
  it('joins a number and its unit with a no-break space', () => {
    expect(keepQuantities('600 UI (15 mcg) por 6 meses')).toBe('600\u00A0UI (15\u00A0mcg) por 6\u00A0meses');
    expect(keepQuantities('ages 19 to 70')).toBe('ages\u00A019\u00A0to\u00A070');
  });

  it('keeps short groups together with no-break spaces, never a whole sentence', () => {
    const N = '\u00A0';
    expect(keepGroups('Habla con tu médico antes de tomarlo.')).toBe(`Habla con tu${N}médico antes de tomarlo.`);
    expect(keepGroups('Talk with your doctor.')).toBe(`Talk with your${N}doctor.`);
    expect(keepGroups('Pregunta a tu médico.')).toBe(`Pregunta a tu${N}médico.`);
    expect(keepGroups('For ages 19 to 70, 30 grams a day is the intake')).toBe(`For ages${N}19${N}to${N}70, 30${N}grams${N}a${N}day is the intake`);
    expect(keepGroups('Entre 19 y 70 años, 30 gramos al día')).toBe(`Entre${N}19${N}y${N}70${N}años, 30${N}gramos${N}al${N}día`);
    expect(keepGroups('una vez al día')).toBe(`una vez al${N}día`);
    // A sentence keeps its normal spaces, so a larger text size still wraps it.
    const sentence = 'Esta es una frase larga que no debe unirse por completo porque tiene que poder reflujo.';
    expect(keepGroups(sentence)).toBe(sentence);
    expect(keepGroups('Sin cifras ni grupos.')).toBe('Sin cifras ni grupos.');
  });

  it('is idempotent and changes only spaces, so numbers, names and URLs stay intact', () => {
    const text = 'Ages 19 to 70: 600 UI (15 mcg) a day; ask your doctor. https://example.com/a b';
    const once = keepGroups(text);
    expect(keepGroups(once)).toBe(once);
    expect(once.replace(/\u00A0/g, ' ')).toBe(text);
  });

  it('joins the last two words of a citation', () => {
    const N = '\u00A0';
    expect(keepCitationTail('Boswellia: revisión oficial')).toBe(`Boswellia: revisión${N}oficial`);
    expect(keepCitationTail('Ashwagandha root powder')).toBe(`Ashwagandha root${N}powder`);
    expect(keepCitationTail('Skin hydration: systematic review and meta-analysis (PMC)')).toBe(`Skin hydration: systematic review and meta-analysis${N}(PMC)`);
    expect(keepCitationTail('NIH')).toBe('NIH');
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
