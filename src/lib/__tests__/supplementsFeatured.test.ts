/// <reference types="jest" />
import { FEATURED_SUPPLEMENT_IDS } from '../../data/supplementsFeatured';
import { allSupplements, supplementById } from '../supplementCatalog';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { filterByEvidence, resolveFeatured, sortByEvidence, splitByShownEvidence, SUPPLEMENT_EVIDENCE, type Supplement } from '../supplements';

describe('point 39: «Lo más usado al entrenar»', () => {
  it('the configured list resolves completely: every id exists, none is risk-flagged and none is below «moderada»', () => {
    const resolved = resolveFeatured(FEATURED_SUPPLEMENT_IDS, supplementById);
    expect(resolved.map((s) => s.id)).toEqual([...FEATURED_SUPPLEMENT_IDS]);
    for (const s of resolved) {
      expect(['fuerte', 'moderada']).toContain(s.evidence);
      expect(s.risk).toBeUndefined();
    }
  });

  it('keeps the owner-agreed limits: no sodium bicarbonate, nothing the app marks «limitada» or «insuficiente»', () => {
    expect(FEATURED_SUPPLEMENT_IDS).not.toContain('sodium-bicarbonate');
    for (const id of ['caffeine', 'electrolytes', 'magnesium', 'casein', 'soy-protein', 'beta-alanine', 'beet-root-powder']) {
      expect(FEATURED_SUPPLEMENT_IDS).not.toContain(id);
    }
    // The list is a subset of Dot's proposal (Come-Feliz-Reparto-39.json), in its order.
    const dot = ['whey-protein', 'creatine', 'caffeine', 'electrolytes', 'casein', 'soy-protein', 'beta-alanine', 'beet-root-powder', 'sodium-bicarbonate', 'vitamin-d', 'omega-3', 'magnesium'];
    expect(FEATURED_SUPPLEMENT_IDS.map((id) => dot.indexOf(id))).toEqual([...FEATURED_SUPPLEMENT_IDS.map((id) => dot.indexOf(id))].sort((a, b) => a - b));
    expect(FEATURED_SUPPLEMENT_IDS.every((id) => dot.includes(id))).toBe(true);
  });

  it('resolveFeatured drops a missing id, a risk-flagged entry, a weak one and a repeat, keeping the order', () => {
    const all = allSupplements();
    const weak = all.find((s) => s.evidence === 'limitada')!;
    const risky = all.find((s) => s.risk)!;
    const ids = ['creatine', 'no-such-entry', weak.id, risky.id, 'whey-protein', 'creatine'];
    expect(resolveFeatured(ids, supplementById).map((s) => s.id)).toEqual(['creatine', 'whey-protein']);
  });

  it('filters by evidence level and sorts strongest first without reordering entries of the same level', () => {
    const all = allSupplements();
    for (const level of SUPPLEMENT_EVIDENCE) expect(filterByEvidence(all, level).every((s) => s.evidence === level)).toBe(true);
    expect(filterByEvidence(all, null)).toHaveLength(all.length);
    const mk = (id: string, evidence: Supplement['evidence']) => ({ id, evidence });
    const sorted = sortByEvidence([mk('a', 'limitada'), mk('b', 'fuerte'), mk('c', 'limitada'), mk('d', 'moderada'), mk('e', 'fuerte')]);
    expect(sorted.map((s) => s.id)).toEqual(['b', 'e', 'd', 'a', 'c']);
  });
});

describe('DM-07 A: named evidence first, then «Otras fichas» (owner, 8 Dec 2026)', () => {
  it('puts «fuerte» and «moderada» first, keeps each group in its order, and drops nothing', () => {
    const list = [
      { id: 'a', evidence: 'insuficiente' as const },
      { id: 'b', evidence: 'moderada' as const },
      { id: 'c', evidence: 'limitada' as const },
      { id: 'd', evidence: 'fuerte' as const },
      { id: 'e', evidence: 'moderada' as const },
    ];
    const { shown, other } = splitByShownEvidence(list);
    expect(shown.map((s) => s.id)).toEqual(['b', 'd', 'e']);
    expect(other.map((s) => s.id)).toEqual(['a', 'c']);
    expect(splitByShownEvidence([])).toEqual({ shown: [], other: [] });
  });

  it('on the whole catalog: every entry is in exactly one group, and the separator words are neutral', () => {
    const all = allSupplements();
    const { shown, other } = splitByShownEvidence(all);
    expect(shown.length + other.length).toBe(all.length);
    expect(shown.every((s) => s.evidence === 'fuerte' || s.evidence === 'moderada')).toBe(true);
    expect(other.every((s) => s.evidence === 'limitada' || s.evidence === 'insuficiente')).toBe(true);
    expect(es.supplements.ed.otherEntries).toBe('Otras fichas');
    expect(en.supplements.ed.otherEntries).toBe('Other entries');
  });
});
