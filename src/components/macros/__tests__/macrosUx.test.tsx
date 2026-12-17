/* Points 71, 74, 76 and 87 in Macros: plain language, «Usar como mi meta diaria», rounded prefills and tabs for screen readers. */
import { Alert } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../../i18n';
import { en } from '../../../i18n/en';
import { es } from '../../../i18n/es';
import type { Goals, Profile } from '../../../lib/types';
import { useApp } from '../../../store/app';
import { Field } from '../../ui';
import { estimateGuestMacros, initialMacrosDraft } from '../guestMacros';
import { MacrosAreaNav } from '../MacrosAreaNav';
import { roundMacrosDraft, withExactPrefill } from '../macrosDraftDisplay';
import { MacrosSimple } from '../MacrosSimple';
import { UseAsGoal } from '../UseAsGoal';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), replace: jest.fn() }, useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(textOf).join(''));
const initialApp = useApp.getState();

/** Yokasta of the audit: 5 ft 4 in, 165 lb, stored in metric as the app does. */
const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 162.6, weightKg: 74.84, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'imperial' };

beforeEach(async () => {
  await i18n.changeLanguage('es');
  useApp.setState(initialApp, true);
});

describe('point 71: no developer wording in Macros', () => {
  const BANNED = /parche|identidad|derecho|candidata|fabrica|l[oó]gica existente|validaci[oó]n(es)? existente|persistente|capacidad local|patch|identity|entitlement|candidate|invent|existing (calculator|validation)|this version/i;
  it.each([
    ['es', es.macrosArea],
    ['en', en.macrosArea],
  ] as const)('%s: every Macros text speaks to the person', (_lang, block) => {
    const offending = Object.entries(block).filter(([, value]) => typeof value === 'string' && BANNED.test(value));
    expect(offending).toEqual([]);
  });
  it('both languages have the same Macros texts', () => {
    expect(Object.keys(en.macrosArea).sort()).toEqual(Object.keys(es.macrosArea).sort());
  });
});

describe('point 76: the prefill is rounded for reading, never for the result', () => {
  it('no «4.0157 in» or «164.99396 lb»', () => {
    const raw = initialMacrosDraft(PROFILE);
    const shown = roundMacrosDraft(raw);
    expect(shown.heightFt).toBe('5');
    expect(shown.heightIn).toBe('4');
    expect(shown.weight).toBe('165');
    expect(shown.heightIn.replace('.', '').length).toBeLessThanOrEqual(3);
  });
  it('inches that round up to 12 carry into the next foot', () => {
    const raw = { ...initialMacrosDraft(PROFILE), heightFt: '5', heightIn: '11.96' };
    expect(roundMacrosDraft(raw)).toMatchObject({ heightFt: '6', heightIn: '0' });
  });
  it('untouched fields are calculated with the exact profile numbers; typed ones as typed', () => {
    const raw = initialMacrosDraft(PROFILE);
    const prefill = { raw, shown: roundMacrosDraft(raw) };
    expect(withExactPrefill(prefill.shown, prefill)).toEqual(raw);
    const now = new Date(2026, 11, 7);
    expect(estimateGuestMacros(withExactPrefill(prefill.shown, prefill), PROFILE, now)).toEqual(estimateGuestMacros(raw, PROFILE, now));
    const typed = { ...prefill.shown, weight: '160' };
    expect(withExactPrefill(typed, prefill).weight).toBe('160');
    expect(withExactPrefill(typed, prefill).heightIn).toBe(raw.heightIn);
  });
  it('the form shows the rounded numbers', async () => {
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<MacrosSimple baseProfile={PROFILE} initialGoals={null} onResult={jest.fn()} />); });
    const values = r.root.findAllByType(Field).map((f) => f.props.value as string);
    expect(values).toEqual(expect.arrayContaining(['5', '4', '165']));
    expect(values.some((v) => /\.\d{2,}/.test(v))).toBe(false);
    await act(async () => r.unmount());
  });
});

describe('point 74: «Usar como mi meta diaria»', () => {
  const stored: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2600, custom: false };
  const result: Goals = { kcal: 1410, protein: 176, carbs: 81, fat: 42, waterMl: 2400, custom: false };

  function withStore() {
    const saveGoals = jest.fn(async (goals: Goals) => { useApp.setState({ goals }); });
    useApp.setState({ profile: PROFILE, goals: stored, saveGoals });
    return saveGoals;
  }
  const pressText = async (r: ReactTestRenderer, label: string) => {
    const node = r.root.findAll((n) => typeof n.props.onPress === 'function' && (n.props.accessibilityLabel === label || textOf(n) === label))[0];
    await act(async () => { node.props.onPress(); });
    await act(async () => { await new Promise((done) => setTimeout(done, 0)); });
  };

  it('asks first, saves kcal and macros (water stays) and Deshacer puts the previous goals back', async () => {
    const saveGoals = withStore();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => buttons?.find((b) => b.style !== 'cancel')?.onPress?.());
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<UseAsGoal result={result} />); });
    await pressText(r, es.macrosArea.useAsGoal);
    expect(alert).toHaveBeenCalledWith(es.macrosArea.useAsGoalConfirmTitle, expect.stringContaining('1,410 kcal'), expect.any(Array));
    expect(saveGoals).toHaveBeenLastCalledWith({ kcal: 1410, protein: 176, carbs: 81, fat: 42, waterMl: 2600, custom: true });
    expect(textOf(r.root)).toContain('Listo: tu meta diaria es 1,410 kcal.');
    expect(mockPush).toHaveBeenLastCalledWith('/daily-macros');
    await pressText(r, es.common.undo);
    expect(saveGoals).toHaveBeenLastCalledWith(stored);
    expect(useApp.getState().goals).toEqual(stored);
    await act(async () => r.unmount());
  });

  it('cancelling the confirmation changes nothing', async () => {
    const saveGoals = withStore();
    jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<UseAsGoal result={result} />); });
    await pressText(r, es.macrosArea.useAsGoal);
    expect(saveGoals).not.toHaveBeenCalled();
    await act(async () => r.unmount());
  });

  it('goals the app cannot keep are not saved, and it says so', async () => {
    const saveGoals = jest.fn(async () => { throw new Error('goal_out_of_range:kcal'); });
    useApp.setState({ profile: PROFILE, goals: stored, saveGoals });
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => buttons?.find((b) => b.style !== 'cancel')?.onPress?.());
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<UseAsGoal result={result} />); });
    await pressText(r, es.macrosArea.useAsGoal);
    expect(textOf(r.root)).toContain(es.macrosArea.useAsGoalError);
    expect(useApp.getState().goals).toEqual(stored);
    await act(async () => r.unmount());
  });

  it('a guest is offered a profile and then «Mis macros de hoy»; the current goal is not offered again but the day is', async () => {
    let r!: ReactTestRenderer;
    await act(async () => { r = create(<UseAsGoal result={result} />); });
    expect(r.root.findAll((n) => typeof n.props.onPress === 'function' && textOf(n) === es.macrosArea.useAsGoal)).toHaveLength(0);
    await pressText(r, es.macrosArea.guestSeeDaily);
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/onboarding', params: { returnTo: '/daily-macros' } });
    await act(async () => r.unmount());
    useApp.setState({ profile: PROFILE, goals: { ...result, waterMl: 2600 } });
    await act(async () => { r = create(<UseAsGoal result={result} />); });
    expect(textOf(r.root)).toContain(es.macrosArea.useAsGoalCurrent);
    await pressText(r, es.macrosArea.seeDailyMacros);
    expect(mockPush).toHaveBeenLastCalledWith('/daily-macros');
    await act(async () => r.unmount());
  });
});

describe('point 87: the Macros sections are tabs', () => {
  it('a tablist of tabs with the selected one marked, labels of at least 12', async () => {
    let r!: ReactTestRenderer;
    const items = [
      { id: 'a', label: 'Estimar', icon: 'calculator-outline' },
      { id: 'b', label: 'Resultado', icon: 'pie-chart-outline' },
    ] as const;
    await act(async () => { r = create(<MacrosAreaNav items={items} value="b" onChange={jest.fn()} />); });
    expect(r.root.findAll((n) => n.props.accessibilityRole === 'tablist').length).toBeGreaterThan(0);
    const tabs = r.root.findAll((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function');
    const states = [...new Map(tabs.map((tab) => [textOf(tab), tab.props.accessibilityState.selected])).entries()];
    expect(states).toEqual([['Estimar', false], ['Resultado', true]]);
    const sizes = r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.style].flat(3).reduce((size, s) => s?.fontSize ?? size, 0));
    expect(Math.min(...sizes.filter((s) => s > 0))).toBeGreaterThanOrEqual(12);
    await act(async () => r.unmount());
  });
});
