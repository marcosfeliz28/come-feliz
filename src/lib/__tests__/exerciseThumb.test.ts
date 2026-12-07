import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../../data/videoThumbs';
import { exerciseThumb } from '../exerciseThumb';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { DEFAULT_CHARACTER, linkedExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';

describe('exerciseThumb', () => {
  it('is the square video thumbnail when there is one, else the own still; every exercise has one', () => {
    for (const e of ownExercises()) {
      // Every exercise with a video has its thumbnail (run scripts/make-video-thumbs.py after adding one).
      expect([e.id, e.id in videoThumbs]).toEqual([e.id, linkedExerciseVideo(e.id, DEFAULT_CHARACTER) !== null]);
      expect(exerciseThumb(e.id)).toBe((VIDEOS_UNDER_REVIEW.has(e.id) ? undefined : videoThumbs[e.id]) ?? OWN_EXERCISE_STILLS[e.id]?.[0] ?? SW15_APPROVED_CATALOG_POSES[e.id]?.thumb);
    }
    expect(exerciseThumb('empuje-de-cadera-con-barra')).toBeDefined();
    expect(exerciseThumb('no-such-exercise')).toBeUndefined();
  });

  it('a clip under review lends no thumbnail: the list shows the own still instead of a frame of that clip', () => {
    for (const id of ['bicho-muerto', 'patada-de-gluteo-en-cuatro', 'plancha-lateral-corta']) {
      expect(id in videoThumbs).toBe(true);
      expect(exerciseThumb(id)).toBe(OWN_EXERCISE_STILLS[id]![0]);
    }
  });
});
