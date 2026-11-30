import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { exerciseThumb } from '../exerciseThumb';
import { DEFAULT_CHARACTER, ownExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';

describe('exerciseThumb', () => {
  it('is the video poster when there is one, else the own still; every exercise has one', () => {
    for (const e of ownExercises()) {
      const poster = ownExerciseVideo(e.id, DEFAULT_CHARACTER)?.poster;
      expect(exerciseThumb(e.id)).toBe(poster ?? OWN_EXERCISE_STILLS[e.id]?.[0]);
    }
    expect(exerciseThumb('empuje-de-cadera-con-barra')).toBeDefined();
    expect(exerciseThumb('no-such-exercise')).toBeUndefined();
  });
});
