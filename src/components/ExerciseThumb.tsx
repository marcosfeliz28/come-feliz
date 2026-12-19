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
export function ExerciseThumb({ id, size = 56, fit = 'cover', background }: { id: string; size?: number; fit?: 'cover' | 'contain'; background?: string }) {
  const source = exerciseThumb(id, FEATURES.plansPreview);
  if (!source) return null;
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
