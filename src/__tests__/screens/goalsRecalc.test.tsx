import React from 'react';
import { Alert, type AlertButton } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import GoalsScreen from '../../app/goals';
import i18n from '../../i18n';
import { formatNumber } from '../../lib/format';
import { calculateGoals } from '../../lib/nutrition';
import type { Goals, Profile } from '../../lib/types';

/* QA encargo 51/52 (grave 1): «Recalcular con mi perfil» shows the new goal and saves it only after «Usar esta meta». */

jest.mock('expo-router', () => ({
  router: { back: jest.fn(), push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 176, weightKg: 78, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };
const OWN: Goals = { kcal: 2180, protein: 160, carbs: 220, fat: 70, waterMl: 2700, custom: true };
const mockSaveGoals = jest.fn(async (_g: Goals) => {});
let mockState: { profile: Profile | null; goals: Goals | null; saveGoals: typeof mockSaveGoals };

jest.mock('../../store/app', () => ({
  useApp: (selector: (s: typeof mockState) => unknown) => selector(mockState),
  useAdvanced: () => false,
}));

let renderer: ReactTestRenderer;
const kcalField = () => renderer.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.suffix === 'kcal')[0]!;
const recalcButton = () => renderer.root.findAll((n) => n.props.title === i18n.t('settings.recalc') && typeof n.props.onPress === 'function')[0]!;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockSaveGoals.mockClear();
  mockState = { profile: PROFILE, goals: OWN, saveGoals: mockSaveGoals };
});
afterEach(() => {
  act(() => renderer?.unmount());
  jest.restoreAllMocks();
});

function render() {
  act(() => { renderer = create(<GoalsScreen />); });
}

function pressRecalc(): { title: string; message?: string; buttons?: AlertButton[] } {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  act(() => recalcButton().props.onPress());
  expect(alert).toHaveBeenCalledTimes(1);
  const [title, message, buttons] = alert.mock.calls[0]!;
  return { title, message, buttons };
}

test('a tap only asks: it shows the proposed goal and saves nothing, the form keeps the person’s goal', () => {
  render();
  const proposed = calculateGoals(PROFILE);
  const { title, message, buttons } = pressRecalc();
  expect(title).toBe(i18n.t('settings.recalcConfirmTitle'));
  expect(message).toContain(`${formatNumber(proposed.kcal, 'es')} kcal`);
  expect(message).toContain(`${formatNumber(2180, 'es')} kcal`);
  expect(message).toContain(`${formatNumber(proposed.waterMl / 1000, 'es', 1)} L`);
  expect(buttons?.map((b) => b.text)).toEqual(['Cancelar', 'Usar esta meta']);
  expect(mockSaveGoals).not.toHaveBeenCalled();
  expect(kcalField().props.value).toBe('2180');
});

test('«Cancelar» leaves the goal as it was', () => {
  render();
  const { buttons } = pressRecalc();
  const cancel = buttons!.find((b) => b.style === 'cancel')!;
  act(() => cancel.onPress?.());
  expect(mockSaveGoals).not.toHaveBeenCalled();
  expect(kcalField().props.value).toBe('2180');
});

test('«Usar esta meta» saves the calculated goal and shows it in the form', async () => {
  render();
  const proposed = calculateGoals(PROFILE);
  const { buttons } = pressRecalc();
  const use = buttons!.find((b) => b.text === 'Usar esta meta')!;
  await act(async () => { use.onPress?.(); });
  expect(mockSaveGoals).toHaveBeenCalledWith(proposed);
  expect(kcalField().props.value).toBe(String(proposed.kcal));
});

test('when the goal already is the calculated one, it says so and saves nothing', () => {
  mockState.goals = calculateGoals(PROFILE);
  render();
  const { title, buttons } = pressRecalc();
  expect(title).toBe(i18n.t('settings.recalcSame', { kcal: formatNumber(mockState.goals.kcal, 'es') }));
  expect(buttons).toBeUndefined();
  expect(mockSaveGoals).not.toHaveBeenCalled();
});

test('a hand-set goal with the calculated numbers still asks, and choosing it makes the goal calculated again', async () => {
  mockState.goals = { ...calculateGoals(PROFILE), custom: true };
  render();
  const { title, buttons } = pressRecalc();
  expect(title).toBe(i18n.t('settings.recalcConfirmTitle'));
  expect(mockSaveGoals).not.toHaveBeenCalled();
  await act(async () => { buttons!.find((b) => b.text === 'Usar esta meta')!.onPress?.(); });
  expect(mockSaveGoals).toHaveBeenCalledWith(expect.objectContaining({ custom: false }));
});

// QA 59 N1: Metas diarias wears the editorial sub-screen frame: «‹ Atrás», the brand and the serif title.
it('shows «Atrás» and the title in the editorial frame, with every field and button kept', () => {
  render();
  const back = renderer.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === i18n.t('common.back'));
  expect(back.length).toBeGreaterThan(0);
  const header = renderer.root.findAll((n) => n.props.accessibilityRole === 'header' && String(n.props.children) === i18n.t('settings.goals'));
  expect(header.length).toBeGreaterThan(0);
  expect(renderer.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.suffix !== undefined).length).toBeGreaterThanOrEqual(5);
  expect(recalcButton()).toBeDefined();
});

/* «Mantener el reparto» (Marcos, 17 Dec 2026): changing calories moves the macro grams, same percentages; off, fields are free. */
const fieldBy = (suffix: string, label: string) =>
  renderer.root.findAll((n) => typeof n.props.onChangeText === 'function' && n.props.suffix === suffix && n.props.label === label)[0]!;

it('typing calories keeps the macro split by default', async () => {
  await act(async () => { renderer = create(<GoalsScreen />); });
  await act(async () => { kcalField().props.onChangeText('2500'); });
  const protein = Number(fieldBy('g', i18n.t('macros.protein')).props.value);
  const carbs = Number(fieldBy('g', i18n.t('macros.carbs')).props.value);
  const fat = Number(fieldBy('g', i18n.t('macros.fat')).props.value);
  // OWN is 160 g protein of 2,150 macro kcal: about 29.8 %, kept at 2,500.
  expect(protein).toBe(Math.round(((160 * 4) / (160 * 4 + 220 * 4 + 70 * 9)) * 2500 / 4));
  expect(Math.abs(protein * 4 + carbs * 4 + fat * 9 - 2500)).toBeLessThanOrEqual(2);
});

it('with the switch off, calories and macros are independent', async () => {
  await act(async () => { renderer = create(<GoalsScreen />); });
  const sw = renderer.root.findAll((n) => n.props.title === i18n.t('settings.goalsKeepSplit') && typeof n.props.onValueChange === 'function')[0]!;
  await act(async () => { sw.props.onValueChange(false); });
  await act(async () => { kcalField().props.onChangeText('2500'); });
  expect(fieldBy('g', i18n.t('macros.protein')).props.value).toBe('160');
});
