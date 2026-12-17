import { FEATURES } from '../config';
import { exerciseThumb } from '../lib/exerciseThumb';
import { ScreenImage } from './ScreenImage';

/** A decorative thumbnail of an exercise (the name next to it names it); nothing if it has no picture. */
export function ExerciseThumb({ id, size = 56 }: { id: string; size?: number }) {
  const source = exerciseThumb(id, FEATURES.plansPreview);
  if (!source) return null;
  return <ScreenImage resizeMethod="resize" source={source} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: 12 }} />;
}
