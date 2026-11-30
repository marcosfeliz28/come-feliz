import type { ImageSourcePropType } from 'react-native';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { DEFAULT_CHARACTER, ownExerciseVideo } from './exerciseVideos';
import { canonicalOwnId } from './ownExercises';

/** The one thumbnail of an own exercise, for every list: its video's poster, or else its own still. Never RepDB. */
export function exerciseThumb(id: string): ImageSourcePropType | undefined {
  const own = canonicalOwnId(id);
  return ownExerciseVideo(own, DEFAULT_CHARACTER)?.poster ?? OWN_EXERCISE_STILLS[own]?.[0];
}
