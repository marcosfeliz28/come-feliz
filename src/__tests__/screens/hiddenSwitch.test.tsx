/* QA 62 (P-014): the native Switch inside a switch row is out of the accessibility tree on Android too (wrapper + no). */
import { Switch } from 'react-native';
import { act, create } from 'react-test-renderer';

import { HiddenSwitch } from '../../components/HiddenSwitch';
import { GSwitchRow } from '../../components/Galaxy';
import { SwitchRow } from '../../components/ui';

it('HiddenSwitch hides itself and its wrapper from screen readers and keeps touch props', () => {
  const onValueChange = jest.fn();
  let r!: ReturnType<typeof create>;
  act(() => { r = create(<HiddenSwitch value onValueChange={onValueChange} />); });
  const wrap = r.root.findByProps({ testID: 'hidden-switch-wrap' });
  expect(wrap.props.accessible).toBe(false);
  expect(wrap.props.importantForAccessibility).toBe('no-hide-descendants');
  const sw = r.root.findByType(Switch);
  expect(sw.props.importantForAccessibility).toBe('no-hide-descendants');
  expect(sw.props.accessible).toBe(false);
  expect(sw.props.value).toBe(true);
  sw.props.onValueChange(false);
  expect(onValueChange).toHaveBeenCalledWith(false);
});

it.each([
  ['SwitchRow', () => <SwitchRow title="Mostrar" value onValueChange={() => undefined} />],
  ['GSwitchRow', () => <GSwitchRow title="Mostrar calorías y macros" value onValueChange={() => undefined} />],
])('%s: the row is the only switch for screen readers', (_n, el) => {
  let r!: ReturnType<typeof create>;
  act(() => { r = create(el()); });
  expect(r.root.findAll((n) => n.props.testID === 'hidden-switch-wrap' && typeof n.type === 'string').length).toBe(1);
  const rowSwitches = r.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessible === true);
  expect(rowSwitches.length).toBeGreaterThan(0);
  rowSwitches.forEach((n) => expect(n.props.accessibilityState).toEqual({ checked: true }));
});
