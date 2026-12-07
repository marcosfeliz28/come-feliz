import { estimateMacros, type MacrosEstimateResult } from '../../lib/macrosEstimator';
import { DEFAULT_MACRO_STYLE } from '../../lib/nutrition';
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

export type GuestMacrosResult = MacrosEstimateResult | { ok: false; reason: 'missing_fields' };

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

  if (!Number.isInteger(birthYear) || !Number.isFinite(heightCm) || !Number.isFinite(weightKg) || !Number.isFinite(weeklyRateKg)) {
    return { ok: false, reason: 'missing_fields' };
  }

  const baseProfile: Profile = {
    ...(existingProfile?.name ? { name: existingProfile.name } : {}),
    sex: draft.sex,
    birthYear,
    heightCm: Math.round(heightCm * 10) / 10,
    weightKg: Math.round(weightKg * 100) / 100,
    activity: draft.activity,
    goal: draft.goal,
    weeklyRateKg: Math.round(weeklyRateKg * 100) / 100,
    units: draft.units,
    macroStyle: existingProfile?.macroStyle ?? DEFAULT_MACRO_STYLE,
  };

  return estimateMacros(baseProfile, { weightKg: baseProfile.weightKg, activity: baseProfile.activity, goal: baseProfile.goal }, now);
}
