import { useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { NavigationContext } from 'expo-router/react-navigation';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/**
 * Bundled images are only drawn while they can be seen (QA encargo 44, P1; docs/MEMORIA_ANDROID.md).
 *
 * Every screen lives in the root Stack, so the screens under the current one (Inicio, Hoy, the body map, an exercise
 * page…) stay mounted with their images decoded. On Android a decoded bitmap is held by Fresco while a view shows it,
 * and only unused bitmaps can be dropped from its cache (plugins/withLowMemoryRelief.js empties it when the app is
 * hidden). So an image (ScreenImage) is replaced by an empty box of the same size:
 *
 * - while its screen is not focused, after a short delay so the screen does not go blank during the transition;
 * - while another app's activity is open on top (PDF viewer, file picker, share sheet): `withHeavyMediaReleased`.
 *
 * The screen's own state (scroll, selection) stays: only the images go, and they come back on focus.
 *
 * Android only: on iOS the screen underneath shows during the swipe back and the share sheet sits over the visible app,
 * and neither iOS nor the web has this problem; there every ScreenImage is a plain Image.
 */
const gated = () => Platform.OS === 'android';

/** How long a screen keeps its images after it loses focus: the stack transition (≈350 ms on Android) ends first. */
export const BLUR_RELEASE_DELAY_MS = 600;

let released = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribeReleased = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const isReleased = () => released > 0;

/** Whether images are released for an external activity (for tests and diagnostics). */
export function heavyMediaReleased(): boolean {
  return isReleased();
}

/** Time for the release to be drawn (a few frames) before the other app's activity starts. Android only. */
export const LAUNCH_DELAY_MS = 80;

/** If the app does not leave the foreground this long after the launch settles, nothing covered it: images come back. */
export const LEAVE_WAIT_MS = 2_000;

/** Resolves once the app is back in the foreground after another app covered it (or at once if nothing did). */
function untilBackInForeground(): Promise<void> {
  return new Promise((resolve) => {
    let left = AppState.currentState !== 'active';
    const done = () => {
      clearTimeout(timer);
      subscription.remove();
      resolve();
    };
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state !== 'active') left = true;
      else if (left) done();
    });
    // Nothing covered the app after all (the viewer did not open, or opened and closed at once).
    const timer = setTimeout(() => {
      if (!left) done();
    }, LEAVE_WAIT_MS);
  });
}

/**
 * Releases every ScreenImage (even on the focused screen) while `launch` runs: an external activity (PDF viewer, file
 * picker, share sheet) is about to cover the app, and Android kills big background apps first. The images come back when
 * `launch` settles, which for the picker and the share sheet is when the person returns to the app. A launch that
 * settles at once (the PDF viewer opens in its own task) passes `untilReturn`: the images then stay released until the
 * app is in the foreground again; the returned promise does not wait for that.
 */
export async function withHeavyMediaReleased<T>(launch: () => Promise<T>, options: { untilReturn?: boolean } = {}): Promise<T> {
  released += 1;
  notify();
  const restore = () => {
    released -= 1;
    notify();
  };
  let settledOk = false;
  try {
    // Fabric stops applying JS updates to the native views once the activity pauses (FabricUIManager.onHostPause), so
    // the release must reach the screen before the other app's activity starts.
    if (gated()) await new Promise((resolve) => setTimeout(resolve, LAUNCH_DELAY_MS));
    const result = await launch();
    settledOk = true;
    return result;
  } finally {
    if (options.untilReturn && settledOk) void untilBackInForeground().then(restore);
    else restore();
  }
}

type FocusSource = { isFocused: () => boolean; addListener: (event: 'focus' | 'blur', callback: () => void) => () => void };

/** True while the screen holding the component is focused, staying true for BLUR_RELEASE_DELAY_MS after it blurs. */
function useScreenFocused(): boolean {
  const navigation = useContext(NavigationContext) as FocusSource | undefined;
  const [focused, setFocused] = useState(() => navigation?.isFocused() ?? true);
  useEffect(() => {
    if (!navigation) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    };
    const offFocus = navigation.addListener('focus', () => {
      clear();
      setFocused(true);
    });
    const offBlur = navigation.addListener('blur', () => {
      clear();
      timer = setTimeout(() => {
        timer = undefined;
        setFocused(navigation.isFocused());
      }, BLUR_RELEASE_DELAY_MS);
    });
    return () => {
      clear();
      offFocus();
      offBlur();
    };
  }, [navigation]);
  return focused;
}

/** Whether a heavy image should be drawn now. Outside a navigator (tests, previews) it is focused. */
export function useHeavyMediaVisible(): boolean {
  const focused = useScreenFocused();
  const releasedNow = useSyncExternalStore(subscribeReleased, isReleased, isReleased);
  return !gated() || (focused && !releasedNow);
}
