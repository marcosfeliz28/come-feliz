import { calculateGoals } from './nutrition';
import type { ActivityLevel, GoalType, Goals, Profile } from './types';
import { calculatedGoalsProblem, sanitizeProfile, type GoalField } from './validate';

export type MacrosEstimateDraft = {
  weightKg: number;
  activity: ActivityLevel;
  goal: GoalType;
};

export type MacrosEstimateResult =
  | { ok: true; profile: Profile; goals: Goals }
  | { ok: false; reason: 'invalid_profile' }
  | { ok: false; reason: 'goal_out_of_range'; field: GoalField };

/**
 * Thin bridge for the Simple UI. It deliberately delegates all calculation and validation to the
 * existing, reviewed app code instead of copying any formula into the component.
 */
export function estimateMacros(baseProfile: Profile, draft: MacrosEstimateDraft, now = new Date()): MacrosEstimateResult {
  const candidate: Profile = {
    ...baseProfile,
    weightKg: draft.weightKg,
    activity: draft.activity,
    goal: draft.goal,
    // Maintenance has no weekly change. Lose/gain retains the locally saved reviewed rate.
    weeklyRateKg: draft.goal === 'maintain' ? 0 : baseProfile.weeklyRateKg,
  };
  const profile = sanitizeProfile(candidate, now);
  if (!profile) return { ok: false, reason: 'invalid_profile' };
  const problem = calculatedGoalsProblem(profile, now);
  if (problem) return { ok: false, reason: 'goal_out_of_range', field: problem };
  return { ok: true, profile, goals: calculateGoals(profile, now) };
}
