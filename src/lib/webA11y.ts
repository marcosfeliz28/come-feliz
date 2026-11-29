import { Platform } from 'react-native';

/**
 * react-native-web 0.21 does not turn `accessibilityState.selected` into any ARIA attribute on a button, so a
 * filter or tab-like button that only says «selected» announces nothing on the web. A toggle button states its
 * on/off with `aria-pressed` instead. Spread the result next to `accessibilityState`; on the phone it adds nothing.
 */
export function webPressed(pressed: boolean): { 'aria-pressed'?: boolean } {
  return Platform.OS === 'web' ? { 'aria-pressed': pressed } : {};
}
