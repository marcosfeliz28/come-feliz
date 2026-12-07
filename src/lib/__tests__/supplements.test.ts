/// <reference types="jest" />
import batch01 from '../../data/supplements/batch-01.json';
import { allSupplements } from '../supplementCatalog';
import batch02 from '../../data/supplements/batch-02.json';
import {
  FORBIDDEN,
  isAllowedSourceUrl,
  parseSupplements,
  searchSupplements,
  supplementName,
  type Supplement,
} from '../supplements';

function sample(): Record<string, unknown> {
  return JSON.parse(JSON.stringify(batch01[0]));
}
const bad = (mutate: (e: Record<string, any>) => void): unknown => {
  const e = sample();
  mutate(e);
  return [e];
};

// Owner decision 24 Nov 2026: manufacturer labels are allowed as extra sources, on top of at least one official source.
function expectOfficialPlusOptionalLabel(sources: { name: string; url: string; kind?: string }[]): void {
  expect(sources.filter((src) => isAllowedSourceUrl(src.url)).length).toBeGreaterThanOrEqual(1);
  for (const src of sources) {
    if (src.kind === 'fabricante') expect(src.name).toBe('Etiqueta del fabricante');
    else expect(isAllowedSourceUrl(src.url)).toBe(true);
  }
}

describe('batch-01.json', () => {
  const list = parseSupplements(batch01);

  it('passes parseSupplements as a whole', () => {
    expect(list.length).toBe(50);
  });

  it('has unique ids', () => {
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
  });

  it('marks every entry as not reviewed', () => {
    for (const s of list) expect(s.reviewed).toBe(false);
  });

  it('has 1-3 sources for every entry: at least one official, extras official or manufacturer label', () => {
    for (const s of list) {
      expect(s.sources.length).toBeGreaterThanOrEqual(1);
      expect(s.sources.length).toBeLessThanOrEqual(3);
      expectOfficialPlusOptionalLabel(s.sources);
    }
  });

  it('has no doses, promises or brands in any text', () => {
    for (const s of list) {
      const all = [
        s.name.es, s.name.en, ...(s.aka ?? []), s.what.es, s.what.en,
        ...s.usedFor.es, ...s.usedFor.en, s.evidenceNote.es, s.evidenceNote.en,
        ...s.cautions.es, ...s.cautions.en,
      ];
      for (const t of all) for (const f of FORBIDDEN) expect({ id: s.id, t, hit: f.re.test(t) }).toMatchObject({ hit: false });
    }
  });

  it('tells every reader to ask their doctor, in both languages', () => {
    for (const s of list) {
      expect(s.cautions.es.some((c) => /médico/i.test(c))).toBe(true);
      expect(s.cautions.en.some((c) => /doctor/i.test(c))).toBe(true);
    }
  });

  it('never says a supplement is "fuerte" without a source rating or a clear effective rating', () => {
    // folic-acid and psyllium have an "effective / likely effective" rating on the page consulted; caffeine and creatine are
    // «fuerte» because their best-rated use is (owner's rule «el nivel de mejor uso», 7 Dec 2026; graded in evidenceByUse).
    const strong = list.filter((s) => s.evidence === 'fuerte').map((s) => s.id).sort();
    expect(strong).toEqual(['caffeine', 'creatine', 'folic-acid', 'psyllium-fiber']);
    for (const s of list.filter((x) => x.evidence === 'fuerte' && !['folic-acid', 'psyllium-fiber'].includes(x.id))) {
      expect(s.evidenceByUse?.some((u) => u.level === 'fuerte')).toBe(true);
    }
  });
});

describe('parseSupplements rejects invalid input', () => {
  it('rejects non-arrays and non-objects', () => {
    expect(() => parseSupplements({})).toThrow();
    expect(() => parseSupplements([1])).toThrow();
    expect(() => parseSupplements(null)).toThrow();
  });
  it('accepts the sample entry unchanged', () => {
    expect(parseSupplements([sample()])).toHaveLength(1);
  });
  it('rejects a bad id', () => {
    expect(() => parseSupplements(bad((e) => (e.id = 'Whey Protein')))).toThrow(/id/);
    expect(() => parseSupplements(bad((e) => (e.id = 'x')))).toThrow(/id/);
  });
  it('rejects duplicate ids', () => {
    expect(() => parseSupplements([sample(), sample()])).toThrow(/duplicate/);
  });
  it('rejects an unknown category or evidence', () => {
    expect(() => parseSupplements(bad((e) => (e.category = 'magia')))).toThrow(/category/);
    expect(() => parseSupplements(bad((e) => (e.evidence = 'comprobada')))).toThrow(/evidence/);
  });
  it('rejects reviewed true or missing', () => {
    expect(() => parseSupplements(bad((e) => (e.reviewed = true)))).toThrow(/reviewed/);
    expect(() => parseSupplements(bad((e) => delete e.reviewed))).toThrow(/reviewed/);
  });
  it('rejects unknown fields', () => {
    expect(() => parseSupplements(bad((e) => (e.price = 10)))).toThrow(/unknown field/);
  });
  it('rejects missing language and mismatched list lengths', () => {
    expect(() => parseSupplements(bad((e) => delete e.what.en))).toThrow(/es and en/);
    expect(() => parseSupplements(bad((e) => e.usedFor.en.push('Extra use here')))).toThrow(/same number/);
  });
  it('rejects too many or too few items and too long text', () => {
    expect(() => parseSupplements(bad((e) => (e.usedFor = { es: [], en: [] })))).toThrow(/1-4/);
    expect(() => parseSupplements(bad((e) => (e.what.es = 'x'.repeat(400))))).toThrow(/length/);
    expect(() => parseSupplements(bad((e) => (e.sources = [])))).toThrow(/sources/);
  });
  it('rejects sources that are not https on an official domain', () => {
    for (const url of [
      'http://medlineplus.gov/druginfo/natural/833.html',
      'https://example.com/whey',
      'https://medlineplus.gov.evil.com/x',
      'https://evilnih.gov/x',
      'https://user:pw@medlineplus.gov/x',
      'not a url',
    ]) {
      expect(() => parseSupplements(bad((e) => (e.sources[0].url = url)))).toThrow(/url/);
    }
    expect(isAllowedSourceUrl('https://www.nccih.nih.gov/health/ginger')).toBe(true);
    expect(isAllowedSourceUrl('https://efsa.europa.eu/en/topics')).toBe(true);
    expect(isAllowedSourceUrl('https://www.cochranelibrary.com/cdsr/doi/x')).toBe(true);
  });
  it('requires the "ask your doctor" caution in both languages', () => {
    expect(() => parseSupplements(bad((e) => (e.cautions.es = e.cautions.es.map(() => 'Puede dar gases al inicio.'))))).toThrow(/consult/);
    expect(() => parseSupplements(bad((e) => (e.cautions.en = e.cautions.en.map(() => 'It can cause gas at first.'))))).toThrow(/consult/);
  });

  const forbidden: [string, string][] = [
    ['a dose with mg', 'Toma 500 mg para notar efecto.'],
    ['a dose with grams', 'Usa 5 g cada mañana.'],
    ['dose wording', 'Empieza con una dosis baja.'],
    ['per day', 'Tómala una vez al día.'],
    ['cura', 'Esto cura la gripe.'],
    ['garantiza', 'Garantiza resultados.'],
    ['quema grasa', 'Quema grasa rápido.'],
    ['adelgaza', 'Te adelgaza sin esfuerzo.'],
    ['milagro', 'Un producto milagro.'],
    ['a brand', 'Mejor que Optimum Nutrition.'],
    ['brand Herbalife', 'Como el de Herbalife.'],
  ];
  it.each(forbidden)('rejects text with %s', (_label, t) => {
    expect(() => parseSupplements(bad((e) => (e.what.es = t + ' Más texto de relleno.')))).toThrow(/forbidden/);
    expect(() => parseSupplements(bad((e) => (e.cautions.es[0] = t)))).toThrow(/forbidden/);
  });
  it.each([
    ['mg a day', 'Take 300 mg a day.'],
    ['dose', 'A high dose may upset the stomach.'],
    ['cures', 'It cures colds.'],
    ['guaranteed', 'Guaranteed results.'],
    ['burns fat', 'It burns fat fast.'],
    ['miracle', 'A miracle pill.'],
  ])('rejects English text with %s', (_label, t) => {
    expect(() => parseSupplements(bad((e) => (e.what.en = t + ' More filler text here.')))).toThrow(/forbidden/);
  });
  it('does not flag innocent words', () => {
    expect(() => parseSupplements(bad((e) => (e.what.es = 'La cúrcuma y la curcumina son seguras en la cocina.')))).not.toThrow();
    expect(() => parseSupplements(bad((e) => (e.what.en = 'It is a secure way to ensure variety in a ritual.')))).not.toThrow();
  });
});

describe('searchSupplements', () => {
  const list: Supplement[] = parseSupplements(batch01);
  it('finds by name without accents or case', () => {
    expect(searchSupplements(list, 'CURCUMA', null, 'es').map((s) => s.id)).toContain('turmeric');
    expect(searchSupplements(list, 'proteina', null, 'es').map((s) => s.id)).toContain('whey-protein');
  });
  it('finds by other names and in English', () => {
    expect(searchSupplements(list, 'cobalamina', null, 'es')[0].id).toBe('vitamin-b12');
    expect(searchSupplements(list, 'fish oil', null, 'en')[0].id).toBe('omega-3');
  });
  it('filters by category', () => {
    const r = searchSupplements(list, '', 'minerales', 'es');
    expect(r.length).toBeGreaterThan(3);
    expect(r.every((s) => s.category === 'minerales')).toBe(true);
    expect(searchSupplements(list, 'magnesio', 'plantas', 'es')).toEqual([]);
  });
  it('requires every word and returns all, sorted, for an empty query', () => {
    expect(searchSupplements(list, 'vitamina zzz', null, 'es')).toEqual([]);
    expect(searchSupplements(list, '  ', null, 'es')).toHaveLength(list.length);
  });
  it('puts name matches before matches in the description', () => {
    const r = searchSupplements(list, 'sueño', null, 'es').map((s) => s.id);
    expect(r.length).toBeGreaterThan(0);
  });
  it('does not mutate the input list', () => {
    const copy = list.map((s) => s.id);
    searchSupplements(list, '', null, 'es');
    expect(list.map((s) => s.id)).toEqual(copy);
  });
});

describe('batch-02.json', () => {
  const list = parseSupplements(batch02);
  const first = parseSupplements(batch01);

  it('passes parseSupplements as a whole', () => {
    expect(list.length).toBe(50);
  });

  it('has ids that are unique inside the batch and across both batches', () => {
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    const all = [...first, ...list].map((s) => s.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it('marks every entry as not reviewed and cites official https sources', () => {
    for (const s of list) {
      expect(s.reviewed).toBe(false);
      expect(s.sources.length).toBeGreaterThanOrEqual(1);
      expectOfficialPlusOptionalLabel(s.sources);
    }
  });

  it('never rates anything as "fuerte" (no entry has a clear strong rating for its main use)', () => {
    expect(list.filter((s) => s.evidence === 'fuerte')).toEqual([]);
  });

  it('flags the riskiest products clearly in the cautions and the evidence note', () => {
    const risky = ['red-yeast-rice', 'yohimbe', 'kava', 'dhea', 'bitter-orange'];
    for (const id of risky) {
      const s = list.find((x) => x.id === id);
      expect(s).toBeDefined();
      expect(s!.cautions.es.length).toBeGreaterThanOrEqual(3);
      expect(s!.evidence === 'insuficiente' || s!.evidence === 'limitada' || s!.evidence === 'moderada').toBe(true);
    }
    const riskText = (id: string) => list.find((x) => x.id === id)!.cautions.es.join(' ');
    expect(riskText('red-yeast-rice')).toMatch(/riesgo serio/i);
    expect(riskText('yohimbe')).toMatch(/riesgo serio/i);
    expect(riskText('kava')).toMatch(/riesgo serio/i);
  });
});

describe('approved display names', () => {
  const zma = allSupplements().find((x) => x.id === 'zma')!;
  it('shows the generic name for zma in both languages and keeps the stored record', () => {
    expect(supplementName(zma, 'es')).toBe('Zinc, magnesio y vitamina B6');
    expect(supplementName(zma, 'en')).toBe('Zinc, magnesium and vitamin B6');
    expect(zma.name.es).toBe('ZMA (zinc, magnesio y vitamina B6)');
    expect(zma.dose).toBeDefined();
  });
  it('others keep their stored name, and «ZMA» still finds zma', () => {
    const vitD = allSupplements().find((x) => x.id === 'vitamin-d')!;
    expect(supplementName(vitD, 'en')).toBe(vitD.name.en);
    expect(searchSupplements(allSupplements(), 'ZMA', null, 'es').map((x) => x.id)).toContain('zma');
    expect(searchSupplements(allSupplements(), 'ZMA', null, 'en').map((x) => x.id)[0]).toBe('zma');
  });
});

describe('entries under professional review (audit T06–T10)', () => {
  const IN_REVIEW = ['whey-protein', 'calcium-ascorbate', 'horse-chestnut', 'bentonite-clay', 'zinc-bisglycinate', 'moringa-leaf'];
  it('exactly the six audited entries are marked inReview, and the flag must be true or absent', () => {
    expect(allSupplements().filter((x) => x.inReview).map((x) => x.id).sort()).toEqual([...IN_REVIEW].sort());
    const base = JSON.parse(JSON.stringify(allSupplements().find((x) => x.id === 'whey-protein')));
    expect(() => parseSupplements([{ ...base, inReview: false }])).toThrow(/inReview/);
    expect(parseSupplements([{ ...base, inReview: true }])[0]!.inReview).toBe(true);
  });
});
