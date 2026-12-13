import { useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';

import { QA_TIMING_MARKER, qaTimingText, subscribe } from '../lib/qaTiming';

/**
 * QA builds only (EXPO_PUBLIC_QA_TIMINGS=1, see src/lib/qaTiming.ts): one small plain-text line pinned to the bottom of
 * Suplementos with the opening timings, readable from a uiautomator dump (text and content-desc «qa-supl-tiempos»).
 * It never takes touches. Loaded by a guarded require, so store bundles do not contain it.
 */
export function QaTimingLine({ bottom = 0 }: { bottom?: number }) {
  const text = useSyncExternalStore(subscribe, qaTimingText, qaTimingText);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom, backgroundColor: '#000000CC', paddingHorizontal: 6, paddingVertical: 2 }}>
      <Text testID={QA_TIMING_MARKER} accessibilityLabel={QA_TIMING_MARKER} accessible style={{ color: '#FFFFFF', fontSize: 9, lineHeight: 11 }}>
        {text}
      </Text>
    </View>
  );
}
