/*
 * «Planes por hacer» (docs/FASE_C_PLAN_PERSONALIZADO.md, Central): the pure helpers behind the window and the main
 * process. The window keeps a draft as plain text (what Marcos typed); draftToPlan turns it into a PlanContent v:2,
 * checked by parsePlanContent, and planProblem says in Spanish what is wrong. Nothing here touches the network.
 */
import { parseExerciseLine, parseFoodLines, parsePlanContent, type DietMeal, type PlanContent, type RoutineExercise } from '../../src/lib/planContent';

export const MEAL_NAMES = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'] as const;
export type MealName = (typeof MEAL_NAMES)[number];

export type DayDraft = { label: string; meals: Record<MealName, string>; exercises: string };
export type PlanDraft = { title: string; notes: string; weeks: string; days: DayDraft[] };

export type LibraryExercise = { id: string; name: string };

export const SERVICE_STATE_NAMES: Record<string, string> = {
  form_pending: 'Esperando el formulario',
  in_review: 'Por preparar',
  delivered: 'Entregado',
  active: 'Activo',
  paused: 'En pausa',
  not_viable: 'No viable',
};

/** The sections of the list, in order. A state not listed here (deleted, unknown) is not shown. */
export const TODO_GROUPS = [
  { title: 'Por preparar', states: ['in_review'] },
  { title: 'Esperando formulario', states: ['form_pending'] },
  { title: 'Entregados', states: ['delivered', 'active', 'paused'] },
  { title: 'No viables', states: ['not_viable'] },
] as const;

export function groupServices<T extends { state: string }>(list: readonly T[]): { title: string; items: T[] }[] {
  return TODO_GROUPS.map((g) => ({ title: g.title, items: list.filter((s) => (g.states as readonly string[]).includes(s.state)) }));
}

/** «4 semanas» for a plan_4 (the server gives the weeks; the product id is the fallback). */
export function productLabel(product: string, weeks: number | null): string {
  const glutes = product.startsWith('gluteos_') ? 'Glúteos · ' : '';
  if (weeks && weeks > 0) return glutes + (weeks === 1 ? '1 semana' : `${weeks} semanas`);
  const m = /^(plan|gluteos)_(\d+)$/.exec(product);
  return m ? `${glutes}${m[2]} semanas` : 'Plan personalizado';
}

export function emptyDay(n: number): DayDraft {
  return { label: `Día ${n}`, meals: { Desayuno: '', Almuerzo: '', Merienda: '', Cena: '' }, exercises: '' };
}

export function emptyDraft(weeks: number | null): PlanDraft {
  return { title: '', notes: '', weeks: weeks && weeks > 0 ? String(weeks) : '', days: [emptyDay(1)] };
}

/** Accents, case and extra spaces do not matter when matching an exercise name to the library. */
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * The draft as a plan v:2. A line of exercise whose name is in the library gets its id (so «Anotar series» opens it).
 * Empty meals are left out. Throws `bad_plan:<field>` (parsePlanContent) when something is missing or too long.
 */
export function draftToPlan(draft: PlanDraft, library: readonly LibraryExercise[]): PlanContent {
  const byName = new Map(library.map((e) => [fold(e.name), e.id]));
  const days = draft.days.map((d) => {
    const meals: DietMeal[] = MEAL_NAMES.filter((m) => d.meals[m].trim()).map((m) => ({ name: m, items: parseFoodLines(d.meals[m]) }));
    const exercises: RoutineExercise[] = d.exercises
      .split(/\r?\n/)
      .map((line) => parseExerciseLine(line))
      .filter((x): x is RoutineExercise => x !== null)
      .map((ex) => {
        const id = byName.get(fold(ex.name));
        return id ? { ...ex, exercise: id } : ex;
      });
    return { label: d.label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}) };
  });
  const weeks = draft.weeks.trim() === '' ? undefined : Number(draft.weeks);
  const notes = draft.notes.trim();
  return parsePlanContent({ v: 2, kind: 'full', title: draft.title, ...(notes ? { notes } : {}), ...(weeks !== undefined ? { weeks } : {}), days });
}

/** What is wrong with a plan, in Spanish for Marcos. Anything not recognized gets a general line. */
export function planProblem(e: unknown): string {
  const why = e instanceof Error ? e.message : '';
  if (!why.startsWith('bad_plan:')) return 'No se pudo preparar el plan. Revisa los textos.';
  const field = why.slice('bad_plan:'.length);
  if (field === 'title') return 'Ponle un título al plan.';
  if (field === 'weeks') return 'Las semanas deben ser un número entero entre 1 y 16, o déjalo vacío.';
  if (field === 'notes') return 'Las notas son demasiado largas (máximo 3000 caracteres).';
  if (field === 'days') return 'Añade al menos un día con comidas o ejercicios.';
  const day = /^day(\d+)/.exec(field);
  const n = day ? Number(day[1]) + 1 : 0;
  if (field.endsWith('.empty')) return `Al día ${n} no le pusiste comidas ni ejercicios.`;
  if (field.endsWith('.label')) return `Ponle nombre al día ${n}.`;
  if (day) return `Revisa el día ${n}: hay una línea vacía o demasiado larga.`;
  return 'Revisa el plan: hay algún texto vacío o demasiado largo.';
}
