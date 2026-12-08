import { entryByAppId, lineOf, SERVICE_ENTRIES, storedKind, type ServiceLine, type StoredServiceKind } from './serviceCatalog';
import type { Profile } from './types';

/*
 * «Retos y planes» (proposal v2, 3 October 2026; phase A): the products and the health requirements
 * answered BEFORE paying (audit E01). Pure functions; the screens are src/app/plan-*.tsx. The
 * questions are examples until the final ones are set (audit V08, V09); there is no nutritionist review: the coaches prepare the plans.
 */

export type GuideGoal = 'cut' | 'bulk';
/** Plan lengths: 1, 2 and 3 months of 4 weeks (owner, 7 Dec 2026: the 16-week plans are removed). */
export const PLAN_WEEKS = [4, 8, 12] as const;
export type PlanWeeks = (typeof PLAN_WEEKS)[number];

/**
 * Reference prices in US dollars, used ONLY by the QA/preview builds (src/lib/plansPreviewContent.ts); store builds show the
 * store's own price, never these. Owner, 7 Dec 2026: retos 30; Plan completo 150 / 285 / 330 for 1 / 2 / 3 months; Glúteos
 * 15 % less, rounded to 128 / 242 / 280; Solo rutina and Solo dieta 70; Macros Avanzada 19.99; Versión completa 29.99;
 * Rutina Avanzada 14.99 (not published yet); the 30-photo pack 4.99.
 */
export const REFERENCE_PRICES_USD: {
  guide: number;
  plan: Record<PlanWeeks, number>;
  glutes: Record<PlanWeeks, number>;
  soloRutina: number;
  soloDieta: number;
  tools: { macrosAvanzada: number; rutinaAvanzada: number; completa: number };
  photoPack: number;
} = {
  guide: 30,
  plan: { 4: 150, 8: 285, 12: 330 },
  glutes: { 4: 128, 8: 242, 12: 280 },
  soloRutina: 70,
  soloDieta: 70,
  tools: { macrosAvanzada: 19.99, rutinaAvanzada: 14.99, completa: 29.99 },
  photoPack: 4.99,
};

/**
 * Every coach-service id the app understands (src/lib/serviceCatalog.ts is the source; a test keeps both equal): the 10
 * SKUs plus the retired 16-week ids, kept so a service a tester already has is still shown (nothing local is dropped).
 */
export const PRODUCT_IDS = [
  'guide_cut',
  'guide_bulk',
  'plan_4',
  'plan_8',
  'plan_12',
  'gluteos_4',
  'gluteos_8',
  'gluteos_12',
  'rutina_4',
  'dieta_4',
  'plan_16',
  'gluteos_16',
] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];
export type ProductKind = StoredServiceKind;

/** The ids that may be bought (not retired). */
export const PURCHASABLE_PRODUCT_IDS: readonly ProductId[] = PRODUCT_IDS.filter((id) => !entryByAppId(id)?.retired);

export function isProductId(value: unknown): value is ProductId {
  return typeof value === 'string' && (PRODUCT_IDS as readonly string[]).includes(value);
}

/** «guide» for a reto, «plan» for every plan line (solo rutina and solo dieta too), as the server stores it. */
export function productKind(id: ProductId): ProductKind {
  const entry = entryByAppId(id);
  return entry ? storedKind(entry) : id.startsWith('guide_') ? 'guide' : 'plan';
}

/** The line of a product (reto, plan, gluteos, solo-rutina, solo-dieta): renewals re-buy the same line. */
export function productLine(id: ProductId): ServiceLine {
  return lineOf(id) ?? (id.startsWith('guide_') ? 'reto' : 'plan');
}

/** Store product id of a coach service (comefeliz_*). */
export function storeProductOf(id: ProductId): string {
  const entry = entryByAppId(id);
  if (!entry) throw new Error('unknown_product');
  return entry.storeId;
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

/** The lines «Retos y planes» sells (owner, 7 Dec 2026; audit §7.10-13), in the order the hub lists them. */
export const SERVICE_LINES: readonly ServiceLine[] = ['reto', 'plan', 'gluteos', 'solo-rutina', 'solo-dieta'];

export function isServiceLine(value: unknown): value is ServiceLine {
  return typeof value === 'string' && (SERVICE_LINES as readonly string[]).includes(value);
}

/**
 * The products of a line that are published and may be bought, from the one catalogue (shortest first): a reto has two
 * (Secado, Aumento), Plan completo and Glúteos 1, 2 and 3 months, Solo rutina and Solo dieta one month each.
 */
export function lineProducts(line: ServiceLine): { id: ProductId; weeks: number }[] {
  return SERVICE_ENTRIES.filter((e) => e.line === line && e.published && !e.retired && isProductId(e.appId))
    .map((e) => ({ id: e.appId as ProductId, weeks: e.weeks ?? 0 }))
    .sort((a, b) => a.weeks - b.weeks);
}

/** The reference price (USD) of a product for the QA preview only (REFERENCE_PRICES_USD); never shown in a store build. */
export function referencePriceUsd(id: ProductId): number | null {
  const entry = entryByAppId(id);
  if (!entry || entry.retired) return null;
  const weeks = entry.weeks as PlanWeeks;
  switch (entry.line) {
    case 'reto':
      return REFERENCE_PRICES_USD.guide;
    case 'plan':
      return REFERENCE_PRICES_USD.plan[weeks] ?? null;
    case 'gluteos':
      return REFERENCE_PRICES_USD.glutes[weeks] ?? null;
    case 'solo-rutina':
      return REFERENCE_PRICES_USD.soloRutina;
    case 'solo-dieta':
      return REFERENCE_PRICES_USD.soloDieta;
    default:
      return null;
  }
}

/** Plan states in which a plan is still open: paid and not finished, refunded, not viable or deleted. */
const OPEN_PLAN_STATES: readonly string[] = ['paid', 'form_pending', 'in_review', 'delivered', 'active', 'paused'];
/** Open, but not started yet: re-buying the same line now would only queue a second form. */
const NOT_STARTED_PLAN_STATES: readonly string[] = ['paid', 'form_pending', 'in_review', 'delivered'];

/**
 * Whether buying `product` now would give the client two plans at once (owner, 7 Dec 2026; audit E9), checked BEFORE paying
 * (the server cannot refuse a purchase that is already paid; the Central refuses to deliver a second one):
 *   - «other_line»: another plan line is still open (a Plan completo running and a Glúteos bought);
 *   - «not_started»: a plan of the same line is paid but not started yet;
 *   - null: nothing open, or the same line running (that is a renewal: same line, the form is not asked again unless it is
 *     more than 6 months old, DM-03).
 * Retos never conflict.
 */
export function planConflict(product: ProductId, services: readonly { product: ProductId; state: string }[]): 'other_line' | 'not_started' | null {
  if (productKind(product) !== 'plan') return null;
  const open = services.filter((s) => productKind(s.product) === 'plan' && OPEN_PLAN_STATES.includes(s.state));
  if (open.some((s) => productLine(s.product) !== productLine(product))) return 'other_line';
  if (open.some((s) => NOT_STARTED_PLAN_STATES.includes(s.state))) return 'not_started';
  return null;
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
