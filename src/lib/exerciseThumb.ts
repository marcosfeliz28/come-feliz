import type { ImageSourcePropType } from 'react-native';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { videoThumbs } from '../data/videoThumbs';
import { canonicalOwnId } from './ownExercises';

/** The one thumbnail of an own exercise, for every list: the square cut of its video's poster, or else its own still. Never RepDB. */
export function exerciseThumb(id: string): ImageSourcePropType | undefined {
  const own = canonicalOwnId(id);
  return videoThumbs[own] ?? OWN_EXERCISE_STILLS[own]?.[0];
}
