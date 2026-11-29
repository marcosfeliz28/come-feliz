import type { Profile } from './types';

/*
 * «Retos y planes» (proposal v2, 3 October 2026; phase A): the products and the health requirements
 * answered BEFORE paying (audit E01). Pure functions; the screens are src/app/plan-*.tsx. The
 * questions are examples until the nutritionist approves the final ones (audit V08, V09).
 */

export type GuideGoal = 'cut' | 'bulk';
export const PLAN_WEEKS = [4, 8, 12, 16] as const;
export type PlanWeeks = (typeof PLAN_WEEKS)[number];

/**
 * Reference prices in US dollars (owner, 5 October 2026: 4 to 12 weeks from the flyers, 16 weeks set
 * the same day), the ones to set up in the stores. The store sets the real price in each currency and
 * shows it before paying. The glute plan became a product on 29 November 2026 (owner: «Crear su producto»,
 * `gluteos_*`); it stays behind plansStore like the other plans, with the prices written here.
 */
export const REFERENCE_PRICES_USD: {
  guide: number;
  plan: Record<PlanWeeks, number>;
  glutes: Record<PlanWeeks, number>;
} = {
  guide: 30,
  plan: { 4: 150, 8: 285, 12: 330, 16: 420 },
  glutes: { 4: 95, 8: 145, 12: 185, 16: 255 },
};

export const PRODUCT_IDS = ['guide_cut', 'guide_bulk', 'plan_4', 'plan_8', 'plan_12', 'plan_16', 'gluteos_4', 'gluteos_8', 'gluteos_12', 'gluteos_16'] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];
export type ProductKind = 'guide' | 'plan';

export function isProductId(value: unknown): value is ProductId {
  return typeof value === 'string' && (PRODUCT_IDS as readonly string[]).includes(value);
}

export function productKind(id: ProductId): ProductKind {
  return id.startsWith('guide_') ? 'guide' : 'plan';
}

export function guideProduct(goal: GuideGoal): ProductId {
  return goal === 'cut' ? 'guide_cut' : 'guide_bulk';
}

export function planProduct(weeks: PlanWeeks): ProductId {
  return `plan_${weeks}` as ProductId;
}

export function glutesProduct(weeks: PlanWeeks): ProductId {
  return `gluteos_${weeks}` as ProductId;
}

/** What a «yes» does: «exclude» = not this product; «review» = a health professional first. */
export type QuestionEffect = 'exclude' | 'review';
export type EligibilityQuestion = { id: string; effect: QuestionEffect; onlyFemale?: boolean };

/** Version of the questions, kept with each result (proposal v2, section 6). */
export const ELIGIBILITY_VERSION = 'ejemplo-2026-10-03';

/**
 * Example questions. Medications are asked one by one (audit V09). Owner's rule (4 October 2026):
 * nothing in the app may depend on someone else, such as a doctor's approval, so every «yes» excludes;
 * «review» stays possible in the code but no question uses it.
 */
export const ELIGIBILITY_QUESTIONS: EligibilityQuestion[] = [
  { id: 'pregnancy', effect: 'exclude', onlyFemale: true },
  { id: 'eatingDisorder', effect: 'exclude' },
  { id: 'kidney', effect: 'exclude' },
  { id: 'glucoseMeds', effect: 'exclude' },
  { id: 'heart', effect: 'exclude' },
];

/** The questions for this person: pregnancy is not asked to men. */
export function questionsFor(profile: Pick<Profile, 'sex'> | null): EligibilityQuestion[] {
  return ELIGIBILITY_QUESTIONS.filter((q) => !q.onlyFemale || profile?.sex !== 'male');
}

export type Eligibility = 'incomplete' | 'eligible' | 'not_eligible' | 'needs_review';
export type Answers = Record<string, boolean | undefined>;

/**
 * The result of the requirements. Only «eligible» can go on to buy; «needs_review» never opens another
 * way to buy, not even through the coach, without a written professional protocol (audit V09).
 */
export function evaluateEligibility(questions: EligibilityQuestion[], answers: Answers, consent: boolean): Eligibility {
  if (!consent || questions.some((q) => typeof answers[q.id] !== 'boolean')) return 'incomplete';
  if (questions.some((q) => q.effect === 'exclude' && answers[q.id])) return 'not_eligible';
  if (questions.some((q) => q.effect === 'review' && answers[q.id])) return 'needs_review';
  return 'eligible';
}

export type StartTab = 'today' | 'plans';

export function sanitizeStartTab(value: unknown): StartTab {
  return value === 'plans' ? 'plans' : 'today';
}

let startHandled = false;

/**
 * Where the app opens (the two paths of the first screen, changeable in Settings): «Retos y planes»
 * is opened once per launch, the first time «Hoy» shows. Never without the preview flag.
 */
export function takeStartRedirect(startTab: StartTab, enabled: boolean): boolean {
  if (startHandled) return false;
  startHandled = true;
  return enabled && startTab === 'plans';
}

/** For tests only. */
export function resetStartRedirect(): void {
  startHandled = false;
}
