import { en } from '../i18n/en';
import { es } from '../i18n/es';
import type { Question, QuestionType } from './intakeForm';

/*
 * The PROVISIONAL health questionnaire (package D1 of the ChatGPT instructions), pending Marcos's approval. The ids, the
 * types, which ones are required and their order are fixed here; the texts live in the translations (intake.questions.*),
 * so the form speaks one language. The English is a faithful translation of the Spanish, not a reviewed questionnaire.
 *
 * TODO(Fase C): when Marcos approves the reviewed questionnaire (formulario-salud.json and cuestionario-plan.json), load it
 * with parseQuestions() instead of this list.
 */

export type IntakeLocale = 'es' | 'en';

type QuestionId = 'objetivo' | 'experiencia' | 'dias' | 'lugar' | 'comidas' | 'no_come' | 'alergias' | 'limitaciones';

const SHAPE: readonly { id: QuestionId; tipo: QuestionType; obligatoria: boolean }[] = [
  { id: 'objetivo', tipo: 'una', obligatoria: true },
  { id: 'experiencia', tipo: 'una', obligatoria: true },
  { id: 'dias', tipo: 'una', obligatoria: true },
  { id: 'lugar', tipo: 'una', obligatoria: true },
  { id: 'comidas', tipo: 'una', obligatoria: true },
  { id: 'no_come', tipo: 'texto', obligatoria: false },
  { id: 'alergias', tipo: 'si_no', obligatoria: true },
  { id: 'limitaciones', tipo: 'texto', obligatoria: false },
];

type Texts = { q: string; help?: string; options?: string[] };
const TEXTS: Record<IntakeLocale, { questions: Record<QuestionId, Texts>; confirmation: string }> = {
  es: es.intake as unknown as { questions: Record<QuestionId, Texts>; confirmation: string },
  en: en.intake as unknown as { questions: Record<QuestionId, Texts>; confirmation: string },
};

/** The questionnaire in one language. */
export function provisionalQuestions(locale: IntakeLocale): Question[] {
  const texts = TEXTS[locale].questions;
  return SHAPE.map(({ id, tipo, obligatoria }) => {
    const t = texts[id];
    return { id, pregunta: t.q, tipo, ...(t.options ? { opciones: [...t.options] } : {}), obligatoria, ...(t.help ? { ayuda: t.help } : {}) };
  });
}

/** «Entiendo que Marcos es coach…», in one language. */
export function intakeConfirmation(locale: IntakeLocale): string {
  return TEXTS[locale].confirmation;
}

export const INTAKE_LOCALES: readonly IntakeLocale[] = ['es', 'en'];

/** Every language's version of the questionnaire, so a draft saved in one language opens in the other. */
export function allProvisionalQuestions(): Question[][] {
  return INTAKE_LOCALES.map(provisionalQuestions);
}
