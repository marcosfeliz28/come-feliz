import { useEffect, useState } from 'react';
import { Animated, Easing, Image, View } from 'react-native';

import { NATIVE_DRIVER, useReducedMotionKnown } from '../lib/motion';
import { useIsLight } from '../theme';
import { LOGO_C_LAYERS } from './paqueteUnico';

/**
 * Entrance of the logo C (guion C2: assets/ui/paquete-unico-2026-11-30/A-C/SPEC-MOVIMIENTO-LOGO-C.md), 560 ms, once, no loop:
 *   0-120 ms    the shadow goes from 0 to 0.55 of opacity, without moving;
 *   60-300 ms   C and frame: scale 0.96 -> 1 and opacity 0 -> 1, curve cubic-bezier(.2,.8,.2,1);
 *   180-420 ms  F: scale 0.97 -> 1 and opacity 0 -> 1, same centre and final position;
 *   340-560 ms  the glint crosses once, at most 0.18 of opacity;
 *   560 ms      the sum of the layers gives way to the exact master, so the last frame is the approved file.
 * With «Reducir movimiento» (the person's setting or the phone's) nothing runs: the exact master is shown from the first frame.
 * On a dark background the logo sits on the cream safety disc of `B-logo-C-contraste/aplicacion-dark-1024.png` (the green F is lost on forest green);
 * the geometry and colours of the layers never change. Decorative: the brand name sits next to it as text.
 *
 * It uses React Native's `Animated` (like ExerciseImage and Confetti) and the app's `useReducedMotion`; the app does not animate with Reanimated.
 */
export const LOGO_C_DURATION_MS = 560;
/** The master canvas is 1024 px; the cream disc of the dark application is 800 px wide, centred. */
const DISC = 800 / 1024;
const CREAM = '#F4EBDD';
const SPREAD = Easing.bezier(0.2, 0.8, 0.2, 1);

export function LogoCEntrance({ size = 120 }: { size?: number }) {
  // null until the phone has said whether it wants less motion: nothing is drawn for that instant, so a «Remove animations»
  // phone never sees a first animated frame (ChatGPT review, 30 Nov).
  const known = useReducedMotionKnown();
  const reduced = known === true;
  const light = useIsLight();
  const [done, setDone] = useState(false);
  const [t] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (known !== false) return;
    t.setValue(0);
    const run = Animated.timing(t, { toValue: LOGO_C_DURATION_MS, duration: LOGO_C_DURATION_MS, easing: Easing.linear, useNativeDriver: NATIVE_DRIVER });
    run.start(({ finished }) => finished && setDone(true));
    return () => run.stop();
  }, [known, t]);

  const layer = { position: 'absolute', left: 0, top: 0, width: size, height: size } as const;
  // The native driver ignores `easing` in interpolate («Interpolation property 'easing' is not supported», Android, 30 Nov):
  // the curve is sampled into 12 linear steps instead, which the native driver supports.
  const range = (from: number, to: number, a: number, b: number, easing?: (x: number) => number) => {
    if (!easing) return t.interpolate({ inputRange: [from, to], outputRange: [a, b], extrapolate: 'clamp' });
    const steps = 12;
    const xs = Array.from({ length: steps + 1 }, (_, i) => i / steps);
    return t.interpolate({ inputRange: xs.map((x) => from + (to - from) * x), outputRange: xs.map((x) => a + (b - a) * easing(x)), extrapolate: 'clamp' });
  };
  const hide = { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

  return (
    <View {...hide} style={{ width: size, height: size }} testID="logo-c-entrance">
      {!light && (
        <View style={{ position: 'absolute', left: size * (1 - DISC) / 2, top: size * (1 - DISC) / 2 + size * 0.001, width: size * DISC, height: size * DISC, borderRadius: size, backgroundColor: CREAM }} />
      )}
      {known === null ? null : reduced || done ? (
        <Image accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={LOGO_C_LAYERS.master} style={layer} testID="logo-c-master" />
      ) : (
        <>
          <Animated.Image accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={LOGO_C_LAYERS.shadow} style={[layer, { opacity: range(0, 120, 0, 0.55) }]} testID="logo-c-shadow" />
          <Animated.Image
            {...hide}
            source={LOGO_C_LAYERS.c}
            style={[layer, { opacity: range(60, 300, 0, 1, SPREAD), transform: [{ scale: range(60, 300, 0.96, 1, SPREAD) }] }]}
            testID="logo-c-c"
          />
          <Animated.Image
            {...hide}
            source={LOGO_C_LAYERS.f}
            style={[layer, { opacity: range(180, 420, 0, 1, SPREAD), transform: [{ scale: range(180, 420, 0.97, 1, SPREAD) }] }]}
            testID="logo-c-f"
          />
          <Animated.Image
            {...hide}
            source={LOGO_C_LAYERS.glint}
            style={[layer, { opacity: t.interpolate({ inputRange: [340, 450, 560], outputRange: [0, 0.18, 0], extrapolate: 'clamp' }) }]}
            testID="logo-c-glint"
          />
        </>
      )}
    </View>
  );
}
