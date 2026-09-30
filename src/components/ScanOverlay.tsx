import { useEffect, useState } from 'react';
import { Animated, Easing, View, type LayoutChangeEvent } from 'react-native';

import { NATIVE_DRIVER, useReducedMotion } from '../lib/motion';

const NEON = '#35F0D0';
const CORNER = 26;

/**
 * Scanner drawn over the photo while it is analyzed: a sweeping neon line and a radar pulse. It only
 * says "working"; there is no percentage because the server doesn't report progress. Decorative:
 * hidden from screen readers (the status text below the photo is what they read). With reduced
 * motion only the still frame is drawn.
 */
export function ScanOverlay() {
  const reduced = useReducedMotion();
  const [height, setHeight] = useState(0);
  const [sweep] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduced) return;
    const loop = Animated.parallel([
      Animated.loop(
        Animated.sequence([
          Animated.timing(sweep, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
          Animated.timing(sweep, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
        ]),
      ),
      Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER })),
    ]);
    loop.start();
    return () => loop.stop();
  }, [reduced, sweep, pulse]);

  const onLayout = (e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height);
  const corner = (position: object, edges: object) => (
    <View style={{ position: 'absolute', width: CORNER, height: CORNER, borderColor: NEON, ...position, ...edges }} />
  );

  return (
    <View
      onLayout={onLayout}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.22)' }}
    >
      {corner({ top: 12, left: 12 }, { borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 })}
      {corner({ top: 12, right: 12 }, { borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 })}
      {corner({ bottom: 12, left: 12 }, { borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 })}
      {corner({ bottom: 12, right: 12 }, { borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 })}

      {!reduced && height > 0 && (
        <>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              style={{
                width: height * 0.7,
                height: height * 0.7,
                borderRadius: height,
                borderWidth: 2,
                borderColor: NEON,
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
                transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
              }}
            />
          </View>
          <Animated.View
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              top: 0,
              height: 3,
              borderRadius: 2,
              backgroundColor: NEON,
              shadowColor: NEON,
              shadowOpacity: 0.9,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 0 },
              elevation: 6,
              transform: [{ translateY: sweep.interpolate({ inputRange: [0, 1], outputRange: [16, height - 19] }) }],
            }}
          />
        </>
      )}
    </View>
  );
}
