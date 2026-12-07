import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { allSupplements } from '../supplementCatalog';
import { negativeEvidencePhrase } from '../supplementWording';
import { shownUses, type Supplement } from '../supplements';

/*
 * Owner's decision (Marcos, 7 Dec 2026): «elimíname la palabra no evidencia científica o nada que tenga que ver con cosas así».
 * No string a person sees in the supplements area says there is no, little, limited, weak or insufficient evidence, or that
 * something is unproven, in Spanish or English. Safety messages (risk, pregnancy, interactions, doping, «consulta a tu médico»,
 * upper limits) stay: the patterns match evidence wording only.
 */

type Line = { where: string; text: string; lang: 'es' | 'en'; efficacy: boolean };

/** Every string of an entry that a screen can draw, with whether it is a descriptive field (efficacy patterns apply). */
function visibleLines(s: Supplement): Line[] {
  const out: Line[] = [];
  const add = (where: string, v: { es: string | string[]; en: string | string[] } | undefined, efficacy: boolean) => {
    if (!v) return;
    for (const lang of ['es', 'en'] as const) {
      const val = v[lang];
      for (const [i, text] of (Array.isArray(val) ? val : [val]).entries()) out.push({ where: `${s.id}.${where}.${lang}[${i}]`, text, lang, efficacy });
    }
  };
  add('name', s.name, true);
  add('aka', { es: s.aka ?? [], en: s.akaEn ?? [] }, true);
  add('what', s.what, true);
  add('usedFor', s.usedFor, true);
  add('evidenceNote', s.evidenceNote, true);
  add('howToTake', s.howToTake, true);
  add('foods', s.foods, true);
  add('forms', s.forms, true);
  // Safety texts: only the core patterns («No se ha establecido que sea segura en el embarazo» is a safety message).
  add('cautions', s.cautions, false);
  add('sideEffects', s.sideEffects, false);
  add('interactions', s.interactions, false);
  add('dose', s.dose?.text, false);
  add('pregnancy', s.pregnancy?.text, false);
  // Per-use rows: only those the screen shows («fuerte» and «moderada»).
  for (const [i, u] of shownUses(s.evidenceByUse).entries()) {
    add(`evidenceByUse[${i}].use`, u.use, true);
    add(`evidenceByUse[${i}].note`, u.note, true);
  }
  return out;
}

function strings(v: unknown, path: string, out: { where: string; text: string }[]) {
  if (typeof v === 'string') out.push({ where: path, text: v });
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out);
  return out;
}

describe('no negative evidence wording in the supplements area (owner, 7 Dec 2026)', () => {
  it('catches the banned phrases, in Spanish and English', () => {
    const es1 = [
      'Para otros usos no hay evidencia suficiente.',
      'Uso popular para la tos, sin evidencia científica',
      'La evidencia es insuficiente.',
      'Evidencia insuficiente',
      'Evidencia limitada',
      'No está demostrado que sirva.',
      'No se ha probado en personas.',
      'Falta evidencia en personas.',
      'Hay poca evidencia.',
      'No hay pruebas de que ayude.',
      'La evidencia en personas es escasa.',
      'Los resultados no son concluyentes.',
      'No hay una revisión oficial.',
    ];
    const en1 = [
      'For other uses there is not enough evidence.',
      'Popular use, without good evidence',
      'Insufficient evidence',
      'Limited evidence',
      'There is no scientific evidence.',
      'It has not been proven to help.',
      'Unproven claims.',
      'The evidence is weak.',
      'Little evidence supports it.',
      'There is no official review.',
      'The results are inconclusive.',
    ];
    for (const t of es1) expect({ t, hit: negativeEvidencePhrase(t, 'es', false) !== null }).toEqual({ t, hit: true });
    for (const t of en1) expect({ t, hit: negativeEvidencePhrase(t, 'en', false) !== null }).toEqual({ t, hit: true });
    expect(negativeEvidencePhrase('MedlinePlus dice que no hay información fiable suficiente para saber si ayuda.', 'es', true)).not.toBeNull();
    expect(negativeEvidencePhrase('MedlinePlus says there is not enough reliable information to know whether it helps.', 'en', true)).not.toBeNull();
  });

  it('leaves safety messages and neutral wording alone', () => {
    const ok: [string, 'es' | 'en'][] = [
      ['No se ha establecido que sea segura en el embarazo.', 'es'],
      ['Its safety in pregnancy has not been established.', 'en'],
      ['Puede interactuar con la warfarina: si la tomas, habla con tu médico.', 'es'],
      ['La revisión oficial no fijó un límite superior (UL) para esta sustancia. Eso no quiere decir que cualquier cantidad sea segura.', 'es'],
      ['Evidencia fuerte', 'es'],
      ['Moderate evidence', 'en'],
      ['MedlinePlus la califica como posiblemente ineficaz contra la depresión.', 'es'],
      ['Personas con insuficiencia renal: consulta a tu médico.', 'es'],
    ];
    for (const [t, lang] of ok) expect({ t, hit: negativeEvidencePhrase(t, lang, false) }).toEqual({ t, hit: null });
    // Pregnancy wording in a caution is a safety message, so the descriptive-field patterns are not applied to it.
    expect(negativeEvidencePhrase('There is no reliable information for pregnancy or breastfeeding, and avoiding it is advised.', 'en', false)).toBeNull();
  });

  it('no visible string of any catalog entry has it (es and en)', () => {
    const found: string[] = [];
    for (const s of allSupplements()) {
      for (const l of visibleLines(s)) {
        const hit = negativeEvidencePhrase(l.text, l.lang, l.efficacy);
        if (hit) found.push(`${l.where}: «${hit}» in «${l.text}»`);
      }
    }
    expect(found).toEqual([]);
  });

  it('no translation of the supplements area has it, and only the shown levels have a label', () => {
    const found: string[] = [];
    for (const [lang, dict] of [['es', es], ['en', en]] as const) {
      for (const { where, text } of strings(dict.supplements, `${lang}.supplements`, [])) {
        const hit = negativeEvidencePhrase(text, lang, true);
        if (hit) found.push(`${where}: «${hit}»`);
      }
      expect(Object.keys(dict.supplements.evidence).sort()).toEqual(['fuerte', 'moderada']);
      expect(Object.keys(dict.supplements.ed.evidenceRowLevel).sort()).toEqual(['fuerte', 'moderada']);
      expect(JSON.stringify(dict.supplements)).not.toMatch(/limitada|insuficiente|\blimited\b|insufficient/i);
    }
    expect(found).toEqual([]);
  });

  it('kept the safety texts: every entry still tells the reader to ask their doctor, and risk entries keep their warnings', () => {
    for (const s of allSupplements()) {
      expect(s.cautions.es.some((c) => /médic|profesional de (?:la )?salud|doctor/i.test(c))).toBe(true);
      expect(s.cautions.en.some((c) => /doctor|physician|health ?care|pharmacist/i.test(c))).toBe(true);
    }
    const byId = (id: string) => allSupplements().find((x) => x.id === id)!;
    expect(byId('dmaa').evidenceNote.es).toMatch(/FDA advierte/);
    expect(byId('sarms').evidenceNote.en).toMatch(/life-threatening/);
    expect(byId('yohimbe').evidenceNote.es).toMatch(/riesgos/);
    expect(byId('pennyroyal').evidenceNote.en).toMatch(/unsafe/);
  });
});
