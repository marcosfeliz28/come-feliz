import { Switch } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { SystemSettingRow } from '../ajustesEditorial';
import { CalorieChart, columnBox, LineChart, MIN_TARGET } from '../charts';
import { WeekWeightCard } from '../progresoEditorial';
import { SWITCH_HIT_SLOP, SwitchRow } from '../ui';
import { ZoneDetailScreen } from '../zoneDetailEditorial';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() }, useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
beforeEach(() => i18n.changeLanguage('es'));

async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  mounted.push(r);
  return r;
}
/** Gives a component its measured width (what the device does on layout). */
const layout = (r: ReactTestRenderer, width: number) =>
  act(() => r.root.findAll((n) => typeof n.props.onLayout === 'function').forEach((n) => (n.props.onLayout as (e: unknown) => void)({ nativeEvent: { layout: { width, height: 200 } } })));
const byRole = (r: ReactTestRenderer, role: string) => r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === role);

/** The slop plus the drawn size is at least 44 on each side. */
function reach(slop: { top?: number; bottom?: number; left?: number; right?: number }, w: number, h: number) {
  return { w: w + (slop.left ?? 0) + (slop.right ?? 0), h: h + (slop.top ?? 0) + (slop.bottom ?? 0) };
}

describe('switches (Hoy, Ajustes)', () => {
  it('SwitchRow widens the touch area to 44 x 44 around the 40 x 20 switch and keeps its name', async () => {
    const r = await render(<SwitchRow title="Terminé de anotar este día" value onValueChange={jest.fn()} />);
    const sw = r.root.findByType(Switch);
    expect(sw.props.hitSlop).toBe(SWITCH_HIT_SLOP);
    const { w, h } = reach(SWITCH_HIT_SLOP, 40, 20);
    expect(w).toBeGreaterThanOrEqual(44);
    expect(h).toBeGreaterThanOrEqual(44);
    // One TalkBack stop (D3): the row carries the name and the checked state; the native switch is hidden.
    expect(sw.props.importantForAccessibility).toBe('no-hide-descendants');
    const row = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'switch' && n.props.accessible === true);
    expect(row).toHaveLength(1);
    expect(row[0].props.accessibilityLabel).toBe('Terminé de anotar este día');
    expect(row[0].props.accessibilityState).toEqual({ checked: true });
    expect(sw.props.style).toBeUndefined(); // the drawn size is not touched
  });

  it('«Modo oscuro» and «Reducir movimiento» no longer look disabled: no switch, the state in words, a tap goes to the control (QA 52 item 22)', async () => {
    const onPress = jest.fn();
    const r = await render(<SystemSettingRow icon="moon-outline" title="Modo oscuro" hint="Sigue a tu teléfono. Toca para elegirlo en la app." on={false} stateLabel="desactivado" onPress={onPress} />);
    expect(r.root.findAllByType(Switch)).toHaveLength(0);
    const row = r.root.find((n) => typeof n.type !== 'string' && n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === 'Modo oscuro, desactivado');
    expect(row.props.accessibilityState?.disabled).not.toBe(true);
    await act(async () => row.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(r.root.findAll((n) => n.props.children === 'Desactivado')).not.toHaveLength(0);
  });
});

describe('Progreso charts', () => {
  const bars = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d, i) => ({ label: d.slice(0, 3), longLabel: d, value: i % 2 ? 1800 : null }));
  const weekChart = (
    <CalorieChart bars={bars} goal={2000} goalLabel="Meta" formatValue={(v) => `${v} kcal`} noRecord="Sin registro" hint="Toca una barra" tableLabels={{ show: 'Ver tabla', hide: 'Ocultar tabla' }} />
  );

  it.each([390, 320])('weekday bar columns are at least 44 wide, inside the chart and in order at %i px', async (screen) => {
    const r = await render(weekChart);
    const chartW = screen - 32 - 32; // screen minus page and card padding
    layout(r, chartW);
    const cols = r.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button' && typeof n.props.accessibilityLabel === 'string' && /kcal|Sin registro/.test(n.props.accessibilityLabel as string));
    expect(cols).toHaveLength(7);
    const flat = (n: ReactTestInstance) => Object.assign({}, ...[n.props.style].flat(5).filter(Boolean)) as { left: number; width: number };
    for (const c of cols) {
      const s = flat(c);
      expect(s.width).toBeGreaterThanOrEqual(MIN_TARGET);
      expect(s.left).toBeGreaterThanOrEqual(0);
      expect(s.left + s.width).toBeLessThanOrEqual(chartW);
    }
    const centers = cols.map((c) => flat(c).left + flat(c).width / 2);
    expect([...centers].sort((a, b) => a - b)).toEqual(centers);
  });

  it('columnBox keeps the slot width when there are many bars, so neighbours do not overlap', () => {
    expect(columnBox(3, 10, 54, 400, 30).width).toBe(10);
    expect(columnBox(0, 27, 54, 300, 7)).toEqual({ left: 54 + 13.5 - 22, width: 44 });
    expect(columnBox(6, 27, 54, 243, 7).left + 44).toBeLessThanOrEqual(243);
  });

  it('the line chart (weight) is an image carrying its summary', async () => {
    const r = await render(
      <LineChart points={[{ x: 1, value: 65 }, { x: 2, value: 64 }]} formatValue={(v) => `${v} kg`} accessibilityLabel="Peso: un punto por cada registro" />,
    );
    const img = byRole(r, 'image');
    expect(img).toHaveLength(1);
    expect(img[0].props.accessibilityLabel).toBe('Peso: un punto por cada registro. Primer registro: 65 kg. Último: 64 kg.');
  });

  it('the 7-day weight chart is an image carrying its summary', async () => {
    const days = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];
    const r = await render(<WeekWeightCard days={days} weights={[{ date: days[0], value: 65 }, { date: days[6], value: 64 }]} unit="kg" locale="es" onLog={jest.fn()} />);
    const img = byRole(r, 'image');
    expect(img).toHaveLength(1);
    expect(img[0].props.accessibilityLabel).toMatch(/^Peso de los últimos 7 días/);
  });
});

describe('Zona Dorsales', () => {
  it('has no list role over its buttons (aria-required-children)', async () => {
    const r = await render(<ZoneDetailScreen zone="lats" onBack={jest.fn()} onBrowseCatalog={jest.fn()} />);
    expect(byRole(r, 'list')).toHaveLength(0);
    expect(byRole(r, 'button').length).toBeGreaterThan(0);
  });
});
