import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { TuDiaCard } from '../TuDiaCard';

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

type Props = React.ComponentProps<typeof TuDiaCard>;
const totals = { kcal: 1120, protein: 62, carbs: 130, fat: 37 } as Props['totals'];
const goals = { kcal: 2000, protein: 120, carbs: 250, fat: 70 };
const zero = { kcal: 0, protein: 0, carbs: 0, fat: 0 } as Props['totals'];
const props = (over: Partial<Props>): Props => ({ totals, goals, empty: false, view: 'kcal', onToggleView: jest.fn(), onEditGoal: jest.fn(), ...over });

const mounted: ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach((r) => r.unmount())));
beforeEach(() => i18n.changeLanguage('es'));

async function render(p: Props): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<TuDiaCard {...p} />);
  });
  mounted.push(r);
  return r;
}
type Json = { type: string; children?: (Json | string)[] | null };
/** The visible words of the card: the strings inside Text nodes, joined with «|». */
function visible(node: Json | string | null | (Json | string)[]): string[] {
  if (node === null) return [];
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(visible);
  return node.type === 'Text' ? [(node.children ?? []).filter((c): c is string => typeof c === 'string').join('')] : (node.children ?? []).flatMap(visible);
}
const dump = (r: ReactTestRenderer) => visible(r.toJSON() as Json).join('|');
const labels = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.props.accessibilityLabel === 'string').map((n) => n.props.accessibilityLabel as string);

describe('TuDiaCard states', () => {
  test('with data: real calories, goal, what is left and the three macros; no sample pill', async () => {
    const r = await render(props({}));
    const s = dump(r);
    expect(s).toContain('Tu día, de un vistazo');
    expect(s).toContain('registradas');
    expect(s).toContain('Te quedan');
    expect(s).toContain('62 / 120');
    expect(s).not.toContain('EJEMPLO');
    expect(labels(r).some((l) => l.includes('Te quedan 880 kcal'))).toBe(true);
  });

  test('above the goal it says so in words', async () => {
    const r = await render(props({ totals: { ...totals, kcal: 2300 } as Props['totals'] }));
    expect(dump(r)).toContain('Por encima de la meta');
    expect(labels(r).some((l) => l.includes('300 kcal por encima de tu meta'))).toBe(true);
  });

  test('empty: «Sin registros», no zero as a record, no remaining and no macro bars; the goal stays', async () => {
    const r = await render(props({ empty: true, totals: zero }));
    const s = dump(r);
    expect(s).toContain('Sin registros');
    expect(s).toContain('Aún no has registrado nada');
    expect(s).toContain('Meta');
    expect(s).not.toContain('registradas');
    expect(s).not.toContain('Te quedan');
    expect(s).not.toContain('0 / 120');
    expect(visible(r.toJSON() as Json).filter((w) => /^\s*0\s*$/.test(w))).toEqual([]);
  });

  test('«Sin números»: meals in words, no kcal, goal or macros', async () => {
    const r = await render(props({ hideNumbers: true, mealsLogged: 2 }));
    const s = dump(r);
    expect(s).toContain('2 comidas anotadas hoy');
    expect(s).toContain('Sin cifras, a tu ritmo.');
    expect(s).not.toContain('kcal');
    expect(s).not.toContain('/ 120');
    expect(s).not.toContain('1120');
    expect(labels(r)[0]).toBe('2 comidas anotadas hoy. Proteína, vegetales y una grasa en tu plato. Sin cifras, a tu ritmo.');
  });

  test('«Sin números» with nothing logged says it without a zero', async () => {
    const r = await render(props({ hideNumbers: true, empty: true, totals: zero, mealsLogged: 0 }));
    expect(dump(r)).toContain('Todavía no anotas nada hoy');
    expect(dump(r)).not.toContain('kcal');
  });

  test('English parity', async () => {
    await i18n.changeLanguage('en');
    const r = await render(props({}));
    const s = dump(r);
    expect(s).toContain('Your day at a glance');
    expect(s).toContain('logged');
    expect(s).toContain('Left');
    const m = await render(props({ view: 'macros' }));
    expect(dump(m)).toContain('P 52%');
    expect(dump(m)).toContain('F 53%');
  });

  test('macro view shows P / C / G percentages and the ring is a button that toggles', async () => {
    const onToggleView = jest.fn();
    const r = await render(props({ view: 'macros', onToggleView }));
    // Spanish: «52 %» with a narrow no-break space (DS-074, formatPercent).
    expect(dump(r)).toContain('P 52\u202F%');
    expect(dump(r)).toContain('G 53\u202F%');
    const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function')[0]!;
    act(() => button.props.onPress());
    expect(onToggleView).toHaveBeenCalledTimes(1);
  });

  test('the goal button edits the goal and has an accessible label', async () => {
    const onEditGoal = jest.fn();
    const r = await render(props({ onEditGoal }));
    const goal = r.root.find((n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Meta 2'));
    act(() => goal.props.onPress());
    expect(onEditGoal).toHaveBeenCalledTimes(1);
  });

  test('reduced motion: the pressed ring does not move', async () => {
    act(() => useApp.setState({ reduceMotion: 'on' } as never));
    const r = await render(props({}));
    const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.style === 'function')[0]!;
    expect(button.props.style({ pressed: true }).transform).toEqual([]);
    act(() => useApp.setState({ reduceMotion: 'off' } as never));
    const r2 = await render(props({}));
    const b2 = r2.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.style === 'function')[0]!;
    expect(b2.props.style({ pressed: true }).transform).toEqual([{ translateY: 1 }]);
    act(() => useApp.setState({ reduceMotion: 'system' } as never));
  });
});
