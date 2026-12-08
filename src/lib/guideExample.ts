import { LOCAL_FOODS } from '../data/foods-latam';
import type { NewEntry } from '../db/repo';
import { addDays, daysBetween } from './dates';
import { microsForGrams, nutrientsForGrams, sumTotals } from './nutrition';
import type { GuideGoal } from './plans';
import type { GuideTemplate, TemplateCatalog } from './guideTemplate';
import { EXAMPLE_TIPS, type DayTip } from './guideTips';
import type { Locale, LocalizedText, MacroTotals, MealType } from './types';

/*
 * The EXAMPLE 28-day guide of phase A (proposal v2, section 2): fictitious content to try the day view,
 * «Lo comí» and the exercise cards. It is not a validated template: the real ones come from Marcos and
 * replace this file. Foods are built-in foods (their values come from the app's base); the exercises
 * have text only, with room for an animation once there is a licence (section 3).
 */

/** The challenge lasts 28 days (owner, 7 Dec 2026; it was 21). Same as TEMPLATE_DAYS (guideTemplate.ts). */
export const GUIDE_DAYS = 28;
/** Version of the example content, kept with the service like a real template version. */
export const EXAMPLE_TEMPLATE = 'ejemplo-1';

export type GuideItem = { food: string; grams: number };
export type GuideMeal = { meal: MealType; items: GuideItem[] };

/** Meals in the order of the day (the afternoon snack before dinner). */
const DAY_TYPES: GuideMeal[][] = [
  [
    { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevo-hervido', grams: 100 }, { food: 'fr-fresas', grams: 100 }] },
    { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-integral', grams: 120 }, { food: 'b-brocoli', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
    { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
    { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-batata-hervida', grams: 120 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
  ],
  [
    { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
    { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'b-papa-hervida', grams: 150 }, { food: 'b-vainitas', grams: 100 }] },
    { meal: 'snack', items: [{ food: 'b-almendras', grams: 20 }, { food: 'fr-manzana', grams: 150 }] },
    { meal: 'dinner', items: [{ food: 'b-salmon', grams: 120 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'b-zanahoria', grams: 80 }, { food: 'b-pepino', grams: 80 }] },
  ],
  [
    { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-granola', grams: 30 }, { food: 'fr-fresas', grams: 100 }] },
    { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 120 }, { food: 'b-pasta', grams: 120 }, { food: 'b-tomate', grams: 100 }, { food: 'b-brocoli', grams: 80 }] },
    { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'fr-guineo-maduro', grams: 100 }] },
    { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-lentejas', grams: 150 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
  ],
];

/** «Aumento» eats more of the same, plus a small extra at the snack. */
const BULK_FACTOR = 1.3;
const BULK_EXTRA: GuideItem[] = [
  { food: 'b-pan-integral', grams: 30 },
  { food: 'b-mantequilla-mani', grams: 16 },
];

const round5 = (g: number) => Math.max(5, Math.round(g / 5) * 5);

/*
 * Week 4 (days 22 to 28), written out day by day since the challenge lasts 28 days (owner, 7 Dec 2026): a progression,
 * not a copy of week 1. Food: the same kind of plates (catalogue foods in grams, with Dominican staples such as
 * habichuelas, plátano, yuca, auyama, batata and lechosa) and, for «Secado», about the same energy as week 3 (each day
 * inside week 3's range, the week's average within 5 % of week 3's; a test checks it), so the change this week is in
 * the training, not in eating less. «Aumento» is derived as in weeks 1 to 3 (× BULK_FACTOR and the snack extra) plus
 * one small step up, a ripe banana at breakfast (WEEK4_BULK_EXTRA, a few percent more energy than week 3): weeks 1 to 3
 * stay level and a small, gradual increase is the usual next step. Training: the same exercises (the challenge's own,
 * with their videos) with a little more volume or density: one more set on the main moves, a few more repetitions,
 * longer planks and a 30-minute walk on the rest day instead of 25 (WEEK4_ROUTINES).
 */
const WEEK4_MEALS: GuideMeal[][] = [
  // Day 22
  [
    { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-clara-huevo', grams: 100 }, { food: 'b-huevo-hervido', grams: 50 }, { food: 'fr-lechosa', grams: 150 }] },
    { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'do-habichuelas-rojas', grams: 100 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
    { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-fresas', grams: 100 }] },
    { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-platano-verde-hervido', grams: 100 }, { food: 'b-brocoli', grams: 100 }] },
  ],
  // Day 23
  [
    { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
    { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'do-yuca-hervida', grams: 120 }, { food: 'b-vainitas', grams: 100 }, { food: 'b-zanahoria', grams: 60 }] },
    { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
    { meal: 'dinner', items: [{ food: 'b-salmon', grams: 110 }, { food: 'b-arroz-integral', grams: 100 }, { food: 'b-pepino', grams: 80 }, { food: 'b-tomate', grams: 80 }] },
  ],
  // Day 24
  [
    { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-avena-cruda', grams: 30 }, { food: 'fr-guineo-maduro', grams: 80 }] },
    { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 130 }, { food: 'b-pasta', grams: 100 }, { food: 'b-brocoli', grams: 100 }, { food: 'b-tomate', grams: 80 }] },
    { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'b-almendras', grams: 15 }] },
    { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-lentejas', grams: 150 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
  ],
  // Day 25
  [
    { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevo-hervido', grams: 100 }, { food: 'fr-mango', grams: 100 }] },
    { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'do-batata-hervida', grams: 150 }, { food: 'b-auyama', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
    { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-pina', grams: 120 }] },
    { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'b-arroz-integral', grams: 100 }, { food: 'b-repollo', grams: 80 }, { food: 'b-zanahoria', grams: 60 }] },
  ],
  // Day 26
  [
    { meal: 'breakfast', items: [{ food: 'b-pan-integral', grams: 60 }, { food: 'b-clara-huevo', grams: 120 }, { food: 'b-queso-blanco', grams: 30 }, { food: 'fr-lechosa', grams: 150 }] },
    { meal: 'lunch', items: [{ food: 'b-res-magra', grams: 120 }, { food: 'b-arroz-blanco-hervido', grams: 100 }, { food: 'do-habichuelas-negras', grams: 100 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
    { meal: 'snack', items: [{ food: 'b-almendras', grams: 10 }, { food: 'fr-manzana', grams: 150 }] },
    { meal: 'dinner', items: [{ food: 'b-salmon', grams: 110 }, { food: 'b-papa-hervida', grams: 120 }, { food: 'b-vainitas', grams: 100 }] },
  ],
  // Day 27
  [
    { meal: 'breakfast', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'b-granola', grams: 30 }, { food: 'fr-fresas', grams: 100 }] },
    { meal: 'lunch', items: [{ food: 'b-pavo-pechuga', grams: 130 }, { food: 'do-platano-maduro-hervido', grams: 130 }, { food: 'b-brocoli', grams: 100 }, { food: 'b-tomate', grams: 80 }, { food: 'fr-aguacate', grams: 30 }] },
    { meal: 'snack', items: [{ food: 'b-leche-descremada', grams: 250 }, { food: 'fr-guineo-maduro', grams: 100 }] },
    { meal: 'dinner', items: [{ food: 'b-atun-agua', grams: 100 }, { food: 'b-arroz-integral', grams: 130 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-pepino', grams: 80 }] },
  ],
  // Day 28 (active rest)
  [
    { meal: 'breakfast', items: [{ food: 'b-avena-cruda', grams: 40 }, { food: 'b-huevos-revueltos', grams: 100 }, { food: 'fr-pina', grams: 120 }] },
    { meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 130 }, { food: 'b-arroz-integral', grams: 120 }, { food: 'b-brocoli', grams: 100 }, { food: 'fr-aguacate', grams: 40 }] },
    { meal: 'snack', items: [{ food: 'b-yogur-griego', grams: 170 }, { food: 'fr-manzana', grams: 150 }] },
    { meal: 'dinner', items: [{ food: 'b-tilapia', grams: 150 }, { food: 'do-batata-hervida', grams: 120 }, { food: 'b-lechuga', grams: 50 }, { food: 'b-tomate', grams: 80 }] },
  ],
];

/** First day of week 4, written out above. */
export const WEEK4_FIRST_DAY = 22;
/** «Aumento»'s small step up in week 4: added to breakfast. */
const WEEK4_BULK_EXTRA: GuideItem[] = [{ food: 'fr-guineo-maduro', grams: 80 }];

/** The same food twice in a meal becomes one item with the grams added (a meal lists each food once). */
function mergeSameFood(items: GuideItem[]): GuideItem[] {
  const out: GuideItem[] = [];
  for (const i of items) {
    const same = out.find((o) => o.food === i.food);
    if (same) same.grams += i.grams;
    else out.push({ ...i });
  }
  return out;
}

const toBulk = (meals: GuideMeal[], extraBreakfast: GuideItem[] = []): GuideMeal[] =>
  meals.map((m) => ({
    meal: m.meal,
    items: mergeSameFood([
      ...m.items.map((i) => ({ food: i.food, grams: round5(i.grams * BULK_FACTOR) })),
      ...(m.meal === 'snack' ? BULK_EXTRA : []),
      ...(m.meal === 'breakfast' ? extraBreakfast : []),
    ]),
  }));

function mealsFor(goal: GuideGoal, day: number): GuideMeal[] {
  if (day >= WEEK4_FIRST_DAY) {
    const base = WEEK4_MEALS[day - WEEK4_FIRST_DAY]!;
    return goal === 'cut' ? base : toBulk(base, WEEK4_BULK_EXTRA);
  }
  const base = DAY_TYPES[(day - 1) % DAY_TYPES.length]!;
  return goal === 'cut' ? base : toBulk(base);
}

/* ---------- exercises ---------- */

/**
 * `library`: the same exercise in the exercise library (src/lib/exerciseLibrary.ts), for its drawings,
 * muscles and steps. `easierLibrary`: the easier version the card can show on request (its own
 * exercise, named explicitly).
 */
export type Exercise = { id: string; name: LocalizedText; how: LocalizedText; library: string; easierLibrary?: string };

export const EXERCISES: Exercise[] = [
  {
    id: 'squat',
    library: 'bodyweight-squat',
    name: { es: 'Sentadilla', en: 'Squat' },
    how: {
      es: 'Pies al ancho de los hombros. Baja como si te sentaras en una silla, con el pecho arriba y las rodillas hacia donde apuntan los pies. Sube empujando con los talones.',
      en: 'Feet shoulder-width apart. Lower as if sitting on a chair, chest up and knees in line with your toes. Push through your heels to stand.',
    },
  },
  {
    id: 'glute_bridge',
    library: 'glute-bridge',
    name: { es: 'Puente de glúteos', en: 'Glute bridge' },
    how: {
      es: 'Boca arriba, rodillas dobladas y pies en el suelo. Sube la cadera apretando los glúteos hasta formar una línea de los hombros a las rodillas. Baja despacio.',
      en: 'Lie on your back, knees bent and feet on the floor. Lift your hips by squeezing your glutes until shoulders, hips and knees line up. Lower slowly.',
    },
  },
  {
    id: 'lunge',
    library: 'lunge',
    name: { es: 'Zancada', en: 'Lunge' },
    how: {
      es: 'Da un paso largo al frente y baja hasta que las dos rodillas queden cerca de un ángulo recto. Vuelve empujando con el pie de delante y cambia de pierna.',
      en: 'Take a long step forward and lower until both knees are close to a right angle. Push back with the front foot and switch legs.',
    },
  },
  {
    id: 'pushup',
    library: 'push-up',
    easierLibrary: 'knee-push-ups',
    name: { es: 'Flexiones', en: 'Push-ups' },
    how: {
      es: 'Manos un poco más abiertas que los hombros y el cuerpo recto. Baja el pecho hacia el suelo y vuelve a subir. Si cuesta, apoya las rodillas.',
      en: 'Hands slightly wider than your shoulders and body straight. Lower your chest toward the floor and push back up. If it is hard, rest on your knees.',
    },
  },
  {
    id: 'superman',
    library: 'superman',
    name: { es: 'Superman', en: 'Superman' },
    how: {
      es: 'Boca abajo, con los brazos al frente. Levanta a la vez los brazos y las piernas unos centímetros, aguanta dos segundos y baja.',
      en: 'Lie face down with your arms forward. Lift your arms and legs a few centimetres at once, hold for two seconds and lower.',
    },
  },
  {
    id: 'plank',
    library: 'plank',
    name: { es: 'Plancha', en: 'Plank' },
    how: {
      es: 'Apoya los antebrazos y la punta de los pies, con el cuerpo recto de la cabeza a los talones. Aprieta el abdomen y respira con calma.',
      en: 'Rest on your forearms and toes, body straight from head to heels. Brace your stomach and breathe calmly.',
    },
  },
  {
    id: 'jumping_jack',
    library: 'jumping-jacks',
    name: { es: 'Saltos de tijera', en: 'Jumping jacks' },
    how: {
      es: 'Salta abriendo las piernas y subiendo los brazos, y vuelve a cerrar. Sin salto: abre una pierna cada vez.',
      en: 'Jump while opening your legs and raising your arms, then close again. No-jump version: step one leg out at a time.',
    },
  },
  {
    id: 'walk',
    library: 'walking',
    name: { es: 'Caminata', en: 'Brisk walk' },
    how: {
      es: 'Camina a paso rápido: que puedas hablar, pero no cantar.',
      en: 'Walk at a brisk pace: you can talk, but not sing.',
    },
  },
];

const exerciseById = new Map(EXERCISES.map((e) => [e.id, e]));

export function exercise(id: string): Exercise | undefined {
  return exerciseById.get(id);
}

/** One exercise of a routine: sets of repetitions, of seconds or of minutes. `perSide`: each leg or arm. */
export type RoutineItem = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };

const ROUTINES: RoutineItem[][] = [
  [
    { exercise: 'squat', sets: 3, reps: 12 },
    { exercise: 'glute_bridge', sets: 3, reps: 15 },
    { exercise: 'lunge', sets: 3, reps: 10, perSide: true },
    { exercise: 'plank', sets: 3, seconds: 30 },
  ],
  [
    { exercise: 'pushup', sets: 3, reps: 10 },
    { exercise: 'superman', sets: 3, reps: 12 },
    { exercise: 'plank', sets: 3, seconds: 30 },
    { exercise: 'jumping_jack', sets: 3, seconds: 30 },
  ],
  [
    { exercise: 'jumping_jack', sets: 4, seconds: 30 },
    { exercise: 'squat', sets: 3, reps: 15 },
    { exercise: 'pushup', sets: 3, reps: 8 },
    { exercise: 'glute_bridge', sets: 3, reps: 15 },
  ],
];

/** Every seventh day is active rest: a walk. */
const REST_ROUTINE: RoutineItem[] = [{ exercise: 'walk', sets: 1, minutes: 25 }];

/** Week 4: the same three routines in the same order, with a little more volume or density (see WEEK4_MEALS). */
const WEEK4_ROUTINES: RoutineItem[][] = [
  [
    { exercise: 'squat', sets: 4, reps: 12 },
    { exercise: 'glute_bridge', sets: 4, reps: 15 },
    { exercise: 'lunge', sets: 3, reps: 12, perSide: true },
    { exercise: 'plank', sets: 3, seconds: 40 },
  ],
  [
    { exercise: 'pushup', sets: 4, reps: 10 },
    { exercise: 'superman', sets: 3, reps: 15 },
    { exercise: 'plank', sets: 3, seconds: 40 },
    { exercise: 'jumping_jack', sets: 4, seconds: 30 },
  ],
  [
    { exercise: 'jumping_jack', sets: 5, seconds: 30 },
    { exercise: 'squat', sets: 4, reps: 15 },
    { exercise: 'pushup', sets: 3, reps: 10 },
    { exercise: 'glute_bridge', sets: 4, reps: 15 },
  ],
];
const WEEK4_REST_ROUTINE: RoutineItem[] = [{ exercise: 'walk', sets: 1, minutes: 30 }];

function routineFor(day: number): RoutineItem[] {
  const week4 = day >= WEEK4_FIRST_DAY;
  if (day % 7 === 0) return week4 ? WEEK4_REST_ROUTINE : REST_ROUTINE;
  return (week4 ? WEEK4_ROUTINES : ROUTINES)[(day - 1) % ROUTINES.length]!;
}

/** One day of the example, the same in the app (guideDay) and in the Central's editor (exampleTemplate). */
function exampleDay(goal: GuideGoal, day: number): { rest: boolean; meals: GuideMeal[]; routine: RoutineItem[]; tip: DayTip } {
  return { rest: day % 7 === 0, meals: mealsFor(goal, day), routine: routineFor(day), tip: EXAMPLE_TIPS[goal][day - 1]! };
}

export type GuideDay = {
  day: number;
  rest: boolean;
  meals: GuideMeal[];
  routine: RoutineItem[];
  /** Marcos's message for this day, from the published challenge. */
  message?: string;
  /** The day's short tip (ES and EN; guideTips.ts), also sent as the 8:00 notification. Absent in a challenge published without tips. */
  tip?: DayTip;
};

export function isGuideDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= GUIDE_DAYS;
}

/**
 * The challenge Marcos published (src/lib/guideTemplate.ts), once its signature and shape were checked; null = the
 * example below. Set by guideTemplateSync.ts.
 */
let published: GuideTemplate | null = null;

export function setPublishedTemplate(t: GuideTemplate | null): void {
  published = t;
}

export function activeTemplateId(): string {
  return published?.id ?? EXAMPLE_TEMPLATE;
}

/** The example as a template, the starting point of the editor in Marcos's program. */
export function exampleTemplate(): GuideTemplate {
  const days = (goal: GuideGoal) => Array.from({ length: GUIDE_DAYS }, (_, i) => exampleDay(goal, i + 1));
  // Secado's days also carry Aumento's tip (tipBulk): the Central edits only these days and derives Aumento from them.
  const cut = days('cut').map((d, i) => ({ ...d, tipBulk: EXAMPLE_TIPS.bulk[i]! }));
  return { v: 1, id: EXAMPLE_TEMPLATE, title: 'Reto de 28 días (ejemplo)', cut, bulk: days('bulk') };
}

/** The ids a template may use: the built-in foods and the challenge's exercises. */
export function templateCatalog(): TemplateCatalog {
  return { foods: new Set(LOCAL_FOODS.map((f) => f.id)), exercises: new Set(EXERCISES.map((e) => e.id)) };
}

export function guideDay(goal: GuideGoal, day: number): GuideDay {
  if (!isGuideDay(day)) throw new Error(`guide_day:${day}`);
  if (published) {
    const own = goal === 'bulk' ? published.bulk : published.cut;
    const base = (own ?? published.cut)[day - 1]!;
    const meals = goal === 'bulk' && !published.bulk ? toBulk(base.meals) : base.meals;
    const message = published.messages?.[day - 1];
    // Aumento derived from Secado's days has its own tip on the same day (tipBulk); never the example's tips, which match other meals.
    const tip = goal === 'bulk' && !published.bulk ? base.tipBulk : base.tip;
    return { day, rest: base.rest, meals, routine: base.routine, ...(message ? { message } : {}), ...(tip ? { tip } : {}) };
  }
  return { day, ...exampleDay(goal, day) };
}

/* ---------- days and dates ---------- */

/** The guide day of `date` for a guide that started on `startDate` (below 1: not started; above GUIDE_DAYS: over). */
export function dayForDate(startDate: string, date: string): number {
  return daysBetween(startDate, date) + 1;
}

export function dateForDay(startDate: string, day: number): string {
  return addDays(startDate, day - 1);
}

/* ---------- food of a meal ---------- */

const localById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

export type GuideFood = { food: string; name: string; grams: number; totals: MacroTotals };

/** The meal's foods with their name and nutrients for `factor` × the template's grams (the portion). */
export function mealFoods(meal: GuideMeal, locale: Locale, factor = 1): GuideFood[] {
  return meal.items.map((i) => {
    const food = localById.get(i.food);
    if (!food) throw new Error(`guide_food:${i.food}`);
    const grams = Math.round(i.grams * factor);
    return { food: i.food, name: food.name[locale], grams, totals: nutrientsForGrams(food.per100g, grams) };
  });
}

export function mealTotals(meal: GuideMeal, locale: Locale, factor = 1): MacroTotals {
  return sumTotals(mealFoods(meal, locale, factor).map((f) => f.totals));
}

/** Portions «Lo comí» offers: less, the same or more than the template. */
export const PORTION_FACTORS = [0.5, 0.75, 1, 1.25, 1.5] as const;

/**
 * The diary entries «Lo comí» writes: a fixed copy of each food with its own nutrients, so changing the
 * template later never changes what was logged.
 */
export function mealEntries(meal: GuideMeal, date: string, locale: Locale, factor = 1): NewEntry[] {
  return mealFoods(meal, locale, factor).map((f) => {
    const food = localById.get(f.food)!;
    return {
      date,
      meal: meal.meal,
      foodKey: `local:${f.food}`,
      name: f.name,
      brand: null,
      grams: f.grams,
      servingLabel: `${f.grams} g`,
      quantity: 1,
      kcal: f.totals.kcal,
      protein: f.totals.protein,
      carbs: f.totals.carbs,
      fat: f.totals.fat,
      ...microsForGrams(food.per100g, f.grams),
    };
  });
}

/* ---------- targets of marks ---------- */

export const mealTarget = (day: number, meal: MealType) => `meal:${day}:${meal}`;
export const setTarget = (day: number, index: number, set: number) => `set:${day}:${index}:${set}`;
export const dayTarget = (day: number) => `day:${day}`;
