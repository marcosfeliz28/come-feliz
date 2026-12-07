import { calculateGoals } from '../../../lib/nutrition';
import type { Profile } from '../../../lib/types';
import { inputWeightToKg, kgToLb, parseDecimal } from '../../../lib/units';
import { es } from '../../../i18n/es';
import { en } from '../../../i18n/en';
import { estimateGuestMacros, formatWeeklyRate, initialMacrosDraft, type MacrosSimpleDraft } from '../guestMacros';

const now = new Date('2026-12-02T12:00:00.000Z');

const metric: MacrosSimpleDraft = {
  sex: 'male',
  birthYear: '1996',
  units: 'metric',
  heightCm: '180',
  heightFt: '',
  heightIn: '',
  weight: '80',
  activity: 'moderate',
  goal: 'maintain',
  weeklyRate: '',
};

test('guest starts without invented personal data and incomplete input does not calculate', () => {
  const draft = initialMacrosDraft(null);
  expect(draft).toMatchObject({ sex: '', birthYear: '', heightCm: '', weight: '', activity: '', goal: '' });
  expect(estimateGuestMacros(draft, null, now)).toEqual({ ok: false, reason: 'missing_fields' });
});

test('kg and lb paths produce the same reviewed calculation', () => {
  const metricResult = estimateGuestMacros(metric, null, now);
  const imperialResult = estimateGuestMacros({
    ...metric,
    units: 'imperial',
    heightCm: '',
    heightFt: '5',
    heightIn: String(180 / 2.54 - 60),
    weight: String(kgToLb(80)),
  }, null, now);

  expect(metricResult.ok).toBe(true);
  expect(imperialResult.ok).toBe(true);
  if (metricResult.ok && imperialResult.ok) {
    expect(imperialResult.profile.weightKg).toBe(metricResult.profile.weightKg);
    expect(imperialResult.profile.heightCm).toBe(metricResult.profile.heightCm);
    expect(imperialResult.goals).toEqual(metricResult.goals);
  }
});

test('an existing profile is read as-is and its calculator result stays consistent', () => {
  const profile: Profile = {
    name: 'Local',
    sex: 'female',
    birthYear: 1990,
    heightCm: 165,
    weightKg: 68,
    activity: 'light',
    goal: 'maintain',
    weeklyRateKg: 0,
    units: 'metric',
    macroStyle: 'balanced',
  };
  const result = estimateGuestMacros(initialMacrosDraft(profile), profile, now);

  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.profile).toEqual(profile);
    expect(result.goals).toEqual(calculateGoals(profile, now));
  }
});

test('an imperial existing profile round-trips without changing its stored body values', () => {
  const profile: Profile = {
    sex: 'male',
    birthYear: 1988,
    heightCm: 182.4,
    weightKg: 80.13,
    activity: 'active',
    goal: 'maintain',
    weeklyRateKg: 0,
    units: 'imperial',
    macroStyle: 'high_protein',
  };
  const result = estimateGuestMacros(initialMacrosDraft(profile), profile, now);

  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.profile.heightCm).toBe(profile.heightCm);
    expect(result.profile.weightKg).toBe(profile.weightKg);
    expect(result.goals).toEqual(calculateGoals(profile, now));
  }
});

describe('weekly rate shown with one decimal (QA 41: «1.10231 lb»)', () => {
  it('lb and kg get one decimal; the app’s quarter-kilo steps keep theirs in kg', () => {
    expect(formatWeeklyRate(0.5, 'imperial')).toBe('1.1');
    expect(formatWeeklyRate(0.25, 'imperial')).toBe('0.6');
    expect(formatWeeklyRate(0.5, 'metric')).toBe('0.5');
    expect(formatWeeklyRate(0.4536, 'metric')).toBe('0.5');
    expect(formatWeeklyRate(0.25, 'metric')).toBe('0.25');
    expect(formatWeeklyRate(0.75, 'metric')).toBe('0.75');
  });
  it('switching kg → lb → kg (and back) does not drift', () => {
    for (const kg of [0.25, 0.5, 0.75, 1]) {
      const lb = formatWeeklyRate(kg, 'imperial');
      const back = formatWeeklyRate(inputWeightToKg(parseDecimal(lb), 'imperial'), 'metric');
      expect([kg, back]).toEqual([kg, String(kg)]);
      expect(formatWeeklyRate(inputWeightToKg(parseDecimal(back), 'metric'), 'imperial')).toBe(lb);
    }
  });
  it('the draft made from a profile uses it', () => {
    const draft = initialMacrosDraft({ sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 70, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'imperial' });
    expect(draft.weeklyRate).toBe('1.1');
  });
});

describe('Macros texts (QA 41)', () => {
  it('the header «Inicio» button is localized and the internal Simple/Avanzado note is gone', () => {
    expect(es.common.home).toBe('Inicio');
    expect(en.common.home).toBe('Home');
    expect(JSON.stringify(es)).not.toContain('Simple funciona sin cuenta');
    expect(JSON.stringify(en)).not.toContain('Simple works without an account');
  });
});
