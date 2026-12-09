/**
 * Points 67, 68, 72 and 73 (docs/AUDITORIA-MACROS-CALCULOS.md, B1, B2, C1, C2, C3, M1): the auditor's own
 * examples, with the audit's fixed date (7 December 2026).
 */
import { estimateGuestMacros, simpleMaxRateKg, type MacrosSimpleDraft } from '../../components/macros/guestMacros';
import { goalNotes } from '../goalNotes';
import {
  bmi,
  caloriePlan,
  calculateGoals,
  isCurrentCalculation,
  macroEnergyShare,
  macroPercents,
  BODY_FAT_RANGE,
  estimatedBodyFatPct,
  leanBodyMassKg,
  MIN_KCAL,
  targetCalories,
} from '../nutrition';
import type { Profile } from '../types';
import { sanitizeProfile } from '../validate';

const NOW = new Date(2026, 11, 7, 12, 0, 0);

const woman = (p: Partial<Profile>): Profile => ({
  sex: 'female',
  birthYear: 1990,
  heightCm: 165,
  weightKg: 70,
  activity: 'light',
  goal: 'maintain',
  weeklyRateKg: 0,
  units: 'metric',
  ...p,
});

describe('point 67 (B1): the minimum never makes «Bajar» give more than «Mantener»', () => {
  // 45 kg, 150 cm, born in 1946, sedentary: estimated expenditure 992 kcal.
  const elder = woman({ weightKg: 45, heightCm: 150, birthYear: 1946, activity: 'sedentary' });

  it('audit example: Bajar was 1200, Mantener 990, Subir 1160; now Bajar ≤ Mantener ≤ Subir', () => {
    const lose = targetCalories({ ...elder, goal: 'lose', weeklyRateKg: 0.5 }, NOW);
    const maintain = targetCalories(elder, NOW);
    const gain = targetCalories({ ...elder, goal: 'gain', weeklyRateKg: 0.15 }, NOW);
    expect(maintain).toBe(990);
    expect(lose).toBe(990);
    expect(gain).toBe(1160);
    expect(caloriePlan({ ...elder, goal: 'lose', weeklyRateKg: 0.5 }, NOW)).toMatchObject({ case: 'no_deficit', actualRateKg: 0, floor: 1200 });
  });

  it('the notes say why: no deficit when losing, under the minimum when maintaining or gaining', () => {
    expect(goalNotes({ ...elder, goal: 'lose', weeklyRateKg: 0.5 }, NOW)).toContainEqual({ kind: 'noDeficit', floor: 1200, maintenance: 990 });
    expect(goalNotes(elder, NOW)).toContainEqual({ kind: 'belowFloor', floor: 1200 });
    expect(goalNotes({ ...elder, goal: 'gain', weeklyRateKg: 0.15 }, NOW)).toContainEqual({ kind: 'belowFloor', floor: 1200 });
  });

  it('audit example: 60 kg, 160 cm, 35 years, sedentary, 0.75 kg/week → 1200 kcal and a real pace of 0.29 kg', () => {
    const p = woman({ weightKg: 60, heightCm: 160, birthYear: 1991, activity: 'sedentary', goal: 'lose', weeklyRateKg: 0.75 });
    expect(caloriePlan(p, NOW)).toMatchObject({ kcal: 1200, case: 'floor', requestedRateKg: 0.75, actualRateKg: 0.29 });
    expect(goalNotes(p, NOW)[0]).toEqual({ kind: 'floor', floor: 1200, rateKg: 0.29 });
  });

  it('a normal deficit keeps the chosen pace and has no minimum note', () => {
    const p = woman({ goal: 'lose', weeklyRateKg: 0.5 });
    expect(caloriePlan(p, NOW)).toMatchObject({ case: 'normal', actualRateKg: 0.5 });
    expect(goalNotes(p, NOW).map((n) => n.kind)).toEqual(['pregnancy']);
  });

  it('over a grid of profiles: lose ≤ maintain ≤ gain after rounding, and lose never under min(minimum, maintain)', () => {
    let floorCases = 0;
    for (const sex of ['male', 'female'] as const)
      for (const activity of ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const)
        for (const weightKg of [35, 45, 55, 70, 90, 120, 160, 220])
          for (const heightCm of [140, 150, 160, 170, 180, 195])
            for (const birthYear of [1930, 1950, 1970, 1990, 2008])
              for (const rate of [0.25, 0.5, 0.75, 1, 1.5]) {
                const base: Profile = { ...woman({}), sex, activity, weightKg, heightCm, birthYear };
                const maintain = targetCalories(base, NOW);
                const lose = targetCalories({ ...base, goal: 'lose', weeklyRateKg: rate }, NOW);
                const gain = targetCalories({ ...base, goal: 'gain', weeklyRateKg: rate }, NOW);
                expect(lose).toBeLessThanOrEqual(maintain);
                expect(gain).toBeGreaterThanOrEqual(maintain);
                expect(lose).toBeGreaterThanOrEqual(Math.min(maintain, MIN_KCAL[sex]));
                const plan = caloriePlan({ ...base, goal: 'lose', weeklyRateKg: rate }, NOW);
                expect(plan.actualRateKg).toBeLessThanOrEqual(rate);
                if (plan.case === 'floor') floorCases++;
              }
    expect(floorCases).toBeGreaterThan(0);
  });
});

describe('point 68 (B2): BMI under 18.5, pregnancy, safe pace in Simple', () => {
  // 45 kg, 170 cm (BMI 15.6), 25 years, moderate, losing 0.75 kg/week («Rápido»): was 1200 kcal on a 1901 expenditure.
  const thin = woman({ weightKg: 45, heightCm: 170, birthYear: 2001, activity: 'moderate', goal: 'lose', weeklyRateKg: 0.75 });

  it('computes BMI and never calculates a deficit under 18.5', () => {
    expect(Math.round(bmi(thin) * 10) / 10).toBe(15.6);
    const plan = caloriePlan(thin, NOW);
    expect(plan.case).toBe('underweight');
    expect(plan.kcal).toBe(targetCalories({ ...thin, goal: 'maintain' }, NOW));
    expect(plan.kcal).toBeGreaterThan(1800);
    expect(goalNotes(thin, NOW)[0]).toEqual({ kind: 'underweight', bmi: 15.6 });
  });

  it('the pregnancy note is shown with any split (not only high protein), and it changes no number', () => {
    const balanced = { ...woman({ goal: 'lose', weeklyRateKg: 0.5 }), macroStyle: 'balanced' as const };
    expect(goalNotes(balanced, NOW)).toContainEqual({ kind: 'pregnancy' });
    expect(goalNotes(balanced, NOW, { calculated: false })).toEqual([{ kind: 'pregnancy' }]);
    expect(goalNotes({ ...balanced, sex: 'male' }, NOW, { calculated: false })).toEqual([]);
  });

  const draft = (d: Partial<MacrosSimpleDraft>): MacrosSimpleDraft => ({
    sex: 'male', birthYear: '1990', units: 'metric', heightCm: '175', heightFt: '', heightIn: '',
    weight: '55', activity: 'light', goal: 'gain', weeklyRate: '1.5', ...d,
  });

  it('Simple: gaining 1.5 kg/week (was 3670 kcal, +1650) is calculated at 0.5 kg and says so', () => {
    const r = estimateGuestMacros(draft({}), null, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.profile.weeklyRateKg).toBe(0.5);
    expect(r.goals.kcal).toBeLessThan(3000);
    expect(r.notes[0]).toEqual({ kind: 'rateCapped', requestedKg: 1.5, appliedKg: 0.5 });
  });

  it('Simple: losing is capped at 1 % of body weight and 1 kg', () => {
    expect(simpleMaxRateKg('lose', 70)).toBe(0.7);
    expect(simpleMaxRateKg('lose', 150)).toBe(1);
    expect(simpleMaxRateKg('gain', 150)).toBe(0.5);
    const r = estimateGuestMacros(draft({ sex: 'female', weight: '70', heightCm: '165', goal: 'lose', weeklyRate: '1.5' }), null, NOW);
    expect(r.ok && r.profile.weeklyRateKg).toBe(0.7);
    const fine = estimateGuestMacros(draft({ sex: 'female', weight: '70', heightCm: '165', goal: 'lose', weeklyRate: '0.5' }), null, NOW);
    expect(fine.ok && fine.notes.some((n) => n.kind === 'rateCapped')).toBe(false);
  });

  it('Simple: «Bajar» with a pace of 0 is not passed off as maintenance', () => {
    expect(estimateGuestMacros(draft({ sex: 'female', weight: '70', heightCm: '165', goal: 'lose', weeklyRate: '0' }), null, NOW)).toEqual({ ok: false, reason: 'invalid_rate' });
  });

  it('Simple: «Bajar» with a BMI under 18.5 is not calculated', () => {
    expect(estimateGuestMacros(draft({ sex: 'female', weight: '45', heightCm: '170', goal: 'lose', weeklyRate: '0.75' }), null, NOW)).toEqual({ ok: false, reason: 'underweight_lose' });
    expect(estimateGuestMacros(draft({ sex: 'female', weight: '45', heightCm: '170', goal: 'maintain', weeklyRate: '' }), null, NOW).ok).toBe(true);
  });
});

describe('protein on lean body mass (owner, 7 Dec 2026: «a su peso de músculo, no de grasa total»), fat at most 35 %', () => {
  it('body fat: Deurenberg 1991 from BMI, age and sex, held to a sane range', () => {
    const man: Profile = { ...woman({}), sex: 'male', weightKg: 80, heightCm: 180, birthYear: 1996 };
    // 1.20 × 24.69 + 0.23 × 30 − 10.8 − 5.4
    expect(estimatedBodyFatPct(man, NOW)).toBeCloseTo(20.3, 1);
    expect(leanBodyMassKg(man, NOW)).toBeCloseTo(63.7, 1);
    expect(estimatedBodyFatPct({ ...man, weightKg: 250 }, NOW)).toBe(BODY_FAT_RANGE.male.max);
    expect(estimatedBodyFatPct({ ...man, weightKg: 45, birthYear: 2008 }, NOW)).toBe(BODY_FAT_RANGE.male.min);
    expect(estimatedBodyFatPct(woman({ weightKg: 250 }), NOW)).toBe(BODY_FAT_RANGE.female.max);
  });

  it('the profile\'s own body fat, when it has one, wins over the estimate', () => {
    const man: Profile = { ...woman({}), sex: 'male', weightKg: 100, heightCm: 175, birthYear: 1986, bodyFatPct: 25, activity: 'active' };
    expect(leanBodyMassKg(man, NOW)).toBeCloseTo(75, 5);
    expect(calculateGoals(man, NOW).protein).toBe(281); // estimated (32 % fat): 254 g
    // Very lean: 3 g per kg of total weight still caps it (12 % → 88 kg of lean mass, but 300 g at most).
    expect(calculateGoals({ ...man, bodyFatPct: 12 }, NOW).protein).toBe(300);
    // Stored profiles keep a plausible figure and drop anything else.
    expect(sanitizeProfile({ ...man, units: 'metric' }, NOW)).toMatchObject({ bodyFatPct: 25 });
    expect(sanitizeProfile({ ...man, units: 'metric', bodyFatPct: 90 }, NOW)).not.toHaveProperty('bodyFatPct');
  });

  it('the own figure is used as typed (weight × (1 − bf %)), from 3 to 60 %; empty keeps the estimate', () => {
    const man: Profile = { ...woman({}), sex: 'male', weightKg: 80, heightCm: 180, birthYear: 1996, macroStyle: 'balanced' };
    // 5 % is below the estimate's floor for men (8 %), and is still used: 76 kg of lean mass.
    expect(leanBodyMassKg({ ...man, bodyFatPct: 5 }, NOW)).toBeCloseTo(76, 5);
    expect(leanBodyMassKg({ ...man, bodyFatPct: 55 }, NOW)).toBeCloseTo(36, 5);
    // Without the field (or with a figure out of range) the estimate stays exactly as before.
    expect(leanBodyMassKg(man, NOW)).toBeCloseTo(63.7, 1);
    expect(calculateGoals({ ...man, bodyFatPct: undefined }, NOW)).toEqual(calculateGoals(man, NOW));
    expect(leanBodyMassKg({ ...man, bodyFatPct: 2 }, NOW)).toBeCloseTo(leanBodyMassKg(man, NOW), 5);
    expect(sanitizeProfile({ ...man, units: 'metric', bodyFatPct: 3 }, NOW)).toMatchObject({ bodyFatPct: 3 });
    expect(sanitizeProfile({ ...man, units: 'metric', bodyFatPct: 60 }, NOW)).toMatchObject({ bodyFatPct: 60 });
    expect(sanitizeProfile({ ...man, units: 'metric', bodyFatPct: 2.9 }, NOW)).not.toHaveProperty('bodyFatPct');
    // Balanced: 2 g per kg of lean mass, capped by 1.6 g per kg of weight (128 g) for a lean person.
    expect(calculateGoals({ ...man, bodyFatPct: 30 }, NOW).protein).toBe(112);
    expect(calculateGoals({ ...man, bodyFatPct: 5 }, NOW).protein).toBe(128);
    // The note says the lean mass comes from the person's own figure.
    expect(goalNotes({ ...man, bodyFatPct: 30 }, NOW)).toContainEqual({ kind: 'leanMass', own: true });
  });

  it('lean mass never goes down as weight goes up (the upper body-fat bound keeps it rising)', () => {
    for (const sex of ['male', 'female'] as const) {
      for (const birthYear of [2008, 1996, 1966, 1936]) {
        let last = 0;
        for (let w = 35; w <= 300; w += 1) {
          const lean = leanBodyMassKg({ sex, birthYear, heightCm: 165, weightKg: w }, NOW);
          expect(lean).toBeGreaterThanOrEqual(last - 1e-9);
          last = lean;
        }
      }
    }
  });

  it('150 kg, 180 cm (BMI 46), 40 years, moderate, maintaining: no longer 450 g of protein; says it is on lean mass', () => {
    const big: Profile = { ...woman({}), sex: 'male', weightKg: 150, heightCm: 180, birthYear: 1986, activity: 'moderate' };
    const g = calculateGoals(big, NOW);
    expect(g.protein).toBeLessThan(450);
    expect(leanBodyMassKg(big, NOW)).toBeCloseTo(87, 1);
    expect(g.protein).toBe(326);
    expect(goalNotes(big, NOW)).toContainEqual(expect.objectContaining({ kind: 'proteinCeiling' }));
    expect(goalNotes(big, NOW)).toContainEqual({ kind: 'leanMass', own: false });
  });

  it('the lean-mass note only shows when protein really comes from the lean mass', () => {
    // High protein at 40 % of the calories (no ceiling): protein does not depend on lean mass.
    const losing: Profile = { ...woman({}), sex: 'male', weightKg: 80, heightCm: 180, birthYear: 1996, goal: 'lose', weeklyRateKg: 0.5 };
    expect(goalNotes(losing, NOW)).not.toContainEqual({ kind: 'leanMass', own: false });
    expect(goalNotes({ ...losing, macroStyle: 'balanced' }, NOW)).toContainEqual({ kind: 'leanMass', own: false });
    expect(goalNotes(losing, NOW, { calculated: false })).not.toContainEqual({ kind: 'leanMass', own: false });
  });

  it('the owner\'s examples (light activity, maintaining, high protein)', () => {
    const p = (weightKg: number, heightCm: number, sex: 'male' | 'female', age: number): Profile => ({ ...woman({}), sex, weightKg, heightCm, birthYear: 2026 - age });
    expect(calculateGoals(p(55, 165, 'female', 30), NOW).protein).toBe(153);
    expect(calculateGoals(p(100, 175, 'male', 40), NOW).protein).toBe(254);
    expect(calculateGoals(p(150, 180, 'male', 35), NOW).protein).toBe(326);
    expect(calculateGoals(p(60, 160, 'female', 60), NOW).protein).toBe(143);
    expect(calculateGoals({ ...p(80, 180, 'male', 30), macroStyle: 'balanced' }, NOW).protein).toBe(127);
  });

  it('60 kg, 190 cm, 20 years, very active, gaining 0.5: fat was 55 %, now at most 35 % (protein 180 g: 3 g per kg of total weight still caps a very lean person)', () => {
    const p: Profile = { ...woman({}), sex: 'male', weightKg: 60, heightCm: 190, birthYear: 2006, activity: 'very_active', goal: 'gain', weeklyRateKg: 0.5 };
    const g = calculateGoals(p, NOW);
    expect(g.protein).toBe(180);
    expect(macroEnergyShare(g).fat).toBeLessThanOrEqual(0.351);
    expect(Math.abs(g.protein * 4 + g.carbs * 4 + g.fat * 9 - g.kcal)).toBeLessThanOrEqual(10);
  });

  it('the owner\'s reference profile barely changes on lean mass: 80 kg, 180 cm, 30 years, light activity, maintaining → 2450 / 239 / 159 / 95 (was 240)', () => {
    const p: Profile = { ...woman({}), sex: 'male', weightKg: 80, heightCm: 180, birthYear: 1996, activity: 'light' };
    expect(calculateGoals(p, NOW)).toMatchObject({ kcal: 2450, protein: 239, carbs: 159, fat: 95 });
  });
});

describe('«Rápido» pace (owner, 7 Dec 2026: «deja el rápido, con una alarma»): not capped, warned', () => {
  const man = (weightKg: number, weeklyRateKg: number): Profile => ({ ...woman({}), sex: 'male', weightKg, heightCm: 180, birthYear: 1990, activity: 'moderate', goal: 'lose', weeklyRateKg });

  it('0.75 kg/week keeps its full deficit and carries the warning; above 1 % of the weight it says so', () => {
    expect(caloriePlan(man(90, 0.75), NOW)).toMatchObject({ case: 'normal', actualRateKg: 0.75 });
    expect(goalNotes(man(90, 0.75), NOW)).toContainEqual({ kind: 'fastPace', overOnePct: false });
    expect(goalNotes(man(70, 0.75), NOW)).toContainEqual({ kind: 'fastPace', overOnePct: true });
  });

  it('no warning at the other paces, when maintaining, or when the minimum already slows the pace', () => {
    expect(goalNotes(man(90, 0.5), NOW).some((n) => n.kind === 'fastPace')).toBe(false);
    expect(goalNotes({ ...man(90, 0.75), goal: 'gain', weeklyRateKg: 0.5 }, NOW).some((n) => n.kind === 'fastPace')).toBe(false);
    const slowed = woman({ weightKg: 60, heightCm: 160, birthYear: 1991, activity: 'sedentary', goal: 'lose', weeklyRateKg: 0.75 });
    expect(caloriePlan(slowed, NOW).case).toBe('floor');
    expect(goalNotes(slowed, NOW).some((n) => n.kind === 'fastPace')).toBe(false);
  });
});

describe('M1: percentages add up to 100', () => {
  it('50 / 20 / 20 g was 43 + 17 + 39 = 99', () => {
    const p = macroPercents({ kcal: 460, protein: 50, carbs: 20, fat: 20 });
    expect(p.protein + p.carbs + p.fat).toBe(100);
  });
  it('no macros: all 0', () => {
    expect(macroPercents({ kcal: 0, protein: 0, carbs: 0, fat: 0 })).toEqual({ protein: 0, carbs: 0, fat: 0 });
  });
});

describe('point 73 (C2): the Simple result carries the notes of the onboarding', () => {
  it('70 kg, 165 cm, 36 years, losing 0.5 → high-protein and pregnancy notes', () => {
    const r = estimateGuestMacros(
      { sex: 'female', birthYear: '1990', units: 'metric', heightCm: '165', heightFt: '', heightIn: '', weight: '70', activity: 'light', goal: 'lose', weeklyRate: '0.5' },
      null,
      NOW,
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const kinds = r.notes.map((n) => n.kind);
    expect(kinds).toContain('highProtein');
    expect(kinds).toContain('pregnancy');
  });
});

describe('notes only go with the goals they describe', () => {
  it('stored goals from the older formula (or the weekly review) are not the current calculation', () => {
    const p: Profile = { ...woman({}), sex: 'male', weightKg: 60, heightCm: 175, birthYear: 1996, activity: 'moderate' };
    const now = calculateGoals(p, NOW);
    expect(isCurrentCalculation(now, p, NOW)).toBe(true);
    expect(isCurrentCalculation({ ...now, carbs: 156, fat: 117 }, p, NOW)).toBe(false); // the old 44 % fat split
    expect(isCurrentCalculation({ ...now, custom: true }, p, NOW)).toBe(false);
    expect(isCurrentCalculation(null, p, NOW)).toBe(false);
  });
});
