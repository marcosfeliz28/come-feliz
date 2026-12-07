import { memo, useReducer } from 'react';
import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import type { FoodArtKind } from '../lib/foodArt';
import type { FoodPhotoMatch } from '../lib/foodPhotoMatch';
import { radius } from '../theme';
import { foodArtXml } from './foodArtXml';
import { FOOD_PHOTOS, type FoodPhotoFiles } from './foodPhotos';
import { FOOD_ART_PHOTOS } from './higgsfieldFotos';
import { FOOD_PHOTOS_BY_FOOD } from './foodPhotosByFood';
import { ScreenImage } from './ScreenImage';

/** The two files of a food's photo: its own, else that of its kind. */
function filesFor(photo: FoodPhotoMatch | null | undefined): FoodPhotoFiles | undefined {
  if (!photo) return undefined;
  return photo.food !== undefined ? FOOD_PHOTOS_BY_FOOD[photo.food] : FOOD_PHOTOS[photo.kind];
}

/** Pictures up to this size (points) use the 384 px file; bigger ones the 1024 px file. */
const SMALL_MAX = 160;
/** Pictures up to this size (points) use the 192 px file of a kind's photo. */
const KIND_SMALL_MAX = 96;

/**
 * Photos that failed to load in this session: never tried again, so a broken file can't loop; the
 * drawing takes their place and nothing else changes (the food, its portion and the diary stay).
 */
const failed = new Set<unknown>();

/**
 * A food picture: a photo the person took (when given), else the app's photo when the food was
 * reviewed for one (`photo`, from src/lib/foodPhotoMatch.ts), else the drawing of its kind
 * (src/components/foodArt.ts). Always decorative: the name and numbers beside it say what it is, so
 * it is hidden from screen readers; a screen that must say a photo is illustrative says it in
 * visible text. A wide frame shows the middle of the picture, where the food is.
 */
export const FoodArt = memo(function FoodArt({
  kind,
  photo,
  photoUri,
  width,
  height,
  rounded = radius.lg,
  style,
}: {
  kind: FoodArtKind;
  photo?: FoodPhotoMatch | null;
  photoUri?: string | null;
  width: number;
  height?: number;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const h = height ?? width;
  const files = filesFor(photo);
  const appPhoto = files ? (Math.max(width, h) <= SMALL_MAX ? files.small : files.large) : undefined;
  // No photo of its own: the Higgsfield photo of its kind (192 px up to 96 dp, else 384 px); the drawing is only the last resort.
  const kindFiles = FOOD_ART_PHOTOS[kind];
  const kindPhoto = kindFiles ? (Math.max(width, h) <= KIND_SMALL_MAX ? kindFiles.small : kindFiles.large) : undefined;
  const source: ImageSourcePropType | undefined = photoUri ? { uri: photoUri } : appPhoto ?? kindPhoto;
  const id = photoUri ?? appPhoto ?? kindPhoto;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height: h, borderRadius: rounded, overflow: 'hidden', backgroundColor: '#F1E7D6' }, style]}
    >
      {source && !failed.has(id) ? (
        <ScreenImage resizeMethod="resize"
          source={source}
          accessible={false}
          style={{ width, height: h }}
          resizeMode="cover"
          onError={() => {
            failed.add(id);
            rerender();
          }}
        />
      ) : (
        <SvgXml xml={foodArtXml(kind)} width={width} height={h} preserveAspectRatio="xMidYMid slice" />
      )}
    </View>
  );
});

/** Whether a food's app photo will be shown (the file exists and has not failed): for the visible notes. */
export function hasFoodPhoto(photo: FoodPhotoMatch | null | undefined): boolean {
  const files = filesFor(photo);
  return !!files && !failed.has(files.large) && !failed.has(files.small);
}
