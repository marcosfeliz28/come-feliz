import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import type { LogEntry } from '../../lib/types';
import { EdTabBar } from '../EdTabBar';
import { WaterCard, NutritionCard, MealPhotoCard, TodayPlanCard, BalanceCard } from '../hoyEditorial';
import { WeekWeightCard } from '../progresoEditorial';
import { CoachRows } from '../coachEditorial';
import { SystemSettingRow } from '../ajustesEditorial';
import { es } from '../../i18n/es';
import { en } from '../../i18n/en';

let mockScheme: 'light' | 'dark' = 'dark';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => mockScheme }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../FoodArt', () => ({ FoodArt: () => null }));

jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const noop = () => {};
const mounted: ReactTestRenderer[] = [];
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
});
function render(el: React.ReactElement): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
const labels = (r: ReactTestRenderer) =>
  r.root
    .findAll((n) => typeof n.props.accessibilityLabel === 'string')
    .map((n) => n.props.accessibilityLabel as string);

describe.each(['dark', 'light'] as const)('editorial a11y (%s)', (mode) => {
  beforeEach(() => {
    mockScheme = mode;
    return i18n.language === 'es' ? undefined : i18n.changeLanguage('es');
  });

  test('water card: a goal of 0 and a missing amount do not crash and say there is no goal', () => {
    const r = render(<WaterCard ml={0} goalMl={0} onChange={noop} />);
    expect(labels(r).some((l) => l.includes('sin meta'))).toBe(true);
    expect(() => render(<WaterCard ml={Number.NaN} goalMl={Number.NaN} onChange={noop} />)).not.toThrow();
  });

  test('water card: the +250 button has a label and the amount is a live region', () => {
    const r = render(<WaterCard ml={500} goalMl={2000} onChange={noop} />);
    expect(labels(r)).toContain(es.diary.waterAdd);
    const live = r.root.findAll((n) => n.props.accessibilityLiveRegion === 'polite');
    expect(live.length).toBeGreaterThan(0);
  });

  test('water card: adding a glass calls onChange with the new total', async () => {
    const onChange = jest.fn();
    const r = render(<WaterCard ml={500} goalMl={2000} onChange={onChange} />);
    const add = r.root.findAll((n) => n.props.accessibilityLabel === es.diary.waterAdd && typeof n.props.onPress === 'function')[0];
    await act(async () => {
      add.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith(750);
  });

  test('meal card: no meals, and a very long food name, render with a label', () => {
    const empty = render(<MealPhotoCard entries={[]} onOpen={noop} onAdd={noop} />);
    expect(labels(empty).some((l) => l.includes(es.editorial.mealCardEmptyAction))).toBe(true);
    const long = { id: 1, name: 'Sancocho '.repeat(40), meal: 'lunch' } as unknown as LogEntry;
    const r = render(<MealPhotoCard entries={[long]} onOpen={noop} onAdd={noop} />);
    expect(labels(r).some((l) => l.includes('Sancocho'))).toBe(true);
  });

  test('nutrition meals expose a label that says if they are logged', () => {
    const r = render(<NutritionCard entries={[{ id: 1, name: 'Avena', meal: 'breakfast' } as unknown as LogEntry]} onMeal={noop} />);
    const l = labels(r);
    expect(l).toContain('Desayuno: registrado');
    expect(l.some((x) => x.endsWith('sin registrar'))).toBe(true);
  });

  test('plan card: habits are checkboxes with their state; no habits is not an error', () => {
    const state = { habits: [{ id: 'h1', name: 'Caminar' }], done: {} } as never;
    const r = render(<TodayPlanCard state={state} date="2026-11-26" error={false} onToggle={noop} onOpenHabits={noop} label={(h) => h.name ?? ''} />);
    const boxes = r.root.findAll((n) => n.props.accessibilityRole === 'checkbox' && n.props.accessibilityState);
    expect(boxes[0].props.accessibilityState).toEqual({ checked: false });
    expect(() => render(<TodayPlanCard state={null} date="2026-11-26" error={false} onToggle={noop} onOpenHabits={noop} label={() => ''} />)).not.toThrow();
  });

  test('balance card with goals of 0 does not produce NaN widths', () => {
    expect(() => render(<BalanceCard totals={{ kcal: 10, protein: Number.NaN, carbs: 0, fat: 0 }} goals={{ kcal: 0, protein: 0, carbs: 0, fat: 0 }} />)).not.toThrow();
  });

  test('week weight card: no weights and non-numeric weights have an accessible chart label', () => {
    const days = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26'];
    const none = render(<WeekWeightCard days={days} weights={[]} unit="kg" locale="es" onLog={noop} />);
    // Premium V1 empty state: no empty chart; the sentence and the action carry the meaning.
    expect(labels(none)).not.toContain(es.editorial.weightChartA11yNone);
    expect(labels(none)).toContain(es.editorial.weightAdd);
    const bad = render(<WeekWeightCard days={days} weights={[{ date: '2026-11-26', value: Number.NaN }]} unit="kg" locale="es" onLog={noop} />);
    expect(labels(bad)).not.toContain(es.editorial.weightChartA11yNone);
    expect(labels(bad)).toContain(es.editorial.weightAdd);
  });

  test('coach rows: «Pronto» rows are read as one item, with the full «Próximamente»', () => {
    const r = render(<CoachRows rows={[{ icon: 'retos', title: 'Retos', text: 'Próximamente.', onPress: null }]} />);
    expect(labels(r)).toContain('Retos. Próximamente');
  });

  test('system setting row says its state in words', () => {
    const r = render(<SystemSettingRow icon="moon-outline" title="Modo oscuro" hint="Sigue el teléfono" on stateLabel="Activado" />);
    expect(labels(r)).toContain('Modo oscuro: Activado. Sigue el teléfono');
  });
});

describe('tab bar', () => {
  test('every tab exposes its label and selected state', () => {
    mockScheme = 'dark';
    const routes = ['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings'].map((name) => ({ key: name, name }));
    const descriptors = Object.fromEntries(routes.map((r) => [r.key, { options: { title: r.name } }]));
    const navigation = { emit: () => ({ defaultPrevented: false }), navigate: jest.fn() };
    const r = render(<EdTabBar {...({ state: { index: 2, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />);
    const tabs = r.root.findAll((n) => n.props.accessibilityRole === 'tab' && n.props.accessibilityState && typeof n.type === 'string');
    expect(tabs.map((t) => t.props.accessibilityState.selected)).toEqual([false, false, true, false, false]);
    expect(tabs.every((t) => typeof t.props.accessibilityLabel === 'string' && t.props.accessibilityLabel.length > 0)).toBe(true);
    // Progreso has no place in the bar: while it is open, Macros stays marked and pressing it goes back to Hoy.
    const onProgress = render(<EdTabBar {...({ state: { index: 5, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />);
    const marked = onProgress.root.findAll((n) => n.props.accessibilityRole === 'tab' && n.props.accessibilityState && typeof n.type === 'string');
    expect(marked.map((t) => t.props.accessibilityState.selected)).toEqual([true, false, false, false, false]);
    act(() => onProgress.root.findAll((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function')[0].props.onPress());
    expect(navigation.navigate).toHaveBeenCalledWith('index', undefined);
    // Labels never shrink below 16: no auto-fit, a fixed 16 size, and room to grow with the system's larger text.
    const labels = r.root.findAll((n) => typeof n.type === 'string' && n.props.numberOfLines === 2 && n.props.maxFontSizeMultiplier !== undefined);
    expect(labels.length).toBe(5);
    for (const l of labels) {
      expect(l.props.adjustsFontSizeToFit).toBeUndefined();
      expect(l.props.minimumFontScale).toBeUndefined();
      expect(StyleSheet.flatten(l.props.style).fontSize).toBe(16);
    }
  });
});

describe('i18n of the editorial pass', () => {
  test('time-of-day greetings and the new a11y strings exist in es and en', () => {
    for (const k of ['greetingMorning', 'greetingAfternoon', 'greetingEvening', 'waterA11yNoGoal', 'waterAnnounce', 'habitUnnamed', 'mealDoneHint', 'mealTodoHint', 'goalsHint', 'opensScreen', 'coachHowToggle', 'coachHowHint'] as const) {
      expect(es.editorial[k]).toBeTruthy();
      expect(en.editorial[k]).toBeTruthy();
      expect(en.editorial[k]).not.toBe(es.editorial[k]);
    }
  });
});
