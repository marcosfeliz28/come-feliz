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
    weeklyRate: profile.goal === 'maintain'
      ? ''
      : String(Math.round((profile.units === 'imperial' ? kgToLb(profile.weeklyRateKg) : profile.weeklyRateKg) * 100000) / 100000),
  };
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
