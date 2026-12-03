import { estimateMacros } from '../macrosEstimator';
import type { Profile } from '../types';

const base: Profile = {
  sex: 'male',
  birthYear: 1996,
  heightCm: 180,
  weightKg: 80,
  activity: 'moderate',
  goal: 'maintain',
  weeklyRateKg: 0.5,
  units: 'metric',
  macroStyle: 'balanced',
};

test('Simple delegates to the existing calculator and keeps its validated result', () => {
  const result = estimateMacros(base, { weightKg: 80, activity: 'moderate', goal: 'maintain' }, new Date('2026-06-01T12:00:00.000Z'));
  expect(result).toEqual({
    ok: true,
    profile: { ...base, weeklyRateKg: 0 },
    goals: { kcal: 2760, protein: 128, carbs: 375, fat: 83, waterMl: 2800, custom: false },
  });
});

test('Simple rejects a draft outside the existing profile validation', () => {
  expect(estimateMacros(base, { weightKg: 10, activity: 'moderate', goal: 'maintain' }, new Date('2026-06-01T12:00:00.000Z'))).toEqual({
    ok: false,
    reason: 'invalid_profile',
  });
});
