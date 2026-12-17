import { isValidDateKey } from './dates';
import type { Goals } from './types';
import { goalOutOfRange } from './validate';

/** Preview input only. An entitlement, purchase or free-form diet cannot supply these values. */
export type PreviewPlan = {
  id: string;
  kind: 'personalized';
  delivered: boolean;
  state: 'active' | 'cancelled' | 'finished' | 'paused';
  startDate: string;
  endDate: string;
  macros?: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>;
};

export type MacroOverlay = {
  plan: PreviewPlan;
  personal: Goals;
};

export function withPlanMacros(personal: Goals, plan: PreviewPlan, date: string): Goals {
  if (plan.kind !== 'personalized' || plan.delivered !== true || plan.state !== 'active' ||
      typeof plan.id !== 'string' || !plan.id.trim() || !plan.macros ||
      !isValidDateKey(plan.startDate) || !isValidDateKey(plan.endDate) ||
      date < plan.startDate || date > plan.endDate) return personal;
  const { kcal, protein, carbs, fat } = plan.macros;
  const goals = { ...personal, kcal, protein, carbs, fat };
  return goalOutOfRange(goals) ? personal : goals;
}

/** The personal goal (including water) remains the sole source for storage and backup. */
export function previewGoals(personal: Goals | null, plan: PreviewPlan | null, date: string) {
  if (personal && plan) {
    const goals = withPlanMacros(personal, plan, date);
    if (goals !== personal) {
      return { goals, macroOverlay: { plan: { ...plan, macros: { ...plan.macros! } }, personal } };
    }
  }
  return { goals: personal, macroOverlay: null };
}
