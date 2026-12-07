/// <reference types="jest" />
import i18n from '../../i18n';
import { allSupplements } from '../supplementCatalog';
import { MANUFACTURER_SOURCE_NAME, searchSupplements } from '../supplements';

const ES_LETTERS = /[áéíóúñ¿¡]/;
/** Common Spanish words found in search aliases (function words, the Spanish spelling of amino acids, plants, oils...). */
const ES_ALIAS_WORDS = new Set(
  ('de del la las el los y para con sin aceite aceites proteina proteinas vitamina vitaminas extracto suplemento acido sulfato citrato carbonato ' +
    'oxido gluconato hierro calcio magnesio potasio yodo cobre cromo boro creatina colageno hongo raiz semilla hoja flor planta alga enzima ' +
    'bebidas fibra levadura jarabe gomitas arandano agrio ajo canela manzana miel leche suero aislado hidrolizado leucina isoleucina ' +
    'valina glicina taurina citrulina ornitina lisina metionina tirosina fenilalanina histidina prolina serina cisteina carnitina alanina treonina ' +
    'asparagina glutamina arginina triptofano lecitina quercetina berberina curcumina luteina licopeno cafeina melena leon pavo plata ' +
    'bacalao lino linaza coco onagra prímula cardo bendito sauco saúco hinojo tomillo romero lavanda ortiga alcachofa ' +
    'comun blanco negro verde rojo roja azul amarilla amarillo dulce sagrada indio indios coreano siberiano peruano norteamericano ' +
    'oro uña gato abedul tila enebro hisopo orozuz regaliz lupulo remolacha zanahoria guanabana toronja pomelo ' +
    'pimienta pino corteza guisante arveja soja soya trigo arroz huevo clara pescado carne res grillos patata maní cacahuate palma ' +
    'abrojo ñame silvestre mirtilo mangostan estevia yerbabuena hierbabuena camomila manzanilla melisa toronjil artemisa').split(' ').map((w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '')),
);
const plain = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** True when an alias has Spanish letters or one of the common Spanish words above. */
const hasSpanishWords = (alias: string): boolean => ES_LETTERS.test(alias) || plain(alias).split(/[^a-zñ]+/).some((w) => ES_ALIAS_WORDS.has(w));

describe('supplement catalog consistency (regression, 29 Nov 2026)', () => {
  const list = allSupplements();

  it('has the same number of ES and EN items in every list, and no empty field', () => {
    for (const s of list) {
      for (const [k, v] of Object.entries({ usedFor: s.usedFor, cautions: s.cautions, sideEffects: s.sideEffects, interactions: s.interactions })) {
        if (!v) continue;
        expect([s.id, k, v.es.length]).toEqual([s.id, k, v.en.length]);
        for (const x of [...v.es, ...v.en]) expect(x.trim()).not.toBe('');
      }
      for (const v of [s.name, s.what, s.evidenceNote, s.howToTake, s.foods, s.forms]) {
        if (!v) continue;
        expect(v.es.trim()).not.toBe('');
        expect(v.en.trim()).not.toBe('');
      }
    }
  });

  it('writes no Spanish letters in the English text fields (names may keep their own spelling)', () => {
    for (const s of list) {
      const en = [s.what.en, s.evidenceNote.en, s.howToTake?.en, s.foods?.en, s.forms?.en, s.dose?.text.en, ...s.usedFor.en, ...s.cautions.en, ...(s.sideEffects?.en ?? []), ...(s.interactions?.en ?? [])];
      for (const x of en) if (x) expect([s.id, ES_LETTERS.test(x)]).toEqual([s.id, false]);
    }
  });

  it('gives every entry at least one source, and every dose points to one of them', () => {
    for (const s of list) {
      expect(s.sources.length).toBeGreaterThanOrEqual(1);
      for (const src of s.sources) if (src.kind === 'fabricante') expect(src.name).toBe(MANUFACTURER_SOURCE_NAME);
      if (s.dose) expect(s.sources.map((x) => x.url)).toContain(s.dose.source);
    }
  });

  it('keeps the same numbers and units in the ES and EN dose text', () => {
    const unit = (u: string) => ({ ui: 'iu', 'µg': 'mcg', 'μg': 'mcg', ug: 'mcg', ufc: 'cfu' })[u.toLowerCase()] ?? u.toLowerCase();
    const units = (t: string) => [...t.matchAll(/\b(mg|mcg|µg|μg|ug|g|UI|IU|ml|kg|CFU|UFC)\b/gi)].map((m) => unit(m[1])).sort().join(',');
    for (const s of list) if (s.dose) expect([s.id, units(s.dose.text.es)]).toEqual([s.id, units(s.dose.text.en)]);
  });

  it('tells every entry to ask the doctor (the screen notice is checked in screens/supplements.test.tsx)', () => {
    for (const s of list) {
      expect(s.cautions.es.some((c) => /m[eé]dic[oa]|doctor|profesional de (?:la )?salud/i.test(c))).toBe(true);
      expect(s.cautions.en.some((c) => /doctor|physician|health ?care (?:provider|professional)|pharmacist/i.test(c))).toBe(true);
    }
    for (const lng of ['es', 'en']) {
      expect(i18n.t('supplements.notice', { lng }).length).toBeGreaterThan(40);
      expect(i18n.t('supplements.ed.generalInfo', { lng }).length).toBeGreaterThan(10);
      expect(i18n.t('supplements.coachLine', { lng }).length).toBeGreaterThan(10);
    }
  });

  it('gives every entry whose aka has Spanish words an English akaEn (searches by the Spanish aka still work via aka)', () => {
    for (const s of list) {
      if (!s.aka?.some(hasSpanishWords)) continue;
      expect([s.id, (s.akaEn ?? []).length > 0]).toEqual([s.id, true]);
    }
  });

  it('writes no Spanish words in akaEn', () => {
    for (const s of list) for (const a of s.akaEn ?? []) expect([s.id, a, hasSpanishWords(a)]).toEqual([s.id, a, false]);
  });

  it('still finds every entry by each of its old Spanish aliases, in both languages', () => {
    for (const s of list) {
      for (const a of s.aka ?? []) {
        for (const locale of ['es', 'en'] as const) {
          expect([s.id, a, locale, searchSupplements(list, a, null, locale).some((x) => x.id === s.id)]).toEqual([s.id, a, locale, true]);
        }
      }
    }
  });
});
