import { requireOptionalNativeModule } from 'expo';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

/*
 * L3-41 (CL-061): the progress photos are hidden from Android's recent-apps view (and from screenshots) only while a screen
 * that shows them is in front. Android's FLAG_SECURE on the window, set by the app's own small native module
 * (modules/secure-screen: no permission, no listener). iPhone and the web do nothing here.
 *
 * Holders are counted: going from one protected screen to another (Fotos de progreso → Exportar mis datos) never clears the
 * flag in between, whatever order the focus events arrive in. The flag goes away when the last holder leaves.
 */

export type SecureScreenNative = { enable(): Promise<void>; disable(): Promise<void> };

let native: SecureScreenNative | null | undefined;
let holders = 0;

function getNative(): SecureScreenNative | null {
  if (native === undefined) native = Platform.OS === 'android' ? requireOptionalNativeModule<SecureScreenNative>('SecureScreen') : null;
  return native;
}

/** Tests: a fake module (or none) and a fresh count. */
export function setSecureScreenNativeForTests(fake: SecureScreenNative | null | undefined): void {
  native = fake;
  holders = 0;
}

/** Starts protecting; returns the function that stops (each one counts once). Never throws. */
export function holdSecureScreen(): () => void {
  const n = getNative();
  if (!n) return () => undefined;
  holders += 1;
  if (holders === 1) n.enable().catch(() => undefined);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holders = Math.max(0, holders - 1);
    if (holders === 0) n.disable().catch(() => undefined);
  };
}

/** Protects the screen while it is focused (stack screens below stay mounted, so mount alone is not enough). */
export function useSecureScreen(): void {
  useFocusEffect(useCallback(() => holdSecureScreen(), []));
}
