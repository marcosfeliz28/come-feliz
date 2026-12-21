import { isValidDateKey } from './dates';
import { parsePlanMacros } from './planContent';
import type { PlanMacros } from './planContent';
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

/** Service state → the overlay's state. Only a running plan fixes the macros; a delivered one waits for its start. */
const OVERLAY_STATE: Partial<Record<string, PreviewPlan['state']>> = { active: 'active', paused: 'paused', finished: 'finished', cancelled: 'cancelled', refunded: 'cancelled', not_viable: 'cancelled' };

type OverlayService = { id: string; state: string; startDate: string | null; endDate: string | null };
type OverlayCoachPlan = { id: string; ok: boolean; plan?: { v: number; macros?: PlanMacros } };

/** The plan id the Central gives a purchase's delivered plan (coach-app/src/main.ts, services:deliver). */
export const servicePlanId = (serviceId: string) => `svcplan_${serviceId}`;

/**
 * The real personalized plan that fixes the macros now (19-dic): a service that is running with its delivered plan
 * carrying macros. Returns null when there is none, so «the person edits their own macros» stays the rule outside a
 * personalized plan. Never trusts the Central blindly: withPlanMacros still checks the range and the dates.
 */
export function activePlanMacros(services: readonly OverlayService[], plans: readonly OverlayCoachPlan[]): PreviewPlan | null {
  for (const s of services) {
    const state = OVERLAY_STATE[s.state];
    if (state !== 'active' || !s.startDate || !s.endDate) continue;
    const coach = plans.find((p) => p.id === servicePlanId(s.id));
    const macros = coach?.ok && coach.plan?.v === 2 ? coach.plan.macros : undefined;
    if (!macros) continue;
    return { id: s.id, kind: 'personalized', delivered: true, state, startDate: s.startDate, endDate: s.endDate, macros };
  }
  return null;
}

/** kv key (device only) of the plan that fixes the macros, so a restart applies it before «Mi plan» is opened. */
export const MACRO_PLAN_KV = 'macroPlan';

/** A stored plan, or null when it is not one: a damaged or hand-made value never fixes anyone's macros. */
export function sanitizeMacroPlan(raw: unknown): PreviewPlan | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.kind !== 'personalized' || r.delivered !== true || r.state !== 'active') return null;
  if (typeof r.id !== 'string' || !r.id.trim() || r.id.length > 80) return null;
  if (typeof r.startDate !== 'string' || typeof r.endDate !== 'string' || !isValidDateKey(r.startDate) || !isValidDateKey(r.endDate)) return null;
  try {
    const macros = parsePlanMacros(r.macros);
    return macros ? { id: r.id, kind: 'personalized', delivered: true, state: 'active', startDate: r.startDate, endDate: r.endDate, macros } : null;
  } catch {
    return null;
  }
}

/** What «Mi plan» keeps on the phone: the plan and the linked account it belongs to. */
export type StoredMacroPlan = { owner: string; plan: PreviewPlan };

/** The stored plan only for the account that is linked now: another account's (or an unlinked phone's) never fixes macros. */
export function sanitizeStoredMacroPlan(raw: unknown, owner: string | null): PreviewPlan | null {
  if (!owner || !raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  return r.owner === owner ? sanitizeMacroPlan(r.plan) : null;
}
