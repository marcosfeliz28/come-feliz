import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, useWindowDimensions, View } from 'react-native';

import { NATIVE_DRIVER } from '../lib/motion';
import { useColors } from '../theme';

const PIECES = 36;
const DURATION_MS = 2600;

/** Scattered but fixed values in [0, 1) for piece `i` (render stays pure, no Math.random). */
const scatter = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A short burst of falling confetti over the screen. Purely decorative: it ignores touches, is
 * hidden from screen readers and ends by itself. Callers skip it when the system asks for less
 * motion or the user turned celebrations off.
 */
export function Confetti({ onDone }: { onDone: () => void }) {
  const c = useColors();
  const { width, height } = useWindowDimensions();
  const [progress] = useState(() => new Animated.Value(0));
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  const pieces = useMemo(() => {
    const colors = [c.primary, c.carbs, c.protein, c.fat, c.water, c.success];
    return Array.from({ length: PIECES }, (_, i) => ({
      x: scatter(i, 1) * width,
      drift: (scatter(i, 2) - 0.5) * 120,
      delay: scatter(i, 3) * 0.25,
      spin: (i % 2 === 0 ? -1 : 1) * (360 + scatter(i, 4) * 540),
      size: 7 + scatter(i, 5) * 6,
      round: i % 3 === 0,
      color: colors[i % colors.length],
    }));
  }, [c, width]);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start(() => done.current());
    return () => animation.stop();
  }, [progress]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}
    >
      {pieces.map((p, i) => {
        // Each piece starts a little later (delay) and still lands before the end.
        const local = progress.interpolate({
          inputRange: [0, p.delay, 1],
          outputRange: [0, 0, 1],
          extrapolate: 'clamp',
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: -20,
              width: p.size,
              height: p.round ? p.size : p.size * 1.6,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: local.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: local.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
                { translateX: local.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
                { rotate: local.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
