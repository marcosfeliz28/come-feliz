import type { ImageSourcePropType } from 'react-native';

import { SELECTION_POSES } from '../data/higgsfieldSelection';
import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../data/videoThumbs';
import { VIDEOS_UNDER_REVIEW } from '../data/videosUnderReview';
import { canonicalOwnId } from './ownExercises';

/**
 * The one thumbnail of an own exercise, for every list: the start photo of its approved pair when it has one (the
 * selection, which holds the Higgsfield pairs and the Dot pairs of Dec 2026 and wins by id, else the exact earlier approved SW-15 pair), else the square cut of its video's poster, else its
 * own still. The mannequin still never shows where an approved pair exists. Never RepDB.
 */
export function exerciseThumb(id: string, preferStart = false): ImageSourcePropType | undefined {
  const own = canonicalOwnId(id);
  return SELECTION_POSES[own]?.thumb ?? SW15_APPROVED_CATALOG_POSES[own]?.thumb ??
    (preferStart ? OWN_EXERCISE_STILLS[own]?.[0] : undefined) ?? videoThumbs[own] ?? OWN_EXERCISE_STILLS[own]?.[0];
}

/**
 * The picture of a row of the exercise list (Sw15ExerciseLibraryRow): the individually approved photos first (the Espalda
 * V2.1 photo, the selection (Higgsfield and Dot; a Dot pair wins over the earlier SW-15 pair of the same id), the exact SW-15 pair), then, as the last resort, the same thumbnail as every other
 * list (exerciseThumb), so no exercise shows only the dumbbell icon (UI audit of 8 Dec 2026, §4.3). «superman» never takes
 * the Espalda V2.1 photo here (that map binds it to a preview id; it must not show under Dorsales), but it does take its
 * video thumbnail. An exercise whose video is under review shows its own still, not a frame of that video.
 */
export function libraryRowThumb(id: string): ImageSourcePropType | undefined {
  const approved = (id === 'superman' ? undefined : ESPALDA_V21_THUMBS[id]) ?? SELECTION_POSES[id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[id]?.thumb;
  if (approved) return approved;
  const own = canonicalOwnId(id);
  return (VIDEOS_UNDER_REVIEW.has(own) ? OWN_EXERCISE_STILLS[own]?.[0] : undefined) ?? exerciseThumb(id);
}
