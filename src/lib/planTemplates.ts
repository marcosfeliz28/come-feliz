/*
 * Point 50 (Dot's revision 2, checked 7 Dec 2026): six example plans, in Spanish and English, that Marcos can start a client's
 * plan from in the Central («Planes por hacer» → «Empezar desde una plantilla»). Each file is a PlanContent v:2 exactly as the
 * Central delivers it; Marcos adapts it to the client before delivering. They are examples for adults, never a prescription:
 * the notes say so, and the day notes carry the approximate catalog totals (kcal, protein, carbs, fat).
 *
 * Read on demand (require inside the function), so no phone screen carries the 0.6 MB of JSON: only the Central and the tests
 * import this module.
 */
import { RETO_ALTERNATIVE_TEXT } from '../data/retoAlternatives';
import { parsePlanContent, type PlanContent } from './planContent';
import type { ServiceLine } from './serviceCatalog';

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

/**
 * The templates for a purchase of `weeks` weeks: those of the same length, or all when the length is not 4 or 8. Ignores the
 * line: the Central uses templatesFor, which also filters by line.
 */
export function templatesForWeeks(weeks: number | null | undefined): PlanTemplateId[] {
  const same = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
  return same.length ? same : [...PLAN_TEMPLATE_IDS];
}

/**
 * The catalogue line each template belongs to (src/lib/serviceCatalog.ts): the Glúteos templates are for Plan Glúteos only,
 * the others for Plan completo. Every template has both a diet and a routine, so Solo dieta and Solo rutina get the matching
 * part of a Plan completo template (templatePart), never a whole one.
 */
export const PLAN_TEMPLATE_LINES: Readonly<Record<PlanTemplateId, 'plan' | 'gluteos'>> = {
  'base-4': 'plan',
  secado: 'plan',
  'gluteos-casa': 'gluteos',
  'continuidad-8': 'plan',
  aumento: 'plan',
  'gluteos-gimnasio': 'gluteos',
};

/** Which part of a template a purchase uses: all of it, or only its meals (Solo dieta) or only its routine (Solo rutina). */
export type PlanTemplatePart = 'full' | 'diet' | 'routine';
export type PlanTemplateChoice = { id: PlanTemplateId; part: PlanTemplatePart };

/**
 * The templates the Central offers for a purchase of line `line` and `weeks` weeks (GPT-053): Plan completo gets the Plan
 * completo templates, Plan Glúteos the Glúteos ones, Solo dieta the diet part and Solo rutina the routine part of the Plan
 * completo ones; of the same length, or every one of the line when none has that length. A reto, an unknown line or no line
 * gets none: better no template than a wrong one.
 */
export function templatesFor(line: ServiceLine | string | null | undefined, weeks: number | null | undefined): PlanTemplateChoice[] {
  const source: 'plan' | 'gluteos' | null = line === 'plan' || line === 'solo-dieta' || line === 'solo-rutina' ? 'plan' : line === 'gluteos' ? 'gluteos' : null;
  if (!source) return [];
  const part: PlanTemplatePart = line === 'solo-dieta' ? 'diet' : line === 'solo-rutina' ? 'routine' : 'full';
  const ofLine = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_LINES[id] === source);
  const same = ofLine.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
  return (same.length ? same : ofLine).map((id) => ({ id, part }));
}

/** The daily totals sentence of a template's day note (ES «Totales diarios aproximados: …», EN «Estimated daily totals: …»). */
const TOTALS = /(?:Totales diarios aproximados|Estimated daily totals):[^\n]*?(?:Grasa|Fat) [\d.,]+ g\./;

/** The first words of each L3-09 alternative line of a day note (src/data/retoAlternatives.ts), in both languages. */
const ALT_STARTS = (['es', 'en'] as const).flatMap((l) => [RETO_ALTERNATIVE_TEXT.line[l], RETO_ALTERNATIVE_TEXT.lineVoluntary[l]].map((t) => t.split('{from}')[0]!));

/** Whether a line of a day note is an L3-09 alternative or its notice: it belongs to the meals, not to the routine. */
export function isAlternativeNoteLine(line: string): boolean {
  const l = line.trim();
  return l === RETO_ALTERNATIVE_TEXT.notice.es || l === RETO_ALTERNATIVE_TEXT.notice.en || ALT_STARTS.some((s) => l.startsWith(s));
}

/**
 * Only one part of a template: «diet» keeps the meals, the daily totals and the food alternatives (L3-09); «routine» keeps
 * the exercises and the day's training note, without the meals, their totals or alternatives (a rest day keeps its note).
 * «full» is the template as it is.
 */
export function templatePart(plan: PlanContent, part: PlanTemplatePart): PlanContent {
  if (part === 'full') return plan;
  const days = plan.days.map((d) => {
    const totals = d.note?.match(TOTALS)?.[0] ?? '';
    const lines = (d.note ?? '').replace(TOTALS, '').split('\n');
    if (part === 'diet') {
      const note = [totals, ...lines.filter(isAlternativeNoteLine).map((l) => l.trim())].filter(Boolean).join('\n');
      return { label: d.label, ...(d.meals?.length ? { meals: d.meals } : {}), ...(note ? { note } : {}) };
    }
    const rest = lines.filter((l) => !isAlternativeNoteLine(l)).join('\n').replace(/\s+\n|\n\s+/g, '\n').trim();
    return { label: d.label, ...(d.exercises?.length ? { exercises: d.exercises } : {}), ...(rest ? { note: rest } : {}) };
  });
  return parsePlanContent({ ...plan, notes: undefined, ...partNotes(plan.notes, part), days });
}

/** Paragraphs of a template's notes that only concern the meals (portion weights). */
const DIET_NOTE = /^(Pesos de porción|Weights are edible portions)/;
/** Paragraphs that only concern the training: the equipment and the week-by-week progression. */
const ROUTINE_NOTE = /^(Equipo:|Equipment:|Semanas? \d|Weeks? \d)/;

/**
 * The plan notes for one part: «diet» drops the training aim (the first paragraph), the equipment and the weekly training
 * steps; «routine» drops the portion weights. The adult-example notice and the order of the weeks stay in both.
 */
function partNotes(notes: string | undefined, part: 'diet' | 'routine'): { notes?: string } {
  if (!notes) return {};
  const kept = notes
    .split(/\n\s*\n/)
    .filter((para, i) => (part === 'diet' ? i > 0 && !ROUTINE_NOTE.test(para.trim()) : !DIET_NOTE.test(para.trim())))
    .join('\n\n')
    .trim();
  return kept ? { notes: kept } : {};
}

/** What the Central's list shows for each part. */
export const PLAN_TEMPLATE_PART_LABELS: Readonly<Record<PlanTemplatePart, string>> = { full: '', diet: ' · solo la dieta', routine: ' · solo la rutina' };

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
