/// <reference types="jest" />
import i18n from '../../i18n';
import { allSupplements } from '../supplementCatalog';
import { MANUFACTURER_SOURCE_NAME } from '../supplements';

const ES_LETTERS = /[áéíóúñ¿¡]/;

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

  it('tells every entry to ask the doctor (the screen notice is checked in screens/supplementNotice.test.tsx)', () => {
    for (const s of list) {
      expect(s.cautions.es.some((c) => /m[eé]dic[oa]|doctor|profesional de (?:la )?salud/i.test(c))).toBe(true);
      expect(s.cautions.en.some((c) => /doctor|physician|health ?care (?:provider|professional)|pharmacist/i.test(c))).toBe(true);
    }
    for (const lng of ['es', 'en']) {
      expect(i18n.t('supplements.notice', { lng }).length).toBeGreaterThan(40);
      expect(i18n.t('supplements.noticeShort', { lng }).length).toBeGreaterThan(10);
    }
  });
});
