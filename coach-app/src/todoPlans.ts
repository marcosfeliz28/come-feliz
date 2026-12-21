/*
 * «Planes por hacer» (docs/FASE_C_PLAN_PERSONALIZADO.md, Central): the pure helpers behind the window and the main
 * process. The window keeps a draft as plain text (what Marcos typed); draftToPlan turns it into a PlanContent v:2,
 * checked by parsePlanContent, and planProblem says in Spanish what is wrong. Nothing here touches the network.
 */
import { parseExerciseLine, parseFoodLines, parsePlanContent, parsePlanContentStrict, PLAN_LIMITS, type DietItem, type DietMeal, type PlanContent, type RoutineExercise } from '../../src/lib/planContent';
import { entryByAppId, serviceLabel } from '../../src/lib/serviceCatalog';
import { deliveryCountdown, type DeliveryLevel } from '../../src/lib/planDelivery';
import { ADJUSTMENT_EVERY_DAYS, adjustmentDays, type NextAdjustment } from '../../src/lib/planAdjustments';
import { EXERCISE_IDS_VIDEO_HELD, EXERCISE_IDS_WITH_VIDEO } from '../../src/lib/exerciseVideoIndex';
import { LOCAL_FOODS } from '../../src/data/foods-latam';

export const MEAL_NAMES = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'] as const;
export type MealName = (typeof MEAL_NAMES)[number];

/** `note`: the day's note (a template's daily totals, point 50); optional, so drafts saved before it still load. */
export type DayDraft = { label: string; meals: Record<MealName, string>; exercises: string; note?: string };
/**
 * `version` and `changes` only in the draft of a new version of a delivered plan (point 48): the version it will be
 * (fixed when «Nueva versión» is pressed, so a retry never makes two) and the note «Qué cambió».
 */
/** A typed macro as a number: digits with an optional decimal part (comma or point). «12e», «1e3», «0x10» or «-5» are not numbers here (NaN, so the plan is refused). */
export function macroNumber(text: string): number {
  const t = text.trim();
  return /^\d+([.,]\d+)?$/.test(t) ? Number(t.replace(',', '.')) : NaN;
}

/** The four macro fields of the editor, as typed; all empty = the plan fixes no macros. */
export type MacroDraft = { kcal: string; protein: string; carbs: string; fat: string };
export const EMPTY_MACROS: MacroDraft = { kcal: '', protein: '', carbs: '', fat: '' };
export type PlanDraft = { title: string; notes: string; weeks: string; days: DayDraft[]; version?: number; changes?: string; macros?: MacroDraft; /** The delivered plan had macros that were not valid and were left out (shown as a warning). */ macrosDropped?: boolean };

export type LibraryExercise = { id: string; name: string };

export const SERVICE_STATE_NAMES: Record<string, string> = {
  form_pending: 'Esperando el formulario',
  in_review: 'Por preparar',
  delivered: 'Entregado',
  active: 'Activo',
  paused: 'En pausa',
  not_viable: 'No viable',
  refunded: 'Reembolsado',
};

/**
 * The sections of the list, in order. A state not listed here (deleted, unknown) is not shown. A refunded plan (the store
 * refunded the purchase; the server marks it with the RevenueCat webhook) has its own section, so it never just vanishes.
 */
export const TODO_GROUPS = [
  { title: 'Por preparar', states: ['in_review'] },
  { title: 'Esperando formulario', states: ['form_pending'] },
  { title: 'Entregados', states: ['delivered', 'active', 'paused'] },
  { title: 'No viables', states: ['not_viable'] },
  { title: 'Reembolsados', states: ['refunded'] },
] as const;

/** One row of the Central's audit (server migration 0024), as the server sends it. */
export type AuditEntryView = { action: string; from: string | null; to: string | null; coach: string | null; source?: string; at: number };

const COACH_FIRST: Readonly<Record<string, string>> = { marcos: 'Marcos', genesis: 'Génesis' };
const stateName = (s: string | null) => (s ? (SERVICE_STATE_NAMES[s] ?? s) : '—');
const coachName = (c: string | null) => (c ? (COACH_FIRST[c] ?? c) : '—');

/**
 * One line of a plan's history in the Central: «Entregado (antes: Por preparar)», «Reembolsado (antes: Activo) · lo hizo la
 * tienda (reembolso)», «Atiende Génesis (antes: Marcos)»,
 * «Versión 3 entregada (antes: 2)», «Cupo semanal: 12 (antes: 10 por defecto)». The coach is a label (one shared key).
 */
export function auditLine(e: AuditEntryView, defaultLimit = 10): string {
  switch (e.action) {
    case 'state':
      // Not every state change is the Central's: a store refund, or the server asking a renewal for its form again.
      return `${stateName(e.to)} (antes: ${stateName(e.from)})${e.source === 'store' ? ' · lo hizo la tienda (reembolso)' : e.source === 'server' ? ' · automático: falta el formulario' : ''}`;
    case 'coach':
      return `Atiende ${coachName(e.to)} (antes: ${coachName(e.from)})`;
    case 'plan_version':
      return `Versión ${e.to ?? '?'} entregada (antes: ${e.from ?? '?'})`;
    case 'plan_limit':
      return `Cupo semanal: ${e.to ?? '?'} (antes: ${e.from ?? `${defaultLimit} por defecto`})`;
    default:
      return e.action;
  }
}

/** The note on a refunded plan's row: whether Marcos still had a draft for it (nothing to finish any more). */
export function refundedNote(state: string, hasDraft: boolean): string | null {
  if (state !== 'refunded') return null;
  return hasDraft
    ? 'Reembolsado: la tienda devolvió el pago. Tenías un borrador sin entregar; ya no hace falta terminarlo.'
    : 'Reembolsado: la tienda devolvió el pago. No hay nada que preparar ni entregar.';
}

export function groupServices<T extends { state: string }>(list: readonly T[]): { title: string; items: T[] }[] {
  return TODO_GROUPS.map((g) => ({ title: g.title, items: list.filter((s) => (g.states as readonly string[]).includes(s.state)) }));
}

/**
 * The plan type and its length, from the one catalogue (src/lib/serviceCatalog.ts): «Plan Glúteos · 2 meses (8 semanas)»,
 * «Solo dieta · 1 mes (4 semanas)», «Reto Secado · 28 días». A product the catalogue does not know falls back to the weeks.
 */
export function productLabel(product: string, weeks: number | null): string {
  if (entryByAppId(product)) return serviceLabel(product);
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
 * Weeks of a new plan (decision of 8 Dec 2026, L2-24): plans are 1, 2 or 3 months, so at most 12. A plan bought earlier as
 * 16 weeks (the retired plan_16 / gluteos_16) keeps 16, and every plan already delivered still opens (parsePlanContent,
 * shared with the phone, still accepts 16).
 */
export const NEW_PLAN_MAX_WEEKS = 12;
export const LEGACY_PLAN_MAX_WEEKS = 16;

/** The most weeks the editor allows for a purchase of `serviceWeeks` (the product's length). */
export function maxPlanWeeks(serviceWeeks: number | null | undefined): number {
  return serviceWeeks && serviceWeeks > NEW_PLAN_MAX_WEEKS ? LEGACY_PLAN_MAX_WEEKS : NEW_PLAN_MAX_WEEKS;
}

/**
 * The draft as a plan v:2. A line of exercise whose name is in the library gets its id (so «Anotar series» opens it).
 * Empty meals are left out. A day with catalogue foods in grams gets its totals line in the note (L3-26, noteWithTotals). Throws `bad_plan:<field>` (parsePlanContent) when something is missing or too long, and
 * `bad_plan:weeks_max_<n>` when the weeks pass `maxWeeks` (12 for a new plan, maxPlanWeeks).
 */
export function draftToPlan(draft: PlanDraft, library: readonly LibraryExercise[], maxWeeks: number = NEW_PLAN_MAX_WEEKS): PlanContent {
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
    // L3-26: the day's approximate totals of the catalogue foods in grams go in the day note, like the templates', so
    // the phone shows them; whatever else Marcos wrote in the note is kept.
    const note = noteWithTotals(d.note ?? '', dayTotals(d)).trim();
    return { label: d.label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}), ...(note ? { note } : {}) };
  });
  const weeks = draft.weeks.trim() === '' ? undefined : Number(draft.weeks);
  if (weeks !== undefined && Number.isInteger(weeks) && weeks > maxWeeks && weeks <= LEGACY_PLAN_MAX_WEEKS) throw new Error(`bad_plan:weeks_max_${maxWeeks}`);
  const notes = draft.notes.trim();
  // 19-dic: macros only when the four are written; some but not all is a mistake the coach must fix before sending.
  const m = draft.macros;
  const filled = m ? (['kcal', 'protein', 'carbs', 'fat'] as const).filter((k) => m[k].trim() !== '') : [];
  if (filled.length !== 0 && filled.length !== 4) throw new Error('bad_plan:macros_incomplete');
  const macros = m && filled.length === 4
    ? { kcal: macroNumber(m.kcal), protein: macroNumber(m.protein), carbs: macroNumber(m.carbs), fat: macroNumber(m.fat) }
    : undefined;
  return parsePlanContentStrict({ v: 2, kind: 'full', title: draft.title, ...(notes ? { notes } : {}), ...(weeks !== undefined ? { weeks } : {}), ...(macros ? { macros } : {}), days });
}

/* ---------- new versions of a delivered plan (point 48) ---------- */

/** The longest change note: the same limit as the app (PLAN_LIMITS.changes). */
export const CHANGES_MAX = PLAN_LIMITS.changes;

const foodLine = (it: DietItem) => (it.amount ? `${it.food} — ${it.amount}` : it.food);
const exerciseLine = (e: RoutineExercise) =>
  e.sets === '-' && e.reps === '-' ? e.name : `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`;

/**
 * The plan as delivered, back into the editor's plain text, as the draft of version `version`. For a plan made in the
 * editor, draftToPlan(planToDraft(p)) gives p again. A meal with a name the editor does not have goes under «Cena»
 * with its name in front, so nothing Marcos wrote is lost.
 */
// The draft never carries the delivered plan's PDF reference: each version gets its own PDF when it is delivered (point 53).
export function planToDraft(plan: PlanContent, version: number): PlanDraft {
  const days: DayDraft[] = plan.days.slice(0, DRAFT_LIMITS.days).map((d, i) => {
    const day = emptyDay(i + 1);
    day.label = d.label;
    for (const meal of d.meals ?? []) {
      const known = (MEAL_NAMES as readonly string[]).includes(meal.name) ? (meal.name as MealName) : null;
      const lines = meal.items.map((it) => (known ? foodLine(it) : `${meal.name}: ${foodLine(it)}`));
      const slot: MealName = known ?? 'Cena';
      day.meals[slot] = [day.meals[slot], ...lines].filter(Boolean).join('\n').slice(0, DRAFT_LIMITS.text);
    }
    day.exercises = (d.exercises ?? []).map(exerciseLine).join('\n').slice(0, DRAFT_LIMITS.text);
    if (d.note) day.note = d.note.slice(0, DRAFT_LIMITS.text);
    return day;
  });
  return {
    title: plan.title.slice(0, DRAFT_LIMITS.title),
    notes: (plan.notes ?? '').slice(0, DRAFT_LIMITS.text),
    weeks: plan.v === 2 && plan.weeks ? String(plan.weeks) : '',
    ...(plan.v === 2 && plan.macrosDropped ? { macrosDropped: true } : {}),
    ...(plan.v === 2 && plan.macros ? { macros: { kcal: String(plan.macros.kcal), protein: String(plan.macros.protein), carbs: String(plan.macros.carbs), fat: String(plan.macros.fat) } } : {}),
    days: days.length ? days : [emptyDay(1)],
    version,
    changes: '',
  };
}

/* ---------- templates (point 50) ---------- */

/** The meal names of an English template, in the editor's slots. */
const MEAL_SLOT: Readonly<Record<string, MealName>> = { Breakfast: 'Desayuno', Lunch: 'Almuerzo', Snack: 'Merienda', Dinner: 'Cena' };

/**
 * A template (src/lib/planTemplates.ts) as a new draft for one purchase: the editor's text, with the day notes (the daily
 * totals) kept. English meal names go to their slots; an exercise's own note («Repite por cada lado») has no line of its own
 * in the editor, so it is added to the day's note. draftToPlan gives back the same days, foods, amounts and exercises.
 */
export function templateToDraft(plan: PlanContent): PlanDraft {
  const days = plan.days.map((d) => {
    const exNotes = (d.exercises ?? []).filter((e) => e.note).map((e) => `${e.name}: ${e.note}`);
    const note = [d.note, ...exNotes].filter(Boolean).join('\n');
    return {
      ...d,
      ...(d.meals ? { meals: d.meals.map((m) => ({ ...m, name: MEAL_SLOT[m.name] ?? m.name })) } : {}),
      ...(note ? { note } : {}),
    };
  });
  const { version: _version, changes: _changes, ...draft } = planToDraft({ ...plan, days } as PlanContent, 0);
  return draft;
}

/** The draft of a new version as the plan to deliver: the plan of draftToPlan with its version and change note. */
export function versionDraftToPlan(draft: PlanDraft, library: readonly LibraryExercise[], maxWeeks: number = NEW_PLAN_MAX_WEEKS): PlanContent {
  const version = draft.version;
  if (!Number.isInteger(version) || (version as number) < 2 || (version as number) > PLAN_LIMITS.versions) throw new Error('bad_plan:planVersion');
  const changes = (draft.changes ?? '').trim();
  if (!changes) throw new Error('bad_plan:changes_missing');
  const plan = draftToPlan(draft, library, maxWeeks);
  return parsePlanContentStrict({ ...plan, version, changes });
}

/** What is wrong with a plan, in Spanish for Marcos. Anything not recognized gets a general line. */
export function planProblem(e: unknown): string {
  const why = e instanceof Error ? e.message : '';
  if (!why.startsWith('bad_plan:')) return 'No se pudo preparar el plan. Revisa los textos.';
  const field = why.slice('bad_plan:'.length);
  if (field === 'title') return 'Ponle un título al plan.';
  if (field === 'weeks') return `Las semanas deben ser un número entero entre 1 y ${NEW_PLAN_MAX_WEEKS} (hasta ${LEGACY_PLAN_MAX_WEEKS} solo en los planes antiguos de ${LEGACY_PLAN_MAX_WEEKS} semanas), o déjalo vacío.`;
  const maxWeeks = /^weeks_max_(\d+)$/.exec(field);
  if (maxWeeks) return `Las semanas deben ser un número entero entre 1 y ${maxWeeks[1]}, o déjalo vacío: los planes nuevos son de 1, 2 o 3 meses.`;
  if (field === 'macros_incomplete') return 'Escribe los cuatro macros (calorías, proteína, carbohidratos y grasa) o déjalos todos vacíos.';
  if (field === 'macros') return 'Los macros no son válidos: calorías entre 800 y 8000, proteína hasta 500 g, carbohidratos hasta 1000 g y grasa hasta 400 g.';
  if (field === 'notes') return 'Las notas son demasiado largas (máximo 3000 caracteres).';
  if (field === 'days') return 'Añade al menos un día con comidas o ejercicios.';
  if (field === 'changes_missing') return 'Escribe en «Qué cambió» una nota corta para el cliente.';
  if (field === 'changes') return `La nota «Qué cambió» es demasiado larga (máximo ${PLAN_LIMITS.changes} caracteres).`;
  if (field === 'planVersion') return 'El número de versión no es válido. Descarta el borrador y pulsa «Nueva versión» otra vez.';
  const day = /^day(\d+)/.exec(field);
  const n = day ? Number(day[1]) + 1 : 0;
  if (field.endsWith('.empty')) return `Al día ${n} no le pusiste comidas ni ejercicios.`;
  if (field.endsWith('.label')) return `Ponle nombre al día ${n}.`;
  if (day) return `Revisa el día ${n}: hay una línea vacía o demasiado larga.`;
  return 'Revisa el plan: hay algún texto vacío o demasiado largo.';
}

/* ---------- drafts kept on this PC (audit point 49) ---------- */

/** What drafts.bin may hold: at most this many plans, days per plan and characters per field (as the editor allows). */
export const DRAFT_LIMITS = { plans: 200, days: 31, text: 3000, title: 80, label: 120, weeks: 4, macro: 8 } as const;

const SERVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** One draft as stored or sent by the window, cut to the editor's limits; null if it is not a draft at all. */
export function cleanDraft(raw: unknown): PlanDraft | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const d = raw as Record<string, unknown>;
  if (!Array.isArray(d.days)) return null;
  const days: DayDraft[] = d.days.slice(0, DRAFT_LIMITS.days).map((x, i) => {
    const day = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    const meals = (day.meals && typeof day.meals === 'object' ? day.meals : {}) as Record<string, unknown>;
    return {
      label: text(day.label, DRAFT_LIMITS.label) || `Día ${i + 1}`,
      meals: Object.fromEntries(MEAL_NAMES.map((m) => [m, text(meals[m], DRAFT_LIMITS.text)])) as Record<MealName, string>,
      exercises: text(day.exercises, DRAFT_LIMITS.text),
      ...(typeof day.note === 'string' && day.note ? { note: text(day.note, DRAFT_LIMITS.text) } : {}),
    };
  });
  const out: PlanDraft = { title: text(d.title, DRAFT_LIMITS.title), notes: text(d.notes, DRAFT_LIMITS.text), weeks: text(d.weeks, DRAFT_LIMITS.weeks), days: days.length ? days : [emptyDay(1)] };
  // The macros typed so far, even if only some of the four: kept as text (never turned into numbers here), so a partial
  // draft reopens partial instead of becoming zeros. draftToPlan is what refuses a plan with some but not all.
  if (d.macros && typeof d.macros === 'object' && !Array.isArray(d.macros)) {
    const m = d.macros as Record<string, unknown>;
    const macros: MacroDraft = { kcal: text(m.kcal, DRAFT_LIMITS.macro), protein: text(m.protein, DRAFT_LIMITS.macro), carbs: text(m.carbs, DRAFT_LIMITS.macro), fat: text(m.fat, DRAFT_LIMITS.macro) };
    if (Object.values(macros).some((v) => v.trim() !== '')) out.macros = macros;
  }
  if (d.macrosDropped === true) out.macrosDropped = true;
  // The draft of a new version (point 48) keeps its number and its note.
  if (Number.isInteger(d.version) && (d.version as number) >= 2 && (d.version as number) <= PLAN_LIMITS.versions) {
    out.version = d.version as number;
    out.changes = text(d.changes, PLAN_LIMITS.changes);
  }
  return out;
}

/** The drafts of drafts.bin, by purchase id: anything malformed is left out, never thrown. */
export function cleanDrafts(raw: unknown): Record<string, PlanDraft> {
  const out: Record<string, PlanDraft> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (Object.keys(out).length >= DRAFT_LIMITS.plans) break;
    const draft = SERVICE_ID.test(id) ? cleanDraft(value) : null;
    if (draft) out[id] = draft;
  }
  return out;
}

/** Whether a draft has anything typed in it (an untouched empty draft is not worth keeping). */
export function draftHasContent(d: PlanDraft): boolean {
  // The draft of a new version is a copy of the plan as delivered: worth keeping as it is.
  if (d.version !== undefined) return true;
  return [d.title, d.notes, d.weeks, ...(d.macros ? Object.values(d.macros) : []), ...d.days.flatMap((x) => [...MEAL_NAMES.map((m) => x.meals[m]), x.exercises, x.note ?? ''])].some((v) => v.trim() !== '');
}

/* ---------- delivery countdown: 2 business days from the form (audit points 55/56) ---------- */

/**
 * `className` is the one class list the window puts on the line, in the list of «Planes por hacer» and inside the
 * plan alike. Its colour rules (style.css) use two classes so the list row's `.msg small { color: muted }` cannot
 * override them (QA encargo 42: the list showed the countdown without colour).
 */
export type TodoCountdown = { text: string; level: DeliveryLevel; deadlineMs: number; className: string };

const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/**
 * When a plan's 2 business days started: `dueFrom` from the server (the form's arrival, or the payment of a renewal that
 * reuses the earlier form), else the form's arrival (an older server); null while there is no form to work from.
 */
export function dueStart(s: { intakeAt?: number | null; dueFrom?: number | null }): number | null {
  if (typeof s.dueFrom === 'number') return s.dueFrom;
  return typeof s.intakeAt === 'number' ? s.intakeAt : null;
}

/** «Entregar a más tardar el mar 15/12 · faltan 30 h» for a plan in «Por preparar» (a renewal too); null without a form. */
export function todoCountdown(s: { state: string; intakeAt?: number | null; dueFrom?: number | null; test?: boolean }, now: number): TodoCountdown | null {
  const from = dueStart(s);
  // A test purchase is never due nor late: it is not a real job.
  if (s.test || s.state !== 'in_review' || from === null) return null;
  const c = deliveryCountdown(from, now);
  const [, m, d] = c.date.split('-');
  const day = DAY_NAMES[new Date(`${c.date}T12:00:00Z`).getUTCDay()];
  const left = c.level === 'late' ? `atrasado ${-c.hoursLeft} h` : c.hoursLeft < 1 ? 'vence en menos de 1 h' : `faltan ${c.hoursLeft} h`;
  return { text: `Entregar a más tardar el ${day} ${d}/${m} (18:00) · ${left}`, level: c.level, deadlineMs: c.deadlineMs, className: `due due-${c.level}` };
}

/** «Por preparar» with the most urgent first (oldest deadline); the other groups keep the server's order. */
export function byUrgency<T extends { state: string; intakeAt?: number | null; dueFrom?: number | null; createdAt: number }>(list: readonly T[]): T[] {
  const due = (s: T) => dueStart(s) ?? s.createdAt;
  return [...list].sort((a, b) => due(a) - due(b));
}

/* ---------- the adjustment every 28 days (L3-05) ---------- */

/** What the Central needs of a plan for its adjustments: the server's schedule (an older server leaves it out). */
export type AdjustmentSource = {
  state: string;
  weeks: number | null;
  startDate: string | null;
  adjustmentDays?: number[] | null;
  nextAdjustment?: NextAdjustment | null;
};

export type AdjustmentStep = { day: number; status: 'past' | 'today' | 'next' | 'later' };

export type AdjustmentView = {
  /** Each adjustment day of the plan (28, 56) and where the plan is with it. */
  steps: AdjustmentStep[];
  /** «Próximo ajuste: día 28, el lun 4 ene 2027 (en 12 días)», «Hoy toca el ajuste del día 28»…; null when none is left. */
  next: string | null;
  /** The delivered versions, newest first: the adjustments actually made («Versión 2 entregada el …»). */
  done: { version: string; at: number }[];
};

const DAY_MS = 86_400_000;
const utcDay = (key: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

/** «lun 4 ene 2027» for a YYYY-MM-DD date. */
export function adjustmentDateText(key: string): string {
  const ms = utcDay(key);
  return ms === null ? key : new Date(ms).toLocaleDateString('es-DO', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * The adjustment every 28 days of one plan, as the server computes it (src/lib/planAdjustments.ts, the same rule as «Mi plan»):
 * the schedule, the next one with its date (none while paused: the date moves with the pause) and the versions delivered so
 * far (the server's history, `plan_version` entries). `today` is the PC's date (YYYY-MM-DD). With an older server that does
 * not send the schedule, it is worked out from the weeks, and the next one is not shown (only the server knows the pauses).
 */
export function adjustmentView(s: AdjustmentSource, history: readonly AuditEntryView[] | null, today: string): AdjustmentView {
  const days = Array.isArray(s.adjustmentDays) ? s.adjustmentDays.filter((d) => Number.isInteger(d) && d > 0) : adjustmentDays((s.weeks ?? 0) * 7);
  const next = s.nextAdjustment ?? null;
  const known = s.nextAdjustment !== undefined;
  const running = s.state === 'active' || s.state === 'paused';
  const isToday = next !== null && next.date !== null && next.date === today;
  const steps: AdjustmentStep[] = days.map((day) => {
    if (next) return { day, status: day < next.day ? 'past' : day === next.day ? (isToday ? 'today' : 'next') : 'later' };
    // Started, the server says none is left: all are behind. Not started (delivered), or an older server: all ahead.
    return { day, status: running && known && s.startDate ? 'past' : 'later' };
  });
  let text: string | null = null;
  if (next) {
    if (next.date === null) text = `Próximo ajuste: día ${next.day}. El plan está en pausa: la fecha se corre al reanudarlo.`;
    else if (isToday) text = `Hoy toca el ajuste del día ${next.day}.`;
    else {
      const a = utcDay(next.date);
      const b = utcDay(today);
      const left = a !== null && b !== null ? Math.round((a - b) / DAY_MS) : null;
      text = `Próximo ajuste: día ${next.day}, el ${adjustmentDateText(next.date)}${left !== null && left > 0 ? ` (${left === 1 ? 'mañana' : `en ${left} días`})` : ''}.`;
    }
  } else if (days.length && s.state === 'delivered') text = `Primer ajuste: día ${days[0]}, contando desde el día 1 que el cliente elija en «Mi plan».`;
  const done = (history ?? []).filter((e) => e.action === 'plan_version').map((e) => ({ version: e.to ?? '?', at: e.at }));
  return { steps, next: text, done };
}

/** The short line of a plan's row in the list: «próximo ajuste: lun 4 ene 2027», «hoy toca el ajuste», or null. */
export function adjustmentRowNote(s: AdjustmentSource, today: string): string | null {
  const next = s.nextAdjustment;
  if (!next) return null;
  if (next.date === null) return `próximo ajuste: día ${next.day} (en pausa)`;
  if (next.date === today) return `hoy toca el ajuste del día ${next.day}`;
  return `próximo ajuste: ${adjustmentDateText(next.date)}`;
}

/** How a plan with no adjustment reads (4 weeks or less): the rhythm, so it is not taken for missing data. */
export const NO_ADJUSTMENT_TEXT = `Este plan no tiene ajuste: dura ${ADJUSTMENT_EVERY_DAYS} días o menos. El ajuste es cada ${ADJUSTMENT_EVERY_DAYS} días desde el día 1, nunca el último día.`;

/* ---------- the plan PDF's language (audit point 53) ---------- */

/**
 * The language the client filled the form in, from the exact question texts the form carries (src/lib/intakeForm.ts):
 * the language whose questionnaire matches more of them, or null when neither does (another questionnaire) or it is a tie.
 * Used when the server does not know the phone's language (no push registration).
 */
export function intakeLocale(items: readonly { pregunta: string }[], catalogs: Readonly<Record<'es' | 'en', readonly { pregunta: string }[]>>): 'es' | 'en' | null {
  const hits = (lang: 'es' | 'en') => {
    const known = new Set(catalogs[lang].map((q) => q.pregunta.trim()));
    return items.filter((it) => known.has(it.pregunta.trim())).length;
  };
  const es = hits('es');
  const en = hits('en');
  return es === en ? null : es > en ? 'es' : 'en';
}

/**
 * The purchases whose health form a service may use: itself, then the plans it renews (same client), from the services
 * list. A renewal reuses the earlier form (migration 0023); the chain is cut at a loop or another client's service.
 */
export function renewalChain(services: readonly { id: string; client: string; renewalOf?: string | null }[], serviceId: string): string[] {
  const byId = new Map(services.map((s) => [s.id, s]));
  const start = byId.get(serviceId);
  const out = [serviceId];
  let next = start?.renewalOf ?? null;
  while (next && !out.includes(next) && out.length < 24) {
    const prev = byId.get(next);
    if (!prev || prev.client !== start?.client) break;
    out.push(next);
    next = prev.renewalOf ?? null;
  }
  return out;
}

/* ---------- exercises without video (decision of 8 Dec 2026, L2-24) ---------- */

/** Why a plan line will show no video on the client's phone. */
export type VideoWarningReason = 'unknown' | 'no_video' | 'held';
export type VideoWarning = { day: number; dayLabel: string; name: string; reason: VideoWarningReason; suggestions: string[] };

/** What the app shows (src/lib/exerciseVideoIndex.ts, pinned to the app's video registries by a test). */
export const VIDEO_INDEX: { withVideo: ReadonlySet<string>; held: ReadonlySet<string> } = {
  withVideo: new Set(EXERCISE_IDS_WITH_VIDEO),
  held: new Set(EXERCISE_IDS_VIDEO_HELD),
};

const words = (s: string) => fold(s).replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter((w) => w.length > 1);

/** Edit distance, for the typos («Sentadila»): small strings only (exercise names). */
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length]!;
}

/** How alike two names are, 0 to 1: shared words (a word with one typo counts) and the whole name's edit distance. */
export function nameSimilarity(a: string, b: string): number {
  const wa = words(a);
  const wb = words(b);
  if (!wa.length || !wb.length) return 0;
  const near = (x: string, y: string) => x === y || (x.length > 3 && y.length > 3 && distance(x, y) <= 1) || (x.length > 4 && (y.startsWith(x) || x.startsWith(y)));
  const shared = wa.filter((x) => wb.some((y) => near(x, y))).length;
  const byWords = (2 * shared) / (wa.length + wb.length);
  const fa = fold(a);
  const fb = fold(b);
  const byChars = 1 - distance(fa, fb) / Math.max(fa.length, fb.length);
  return Math.max(byWords, byChars);
}

/** Up to `max` library names like `name`, those with a video first, best match first; never `name` itself. */
export function similarNames(name: string, library: readonly LibraryExercise[], index = VIDEO_INDEX, max = 3): string[] {
  const seen = new Set<string>([fold(name)]);
  return library
    .map((e) => ({ e, score: nameSimilarity(name, e.name) + (index.withVideo.has(e.id) ? 0.05 : 0) }))
    .filter((x) => x.score >= 0.5)
    .sort((x, y) => y.score - x.score || x.e.name.localeCompare(y.e.name, 'es'))
    .filter((x) => {
      const key = fold(x.e.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max)
    .map((x) => x.e.name);
}

/**
 * Every exercise line of the draft that will show no video on the phone: a name the library does not know (the client
 * sees just the text; often a typo), a known exercise without video, or one whose video is held back under review. With
 * similar library names, those with a video first. Pure: the editor draws them as text (not only a colour).
 */
export function exerciseVideoWarnings(draft: PlanDraft, library: readonly LibraryExercise[], index = VIDEO_INDEX): VideoWarning[] {
  const byName = new Map(library.map((e) => [fold(e.name), e.id]));
  const withVideo = library.filter((e) => index.withVideo.has(e.id));
  const out: VideoWarning[] = [];
  draft.days.forEach((d, i) => {
    for (const line of d.exercises.split(/\r?\n/)) {
      const ex = parseExerciseLine(line);
      if (!ex) continue;
      const id = byName.get(fold(ex.name));
      if (id && index.withVideo.has(id)) continue;
      const reason: VideoWarningReason = !id ? 'unknown' : index.held.has(id) ? 'held' : 'no_video';
      out.push({ day: i + 1, dayLabel: d.label, name: ex.name, reason, suggestions: similarNames(ex.name, reason === 'unknown' ? library : withVideo, index) });
    }
  });
  return out;
}

/** One warning as the editor writes it, in Spanish for Marcos. */
export function videoWarningText(w: VideoWarning): string {
  const where = `Día ${w.day}${w.dayLabel.trim() ? ` (${w.dayLabel.trim()})` : ''} · «${w.name}»`;
  const why =
    w.reason === 'unknown'
      ? 'sin video: revisa el nombre (no está en la biblioteca de la app)'
      : w.reason === 'held'
        ? 'sin video: su video está en revisión y la app no lo muestra'
        : 'sin video: este ejercicio no tiene video en la app';
  const hint = w.suggestions.length ? ` ¿Quisiste decir ${w.suggestions.map((n) => `«${n}»`).join(', ')}?` : '';
  return `${where}: ${why}.${hint}`;
}

/** «formulario de hace más de 6 meses: se pidió uno nuevo» (owner, DM-03): the Central's note on such a renewal. */
export const FORM_TOO_OLD_NOTE = 'formulario de hace más de 6 meses: se pidió uno nuevo';

/**
 * The words after a plan's name in «Mis clientes» about its renewal and its form: « · renovación (usa el formulario
 * anterior)» while it reuses the earlier form, « · renovación · formulario de hace más de 6 meses: se pidió uno nuevo»
 * when that form was too old (DM-03), « · renovación» otherwise; nothing for a plan that renews none.
 */
export function renewalNote(s: { renewalOf?: string | null; reusesForm?: boolean; hasIntake: boolean; intakeAt?: number | null; formTooOld?: boolean }): string {
  if (!s.renewalOf) return '';
  if (s.formTooOld) return ` · renovación · ${FORM_TOO_OLD_NOTE}`;
  return (s.reusesForm ?? (s.hasIntake && s.intakeAt == null)) ? ' · renovación (usa el formulario anterior)' : ' · renovación';
}

/* ---------- «Duplicar día» and «Copiar semana» (decision of 8 Dec 2026, L3-27) ---------- */

/** Days in a week of the editor: «Copiar semana» copies blocks of 7 days (days 1–7, 8–14…). */
export const WEEK_DAYS = 7;

const copyDay = (d: DayDraft): DayDraft => ({ label: d.label, meals: { ...d.meals }, exercises: d.exercises, ...(d.note !== undefined ? { note: d.note } : {}) });

/**
 * The label of a copied day: «Día 3» takes its new number, «Semana 1 · Lunes» moves `weekShift` weeks on
 * («Semana 2 · Lunes»); any other label gets « (copia)», so the client never sees two days with the same name by mistake.
 */
export function copiedLabel(label: string, newIndex: number, weekShift: number): string {
  const day = /^Día \d+$/i.exec(label.trim());
  if (day) return `Día ${newIndex + 1}`;
  if (weekShift > 0 && /\bSemana \d+\b/i.test(label)) return label.replace(/\b(Semana) (\d+)\b/i, (_m, w: string, n: string) => `${w} ${Number(n) + weekShift}`).slice(0, DRAFT_LIMITS.label);
  return `${label.trim()} (copia)`.slice(0, DRAFT_LIMITS.label);
}

export type CopyResult = { ok: true; draft: PlanDraft; added: number } | { ok: false; why: string };

/** «Duplicar día»: a copy of day `index` right after it (meals, routine and note). The draft passed in is not changed. */
export function duplicateDay(draft: PlanDraft, index: number): CopyResult {
  const day = draft.days[index];
  if (!day) return { ok: false, why: 'Ese día no existe.' };
  if (draft.days.length >= DRAFT_LIMITS.days) return { ok: false, why: `Un plan tiene como máximo ${DRAFT_LIMITS.days} días: no cabe otro.` };
  const copy = copyDay(day);
  copy.label = copiedLabel(day.label, index + 1, 0);
  const days = [...draft.days.slice(0, index + 1), copy, ...draft.days.slice(index + 1)];
  // Days named «Día N» after the copy move one place: renumbered so they still match their position.
  const renumbered = days.map((d, i) => (i > index + 1 && /^Día \d+$/i.test(d.label.trim()) ? { ...d, label: `Día ${i + 1}` } : d));
  return { ok: true, draft: { ...draft, days: renumbered }, added: 1 };
}

/** How many weeks of 7 days the draft has (the last one may be shorter). */
export function draftWeeks(draft: PlanDraft): number {
  return Math.ceil(draft.days.length / WEEK_DAYS);
}

/**
 * «Copiar semana»: the days of week `week` (0 = days 1–7) copied at the end of the plan. Refused, with the reason,
 * when the copy does not fit in DRAFT_LIMITS.days (never half a week). The draft passed in is not changed.
 */
export function copyWeek(draft: PlanDraft, week: number): CopyResult {
  const from = draft.days.slice(week * WEEK_DAYS, week * WEEK_DAYS + WEEK_DAYS);
  if (!Number.isInteger(week) || week < 0 || from.length === 0) return { ok: false, why: 'Esa semana no existe.' };
  if (draft.days.length + from.length > DRAFT_LIMITS.days) {
    return { ok: false, why: `No cabe: el plan tiene ${draft.days.length} días y la semana ${week + 1} tiene ${from.length}; el máximo es ${DRAFT_LIMITS.days}.` };
  }
  const shift = draftWeeks(draft) - week;
  const copies = from.map((d, i) => ({ ...copyDay(d), label: copiedLabel(d.label, draft.days.length + i, shift) }));
  return { ok: true, draft: { ...draft, days: [...draft.days, ...copies] }, added: copies.length };
}

/* ---------- foods and exercises from a list, with the day's totals (decision of 8 Dec 2026, L3-26) ---------- */

/**
 * A food of the app's own catalogue (src/data/foods-latam.ts): what the editor's list offers. A plan line is
 * «<catalogue name> — <grams> g», the templates' convention (point 50): the phone shows it as written and the Central can
 * add up the day. PlanContent has no food id, so the exact catalogue name (unique in each language) is what identifies it.
 */
export type CatalogFood = { id: string; es: string; en: string; per100g: { kcal: number; protein: number; carbs: number; fat: number } };

export const FOOD_CATALOG: readonly CatalogFood[] = LOCAL_FOODS.map((f) => ({
  id: f.id,
  es: f.name.es,
  en: f.name.en,
  per100g: { kcal: f.per100g.kcal, protein: f.per100g.protein, carbs: f.per100g.carbs, fat: f.per100g.fat },
}));

/** The catalogue by name in either language (accents, case and spaces do not matter), with the language it matched. */
function foodIndex(foods: readonly CatalogFood[]): Map<string, { food: CatalogFood; locale: 'es' | 'en' }> {
  const out = new Map<string, { food: CatalogFood; locale: 'es' | 'en' }>();
  for (const f of foods) {
    out.set(fold(f.en), { food: f, locale: 'en' });
    out.set(fold(f.es), { food: f, locale: 'es' });
  }
  return out;
}
let defaultIndex: Map<string, { food: CatalogFood; locale: 'es' | 'en' }> | null = null;
const indexFor = (foods: readonly CatalogFood[]) => (foods === FOOD_CATALOG ? (defaultIndex ??= foodIndex(FOOD_CATALOG)) : foodIndex(foods));

/** «150 g», «150g», «82,5 g» → grams; anything else (a cup, a slice, nothing) → null. */
export function gramsOf(amount: string): number | null {
  const m = /^(\d{1,4}(?:[.,]\d{1,2})?)\s*g$/i.exec(amount.trim());
  if (!m) return null;
  const g = Number(m[1]!.replace(',', '.'));
  return g > 0 && g <= 5000 ? g : null;
}

/** One food line as the list writes it: «Mangú — 150 g» (or the English name). */
export function catalogFoodLine(food: CatalogFood, grams: number, locale: 'es' | 'en'): string {
  return `${locale === 'en' ? food.en : food.es} — ${Math.round(grams)} g`;
}

/** One exercise line as the list writes it: «Sentadilla 3x12 descanso 60 s»; the same text parseExerciseLine reads. */
export function libraryExerciseLine(name: string, sets: number, reps: string, rest: string): string {
  const r = rest.trim();
  return `${name.trim()} ${Math.max(1, Math.min(99, Math.round(sets)))}x${reps.trim() || '10'}${r ? ` descanso ${r}` : ''}`;
}

/** A line added under what a text box already has (free text above it is kept as it is). */
export function appendLine(text: string, line: string): string {
  const kept = text.replace(/\s+$/, '');
  return kept ? `${kept}\n${line}` : line;
}

export type SkippedLine = { meal: MealName; line: string; why: 'unknown' | 'no_grams' };
export type DayTotals = { kcal: number; protein: number; carbs: number; fat: number; counted: number; skipped: SkippedLine[]; locale: 'es' | 'en' };

/**
 * The approximate totals of one day: every food line whose name is in the catalogue and whose amount is in grams. The
 * other lines (free text, «1 taza») are listed as left out, never guessed. `locale`: the language most of the counted
 * names are in (Spanish on a tie), the language the totals line is written in.
 */
export function dayTotals(day: Pick<DayDraft, 'meals'>, foods: readonly CatalogFood[] = FOOD_CATALOG): DayTotals {
  const index = indexFor(foods);
  const t: DayTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0, counted: 0, skipped: [], locale: 'es' };
  let en = 0;
  let es = 0;
  for (const meal of MEAL_NAMES) {
    for (const item of parseFoodLines(day.meals[meal] ?? '')) {
      const hit = index.get(fold(item.food));
      const grams = gramsOf(item.amount);
      const line = item.amount ? `${item.food} — ${item.amount}` : item.food;
      if (!hit) {
        t.skipped.push({ meal, line, why: 'unknown' });
        continue;
      }
      if (grams === null) {
        t.skipped.push({ meal, line, why: 'no_grams' });
        continue;
      }
      for (const k of ['kcal', 'protein', 'carbs', 'fat'] as const) t[k] += (hit.food.per100g[k] * grams) / 100;
      t.counted++;
      if (hit.locale === 'en' && fold(hit.food.en) !== fold(hit.food.es)) en++;
      else es++;
    }
  }
  t.locale = en > es ? 'en' : 'es';
  return t;
}

const oneDecimal = (n: number, locale: 'es' | 'en') => {
  const r = Math.round(n * 10) / 10;
  const text = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return locale === 'es' ? text.replace('.', ',') : text;
};

/** «Totales diarios aproximados: 1774 kcal · Proteína 136,6 g · Carbohidratos 205,5 g · Grasa 47,9 g.» (the templates' line). */
export function totalsLine(t: Pick<DayTotals, 'kcal' | 'protein' | 'carbs' | 'fat'>, locale: 'es' | 'en'): string {
  return locale === 'en'
    ? `Estimated daily totals: ${Math.round(t.kcal)} kcal · Protein ${oneDecimal(t.protein, 'en')} g · Carbs ${oneDecimal(t.carbs, 'en')} g · Fat ${oneDecimal(t.fat, 'en')} g.`
    : `Totales diarios aproximados: ${Math.round(t.kcal)} kcal · Proteína ${oneDecimal(t.protein, 'es')} g · Carbohidratos ${oneDecimal(t.carbs, 'es')} g · Grasa ${oneDecimal(t.fat, 'es')} g.`;
}

const TOTALS_LINE = /^(?:Totales diarios aproximados|Estimated daily totals):[^\n]*$/m;

/** The numbers of a totals line, or null when it is not one. */
function parseTotalsLine(line: string): { kcal: number; protein: number; carbs: number; fat: number } | null {
  const n = (re: RegExp) => {
    const m = re.exec(line);
    return m ? Number(m[1]!.replace(',', '.')) : Number.NaN;
  };
  const out = { kcal: n(/(\d+) kcal/), protein: n(/(?:Proteína|Protein) ([\d.,]+) g/), carbs: n(/(?:Carbohidratos|Carbs) ([\d.,]+) g/), fat: n(/(?:Grasa|Fat) ([\d.,]+) g/) };
  return Object.values(out).every(Number.isFinite) ? out : null;
}

/**
 * The day note with the totals line of `t`: the line already there is replaced (or kept, if its numbers are the same
 * within rounding: a template's line stays word for word), else the line goes first. The rest of the note, Marcos's own
 * text, is never touched. A day without any counted food keeps its note as it is. A day where some food lines are not
 * summed (not in the list, or not in grams) gets no totals line, and loses one it had: a partial sum must never reach
 * the client as the day's total.
 */
export function noteWithTotals(note: string, t: DayTotals): string {
  if (t.counted === 0) return note;
  if (t.skipped.length > 0) return note.replace(TOTALS_LINE, '').replace(/^\s*\n/, '').trim();
  const current = TOTALS_LINE.exec(note);
  if (current) {
    const shown = parseTotalsLine(current[0]);
    const same = shown && Math.abs(shown.kcal - t.kcal) <= 1 && (['protein', 'carbs', 'fat'] as const).every((k) => Math.abs(shown[k] - t[k]) <= 0.15);
    const locale: 'es' | 'en' = current[0].startsWith('Estimated') ? 'en' : 'es';
    return same ? note : note.replace(TOTALS_LINE, totalsLine(t, locale));
  }
  const line = totalsLine(t, t.locale);
  return note.trim() ? `${line}\n${note.trim()}` : line;
}

/** What the editor writes under a day: the totals and which lines are not in them (and why). */
export function dayTotalsText(t: DayTotals): string {
  const sum = t.counted ? `Totales orientativos del día: ${Math.round(t.kcal)} kcal · proteína ${oneDecimal(t.protein, 'es')} g · carbohidratos ${oneDecimal(t.carbs, 'es')} g · grasa ${oneDecimal(t.fat, 'es')} g (${t.counted} ${t.counted === 1 ? 'alimento' : 'alimentos'} de la lista).` : 'Sin totales: ningún alimento de la lista en gramos.';
  if (!t.skipped.length) return t.counted ? `${sum} Van en la nota del día del plan.` : sum;
  const why = t.skipped.slice(0, 4).map((s) => `«${s.line}» (${s.why === 'unknown' ? 'no está en la lista' : 'no está en gramos'})`);
  const more = t.skipped.length > 4 ? ` y ${t.skipped.length - 4} más` : '';
  const partial = t.counted ? ' Por eso estos totales están incompletos y no van al plan del cliente.' : '';
  return `${sum} No se suman: ${why.join(', ')}${more}.${partial}`;
}

/** The video state of a library exercise, for the list: what the phone will show (L2-24). */
export function exerciseVideoLabel(id: string, index = VIDEO_INDEX): string {
  return index.withVideo.has(id) ? 'con video' : index.held.has(id) ? 'video en revisión' : 'sin video';
}
