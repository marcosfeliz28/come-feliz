import { memo } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import type { FoodArtKind } from '../lib/foodArt';
import { radius } from '../theme';
import { foodArtXml } from './foodArt';
import { FOOD_PHOTOS } from './foodPhotos';

/**
 * A food picture: a photo the person took (when given), else the app's photo of that kind of food
 * (src/components/foodPhotos.ts), else its drawing (src/components/foodArt.ts). Always decorative:
 * the name and numbers beside it say what it is, so it is hidden from screen readers. A wide frame
 * shows the middle of the picture (like a cropped photo).
 */
export const FoodArt = memo(function FoodArt({
  kind,
  photoUri,
  width,
  height,
  rounded = radius.lg,
  style,
}: {
  kind: FoodArtKind;
  photoUri?: string | null;
  width: number;
  height?: number;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const h = height ?? width;
  const source = photoUri ? { uri: photoUri } : FOOD_PHOTOS[kind];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height: h, borderRadius: rounded, overflow: 'hidden', backgroundColor: '#F1E7D6' }, style]}
    >
      {source ? (
        <Image source={source} accessible={false} style={{ width, height: h }} resizeMode="cover" />
      ) : (
        <SvgXml xml={foodArtXml(kind)} width={width} height={h} preserveAspectRatio="xMidYMid slice" />
      )}
    </View>
  );
});
