/// <reference types="jest" />
import { EXERCISE_IDS_VIDEO_HELD, EXERCISE_IDS_WITH_VIDEO } from '../exerciseVideoIndex';
import { linkedExerciseVideo, ownExerciseVideo } from '../exerciseVideos';
import { exerciseNameIndex } from '../ownExercises';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';

/* L2-24: the Central's asset-free list of exercises with video must match the app's real registries. */

describe('exercise video index for the Central', () => {
  const ids = [...new Set(exerciseNameIndex().map((e) => e.id))].sort();
  const withVideo = ids.filter((id) => ownExerciseVideo(id, 'marcos') !== null || ownExerciseVideo(id, 'mujer') !== null);
  const held = ids.filter((id) => !withVideo.includes(id) && (linkedExerciseVideo(id, 'marcos') !== null || linkedExerciseVideo(id, 'mujer') !== null));

  it('WITH_VIDEO is exactly the library exercises whose video the app shows', () => {
    expect([...EXERCISE_IDS_WITH_VIDEO]).toEqual(withVideo);
  });

  it('HELD is exactly the library exercises whose linked video is held back under review', () => {
    expect([...EXERCISE_IDS_VIDEO_HELD]).toEqual(held);
    for (const id of EXERCISE_IDS_VIDEO_HELD) expect(VIDEOS_UNDER_REVIEW.has(id)).toBe(true);
  });

  it('the two lists never overlap', () => {
    expect(EXERCISE_IDS_WITH_VIDEO.filter((id) => EXERCISE_IDS_VIDEO_HELD.includes(id))).toEqual([]);
  });
});
