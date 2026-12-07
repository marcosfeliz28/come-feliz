import type { ImageSourcePropType } from 'react-native';

import { SELECTION_POSES } from '../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../data/videoThumbs';
import { canonicalOwnId } from './ownExercises';

/**
 * The one thumbnail of an own exercise, for every list: the start photo of its approved pair when it has one (the
 * owner-approved Higgsfield selection or the exact approved SW-15 pair), else the square cut of its video's poster, else its
 * own still. The mannequin still never shows where an approved pair exists. Never RepDB.
 */
export function exerciseThumb(id: string): ImageSourcePropType | undefined {
  const own = canonicalOwnId(id);
  return SELECTION_POSES[own]?.thumb ?? SW15_APPROVED_CATALOG_POSES[own]?.thumb ?? videoThumbs[own] ?? OWN_EXERCISE_STILLS[own]?.[0];
}
