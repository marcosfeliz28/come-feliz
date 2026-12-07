import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../../data/videoThumbs';
import { exerciseThumb } from '../exerciseThumb';
import { DEFAULT_CHARACTER, linkedExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';

describe('exerciseThumb', () => {
  it('is the square video thumbnail when there is one, else the own still; every exercise has one', () => {
    for (const e of ownExercises()) {
      // Every exercise with a video has its thumbnail (run scripts/make-video-thumbs.py after adding one).
      expect([e.id, e.id in videoThumbs]).toEqual([e.id, linkedExerciseVideo(e.id, DEFAULT_CHARACTER) !== null]);
      expect(exerciseThumb(e.id)).toBe(videoThumbs[e.id] ?? OWN_EXERCISE_STILLS[e.id]?.[0] ?? SW15_APPROVED_CATALOG_POSES[e.id]?.thumb);
    }
    expect(exerciseThumb('empuje-de-cadera-con-barra')).toBeDefined();
    expect(exerciseThumb('no-such-exercise')).toBeUndefined();
  });

});
