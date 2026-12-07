import type { ImageSourcePropType } from 'react-native';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../data/videoThumbs';
import { VIDEOS_UNDER_REVIEW } from '../data/videosUnderReview';
import { canonicalOwnId } from './ownExercises';

/**
 * The one thumbnail of an own exercise, for every list: the square cut of its video's poster, or else its own still, including
 * the exact approved SW-15 start pose. Never RepDB. A clip under review (src/data/videosUnderReview.ts) lends no thumbnail.
 */
export function exerciseThumb(id: string): ImageSourcePropType | undefined {
  const own = canonicalOwnId(id);
  return (VIDEOS_UNDER_REVIEW.has(own) ? undefined : videoThumbs[own]) ?? OWN_EXERCISE_STILLS[own]?.[0] ?? SW15_APPROVED_CATALOG_POSES[own]?.thumb;
}
