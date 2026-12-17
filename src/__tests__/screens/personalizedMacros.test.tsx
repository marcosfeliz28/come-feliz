import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import GoalsScreen from '../../app/goals';
import { FEATURES } from '../../config';
import { kvGet, kvSetMany } from '../../db/repo';
import i18n from '../../i18n';
import { addDays, fromDateKey, todayKey } from '../../lib/dates';
import { previewGoals, type PreviewPlan } from '../../lib/personalizedMacros';
import type { Goals, Profile } from '../../lib/types';
import { goalsWrite, useApp } from '../../store/app';

jest.mock('../../db/repo', () => ({ kvSetMany: jest.fn(), kvGet: jest.fn() }));
jest.mock('../../lib/deviceBinding', () => ({ checkDeviceBinding: async () => {} }));
jest.mock('expo-router', () => ({ router: { back: jest.fn() }, Stack: { Screen: () => null } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const profile: Profile = { sex: 'male', birthYear: 1990, heightCm: 176, weightKg: 78, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };
const personal: Goals = { kcal: 2180, protein: 160, carbs: 220, fat: 70, waterMl: 2700, custom: true };
const macros = { kcal: 2000, protein: 150, carbs: 215, fat: 60 };
const plan: PreviewPlan = {
  kind: 'personalized', id: 'fixture', delivered: true, state: 'active',
  startDate: todayKey(), endDate: todayKey(), macros,
};

beforeEach(async () => {
  await i18n.changeLanguage('es');
  useApp.setState({ profile, goals: personal, macroOverlay: null, goalHistory: [] });
  jest.clearAllMocks();
});

test('no inferred macros from old content, no active lock outside the inclusive dates', () => {
  for (const patch of [
    { delivered: false }, { state: 'paused' }, { macros: undefined }, { kind: 'routine' },
    { startDate: '2099-01-01' }, { endDate: '2000-01-01' }, { startDate: '2026-02-31' },
    { macros: { ...macros, fat: NaN } },
  ]) {
    expect(previewGoals(personal, { ...plan, ...patch } as PreviewPlan, todayKey())).toEqual({ goals: personal, macroOverlay: null });
  }
});

test('the preview adapter cannot override personal goals in a store build', () => {
  const flag = jest.replaceProperty(FEATURES, 'plansPreview', false);
  try {
    useApp.getState().setPreviewPlan(plan);
    expect(useApp.getState().macroOverlay).toBeNull();
    expect(useApp.getState().goals).toEqual(personal);
  } finally {
    flag.restore();
  }
});

test('only water remains editable and a profile save cannot replace the coach values or store them as personal', async () => {
  expect(FEATURES.plansPreview).toBe(true);
  useApp.getState().setPreviewPlan(plan);
  expect(useApp.getState().goals).toEqual({ ...personal, ...macros });
  expect(() => goalsWrite(personal)).toThrow('personalized_plan_macros');
  await expect(useApp.getState().saveGoals(personal)).rejects.toThrow('personalized_plan_macros');
  expect(kvSetMany).not.toHaveBeenCalled();
  await useApp.getState().saveProfile({ ...profile, weightKg: 80 });
  expect(useApp.getState().goals?.kcal).toBe(macros.kcal);
  await useApp.getState().saveGoals({ ...personal, ...macros, waterMl: 3000 });
  expect(kvSetMany).toHaveBeenLastCalledWith(expect.objectContaining({ goals: { ...personal, waterMl: 3000 } }));
  useApp.getState().setPreviewPlan(null);
  expect(useApp.getState().goals).toEqual({ ...personal, waterMl: 3000 });
});

test('reloading the same profile keeps the plan, replacing it drops the session', async () => {
  useApp.getState().setPreviewPlan(plan);
  let stored = profile;
  (kvGet as jest.Mock).mockImplementation(async (key: string) => key === 'profile' ? stored : key === 'goals' ? personal : null);
  await useApp.getState().load();
  expect(useApp.getState().goals?.kcal).toBe(macros.kcal);
  stored = { ...profile, name: 'Profile B' };
  await useApp.getState().load();
  expect(useApp.getState().macroOverlay).toBeNull();
  expect(useApp.getState().goals?.kcal).toBe(personal.kcal);
});

test('the first clock tick after the inclusive end restores the original goal', () => {
  jest.useFakeTimers();
  try {
    useApp.getState().setPreviewPlan(plan);
    expect(useApp.getState().macroOverlay).not.toBeNull();
    jest.setSystemTime(fromDateKey(addDays(plan.endDate, 1)));
    useApp.getState().tick();
    expect(useApp.getState().macroOverlay).toBeNull();
    expect(useApp.getState().goals).toEqual(personal);
  } finally {
    jest.useRealTimers();
  }
});

test.each(['cancelled', 'finished'] as const)('%s restores the personal screen without a second button', (state) => {
  useApp.getState().setPreviewPlan(plan);
  let tree!: ReactTestRenderer;
  act(() => { tree = create(<GoalsScreen />); });
  const fields = (suffix: string) => tree.root.findAll(n => n.props.suffix === suffix && typeof n.props.onChangeText === 'function');
  expect(JSON.stringify(tree.toJSON())).toContain('Macros de tu plan personalizado');
  expect(fields('kcal')).toHaveLength(0);
  expect(fields('g')).toHaveLength(0);
  expect(fields('L').length).toBeGreaterThan(0);
  act(() => useApp.getState().setPreviewPlan({ ...plan, state }));
  expect(fields('kcal')[0]?.props.value).toBe(String(personal.kcal));
  act(() => tree.unmount());
});
