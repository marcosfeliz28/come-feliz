import { View } from 'react-native';

import { FEATURES } from '../config';
import { exerciseThumb } from '../lib/exerciseThumb';
import { ScreenImage } from './ScreenImage';

/** Light neutral grey close to the studio background of the exercise photos, so «contain» bars blend in both themes (Marcos, 19-dic). */
export const THUMB_FILL = '#D2D2D6';

/**
 * A decorative thumbnail of an exercise (the name next to it names it); nothing if it has no picture.
 * `fit` «contain» shows the whole picture (head to feet) inside the square, on `background`; the default «cover»
 * fills the square and may crop, as the other screens already use it (QA 18-dic: the Map cropped heads or feet).
 */
export function ExerciseThumb({ id, size = 56, fit = 'cover', background, reserve = false }: { id: string; size?: number; fit?: 'cover' | 'contain'; background?: string; reserve?: boolean }) {
  const source = exerciseThumb(id, FEATURES.plansPreview);
  // `reserve`: a row without a picture keeps the space of one, so the names of a list stay aligned (the Map).
  if (!source) return reserve ? <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }} /> : null;
  return (
    <ScreenImage
      resizeMethod="resize"
      resizeMode={fit}
      source={source}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: 12, ...(fit === 'contain' && background ? { backgroundColor: background } : {}) }}
    />
  );
}
