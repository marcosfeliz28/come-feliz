import batch01 from '../../data/supplements/batch-01.json';
import { FORBIDDEN, parseSupplements, USE_FORBIDDEN } from '../supplements';
import { negativeEvidencePhrase } from '../supplementWording';

const hits = (list: { label: string; re: RegExp }[], text: string) => list.filter((f) => f.re.test(text)).map((f) => f.label);

describe('forbidden words in supplement texts', () => {
  it.each(['previene', 'Previenen', 'prevenir', 'Prevents', 'preventing', 'Prevent'])('refuses "%s" in what people use it for', (word) => {
    expect(hits(USE_FORBIDDEN, `Ayuda a ${word} algo`)).toEqual(['prevention promise']);
  });

  it('keeps the prevention rule to the uses: the notes may quote the sources', () => {
    expect(hits(FORBIDDEN, 'NCCIH says it has not been shown to prevent dementia')).toEqual([]);
    expect(FORBIDDEN.map((f) => f.label)).not.toContain('prevention promise');
  });

  it.each(['diariamente', 'daily dose', 'daily doses'])('refuses dose wording such as "%s"', (text) => {
    expect(hits(FORBIDDEN, `Se toma ${text} con comida`)).toContain('dose wording');
  });
});

describe('batch-01 with the new rules', () => {
  const parsed = parseSupplements(batch01);

  it('still parses all 50 entries', () => {
    expect(parsed).toHaveLength(50);
  });

  it('has no promise of prevention in its uses', () => {
    for (const s of parsed) {
      for (const line of [...s.usedFor.es, ...s.usedFor.en]) {
        expect(hits(USE_FORBIDDEN, line)).toEqual([]);
      }
    }
  });

  it('reads berberine as limited evidence, with a cautious note and no negative evidence wording (owner, 7 Dec 2026)', () => {
    const berberine = parsed.find((s) => s.id === 'berberine')!;
    expect(berberine.evidence).toBe('limitada');
    expect(berberine.evidenceNote.es).toMatch(/posiblemente eficaz/);
    expect(berberine.evidenceNote.en).toMatch(/possibly effective/);
    expect(negativeEvidencePhrase(berberine.evidenceNote.es, 'es', true)).toBeNull();
    expect(negativeEvidencePhrase(berberine.evidenceNote.en, 'en', true)).toBeNull();
  });
});

describe('dose field (owner decision, 24 Nov 2026)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { parseSupplements } = require('../supplements');
  const base = require('../../data/supplements/batch-01.json')[0];
  const withDose = (dose: unknown) => [{ ...base, dose }];
  const src = base.sources[0].url;
  it('accepts an amount from one of the entry sources', () => {
    const [s] = parseSupplements(withDose({ kind: 'reference', text: { es: 'Adultos: 1,6 g de proteína por kilo según la fuente.', en: 'Adults: 1.6 g of protein per kilo per the source.' }, source: src }));
    expect(s.dose.kind).toBe('reference');
  });
  it('refuses a dose without a number, a number with kind none, a foreign source or a promise', () => {
    expect(() => parseSupplements(withDose({ kind: 'studied', text: { es: 'La que diga tu médico.', en: 'Whatever your doctor says.' }, source: src }))).toThrow();
    expect(() => parseSupplements(withDose({ kind: 'none', text: { es: 'Hasta 5 mg según algunos.', en: 'Up to 5 mg per some.' }, source: src }))).toThrow();
    expect(() => parseSupplements(withDose({ kind: 'reference', text: { es: 'Adultos: 3 g según la fuente.', en: 'Adults: 3 g per the source.' }, source: 'https://medlineplus.gov/otra.html' }))).toThrow();
    expect(() => parseSupplements(withDose({ kind: 'studied', text: { es: '5 g y es 100% seguro.', en: '5 g and completely safe.' }, source: src }))).toThrow();
  });
  it('still forbids amounts outside the dose field', () => {
    expect(() => parseSupplements([{ ...base, what: { es: 'Polvo de proteína que se toma en 30 g.', en: 'A protein powder taken as 30 g.' } }])).toThrow();
  });
});

describe('wide information and manufacturer-label sources (owner decision, 24 Nov 2026)', () => {
  const base = parseSupplements(batch01)[0]!;
  const official = base.sources[0]!.url;
  const mf = { name: 'Etiqueta del fabricante', url: 'https://api.ods.od.nih.gov/dsld/s3/pdf/12345.pdf', kind: 'fabricante' };
  const wide = {
    howToTake: { es: 'Suele tomarse en cápsulas, con comida.', en: 'Usually taken as capsules, with food.' },
    sideEffects: { es: ['Molestias de estómago'], en: ['Stomach upset'] },
    interactions: { es: ['Medicinas para la presión'], en: ['Blood pressure medicines'] },
    foods: { es: 'Se encuentra en carnes y pescados.', en: 'Found in meat and fish.' },
    forms: { es: 'Cápsulas, polvo o líquido.', en: 'Capsules, powder or liquid.' },
  };
  const labelDose = { kind: 'label', text: { es: 'Según la etiqueta del fabricante: 2 cápsulas.', en: "Per the manufacturer's label: 2 capsules." }, source: mf.url };
  const only = {
    ...base,
    sources: [mf],
    evidence: 'insuficiente',
    // The base entry's uses are rated from official sources; a label-only entry carries none (its level is the best use's).
    evidenceByUse: undefined,
    evidenceNote: { es: 'Esta información viene de la etiqueta del fabricante.', en: "This information comes from the manufacturer's label." },
    dose: labelDose,
  };
  const ok = (e: unknown) => parseSupplements([e]);

  it('accepts a full entry with the new fields and an official source', () => {
    const [s] = ok({ ...base, ...wide });
    expect(s!.howToTake!.es).toMatch(/cápsulas/);
    expect(s!.sideEffects!.en).toHaveLength(1);
  });
  it('accepts a manufacturer-only entry with a label dose', () => {
    const [s] = ok({ ...only, ...wide });
    expect(s!.dose!.kind).toBe('label');
    expect(s!.sources[0]!.kind).toBe('fabricante');
  });
  it('accepts a mixed entry (official + manufacturer) with its own evidence', () => {
    expect(() => ok({ ...base, sources: [...base.sources.slice(0, 1), mf] })).not.toThrow();
  });
  it('refuses a manufacturer label on a shop or brand site (point 28): only the NIH label database is allowed', () => {
    for (const url of [
      'https://www.bulksupplements.com/products/creatine',
      'https://www.iherb.com/pr/x/1',
      'https://ca.iherb.com/pr/x/1',
      'https://us.myprotein.com/p/x',
      'https://www.muscletech.com/x',
      'https://www.transparentlabs.com/x',
      'https://www.vitacost.com/x',
      'https://www.swansonvitamins.com/x',
      'https://example-brand.com/producto',
      'https://dsld.od.nih.gov.evil.com/search/x',
      'http://dsld.od.nih.gov/search/x',
    ]) {
      expect(() => ok({ ...only, sources: [{ ...mf, url }], dose: { ...labelDose, source: url } })).toThrow(/NIH label database/);
    }
    for (const url of ['https://dsld.od.nih.gov/search/Creatine', 'https://api.ods.od.nih.gov/dsld/s3/pdf/1.pdf']) {
      expect(() => ok({ ...only, sources: [{ ...mf, url }], dose: { ...labelDose, source: url } })).not.toThrow();
    }
  });
  it('refuses a brand-like name on a manufacturer source', () => {
    expect(() => ok({ ...only, sources: [{ ...mf, name: 'Marca X' }] })).toThrow(/Etiqueta del fabricante/);
  });
  it('refuses a label dose that points to an official source', () => {
    expect(() => ok({ ...base, dose: { ...labelDose, source: official } })).toThrow(/manufacturer source/);
  });
  it('refuses a manufacturer-only entry with evidence other than insuficiente', () => {
    expect(() => ok({ ...only, evidence: 'limitada' })).toThrow(/insuficiente/);
  });
  it('refuses a manufacturer-only entry whose note does not say the information comes from the manufacturer label', () => {
    expect(() => ok({ ...only, evidenceNote: { es: 'Información que viene de la etiqueta.', en: 'Information that comes from the label.' } })).toThrow(/manufacturer label/);
  });
  it('refuses digits in the new fields', () => {
    expect(() => ok({ ...base, howToTake: { es: 'Tomar 2 cápsulas con comida.', en: 'Take 2 capsules with food.' } })).toThrow(/digits/);
    expect(() => ok({ ...base, sideEffects: { es: ['Náuseas en 5 casos'], en: ['Nausea in 5 cases'] } })).toThrow(/digits/);
    expect(() => ok({ ...base, forms: { es: 'Cápsulas de 500 miligramos.', en: 'Capsules of 500 milligrams.' } })).toThrow();
  });
  it('refuses amounts written in words in the wide fields, in both languages, in any case', () => {
    const bad = (field: string, value: unknown) => expect(() => ok({ ...base, [field]: value })).toThrow(/amounts in words/);
    bad('howToTake', { es: 'Se toma una a dos cucharaditas con agua.', en: 'Taken with water.' });
    bad('howToTake', { es: 'Se toma con agua, según la etiqueta.', en: 'Take two capsules with water.' });
    bad('howToTake', { es: 'Se toma DOS veces con comida.', en: 'Taken with food, per the label.' });
    bad('howToTake', { es: 'Cápsulas con ocho onzas de agua o una bebida.', en: 'Capsules with a drink, per the label.' });
    bad('sideEffects', { es: ['Náuseas durante cinco días'], en: ['Nausea'] });
    bad('sideEffects', { es: ['Náuseas'], en: ['Nausea for Seven days'] });
    bad('interactions', { es: ['Tómalo dos horas antes de otros medicamentos'], en: ['Other medicines'] });
    bad('interactions', { es: ['Otros medicamentos'], en: ['Take it thirty minutes apart from medicines'] });
    bad('foods', { es: 'Dos enzimas de la piña y la papaya.', en: 'Pineapple and papaya.' });
    bad('forms', { es: 'Cápsulas, polvo o líquido.', en: 'Capsules, a tablespoon of powder or liquid.' });
  });
  it('does not ban «un/una/one», words that only contain a number word, or number words outside the wide fields', () => {
    expect(() => ok({ ...base, howToTake: { es: 'Una cápsula con agua, según la etiqueta; ten cuidado.', en: 'One capsule with water, per the label; tennis players too.' } })).not.toThrow();
    expect(() => ok({ ...base, cautions: { es: ['Si lo usas por más de 8 semanas, consulta con tu médico.', 'Consulta con tu médico dos veces.'], en: ['If you use it for more than 8 weeks, ask your doctor.', 'Ask your doctor twice.'] } })).not.toThrow();
  });
  it('still forbids promises in the new fields and unknown source kinds', () => {
    expect(() => ok({ ...base, howToTake: { es: 'Es un producto que quema grasa rápido.', en: 'It is a fat burner for everyone.' } })).toThrow();
    expect(() => ok({ ...base, sources: [{ ...mf, kind: 'otro' }] })).toThrow(/kind/);
  });
});
