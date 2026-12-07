/*
 * Point 50 (Dot's revision 2, checked 7 Dec 2026): six example plans, in Spanish and English, that Marcos can start a client's
 * plan from in the Central («Planes por hacer» → «Empezar desde una plantilla»). Each file is a PlanContent v:2 exactly as the
 * Central delivers it; Marcos adapts it to the client before delivering. They are examples for adults, never a prescription:
 * the notes say so, and the day notes carry the approximate catalog totals (kcal, protein, carbs, fat).
 *
 * Read on demand (require inside the function), so no phone screen carries the 0.6 MB of JSON: only the Central and the tests
 * import this module.
 */
import { parsePlanContent, type PlanContent } from './planContent';

export const PLAN_TEMPLATE_IDS = ['base-4', 'secado', 'gluteos-casa', 'continuidad-8', 'aumento', 'gluteos-gimnasio'] as const;
export type PlanTemplateId = (typeof PLAN_TEMPLATE_IDS)[number];
export type PlanTemplateLocale = 'es' | 'en';

/** Each template's length; the Central offers only those of the purchase's length (a test checks it against the files). */
export const PLAN_TEMPLATE_WEEKS: Readonly<Record<PlanTemplateId, 4 | 8>> = {
  'base-4': 4,
  secado: 4,
  'gluteos-casa': 4,
  'continuidad-8': 8,
  aumento: 8,
  'gluteos-gimnasio': 8,
};

/** The templates for a purchase of `weeks` weeks: those of the same length, or all when the length is not 4 or 8. */
export function templatesForWeeks(weeks: number | null | undefined): PlanTemplateId[] {
  const same = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
  return same.length ? same : [...PLAN_TEMPLATE_IDS];
}

/** What the Central's list shows for each one (Spanish, as the Central is). */
export const PLAN_TEMPLATE_LABELS: Readonly<Record<PlanTemplateId, string>> = {
  'base-4': 'Base · 4 semanas (principiante)',
  secado: 'Secado · 4 semanas (principiante)',
  'gluteos-casa': 'Glúteos en casa · 4 semanas (principiante, con mancuerna)',
  'continuidad-8': 'Continuidad · 8 semanas',
  aumento: 'Aumento · 8 semanas',
  'gluteos-gimnasio': 'Glúteos en gimnasio · 8 semanas',
};

function raw(id: PlanTemplateId, locale: PlanTemplateLocale): unknown {
  switch (`${id}.${locale}`) {
    case 'base-4.es': return require('../data/planTemplates/base-4.es.json');
    case 'base-4.en': return require('../data/planTemplates/base-4.en.json');
    case 'secado.es': return require('../data/planTemplates/secado.es.json');
    case 'secado.en': return require('../data/planTemplates/secado.en.json');
    case 'gluteos-casa.es': return require('../data/planTemplates/gluteos-casa.es.json');
    case 'gluteos-casa.en': return require('../data/planTemplates/gluteos-casa.en.json');
    case 'continuidad-8.es': return require('../data/planTemplates/continuidad-8.es.json');
    case 'continuidad-8.en': return require('../data/planTemplates/continuidad-8.en.json');
    case 'aumento.es': return require('../data/planTemplates/aumento.es.json');
    case 'aumento.en': return require('../data/planTemplates/aumento.en.json');
    case 'gluteos-gimnasio.es': return require('../data/planTemplates/gluteos-gimnasio.es.json');
    case 'gluteos-gimnasio.en': return require('../data/planTemplates/gluteos-gimnasio.en.json');
    default: throw new Error(`unknown_template:${id}.${locale}`);
  }
}

export function isPlanTemplateId(v: unknown): v is PlanTemplateId {
  return typeof v === 'string' && (PLAN_TEMPLATE_IDS as readonly string[]).includes(v);
}

/** The template as a checked plan (the same parser the app and the Central use). */
export function planTemplate(id: PlanTemplateId, locale: PlanTemplateLocale): PlanContent {
  return parsePlanContent(raw(id, locale));
}
