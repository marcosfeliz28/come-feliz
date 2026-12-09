import { estimateGuestMacros, initialMacrosDraft } from '../../components/macros/guestMacros';
import { es } from '../../i18n/es';
import { estimateMacros } from '../macrosEstimator';
import { calculateGoals, goalsForCalories, leanBodyMassKg, macroEnergyShare, MAX_PROTEIN_G_PER_KG, MAX_PROTEIN_G_PER_KG_LEAN } from '../nutrition';
import type { Profile } from '../types';

/*
 * QA encargo 51/52 (grave 2): «con 78 kg salen 230–233 g, el 42 %», against Perfil's «≤1,6 g/kg y nunca más del 35 %».
 * That sentence is the description of «Equilibrado» (profile.macroStyleDesc.balanced). The 230–233 g come from the default
 * «Alta en proteína» split (owner decision 6 in CLAUDE.md: 40 % of calories since 9 Dec 2026, ceiling 3.75 g/kg of lean mass and 3 g/kg of
 * weight), which these tests keep as it is. «Equilibrado» must keep its own documented rule at every entry point:
 * protein ≤ 2 g/kg of lean mass, ≤ 1.6 g/kg of weight and ≤ 35 % of the calories.
 */
const NOW = new Date('2026-12-08T12:00:00');
// The QA profile: 78 kg; with «Alta en proteína» it gives 2700 kcal and 233 g, the figures of the report.
const QA: Profile = { sex: 'male', birthYear: 1998, heightCm: 176, weightKg: 78, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };
const BALANCED: Profile = { ...QA, macroStyle: 'balanced' };

function withinBalancedRule(p: Profile, g: { kcal: number; protein: number }) {
  const limit = Math.min(2 * leanBodyMassKg(p, NOW), 1.6 * p.weightKg, (0.35 * g.kcal) / 4);
  expect(g.protein).toBeLessThanOrEqual(Math.round(limit));
}

describe('«Equilibrado»: ≤ 1.6 g/kg of weight (2 g/kg of lean mass) and ≤ 35 % of calories, everywhere', () => {
  it('the text the QA read is the «Equilibrado» description', () => {
    expect(es.profile.macroStyleDesc.balanced).toContain('1,6 g por kilo de peso');
    expect(es.profile.macroStyleDesc.balanced).toContain('35 %');
  });

  it('78 kg: about 125 g at most, never 230 g nor 42 %', () => {
    const g = calculateGoals(BALANCED, NOW);
    expect(g.protein).toBeLessThanOrEqual(125);
    expect(macroEnergyShare(g).protein).toBeLessThanOrEqual(0.35);
    withinBalancedRule(BALANCED, g);
    // With an own body-fat figure, 2 g per kg of lean mass: 78 × 0.8 × 2 = 125 g (and still ≤ 1.6 g/kg of weight).
    const lean = { ...BALANCED, bodyFatPct: 20 };
    const gl = calculateGoals(lean, NOW);
    expect(gl.protein).toBe(125);
    withinBalancedRule(lean, gl);
    const fatter = { ...BALANCED, bodyFatPct: 30 };
    expect(calculateGoals(fatter, NOW).protein).toBe(Math.round(78 * 0.7 * 2));
  });

  it('every entry point applies it: calculateGoals, goalsForCalories (weekly review), estimateMacros and Macros Simple', () => {
    for (const weightKg of [50, 62, 78, 95, 130])
      for (const activity of ['sedentary', 'moderate', 'very_active'] as const)
        for (const [goal, weeklyRateKg] of [['lose', 0.5], ['maintain', 0], ['gain', 0.25]] as const)
          for (const bodyFatPct of [undefined, 15, 35]) {
            const p: Profile = { ...BALANCED, weightKg, activity, goal, weeklyRateKg, ...(bodyFatPct ? { bodyFatPct } : {}) };
            const g = calculateGoals(p, NOW);
            withinBalancedRule(p, g);
            for (const kcal of [1200, 1800, g.kcal, 3500]) withinBalancedRule(p, goalsForCalories(kcal, p, NOW));
            const est = estimateMacros(p, { weightKg, activity, goal }, NOW);
            if (est.ok) withinBalancedRule(est.profile, est.goals);
            const simple = estimateGuestMacros(initialMacrosDraft(p), p, NOW);
            if (simple.ok) withinBalancedRule(simple.profile, simple.goals);
          }
  });
});

describe('«Alta en proteína» keeps the owner’s split and its own ceilings (not the «Equilibrado» rule)', () => {
  it('the QA profile: 2700 kcal and 233 g, held by 3.75 g/kg of lean mass and never above 3 g/kg of weight', () => {
    const g = calculateGoals(QA, NOW);
    expect([g.kcal, g.protein]).toEqual([2700, 233]);
    expect(g.protein).toBeLessThanOrEqual(Math.round(leanBodyMassKg(QA, NOW) * MAX_PROTEIN_G_PER_KG_LEAN));
    expect(g.protein).toBeLessThanOrEqual(QA.weightKg * MAX_PROTEIN_G_PER_KG);
    expect(macroEnergyShare(g).protein).toBeLessThanOrEqual(0.4);
  });

  it('a very lean person stays under 3 g per kg of weight', () => {
    const p: Profile = { ...QA, bodyFatPct: 5, activity: 'very_active', goal: 'gain', weeklyRateKg: 0.5 };
    expect(calculateGoals(p, NOW).protein).toBeLessThanOrEqual(78 * MAX_PROTEIN_G_PER_KG);
  });
});
