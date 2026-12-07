import { allSupplements, supplementById } from '../supplementCatalog';
import { bestUseLevel, isAllowedSourceUrl, isManufacturerOnly, parseSupplements, SUPPLEMENT_EVIDENCE, SupplementValidationError, type Supplement } from '../supplements';
import batch01 from '../../data/supplements/batch-01.json';

/*
 * Points 29, 31 and 32 (Dot's revision 2, checked and integrated 7 Dec 2026): evidence by use, upper limits (UL) and the
 * pregnancy and breastfeeding block. The data invariants live here; the validator rules are in supplements.ts.
 */

// The 30 training supplements of point 29 (and of the UL inventory of point 31), with their overall level: since the owner's rule
// «el nivel de mejor uso» (7 Dec 2026) it is the best level among the entry's uses.
const FITNESS_30: Record<string, string> = {
  creatine: 'fuerte', caffeine: 'fuerte', 'whey-protein': 'moderada', casein: 'limitada', 'soy-protein': 'limitada',
  'pea-protein': 'limitada', 'rice-protein': 'limitada', 'beta-alanine': 'moderada', 'sodium-bicarbonate': 'moderada',
  'beet-root-powder': 'insuficiente', bcaa: 'insuficiente', 'l-glutamine': 'insuficiente', 'l-arginine': 'insuficiente', citrulline: 'limitada',
  'citrulline-malate': 'limitada', hmb: 'limitada', 'hmb-free-acid': 'limitada', 'betaine-anhydrous': 'limitada', 'creatine-hcl': 'limitada',
  'creatine-nitrate': 'limitada', 'creatine-ethyl-ester': 'insuficiente', 'buffered-creatine': 'limitada', 'creatine-magnesium-chelate': 'limitada',
  'creatine-citrate': 'limitada', 'creatine-malate': 'insuficiente', 'creatine-pyruvate': 'limitada', 'pre-workout-blend': 'insuficiente',
  electrolytes: 'moderada', maltodextrin: 'moderada', dextrose: 'moderada',
};

const get = (id: string): Supplement => {
  const s = supplementById(id);
  if (!s) throw new Error(`missing ${id}`);
  return s;
};

describe('point 29: evidence by use', () => {
  it('covers exactly the 30 training supplements, each with the overall level of its best use', () => {
    const withUses = allSupplements().filter((s) => s.evidenceByUse).map((s) => s.id).sort();
    expect(withUses).toEqual(Object.keys(FITNESS_30).sort());
    for (const [id, level] of Object.entries(FITNESS_30)) expect(get(id).evidence).toBe(level);
  });

  it('«el nivel de mejor uso»: every entry with uses carries the best of their levels, and the parser refuses any other', () => {
    for (const s of allSupplements()) {
      if (!s.evidenceByUse) continue;
      expect({ id: s.id, evidence: s.evidence }).toEqual({ id: s.id, evidence: bestUseLevel(s.evidenceByUse) });
    }
    const raw = JSON.parse(JSON.stringify(get('creatine'))) as Record<string, unknown>;
    expect(parseSupplements([raw])[0]!.evidence).toBe('fuerte');
    for (const other of SUPPLEMENT_EVIDENCE.filter((l) => l !== 'fuerte')) {
      expect(() => parseSupplements([{ ...raw, evidence: other }])).toThrow(/best level of its evidenceByUse/);
    }
    expect(bestUseLevel([{ level: 'insuficiente' }, { level: 'moderada' }, { level: 'limitada' }])).toBe('moderada');
  });

  it('a manufacturer-only entry with uses can only have uses rated «insuficiente», so the two rules never collide', () => {
    for (const s of allSupplements()) {
      if (s.evidenceByUse && isManufacturerOnly(s)) expect(s.evidenceByUse.every((u) => u.level === 'insuficiente')).toBe(true);
    }
  });

  it('caffeine: strong for aerobic endurance, moderate for strength and short efforts', () => {
    const uses = get('caffeine').evidenceByUse!;
    expect(uses.map((u) => [u.use.en, u.level])).toEqual([
      ['Aerobic endurance', 'fuerte'],
      ['Strength, power and short efforts', 'moderada'],
    ]);
    expect(uses[0]!.source.url).toBe('https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221/');
  });

  it('creatine: two strong uses (monohydrate), kept apart from the derivatives', () => {
    expect(get('creatine').evidenceByUse!.map((u) => u.level)).toEqual(['fuerte', 'fuerte']);
    for (const id of ['creatine-hcl', 'creatine-nitrate', 'creatine-ethyl-ester', 'buffered-creatine', 'creatine-magnesium-chelate', 'creatine-citrate', 'creatine-malate', 'creatine-pyruvate']) {
      expect(get(id).evidenceByUse!.some((u) => u.level === 'fuerte')).toBe(false);
    }
  });

  it('a comparison («advantage over…») is never the first use, and every use cites an official host', () => {
    for (const s of allSupplements()) {
      for (const [i, u] of (s.evidenceByUse ?? []).entries()) {
        expect(SUPPLEMENT_EVIDENCE).toContain(u.level);
        expect(isAllowedSourceUrl(u.source.url)).toBe(true);
        if (i === 0) expect(u.use.en).not.toMatch(/advantage|superior/i);
      }
    }
  });
});

describe('point 31: upper limits', () => {
  const official = allSupplements().filter((s) => s.upperLimit?.status === 'official');

  it('every training supplement of point 29 says why it has no UL value (Dot found none for these forms)', () => {
    for (const id of Object.keys(FITNESS_30)) expect(get(id).upperLimit?.status).toMatch(/^not-/);
  });

  it('units are consistent: one nutrient always has the same unit, scope and values', () => {
    const byNutrient = new Map<string, string>();
    for (const s of official) {
      const ul = s.upperLimit!;
      if (ul.status !== 'official') continue;
      const key = JSON.stringify({ unit: ul.unit, scope: ul.scope, groups: ul.groups });
      const seen = byNutrient.get(ul.nutrient.en);
      if (seen) expect(key).toBe(seen);
      else byNutrient.set(ul.nutrient.en, key);
    }
    expect([...byNutrient.keys()].sort()).toEqual(['calcium', 'magnesium', 'phosphorus']);
  });

  it('the DRI adult values (ODS / NASEM tables): magnesium from supplements, calcium and phosphorus total', () => {
    expect(get('magnesium').upperLimit).toMatchObject({ status: 'official', unit: 'mg', scope: 'supplemental', groups: [{ fromAge: 19, value: 350 }] });
    expect(get('calcium').upperLimit).toMatchObject({ unit: 'mg', scope: 'total', groups: [{ fromAge: 19, toAge: 50, value: 2500 }, { fromAge: 51, value: 2000 }] });
    expect(get('phosphorus').upperLimit).toMatchObject({ unit: 'g', scope: 'total', groups: [{ fromAge: 19, toAge: 70, value: 4 }, { fromAge: 71, value: 3 }] });
  });

  it('plausible magnitudes: mg values above 1 and below 10000, g values below 100', () => {
    for (const s of official) {
      const ul = s.upperLimit!;
      if (ul.status !== 'official') continue;
      for (const g of ul.groups) {
        if (ul.unit === 'mg') expect(g.value > 1 && g.value < 10000).toBe(true);
        else expect(g.value < 100).toBe(true);
      }
    }
  });

  it('blends never get an official UL', () => {
    for (const id of ['magnesium-melatonin-blend', 'creatine-magnesium-chelate', 'electrolytes', 'pre-workout-blend', 'calcium-ascorbate']) {
      expect(get(id).upperLimit?.status).not.toBe('official');
    }
  });
});

describe('point 32: pregnancy and breastfeeding block', () => {
  const withBlock = allSupplements().filter((s) => s.pregnancy);

  it('covers the 95 entries that had no mention and the 4 that were rewritten', () => {
    expect(withBlock).toHaveLength(99);
    for (const id of ['vitamin-a', 'caffeine', 'caffeine-anhydrous', 'pre-workout-blend', 'cod-liver-oil', 'niacin', 'copper', 'manganese']) expect(get(id).pregnancy).toBeDefined();
  });

  it('is only about pregnancy: advice for minors or medicines stays in the cautions everyone sees', () => {
    for (const s of withBlock) {
      expect(s.pregnancy!.text.es).not.toMatch(/\bmenor(?:es)?\b|pediatr|medicament/i);
      expect(s.pregnancy!.text.en).not.toMatch(/\bminors?\b|pediatric|\bmedicines?\b/i);
    }
  });

  it('the rewritten cautions kept the medicines advice and lost the amount in words', () => {
    expect(get('vitamin-a').cautions.es).toContain('Si tomas medicamentos, consulta con tu médico.');
    expect(get('caffeine').cautions.en).toContain('If you take medicines, talk with your doctor.');
    expect(get('pre-workout-blend').cautions.es).toContain('Consulta con tu médico si tomas otros medicamentos.');
    expect(get('caffeine-anhydrous').cautions.es.join(' ')).not.toMatch(/trescientos/);
  });

  it('cites only official hosts, never more than three', () => {
    for (const s of withBlock) {
      expect(s.pregnancy!.sources.length).toBeLessThanOrEqual(3);
      for (const r of s.pregnancy!.sources) expect(isAllowedSourceUrl(r.url)).toBe(true);
    }
  });
});

describe('validator rules of the new fields', () => {
  const base = () => JSON.parse(JSON.stringify(batch01[0])) as Record<string, unknown>;
  const reject = (entry: Record<string, unknown>) => expect(() => parseSupplements([entry])).toThrow(SupplementValidationError);
  const src = { name: 'NIH ODS: Magnesium', url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/' };
  const use = { use: { es: 'Fuerza y potencia', en: 'Strength and power' }, level: 'moderada', note: { es: 'Una nota suficientemente larga.', en: 'A note that is long enough.' }, source: src };

  it('accepts the valid shapes', () => {
    const e = { ...base(), evidenceByUse: [use], upperLimit: { status: 'official', nutrient: { es: 'magnesio', en: 'magnesium' }, unit: 'mg', scope: 'supplemental', groups: [{ fromAge: 19, value: 350 }], source: src } };
    expect(parseSupplements([e])[0]!.evidenceByUse).toHaveLength(1);
  });

  it('rejects 5 uses, an unknown level, a shop source and a duplicate use', () => {
    reject({ ...base(), evidenceByUse: [use, { ...use, use: { es: 'Otro uso a', en: 'Other use a' } }, { ...use, use: { es: 'Otro uso b', en: 'Other use b' } }, { ...use, use: { es: 'Otro uso c', en: 'Other use c' } }, { ...use, use: { es: 'Otro uso d', en: 'Other use d' } }] });
    reject({ ...base(), evidenceByUse: [{ ...use, level: 'alta' }] });
    reject({ ...base(), evidenceByUse: [{ ...use, source: { name: 'Tienda', url: 'https://www.bulksupplements.com/x' } }] });
    reject({ ...base(), evidenceByUse: [use, use] });
  });

  it('rejects a UL with a gap, an overlap, a closed last band, a unit outside mg/g, or a number on a non-official status', () => {
    const ul = (o: Record<string, unknown>) => ({ ...base(), upperLimit: { status: 'official', nutrient: { es: 'calcio', en: 'calcium' }, unit: 'mg', scope: 'total', groups: [{ fromAge: 19, value: 2500 }], source: src, ...o } });
    reject(ul({ groups: [{ fromAge: 19, toAge: 50, value: 2500 }, { fromAge: 52, value: 2000 }] }));
    reject(ul({ groups: [{ fromAge: 19, toAge: 50, value: 2500 }, { fromAge: 50, value: 2000 }] }));
    reject(ul({ groups: [{ fromAge: 19, toAge: 50, value: 2500 }] }));
    reject(ul({ unit: 'mcg' }));
    reject(ul({ groups: [{ fromAge: 19, value: 0 }] }));
    reject({ ...base(), upperLimit: { status: 'not-verified', source: src, groups: [] } });
  });

  it('rejects a pregnancy block that is not about pregnancy, has no professional, or has an amount', () => {
    const p = (es: string, en: string) => ({ ...base(), pregnancy: { text: { es, en }, sources: [src] } });
    reject(p('Consulta con tu profesional de salud antes de usarlo.', 'Ask your healthcare professional before using it.'));
    reject(p('Si estás embarazada, revisa la etiqueta del producto.', 'If you are pregnant, check the product label.'));
    reject(p('Si estás embarazada, no pases de 200 mg; consulta con tu médico.', 'If you are pregnant, stay under 200 mg; ask your doctor.'));
  });
});
