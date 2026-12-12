import { Switch, View, type SwitchProps } from 'react-native';

import { HIDDEN_SWITCH_A11Y } from '../lib/a11yState';

/**
 * The visible native Switch of a row that is itself the switch for screen readers (QA 62, P-014). `accessible={false}` is a
 * no-op on Android's native Switch (its view manager has no such prop), so TalkBack still found a second, unnamed switch in
 * every row. The Switch now sits in a plain View, whose `accessible={false}` and `no-hide-descendants` Android does honour,
 *. Touch is untouched: the Switch still draws and toggles by hand.
 */
export function HiddenSwitch(props: SwitchProps) {
  return (
    <View {...HIDDEN_SWITCH_A11Y} testID="hidden-switch-wrap">
      <Switch {...props} {...HIDDEN_SWITCH_A11Y} />
    </View>
  );
}
