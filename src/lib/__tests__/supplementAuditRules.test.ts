/// <reference types="jest" />
/*
 * Rules added by the Supplements audit, points 27-46 (owner-approved 7 Dec 2026): shop links out of manufacturer labels (28),
 * the risk flag (30), pregnancy/minors coverage (32), bilingual source names (35), link a11y (37), synonyms (40), relatives (43)
 * (the photo-rights gate, 27/46, is tested in supplementPhotoRights.test.ts).
 */
import batch01 from '../../data/supplements/batch-01.json';
import { en } from '../../i18n/en';
import { allSupplements } from '../supplementCatalog';
import { citationTitle, distinctNames, evidenceRow, linkSuffixKey } from '../supplementDisplay';
import {
  categoryCounts,
  dsldSearchUrl,
  isAllowedManufacturerLabelUrl,
  isDsldSearchUrl,
  isSpanishTitle,
  MANUFACTURER_LABEL_HOSTS,
  parseSupplements,
  partitionByRisk,
  relatedSupplements,
  searchSupplements,
  SEARCH_SYNONYMS,
  sourceDisplayName,
  FORBIDDEN,
  type Supplement,
} from '../supplements';

const base = parseSupplements(batch01)[0]!;
const t = (k: string) => `[${k}]`;

describe('point 28: manufacturer labels never point to a shop', () => {
  it('allows only the NIH label database hosts', () => {
    expect(MANUFACTURER_LABEL_HOSTS).toEqual(['dsld.od.nih.gov', 'ods.od.nih.gov']);
    expect(isAllowedManufacturerLabelUrl('https://dsld.od.nih.gov/search/Creatine')).toBe(true);
    expect(isAllowedManufacturerLabelUrl('https://api.ods.od.nih.gov/dsld/s3/pdf/1.pdf')).toBe(true);
    for (const bad of ['https://www.bulksupplements.com/x', 'https://www.iherb.com/x', 'https://nih.gov.shop.com/x', 'http://dsld.od.nih.gov/search/x', 'nope']) {
      expect(isAllowedManufacturerLabelUrl(bad)).toBe(false);
    }
  });

  it('builds and recognizes the DSLD search URL for a name', () => {
    expect(dsldSearchUrl('Vitamin D ')).toBe('https://dsld.od.nih.gov/search/Vitamin%20D/c29ydD1tYXRjaC8=');
    expect(atob('c29ydD1tYXRjaC8=')).toBe('sort=match/');
    expect(isDsldSearchUrl('https://dsld.od.nih.gov/search/Creatine')).toBe(false); // the site 404s without the second part
    for (const s of allSupplements()) for (const x of s.sources) if (x.url.startsWith('https://dsld.od.nih.gov/')) expect(isDsldSearchUrl(x.url)).toBe(true);
    expect(isDsldSearchUrl(dsldSearchUrl('Creatine'))).toBe(true);
    expect(isDsldSearchUrl('https://api.ods.od.nih.gov/dsld/s3/pdf/1.pdf')).toBe(false);
  });

  it('every manufacturer source in the catalog is on the NIH label database; a label dose always cites one of them', () => {
    const shops: string[] = [];
    let labels = 0;
    for (const s of allSupplements()) {
      for (const src of s.sources) {
        if (src.kind !== 'fabricante') continue;
        labels += 1;
        if (!isAllowedManufacturerLabelUrl(src.url)) shops.push(`${s.id}: ${src.url}`);
      }
      if (s.dose?.kind === 'label') expect(s.sources.find((x) => x.url === s.dose!.source)?.kind).toBe('fabricante');
    }
    expect(shops).toEqual([]);
    expect(labels).toBe(234);
  });

  it('the screens name a DSLD search page as such, not as «the manufacturer label»', () => {
    const src = { name: 'Etiqueta del fabricante', url: dsldSearchUrl('Creatine'), kind: 'fabricante' as const };
    expect(sourceDisplayName(src, t)).toBe('[supplements.dsldSearchName]');
    expect(sourceDisplayName({ ...src, url: 'https://api.ods.od.nih.gov/dsld/s3/pdf/1.pdf' }, t)).toBe('[supplements.manufacturerSourceName]');
  });
});

describe('point 30: risk flag', () => {
  it('accepts the two levels and refuses anything else', () => {
    expect(parseSupplements([{ ...base, risk: 'alto-riesgo' }])[0]!.risk).toBe('alto-riesgo');
    expect(parseSupplements([{ ...base, risk: 'prohibido-dopaje' }])[0]!.risk).toBe('prohibido-dopaje');
    expect(parseSupplements([base])[0]!.risk).toBeUndefined();
    expect(() => parseSupplements([{ ...base, risk: 'prohibida' }])).toThrow(/risk/);
  });

  it('flags exactly dmaa, sarms, ephedra and yohimbe, each backed by an FDA or NCCIH source of its own', () => {
    const flagged = allSupplements().filter((s) => s.risk);
    expect(flagged.map((s) => `${s.id}=${s.risk}`).sort()).toEqual(['dmaa=prohibido-dopaje', 'ephedra=prohibido-dopaje', 'sarms=prohibido-dopaje', 'yohimbe=alto-riesgo']);
    for (const s of flagged) expect(s.sources.some((x) => /(?:^|\.)(?:fda\.gov|nccih\.nih\.gov)$/.test(new URL(x.url).hostname))).toBe(true);
  });

  it('keeps them out of the ordinary list, the counts and the relatives', () => {
    const all = allSupplements();
    const { normal, avoid } = partitionByRisk(all);
    expect(avoid).toHaveLength(4);
    expect(normal).toHaveLength(all.length - 4);
    const counts = categoryCounts(all);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(all.length - 4);
    for (const s of all) for (const r of relatedSupplements(all, s, 'es')) expect(r.risk).toBeUndefined();
    expect(relatedSupplements(all, all.find((s) => s.id === 'dmaa')!, 'es')).toEqual([]);
  });
});

describe('point 43: relatives', () => {
  it('same category, at most four, never itself, strongest evidence first', () => {
    const all = allSupplements();
    const order = ['fuerte', 'moderada', 'limitada', 'insuficiente'];
    for (const s of all.slice(0, 60)) {
      const rel = relatedSupplements(all, s, 'es');
      expect(rel.length).toBeLessThanOrEqual(4);
      for (const r of rel) {
        expect(r.category).toBe(s.category);
        expect(r.id).not.toBe(s.id);
      }
      const ranks = rel.map((r) => order.indexOf(r.evidence));
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
    }
  });
});

describe('point 40: local synonyms', () => {
  it('«batida», «batido» and «shake» find protein powders; no synonym is a forbidden promise', () => {
    for (const q of ['batida', 'Batido', 'shake', 'licuado']) {
      expect(searchSupplements(allSupplements(), q, null, 'es').map((s) => s.id)).toContain('whey-protein');
    }
    expect(searchSupplements(allSupplements(), 'preentreno', null, 'es').length).toBeGreaterThan(0);
    for (const [k, v] of Object.entries(SEARCH_SYNONYMS)) {
      for (const w of [k, ...v]) for (const f of FORBIDDEN) expect(f.re.test(w)).toBe(false);
    }
  });
});

describe('point 35: bilingual source names', () => {
  it('the English screen shows nameEn, or the publisher, never a Spanish title; Spanish keeps the stored name', () => {
    const hc = { name: 'Health Canada: monografía de vitamina D', url: 'https://webprod.hc-sc.gc.ca/nhpid-bdipsn/x' };
    expect(sourceDisplayName(hc, t, 'es')).toBe(hc.name);
    expect(sourceDisplayName(hc, t, 'en')).toBe('[supplements.sourcePublisher.healthCanada]');
    expect(sourceDisplayName({ ...hc, nameEn: 'Health Canada: vitamin D monograph' }, t, 'en')).toBe('Health Canada: vitamin D monograph');
    expect(sourceDisplayName({ name: 'Ensayo de creatina tamponada (PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC123/' }, t, 'en')).toBe('[supplements.sourcePublisher.pmc] · PMC123');
    expect(sourceDisplayName({ name: 'MedlinePlus: Creatine', url: 'https://medlineplus.gov/druginfo/natural/873.html' }, t, 'en')).toBe('MedlinePlus: Creatine');
  });

  it('no entry shows two source links with the same name, in either language', () => {
    expect(distinctNames(['A', 'B', 'A'])).toEqual(['A · 1', 'B', 'A · 2']);
    for (const locale of ['es', 'en'] as const) {
      const enT = (k: string) => k.split('.').reduce<unknown>((n, p) => (n as Record<string, unknown>)[p], en) as string;
      for (const s of allSupplements()) {
        const names = distinctNames(s.sources.map((x) => citationTitle(s.id, x.url, locale, sourceDisplayName(x, locale === 'en' ? enT : t, locale))));
        expect([s.id, new Set(names).size]).toEqual([s.id, names.length]);
      }
    }
  });

  it('accepts an optional English title on official sources only', () => {
    const src = { ...base.sources[0]!, nameEn: 'An English title' };
    expect(parseSupplements([{ ...base, sources: [src] }])[0]!.sources[0]!.nameEn).toBe('An English title');
    const mf = { name: 'Etiqueta del fabricante', url: 'https://dsld.od.nih.gov/search/X', kind: 'fabricante', nameEn: 'Label' };
    expect(() => parseSupplements([{ ...base, sources: [...base.sources.slice(0, 1), mf] }])).toThrow(/English title/);
  });

  it('every catalog source has a display name without Spanish markers in English', () => {
    const enT = (k: string) => k.split('.').reduce<unknown>((n, p) => (n as Record<string, unknown>)[p], en) as string;
    for (const s of allSupplements()) for (const src of s.sources) expect(isSpanishTitle(sourceDisplayName(src, enT, 'en'))).toBe(false);
  });

  it('counts the Spanish-titled official sources that still use the publisher fallback (for the content pass)', () => {
    const fallback = allSupplements().flatMap((s) => s.sources.filter((x) => x.kind !== 'fabricante' && isSpanishTitle(x.name) && !x.nameEn));
    expect(fallback.length).toBeLessThanOrEqual(193);
  });
});

describe('points 36 and 37: display words come from the translations', () => {
  it('evidence row words come from es/en', () => {
    expect(evidenceRow('spirulina', 'fuerte', 'es')).toEqual({ title: 'Evidencia', level: 'Fuerte' });
    expect(evidenceRow('valerian', 'moderada', 'en')).toEqual({ title: 'Evidence', level: 'Moderate' });
    // Owner's decision (7 Dec 2026): the levels below «moderada» are never named.
    expect(evidenceRow('spirulina', 'limitada', 'es')).toEqual({ title: 'Evidencia', level: null });
    expect(evidenceRow('valerian', 'insuficiente', 'en')).toEqual({ title: 'Evidence', level: null });
    expect(evidenceRow('whey-protein', 'fuerte', 'es')).toBeNull();
  });

  it('link suffix: new tab only on the web, «opens in the browser» on phones', () => {
    expect(linkSuffixKey(false, 'web')).toBe('supplements.ed.newTab');
    expect(linkSuffixKey(true, 'web')).toBe('supplements.ed.pdfNewTab');
    expect(linkSuffixKey(false, 'android')).toBe('supplements.ed.opensInBrowser');
    expect(linkSuffixKey(true, 'ios')).toBe('supplements.ed.pdfOpensInBrowser');
  });
});

describe('point 32: pregnancy and breastfeeding coverage', () => {
  const PREGNANCY = /embaraz|lactan|das el pecho|dar el pecho|amamant/i;
  const textOf = (s: Supplement) =>
    [s.what.es, s.evidenceNote.es, ...s.cautions.es, ...(s.sideEffects?.es ?? []), ...(s.interactions?.es ?? []), s.howToTake?.es ?? '', s.pregnancy?.text.es ?? ''].join(' ');
  const missing = allSupplements().filter((s) => !PREGNANCY.test(textOf(s))).map((s) => s.id);

  // Dot's revision 2 (point 32) covered the 95 entries that had no mention; the field `pregnancy` carries it.
  it('every entry mentions pregnancy or breastfeeding somewhere', () => {
    expect(missing).toEqual([]);
  });
});
