import { calculateGoals } from '../../../lib/nutrition';
import type { Profile } from '../../../lib/types';
import { estimateGuestMacros, formatWeeklyRate, initialMacrosDraft, profilePaceKg } from '../guestMacros';
import { roundMacrosDraft, withExactPrefill } from '../macrosDraftDisplay';

/*
 * QA encargo 51/52 (grave 1): the Macros area and «Recalcular con mi perfil» must give the same goals for the same profile.
 * Both end in `calculateGoals`; an untouched Simple form (prefilled from the profile) must not change its inputs on the way.
 */
const NOW = new Date('2026-12-08T12:00:00');

function simpleFromProfile(p: Profile) {
  const raw = initialMacrosDraft(p);
  const shown = roundMacrosDraft(raw);
  return estimateGuestMacros(withExactPrefill(shown, { raw, shown }), p, NOW);
}

describe('Macros Simple and «Recalcular» agree for an untouched profile', () => {
  it('zero differences over a grid of profiles, in kg and in lb', () => {
    const diffs: string[] = [];
    const paces = [['lose', 0.25], ['lose', 0.5], ['lose', 0.75], ['maintain', 0], ['gain', 0.15], ['gain', 0.25], ['gain', 0.5]] as const;
    for (const sex of ['male', 'female'] as const)
      for (const activity of ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const)
        for (const [goal, weeklyRateKg] of paces)
          for (const units of ['metric', 'imperial'] as const)
            for (const heightCm of [152.4, 160, 174.6, 181.3])
              for (const weightKg of [55, 62.14, 74.84, 78, 110])
                for (const bodyFatPct of [undefined, 18])
                  for (const macroStyle of ['high_protein', 'balanced'] as const) {
                    const p: Profile = { sex, birthYear: 1990, heightCm, weightKg, activity, goal, weeklyRateKg, units, macroStyle, ...(bodyFatPct ? { bodyFatPct } : {}) };
                    const recalc = calculateGoals(p, NOW);
                    const simple = simpleFromProfile(p);
                    if (!simple.ok) {
                      // «Bajar» with a BMI under 18.5 is refused by Simple and calculated as maintenance by the profile (point 68).
                      if (simple.reason !== 'underweight_lose') diffs.push(`${JSON.stringify(p)} → ${simple.reason}`);
                      continue;
                    }
                    const g = simple.goals;
                    if (g.kcal !== recalc.kcal || g.protein !== recalc.protein || g.carbs !== recalc.carbs || g.fat !== recalc.fat) {
                      diffs.push(`${JSON.stringify(p)}: recalc ${recalc.kcal}/${recalc.protein} · simple ${g.kcal}/${g.protein}`);
                    }
                  }
    expect(diffs).toEqual([]);
  });

  it('the profile’s gentle «Subir» pace (0.15 kg) is shown and used as it is, not as 0.2', () => {
    expect(formatWeeklyRate(0.15, 'metric')).toBe('0.15');
    const p: Profile = { sex: 'male', birthYear: 1990, heightCm: 160, weightKg: 78, activity: 'sedentary', goal: 'gain', weeklyRateKg: 0.15, units: 'metric' };
    expect(initialMacrosDraft(p).weeklyRate).toBe('0.15');
    const simple = simpleFromProfile(p);
    expect(simple.ok && simple.goals.kcal).toBe(calculateGoals(p, NOW).kcal);
  });

  it('the profile’s own fast pace is not capped (it is warned), a typed faster pace still is', () => {
    const p: Profile = { sex: 'female', birthYear: 1990, heightCm: 160, weightKg: 55, activity: 'active', goal: 'lose', weeklyRateKg: 0.75, units: 'metric' };
    const own = simpleFromProfile(p);
    expect(own.ok && own.goals.kcal).toBe(calculateGoals(p, NOW).kcal);
    expect(own.ok && own.notes.some((n) => n.kind === 'rateCapped')).toBe(false);
    expect(own.ok && own.notes.some((n) => n.kind === 'fastPace')).toBe(true);
    const typed = estimateGuestMacros({ ...initialMacrosDraft(p), weeklyRate: '0.9' }, p, NOW);
    expect(typed.ok && typed.notes.find((n) => n.kind === 'rateCapped')).toMatchObject({ requestedKg: 0.9, appliedKg: 0.55 });
  });

  it('a changed goal or a typed pace is not the profile’s pace', () => {
    const p: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 78, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'imperial' };
    expect(profilePaceKg({ goal: 'lose', units: 'imperial', weeklyRate: '1.1' }, p)).toBe(0.5);
    expect(profilePaceKg({ goal: 'lose', units: 'metric', weeklyRate: '0.5' }, p)).toBe(0.5);
    expect(profilePaceKg({ goal: 'lose', units: 'imperial', weeklyRate: '1.2' }, p)).toBeNull();
    expect(profilePaceKg({ goal: 'gain', units: 'imperial', weeklyRate: '1.1' }, p)).toBeNull();
    expect(profilePaceKg({ goal: 'lose', units: 'imperial', weeklyRate: '1.1' }, null)).toBeNull();
  });
});
