import {
  bmi,
  caloriePlan,
  calculateGoals,
  DEFAULT_MACRO_STYLE,
  macroPercents,
  MAX_PROTEIN_G,
  proteinCap,
  usesAdjustedWeight,
} from './nutrition';
import type { Profile } from './types';

/**
 * The notes that go with calculated goals (points 67, 68, 72 and 73), the same in onboarding, the profile, the
 * Simple calculator and Advanced. Pure data: the screen turns each one into ES/EN text (`GoalNotes`).
 */
export type GoalNote =
  /** Losing: the minimum stopped the deficit; `rateKg` is the real weekly pace. */
  | { kind: 'floor'; floor: number; rateKg: number }
  /** Losing, but the estimated expenditure is already at or under the minimum: no deficit is calculated. */
  | { kind: 'noDeficit'; floor: number; maintenance: number }
  /** Losing with a BMI under 18.5: no deficit is calculated. */
  | { kind: 'underweight'; bmi: number }
  /** Maintaining or gaining with a target under the minimum (informative). */
  | { kind: 'belowFloor'; floor: number }
  /** The Simple calculator lowered the typed weekly pace to its safe maximum. */
  | { kind: 'rateCapped'; requestedKg: number; appliedKg: number }
  /** Protein below 50 % because of the 3 g/kg ceiling (`adjusted`: on the reference weight, BMI ≥ 30). */
  | { kind: 'proteinCeiling'; protein: number; carbs: number; fat: number; adjusted: boolean }
  /** Protein at the app's 500 g storage maximum. */
  | { kind: 'proteinAppMax'; protein: number; carbs: number; fat: number; grams: number }
  /** The high-protein split goes above the official guides. */
  | { kind: 'highProtein' }
  /** Pregnancy and breastfeeding change needs; the formula does not cover them (informative, no calculation change). */
  | { kind: 'pregnancy' };

export type GoalNotesOptions = {
  /** False when goals were set by hand: only the notes that do not depend on the calculation are shown. */
  calculated?: boolean;
  /** Add the high-protein note (screens that do not show it next to the split choice). */
  includeHighProtein?: boolean;
};

export function goalNotes(profile: Profile, now?: Date, options: GoalNotesOptions = {}): GoalNote[] {
  const { calculated = true, includeHighProtein = false } = options;
  const notes: GoalNote[] = [];
  const highProtein = (profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein';
  if (calculated) {
    const plan = caloriePlan(profile, now);
    if (plan.case === 'underweight') notes.push({ kind: 'underweight', bmi: Math.round(bmi(profile) * 10) / 10 });
    else if (plan.case === 'no_deficit') notes.push({ kind: 'noDeficit', floor: plan.floor, maintenance: plan.maintenance });
    else if (plan.case === 'floor') notes.push({ kind: 'floor', floor: plan.floor, rateKg: plan.actualRateKg });
    else if (plan.case === 'below_floor') notes.push({ kind: 'belowFloor', floor: plan.floor });
    const cap = proteinCap(profile, now);
    if (cap) {
      const percents = macroPercents(calculateGoals(profile, now));
      notes.push(
        cap === 'app_max'
          ? { kind: 'proteinAppMax', ...percents, grams: MAX_PROTEIN_G }
          : { kind: 'proteinCeiling', ...percents, adjusted: usesAdjustedWeight(profile) },
      );
    }
  }
  if (includeHighProtein && highProtein) notes.push({ kind: 'highProtein' });
  if (profile.sex === 'female') notes.push({ kind: 'pregnancy' });
  return notes;
}
