import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../../data/videoThumbs';
import { exerciseThumb } from '../exerciseThumb';
import { DEFAULT_CHARACTER, linkedExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';

describe('exerciseThumb', () => {
  it('is the approved pair\'s thumbnail when there is one, else the square video thumbnail, else the own still; every exercise has one', () => {
    for (const e of ownExercises()) {
      // Every exercise with a video has its thumbnail (run scripts/make-video-thumbs.py after adding one).
      expect([e.id, e.id in videoThumbs]).toEqual([e.id, linkedExerciseVideo(e.id, DEFAULT_CHARACTER) !== null]);
      expect(exerciseThumb(e.id)).toBe(SELECTION_POSES[e.id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[e.id]?.thumb ?? videoThumbs[e.id] ?? OWN_EXERCISE_STILLS[e.id]?.[0]);
      expect(exerciseThumb(e.id)).toBeDefined();
    }
    expect(exerciseThumb('empuje-de-cadera-con-barra')).toBeDefined();
    expect(exerciseThumb('no-such-exercise')).toBeUndefined();
  });

  it('never shows the mannequin still for an exercise with a Higgsfield selection pair (canonical id or library alias)', () => {
    for (const [id, pair] of Object.entries(SELECTION_POSES)) {
      expect([id, exerciseThumb(id)]).toEqual([id, pair!.thumb]);
      if (OWN_EXERCISE_STILLS[id]) expect(exerciseThumb(id)).not.toBe(OWN_EXERCISE_STILLS[id]![0]);
    }
    expect(exerciseThumb('puente-de-gluteos')).toBe(SELECTION_POSES.glute_bridge!.thumb);
    expect(exerciseThumb('flexion-en-el-piso')).toBe(SELECTION_POSES.pushup!.thumb);
  });

});
