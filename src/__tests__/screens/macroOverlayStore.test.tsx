import { FEATURES } from '../../config';
import { todayKey } from '../../lib/dates';
import type { PreviewPlan } from '../../lib/personalizedMacros';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';

jest.mock('../../db/repo', () => ({ kvSetMany: jest.fn(), kvGet: jest.fn() }));
jest.mock('../../lib/deviceBinding', () => ({ checkDeviceBinding: async () => {} }));

// Review 20-dic: the Central promises fixed macros once plans are really sold (plansStore) even in a build without the
// preview (plansPreview off). The store used to ignore the plan unless plansPreview was on.
const profile = { sex: 'male', birthYear: 1990, heightCm: 176, weightKg: 78, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' } as unknown as Profile;
const personal: Goals = { kcal: 2180, protein: 160, carbs: 220, fat: 70, waterMl: 2700, custom: true };
const macros = { kcal: 2000, protein: 150, carbs: 215, fat: 60 };
const plan: PreviewPlan = { kind: 'personalized', id: 'real', delivered: true, state: 'active', startDate: todayKey(), endDate: todayKey(), macros };

beforeEach(() => useApp.setState({ profile, goals: personal, macroOverlay: null, goalHistory: [] }));

test('plans store on, preview off: the delivered plan fixes the macros', () => {
  const a = jest.replaceProperty(FEATURES, 'plansPreview', false);
  const b = jest.replaceProperty(FEATURES, 'plansStore', true);
  try {
    useApp.getState().setPreviewPlan(plan);
    expect(useApp.getState().goals).toEqual({ ...personal, ...macros });
    expect(useApp.getState().macroOverlay?.plan.id).toBe('real');
    useApp.getState().setPreviewPlan(null);
    expect(useApp.getState().goals).toEqual(personal);
  } finally {
    a.restore();
    b.restore();
  }
});

test('both off (today\'s store build): nothing is fixed', () => {
  const a = jest.replaceProperty(FEATURES, 'plansPreview', false);
  const b = jest.replaceProperty(FEATURES, 'plansStore', false);
  try {
    useApp.getState().setPreviewPlan(plan);
    expect(useApp.getState().macroOverlay).toBeNull();
    expect(useApp.getState().goals).toEqual(personal);
  } finally {
    a.restore();
    b.restore();
  }
});
