import { goalNotes, type GoalNote } from '../../lib/goalNotes';
import { estimateMacros, type MacrosEstimateResult } from '../../lib/macrosEstimator';
import { DEFAULT_MACRO_STYLE, isUnderweight } from '../../lib/nutrition';
import type { ActivityLevel, GoalType, Profile, Sex, UnitSystem } from '../../lib/types';
import { ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../../lib/units';

export type MacrosSimpleDraft = {
  sex: Sex | '';
  birthYear: string;
  units: UnitSystem;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  weight: string;
  activity: ActivityLevel | '';
  goal: GoalType | '';
  weeklyRate: string;
};

export type GuestMacrosResult =
  | (Extract<MacrosEstimateResult, { ok: true }> & { notes: GoalNote[] })
  | Exclude<MacrosEstimateResult, { ok: true }>
  | { ok: false; reason: 'missing_fields' }
  /** «Bajar» or «Subir» with a pace of 0 (or none): it would be maintenance without saying so (audit B2). */
  | { ok: false; reason: 'invalid_rate' }
  /** «Bajar» with a BMI under 18.5: not calculated (point 68). */
  | { ok: false; reason: 'underweight_lose' };

/**
 * Safe maximum of the free weekly pace in Simple (point 68): losing, 1 % of body weight and never more than 1 kg;
 * gaining, 0.5 kg. A faster pace typed in the field is calculated at this one, and the result says so.
 */
export const SIMPLE_MAX_LOSS_KG = 1;
export const SIMPLE_MAX_LOSS_SHARE = 0.01;
export const SIMPLE_MAX_GAIN_KG = 0.5;

export function simpleMaxRateKg(goal: 'lose' | 'gain', weightKg: number): number {
  if (goal === 'gain') return SIMPLE_MAX_GAIN_KG;
  return Math.min(SIMPLE_MAX_LOSS_KG, Math.floor(weightKg * SIMPLE_MAX_LOSS_SHARE * 100) / 100);
}

/** True when the draft's weight and height give a BMI under 18.5 (Simple disables «Bajar»). */
export function draftIsUnderweight(draft: MacrosSimpleDraft): boolean {
  const heightCm = draft.units === 'metric'
    ? parseDecimal(draft.heightCm)
    : ftInToCm(parseDecimal(draft.heightFt), parseDecimal(draft.heightIn || '0'));
  const weightKg = inputWeightToKg(parseDecimal(draft.weight), draft.units);
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) return false;
  return isUnderweight({ weightKg, heightCm });
}

/** Guests start empty so the calculator never invents personal data. */
export function initialMacrosDraft(profile: Profile | null): MacrosSimpleDraft {
  if (!profile) {
    return {
      sex: '', birthYear: '', units: 'metric', heightCm: '', heightFt: '', heightIn: '',
      weight: '', activity: '', goal: '', weeklyRate: '',
    };
  }

  const totalInches = profile.heightCm / 2.54;
  const heightFt = Math.floor(totalInches / 12);
  return {
    sex: profile.sex,
    birthYear: String(profile.birthYear),
    units: profile.units,
    heightCm: String(Math.round(profile.heightCm * 10) / 10),
    heightFt: String(heightFt),
    heightIn: String(Math.round((totalInches - heightFt * 12) * 10000) / 10000),
    weight: String(profile.units === 'imperial' ? Math.round(kgToLb(profile.weightKg) * 100000) / 100000 : profile.weightKg),
    activity: profile.activity,
    goal: profile.goal,
    weeklyRate: profile.goal === 'maintain' ? '' : formatWeeklyRate(profile.weeklyRateKg, profile.units),
  };
}

/**
 * «Ritmo aproximado por semana» as the field shows it: one decimal in kg and in lb (QA 41: 0.5 kg showed «1.10231 lb»). The
 * app's own quarter-kilo steps (0.25 / 0.75 kg) keep their two decimals in kg, so a stored plan does not move by rounding.
 */
const LB_DISPLAY_STEP_KG = 0.05 / 2.20462 + 1e-9;

export function formatWeeklyRate(rateKg: number, units: UnitSystem): string {
  if (units === 'imperial') return String(Math.round(kgToLb(rateKg) * 10) / 10);
  // A value within the lb display's rounding (±0.05 lb ≈ ±0.023 kg) of a quarter kilo is that quarter, so switching
  // kg → lb → kg gives back 0.25 / 0.5 / 0.75 instead of drifting to 0.3 / 0.8.
  const quarter = Math.round(rateKg * 4) / 4;
  if (Math.abs(rateKg - quarter) <= LB_DISPLAY_STEP_KG) return String(quarter);
  return String(Math.round(rateKg * 10) / 10);
}

/** Builds an ephemeral profile, then delegates validation and math to the reviewed calculator. */
export function estimateGuestMacros(draft: MacrosSimpleDraft, existingProfile: Profile | null, now = new Date()): GuestMacrosResult {
  if (!draft.sex || !draft.activity || !draft.goal || !draft.birthYear.trim() || !draft.weight.trim()) {
    return { ok: false, reason: 'missing_fields' };
  }

  const birthYear = Number(draft.birthYear);
  const heightCm = draft.units === 'metric'
    ? parseDecimal(draft.heightCm)
    : ftInToCm(parseDecimal(draft.heightFt), parseDecimal(draft.heightIn || '0'));
  const weightKg = inputWeightToKg(parseDecimal(draft.weight), draft.units);
  const weeklyRateKg = draft.goal === 'maintain' ? 0 : inputWeightToKg(parseDecimal(draft.weeklyRate), draft.units);

  if (!Number.isInteger(birthYear) || !Number.isFinite(heightCm) || !Number.isFinite(weightKg)) {
    return { ok: false, reason: 'missing_fields' };
  }
  if (draft.goal !== 'maintain' && !(weeklyRateKg > 0)) return { ok: false, reason: 'invalid_rate' };
  if (draft.goal === 'lose' && isUnderweight({ weightKg, heightCm })) return { ok: false, reason: 'underweight_lose' };
  const maxRateKg = draft.goal === 'maintain' ? 0 : simpleMaxRateKg(draft.goal, weightKg);
  const requestedKg = Math.round(weeklyRateKg * 100) / 100;
  const rateCapped = draft.goal !== 'maintain' && requestedKg > maxRateKg;

  const baseProfile: Profile = {
    ...(existingProfile?.name ? { name: existingProfile.name } : {}),
    sex: draft.sex,
    birthYear,
    heightCm: Math.round(heightCm * 10) / 10,
    weightKg: Math.round(weightKg * 100) / 100,
    activity: draft.activity,
    goal: draft.goal,
    weeklyRateKg: rateCapped ? maxRateKg : requestedKg,
    units: draft.units,
    macroStyle: existingProfile?.macroStyle ?? DEFAULT_MACRO_STYLE,
    // The person's own body-fat figure stays (protein on lean mass); the Simple calculator does not ask for it.
    ...(existingProfile?.bodyFatPct !== undefined ? { bodyFatPct: existingProfile.bodyFatPct } : {}),
  };

  const outcome = estimateMacros(baseProfile, { weightKg: baseProfile.weightKg, activity: baseProfile.activity, goal: baseProfile.goal }, now);
  if (!outcome.ok) return outcome;
  // The guest always gets the notes of the onboarding (point 73): pace, minimum, ceiling, high protein, pregnancy.
  const notes: GoalNote[] = [
    ...(rateCapped ? [{ kind: 'rateCapped' as const, requestedKg, appliedKg: maxRateKg }] : []),
    ...goalNotes(outcome.profile, now, { includeHighProtein: true }),
  ];
  return { ...outcome, notes };
}
