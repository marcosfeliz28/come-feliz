import React from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import DailyMacrosScreen from '../../app/daily-macros';
import i18n from '../../i18n';
import type { Goals, LogEntry } from '../../lib/types';

/* «Mis macros de hoy» (Marcos, 17 Dec 2026): Macros no longer ends on a dead end; this is where the day's numbers live. */

const mockPush = jest.fn();
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    router: { back: jest.fn(), push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    useLocalSearchParams: () => ({ date: '2026-12-17' }),
    useFocusEffect: (cb: () => void) => useEffect(cb, [cb]),
    Stack: { Screen: () => null },
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const GOALS: Goals = { kcal: 2000, protein: 150, carbs: 200, fat: 60, waterMl: 2500, custom: true };
let mockState: { goals: Goals | null };
jest.mock('../../store/app', () => ({
  useApp: (selector: (s: typeof mockState) => unknown) => selector(mockState),
  useGoalsOn: () => null,
}));

const mockKv: Record<string, unknown> = {};
const ENTRIES = [
  { kcal: 700, protein: 50, carbs: 80, fat: 20 },
  { kcal: 500, protein: 40, carbs: 60, fat: 15 },
] as unknown as LogEntry[];
jest.mock('../../db/repo', () => ({
  getEntriesForDate: jest.fn(async () => ENTRIES),
  kvGet: jest.fn(async (k: string) => mockKv[k] ?? null),
  kvSet: jest.fn(async (k: string, v: unknown) => { mockKv[k] = v; }),
}));
jest.mock('../../lib/nutrition', () => ({
  ...jest.requireActual('../../lib/nutrition'),
  sumTotals: (list: { kcal: number; protein: number; carbs: number; fat: number }[]) =>
    list.reduce((a, e) => ({ kcal: a.kcal + e.kcal, protein: a.protein + e.protein, carbs: a.carbs + e.carbs, fat: a.fat + e.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 }),
}));

const textOf = (n: ReactTestInstance | string): string => (typeof n === 'string' ? n : n.children.map(textOf).join(''));
let r: ReactTestRenderer;
const byId = (id: string) => r.root.findAll((n) => n.props.testID === id && typeof n.type === 'string')[0]!;
const flush = () => act(async () => { await new Promise((done) => setTimeout(done, 0)); });

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockPush.mockClear();
  for (const k of Object.keys(mockKv)) delete mockKv[k];
  mockState = { goals: GOALS };
});
afterEach(() => act(() => r?.unmount()));

it('shows goal − food + exercise = left, and each macro with what is left', async () => {
  mockKv.exerciseKcal = { '2026-12-17': 300 };
  await act(async () => { r = create(<DailyMacrosScreen />); });
  await flush();
  const remaining = byId('daily-macros-remaining').props.accessibilityLabel as string;
  // 2000 − 1200 + 300 = 1100
  expect(remaining).toContain('2,000');
  expect(remaining).toContain('1,200');
  expect(remaining).toContain('300');
  expect(remaining).toContain('te quedan 1,100 kcal');
  expect(byId('daily-macros-protein').props.accessibilityLabel).toContain('90 de 150 gramos. Te quedan 60 g');
  expect(byId('daily-macros-carbs').props.accessibilityLabel).toContain('Te quedan 60 g');
  expect(byId('daily-macros-fat').props.accessibilityLabel).toContain('35 de 60 gramos');
  expect(textOf(r.root)).toContain(i18n.t('dailyMacros.goalByHand'));
});

it('typing exercise and saving adds it to what is left, and keeps it for the day', async () => {
  await act(async () => { r = create(<DailyMacrosScreen />); });
  await flush();
  expect(byId('daily-macros-remaining').props.accessibilityLabel).toContain('te quedan 800 kcal');
  const field = r.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.label === i18n.t('dailyMacros.exerciseField'))[0]!;
  await act(async () => { field.props.onChangeText('250'); });
  const save = r.root.findAll((n) => n.props.title === i18n.t('dailyMacros.exerciseSave') && typeof n.props.onPress === 'function')[0]!;
  await act(async () => { await save.props.onPress(); });
  expect(mockKv.exerciseKcal).toEqual({ '2026-12-17': 250 });
  expect(byId('daily-macros-remaining').props.accessibilityLabel).toContain('te quedan 1,050 kcal');
});

it('going over says so', async () => {
  mockState = { goals: { ...GOALS, kcal: 1000, custom: false } };
  await act(async () => { r = create(<DailyMacrosScreen />); });
  await flush();
  expect(byId('daily-macros-remaining').props.accessibilityLabel).toContain('te pasaste por 200 kcal');
  expect(textOf(r.root)).toContain(i18n.t('dailyMacros.goalFromData'));
});

it('leads to logging food and to changing the calories by hand', async () => {
  await act(async () => { r = create(<DailyMacrosScreen />); });
  await flush();
  const press = async (title: string) => {
    const b = r.root.findAll((n) => n.props.title === title && typeof n.props.onPress === 'function')[0]!;
    await act(async () => { b.props.onPress(); });
  };
  await press(i18n.t('dailyMacros.changeCalories'));
  expect(mockPush).toHaveBeenLastCalledWith('/goals');
  await press(i18n.t('dailyMacros.logFood'));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/add', params: expect.objectContaining({ date: '2026-12-17' }) });
});
