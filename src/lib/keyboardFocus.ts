import { requireOptionalNativeModule } from 'expo';
import { findNodeHandle, Platform } from 'react-native';

/*
 * Real keyboard (input) focus on Android. React Native 0.86.3 has no working API for it by default: View.focus() only acts when the
 * native flag enableImperativeFocus is on (it is off: ReactNativeFeatureFlagsDefaults.kt `enableImperativeFocus() = false`, and the
 * JS side in ReactNativeElement.focus() is gated by the same flag), View has no autoFocus, and AccessibilityInfo.setAccessibilityFocus
 * moves only TalkBack's cursor. So the app's own native module (modules/secure-screen) calls View.requestFocus() on the view's tag.
 */
export type KeyboardFocusNative = { requestKeyboardFocus(tag: number): Promise<boolean> };

let native: KeyboardFocusNative | null | undefined;
const getNative = () => (native === undefined ? (native = Platform.OS === 'android' ? requireOptionalNativeModule<KeyboardFocusNative>('SecureScreen') : null) : native);

/** Tests: a fake native module (or none). */
export function setKeyboardFocusNativeForTests(fake: KeyboardFocusNative | null | undefined): void {
  native = fake;
}

/** Gives keyboard focus to the view behind `ref` (also tries ref.focus(), which only works if RN's imperative-focus flag is on). Never throws. */
export function requestKeyboardFocus(ref: unknown): void {
  try {
    (ref as { focus?: () => void } | null)?.focus?.();
    const tag = findNodeHandle(ref as never);
    const n = getNative();
    if (tag != null && n && typeof n.requestKeyboardFocus === 'function') n.requestKeyboardFocus(tag as number).catch(() => undefined);
  } catch {
    /* focus is a convenience: never break the screen */
  }
}
