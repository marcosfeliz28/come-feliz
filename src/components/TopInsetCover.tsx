import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * A solid strip the height of the top safe-area inset, laid over the top of a full screen that scrolls under a
 * translucent status bar (Android, no native header). Without it the content, which starts below the inset, scrolls up
 * behind the clock and icons. Touches pass through; nothing moves, because it is absolute.
 */
export function TopInsetCover({ color }: { color: string }) {
  const { top } = useSafeAreaInsets();
  if (top <= 0) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="top-inset-cover"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: top,
        backgroundColor: color,
        zIndex: 10,
        elevation: 10,
      }}
    />
  );
}
