/*
 * QA 52 (agent F, c20): chips and segmented choices did not announce which one was chosen (only «selected», which the
 * accessibility tree and TalkBack did not report as a state), and switch rows carried a second, unnamed switch. The
 * shared components now announce a checked state and make each switch row one named switch.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { choiceA11y, switchRowA11y } from '../../lib/a11yState';
import { GChip, GSwitchRow } from '../Galaxy';
import { Chip, Segmented, SwitchRow } from '../ui';

jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

let r: ReactTestRenderer;
const render = (el: React.ReactElement) => { act(() => { r = create(el); }); return r; };
afterEach(() => act(() => r?.unmount()));
const hosts = (pred: (n: ReactTestInstance) => boolean) => r.root.findAll((n) => typeof n.type === 'string' && pred(n));

describe('choiceA11y', () => {
  it('one of a few is a checked radio; on/off is a checked toggle; an action has no checked state', () => {
    expect(choiceA11y(true)).toMatchObject({ accessibilityRole: 'radio', accessibilityState: { checked: true, selected: true }, 'aria-checked': true });
    expect(choiceA11y(false, 'toggle')).toMatchObject({ accessibilityRole: 'togglebutton', accessibilityState: { checked: false } });
    expect(choiceA11y(false, 'action')).toEqual({ accessibilityRole: 'button', accessibilityState: { selected: false } });
  });

  it('a switch row is one named switch with its state', () => {
    expect(switchRowA11y('Agua', true, 'Cada 2 horas')).toEqual({
      accessible: true, accessibilityLabel: 'Agua', accessibilityHint: 'Cada 2 horas', accessibilityState: { checked: true },
    });
  });
});

describe('shared choice controls announce what is chosen', () => {
  it('Chip: checked radio by default, toggle and action on request', () => {
    render(<>
      <Chip label="Almuerzo" selected onPress={() => undefined} />
      <Chip label="Cena" selected={false} onPress={() => undefined} />
      <Chip label="lun" accessibilityLabel="lunes" kind="toggle" selected onPress={() => undefined} />
      <Chip label="Mapa" kind="action" selected={false} onPress={() => undefined} />
    </>);
    const radios = hosts((n) => n.props.accessibilityRole === 'radio');
    expect(radios.map((n) => n.props.accessibilityState)).toEqual([{ checked: true, selected: true }, { checked: false, selected: false }]);
    const toggle = hosts((n) => n.props.accessibilityRole === 'togglebutton');
    expect(toggle).toHaveLength(1);
    expect(toggle[0]!.props.accessibilityState.checked).toBe(true);
    expect(toggle[0]!.props.accessibilityLabel).toBe('lunes');
    const action = hosts((n) => n.props.accessibilityRole === 'button');
    expect(action).toHaveLength(1);
    expect(action[0]!.props.accessibilityState.checked).toBeUndefined();
  });

  it('Segmented (Mujer/Hombre…) marks the chosen option as checked', () => {
    render(<Segmented options={[{ value: 'f', label: 'Mujer' }, { value: 'm', label: 'Hombre' }]} value="m" onChange={() => undefined} snug />);
    expect(hosts((n) => n.props.accessibilityRole === 'radio').map((n) => n.props.accessibilityState.checked)).toEqual([false, true]);
  });

  it('GChip: the guide\'s sets are checked toggles', () => {
    render(<GChip label="Serie 1" accessibilityLabel="Serie 1 de Sentadilla" kind="toggle" selected onPress={() => undefined} />);
    const chip = hosts((n) => n.props.accessibilityRole === 'togglebutton');
    expect(chip).toHaveLength(1);
    expect(chip[0]!.props.accessibilityState).toEqual({ checked: true, selected: true });
  });
});

describe.each([
  ['SwitchRow', (on: boolean, change: (v: boolean) => void) => <SwitchRow title="Tu nombre" subtitle="Se envía" value={on} onValueChange={change} />],
  ['GSwitchRow', (on: boolean, change: (v: boolean) => void) => <GSwitchRow title="Tu nombre" subtitle="Se envía" value={on} onValueChange={change} />],
])('%s', (_name, make) => {
  it('is one accessible switch, named and with its state; the inner Switch is hidden and unnamed', () => {
    const change = jest.fn();
    render(make(true, change));
    const rows = hosts((n) => n.props.accessibilityRole === 'switch' && n.props.accessible === true);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.props.accessibilityLabel).toBe('Tu nombre');
    expect(rows[0]!.props.accessibilityState).toEqual({ checked: true });
    const inner = r.root.findAll((n) => n.props.onValueChange === change && n !== rows[0] && typeof n.type !== 'string' && n.props.value === true && n.props.importantForAccessibility !== undefined);
    expect(inner.length).toBeGreaterThan(0);
    for (const node of inner) {
      expect(node.props.importantForAccessibility).toBe('no-hide-descendants');
      expect(node.props.accessible).toBe(false);
      expect(node.props.accessibilityLabel).toBeUndefined();
    }
    const press = r.root.findAll((n) => n.props.accessibilityRole === 'switch' && typeof n.props.onPress === 'function')[0]!;
    act(() => press.props.onPress());
    expect(change).toHaveBeenCalledWith(false);
  });
});
