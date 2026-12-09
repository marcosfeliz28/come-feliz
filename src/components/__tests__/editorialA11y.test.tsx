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
import { applyTextSize } from '../../theme';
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
    const r = render(<NutritionCard entries={[{ id: 1, name: 'Avena', meal: 'breakfast', kcal: 357.4 } as unknown as LogEntry]} onMeal={noop} />);
    const l = labels(r);
    expect(l).toContain('Desayuno: registrado, 357 kcal');
    expect(l.some((x) => x.endsWith('sin registrar'))).toBe(true);
  });

  test('point 85: «Nutrición» lists the four meals, Meriendas included, with words beside the tick', () => {
    const entries = [{ id: 1, name: 'Galletas', meal: 'snack', kcal: 120 } as unknown as LogEntry];
    const r = render(<NutritionCard entries={entries} onMeal={noop} />);
    expect([...new Set(labels(r))]).toEqual(['Desayuno: sin registrar', 'Almuerzo: sin registrar', 'Cena: sin registrar', 'Meriendas: registrado, 120 kcal']);
    const words = r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => n.props.children);
    expect(words).toContain('120 kcal');
    expect(words).toContain(es.editorial.mealTodoShort);
    // «Sin números»: the state in words, no calories.
    const hidden = render(<NutritionCard entries={entries} onMeal={noop} hideNumbers />);
    expect(labels(hidden)).toContain('Meriendas: registrado');
    expect(hidden.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => n.props.children)).toContain(es.editorial.mealDoneShort);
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

  test('system setting row is one button stop: named by its text with its state, the hint says how to change it (D3, QA 52 item 22)', () => {
    const onPress = jest.fn();
    const r = render(<SystemSettingRow icon="moon-outline" title="Modo oscuro" hint="Sigue a tu teléfono. Toca para elegirlo en la app." on stateLabel="activado" onPress={onPress} />);
    const row = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button' && n.props.accessible !== false && n.props.accessibilityLabel === 'Modo oscuro, activado');
    expect(row).toHaveLength(1);
    expect(row[0].props.accessibilityHint).toBe('Sigue a tu teléfono. Toca para elegirlo en la app.');
    expect(r.root.findAll((n) => n.props.importantForAccessibility === 'no-hide-descendants' && n.props.accessibilityLabel !== undefined)).toHaveLength(0);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('tab bar', () => {
    test('shows five labelled direct destinations plus fixed More and opens Progress and Settings', () => {
    mockScheme = 'dark';
    const routes = ['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings'].map((name) => ({ key: name, name }));
    const descriptors = Object.fromEntries(routes.map((r) => [r.key, { options: { title: r.name } }]));
    const navigation = { emit: () => ({ defaultPrevented: false }), navigate: jest.fn() };
    const r = render(<EdTabBar {...({ state: { index: 2, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />);

    const direct = r.root.findAll((n) => n.props.accessibilityRole === 'tab' && n.props.accessibilityState && typeof n.type === 'string');
    expect(direct.map((tab) => tab.props.accessibilityState.selected)).toEqual([false, false, true, false, false]);
    expect(direct.every((tab) => typeof tab.props.accessibilityLabel === 'string' && tab.props.accessibilityLabel.length > 0)).toBe(true);

      for (const title of ['index', 'training', 'log', 'plans', 'coach']) {
        const visibleLabel = r.root.findAll(
          (n) => typeof n.type === 'string' && n.props.children === title && n.props.numberOfLines === 1,
        )[0];
        expect(StyleSheet.flatten(visibleLabel.props.style).fontSize).toBe(16);
        expect(visibleLabel.props.adjustsFontSizeToFit).toBeUndefined();
      }

    const more = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'Más opciones' && typeof n.props.onPress === 'function')[0];
    expect(more.props.accessibilityState).toEqual({ expanded: false, selected: false });
      const moreVisible = r.root.findAll(
        (n) => typeof n.type === 'string' && n.props.children === 'Más' && n.props.numberOfLines === 1,
      )[0];
      expect(StyleSheet.flatten(moreVisible.props.style).fontSize).toBe(16);
      const horizontalRail = r.root.findAll(
        (n) => n.props.horizontal === true && n.props.showsHorizontalScrollIndicator === false,
      )[0];
      expect(horizontalRail.findAll((n) => n.props.accessibilityLabel === 'Más opciones')).toHaveLength(0);
    act(() => more.props.onPress());

    const settings = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'settings' && typeof n.props.onPress === 'function')[0];
    act(() => settings.props.onPress());
    expect(navigation.navigate).toHaveBeenCalledWith('settings', { fromTabMenu: '1' });

      expect(horizontalRail).toBeTruthy();
  });

  // QA 35: the bar follows the app text preference only while every destination surely fits (edTabBarLargeText.test.tsx);
  // otherwise it keeps the 16 dp floor. The More menu keeps the preferred size.
  test.each([['small', 16], ['xlarge', 16]] as const)('keeps the floor whatever the app text preference (%s)', (size, expectedMinimum) => {
    const routes = ['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings'].map((name) => ({ key: name, name }));
    const descriptors = Object.fromEntries(routes.map((route) => [route.key, { options: { title: route.name } }]));
    const navigation = { emit: () => ({ defaultPrevented: false }), navigate: jest.fn() };
    try {
      applyTextSize(size);
      const r = render(<EdTabBar {...({ state: { index: 2, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />);
        const visibleLabels = r.root.findAll(
          (n) => typeof n.type === 'string' && n.props.numberOfLines === 1 && ['index', 'training', 'log', 'plans', 'coach', 'Más'].includes(String(n.props.children)),
        );
        expect(visibleLabels).toHaveLength(6);
        expect(visibleLabels.every((label) => StyleSheet.flatten(label.props.style).fontSize >= expectedMinimum)).toBe(true);
        expect(visibleLabels.every((label) => label.props.adjustsFontSizeToFit === undefined)).toBe(true);
        if (size === 'small') {
          expect(visibleLabels.every((label) => StyleSheet.flatten(label.props.style).fontSize === 16)).toBe(true);
        }
    } finally {
      applyTextSize('normal');
    }
  });

  test('marks More when Progress is the current destination', () => {
    const routes = ['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings'].map((name) => ({ key: name, name }));
    const descriptors = Object.fromEntries(routes.map((r) => [r.key, { options: { title: r.name } }]));
    const navigation = { emit: () => ({ defaultPrevented: false }), navigate: jest.fn() };
    const r = render(<EdTabBar {...({ state: { index: 5, routes }, descriptors, navigation } as unknown as React.ComponentProps<typeof EdTabBar>)} />);
    const more = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'Más opciones')[0];
    expect(more.props.accessibilityState.selected).toBe(true);
    expect(labels(r)).toContain('Más opciones');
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
