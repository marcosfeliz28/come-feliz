import { Platform, type AccessibilityRole, type AccessibilityState } from 'react-native';

/**
 * QA 52 (agent F, c20): many chips only showed their choice by color; Android exposed «selected» alone, which TalkBack and
 * the accessibility tree do not treat as a checked state, so a screen reader could not tell which chip was chosen. The
 * shared choice controls now announce it as a checked state as well:
 *
 * - `single`: one of a few (a meal, a weekday, a filter value): a radio button, checked and selected.
 * - `toggle`: on or off by itself (a set done, a weekday among several, «only complete days»): a toggle button, checked.
 * - `action`: a chip that only does something (opens the map, adds a preset): a plain button, with no checked state.
 *
 * On the web a radio's `checked` becomes aria-checked; a toggle also gets aria-pressed, which web readers announce.
 */
export type ChoiceKind = 'single' | 'toggle' | 'action';

/** The role a choice control takes (see above). */
export function choiceRole(kind: ChoiceKind = 'single'): AccessibilityRole {
  return kind === 'action' ? 'button' : kind === 'toggle' ? 'togglebutton' : 'radio';
}

/** Its state props: `accessibilityState` (checked and selected) plus aria-checked (and aria-pressed for a toggle on the web). */
export function choiceState(
  selected: boolean,
  kind: ChoiceKind = 'single',
): { accessibilityState: AccessibilityState; 'aria-checked'?: boolean; 'aria-pressed'?: boolean } {
  if (kind === 'action') return { accessibilityState: { selected } };
  return {
    accessibilityState: { checked: selected, selected },
    'aria-checked': selected,
    ...(kind === 'toggle' && Platform.OS === 'web' ? { 'aria-pressed': selected } : null),
  };
}

/** Role and state together, for tests and plain spreads. */
export function choiceA11y(selected: boolean, kind: ChoiceKind = 'single') {
  return { accessibilityRole: choiceRole(kind), ...choiceState(selected, kind) };
}

/**
 * A row with an on/off switch is one control for screen readers: the row is the switch, named by its text, with its state,
 * and the visible native Switch inside is hidden (no second, unnamed switch). Spread on the row's Pressable/View, which
 * writes `accessibilityRole="switch"` itself (the source checks look for a literal role on every Pressable).
 */
export function switchRowA11y(label: string, checked: boolean, hint?: string, disabled = false) {
  return {
    accessible: true,
    accessibilityLabel: label,
    ...(hint ? { accessibilityHint: hint } : null),
    accessibilityState: disabled ? { checked, disabled } : { checked },
  };
}

/** Props for the native Switch inside such a row: drawn and touchable, but not in the accessibility tree. */
export const HIDDEN_SWITCH_A11Y = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants' as const,
};
