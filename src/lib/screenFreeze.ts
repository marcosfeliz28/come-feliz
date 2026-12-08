import { FEATURES } from '../config';

/*
 * `freezeOnBlur` for the screens under the one in front (decision of 8 Dec 2026, L2-17; docs/MEMORIA_ANDROID.md). Off unless
 * the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (FEATURES.freezeOnBlur), so the PC can measure memory with and without it
 * before anyone turns it on for good. A frozen screen keeps its state but does not render until it comes back.
 *
 * Both navigators are native Stacks (src/app/_layout.tsx and (tabs)/_layout.tsx). On Fabric, react-native-screens' native
 * stack never freezes the screen right under the focused one (it may still be seen during a back gesture), only those two
 * or more levels down.
 */

/** screenOptions of both Stacks: freeze the screens out of sight, only with the measurement flag. */
export const FREEZE_ON_BLUR = FEATURES.freezeOnBlur;

/**
 * Screens that keep something live while they are not in front: the rest timer of a routine and the guide (and its vibration
 * at 0), the workout in progress, the fasting timer and the chat's polling. They are never frozen.
 */
export const KEEP_RUNNING = { freezeOnBlur: false } as const;
export const KEEP_RUNNING_SCREENS = ['routine-run', 'training-in-progress', 'fasting', 'chat', 'guide'] as const;

// One line in `adb logcat -s ReactNativeJS` proves which build is installed (the flag is inlined when the bundle is made, so
// a stale Metro cache could otherwise leave the old value): only the measurement build prints it.
if (FREEZE_ON_BLUR) console.info('[memoria] freezeOnBlur=1');
