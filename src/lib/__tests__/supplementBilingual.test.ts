/// <reference types="jest" />
/*
 * L3-10 (GEM-027): one test per supplement entry, by id, that every text field has its Spanish and its English version.
 * Lists go side by side (same length, nothing empty). A source may be regional (a Spanish-titled official page, for example):
 * that is accepted, as long as the English screen never shows its Spanish title (it shows `nameEn` or the publisher).
 */
import i18n from '../../i18n';
import { allSupplements } from '../supplementCatalog';
import { isSpanishTitle, sourceDisplayName, type Supplement } from '../supplements';

type Pair = { es: string; en: string };
type ListPair = { es: string[]; en: string[] };

const filled = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

function pair(field: string, v: Pair | undefined, problems: string[]) {
  if (v === undefined) return;
  if (!filled(v.es)) problems.push(`${field}.es`);
  if (!filled(v.en)) problems.push(`${field}.en`);
}

function list(field: string, v: ListPair | undefined, problems: string[]) {
  if (v === undefined) return;
  if (!Array.isArray(v.es) || !Array.isArray(v.en)) return void problems.push(`${field}: not lists`);
  if (v.es.length !== v.en.length) problems.push(`${field}: ${v.es.length} ES / ${v.en.length} EN`);
  v.es.forEach((x, i) => !filled(x) && problems.push(`${field}.es[${i}]`));
  v.en.forEach((x, i) => !filled(x) && problems.push(`${field}.en[${i}]`));
}

function bilingualProblems(s: Supplement): string[] {
  const p: string[] = [];
  pair('name', s.name, p);
  pair('what', s.what, p);
  pair('evidenceNote', s.evidenceNote, p);
  list('usedFor', s.usedFor, p);
  list('cautions', s.cautions, p);
  if (s.usedFor.es.length === 0) p.push('usedFor: empty');
  pair('howToTake', s.howToTake, p);
  list('sideEffects', s.sideEffects, p);
  list('interactions', s.interactions, p);
  pair('foods', s.foods, p);
  pair('forms', s.forms, p);
  pair('dose.text', s.dose?.text, p);
  s.evidenceByUse?.forEach((u, i) => {
    pair(`evidenceByUse[${i}].use`, u.use, p);
    pair(`evidenceByUse[${i}].note`, u.note, p);
  });
  if (s.upperLimit?.status === 'official') pair('upperLimit.nutrient', s.upperLimit.nutrient, p);
  pair('pregnancy.text', s.pregnancy?.text, p);
  if (s.akaEn !== undefined && (!Array.isArray(s.akaEn) || s.akaEn.some((x) => !filled(x)))) p.push('akaEn');
  // Sources: the English screen never shows a Spanish title (a regional source shows its English title or its publisher).
  const t = i18n.getFixedT('en');
  s.sources.forEach((src, i) => {
    if (!filled(src.name) || !filled(src.url)) p.push(`sources[${i}]`);
    const shown = sourceDisplayName(src, t, 'en');
    if (!filled(shown) || isSpanishTitle(shown)) p.push(`sources[${i}] in English: «${shown}»`);
  });
  return p;
}

const entries = allSupplements();

describe('L3-10: Spanish and English fields of every supplement entry', () => {
  it('reads the whole catalog', () => {
    expect(entries.length).toBeGreaterThan(400);
    expect(new Set(entries.map((s) => s.id)).size).toBe(entries.length);
  });

  it.each(entries.map((s) => [s.id, s] as const))('%s', (_id, s) => {
    expect(bilingualProblems(s)).toEqual([]);
  });

  it('accepts a regional source with a different English title, and catches a missing translation', () => {
    const base = entries[0]!;
    const regional: Supplement = { ...base, sources: [{ name: 'Monografía de la agencia española', nameEn: 'Spanish agency monograph', url: 'https://www.aemps.gob.es/x' }] };
    expect(bilingualProblems(regional)).toEqual([]);
    const broken: Supplement = { ...base, what: { es: base.what.es, en: ' ' }, cautions: { es: ['a', 'b'], en: ['a'] } };
    expect(bilingualProblems(broken)).toEqual(expect.arrayContaining(['what.en', 'cautions: 2 ES / 1 EN']));
  });
});
