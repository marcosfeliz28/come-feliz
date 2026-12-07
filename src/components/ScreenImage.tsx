import { Image, View, type ImageProps, type StyleProp, type ViewStyle } from 'react-native';

import { useHeavyMediaVisible } from '../lib/heavyMedia';

/**
 * React Native's Image, drawn only while it can be seen (src/lib/heavyMedia.ts): while its screen is under another one,
 * or another app is open on top, an empty box with the same style keeps the layout and the decoded bitmap is let go.
 * Android only; on iOS and the web it is always the Image.
 */
export function ScreenImage(props: ImageProps) {
  const visible = useHeavyMediaVisible();
  if (visible) return <Image {...props} />;
  return (
    <View
      style={props.style as StyleProp<ViewStyle>}
      testID={props.testID}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    />
  );
}
