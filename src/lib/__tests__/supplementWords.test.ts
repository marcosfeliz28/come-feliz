import batch01 from '../../data/supplements/batch-01.json';
import { FORBIDDEN, parseSupplements, USE_FORBIDDEN } from '../supplements';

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

  it('reads berberine as limited evidence, with a cautious note', () => {
    const berberine = parsed.find((s) => s.id === 'berberine')!;
    expect(berberine.evidence).toBe('limitada');
    expect(berberine.evidenceNote.es).toMatch(/limitada/);
    expect(berberine.evidenceNote.en).toMatch(/limited/);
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
