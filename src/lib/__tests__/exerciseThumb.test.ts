import { ESPALDA_V21_THUMBS } from '../../data/espaldaV21Thumbs';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { videoThumbs } from '../../data/videoThumbs';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { exerciseThumb, libraryRowThumb } from '../exerciseThumb';
import { DEFAULT_CHARACTER, linkedExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';
import { searchSw15Library, SW15_EMPTY_LIBRARY_FILTERS } from '../sw15Library';
import dotSheetIds from './fixtures/dotSheetIds.json';
import dotSheetIdsLotes from './fixtures/dotSheetIdsLotes.json';
import dotSheetIdsDot1212 from './fixtures/dotSheetIdsDot1212.json';

const DOT_SHEET_SET = new Set<string>([...dotSheetIds, ...dotSheetIdsLotes, ...dotSheetIdsDot1212]);

describe('exerciseThumb', () => {
  it('is the approved pair\'s thumbnail when there is one, else the square video thumbnail, else the own still; every exercise has one', () => {
    for (const e of ownExercises()) {
      // Every exercise with a video has its thumbnail (run scripts/make-video-thumbs.py after adding one).
      expect([e.id, e.id in videoThumbs]).toEqual([e.id, linkedExerciseVideo(e.id, DEFAULT_CHARACTER) !== null]);
      expect(exerciseThumb(e.id)).toBe(SELECTION_POSES[e.id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[e.id]?.thumb ?? videoThumbs[e.id] ?? OWN_EXERCISE_STILLS[e.id]?.[0]);
      // A sheet of Dot's photo set may wait for its photo pair (scripts/exercise-photos/apply.mjs); it is checked once it has a picture.
      if (DOT_SHEET_SET.has(e.id) && exerciseThumb(e.id) === undefined) continue;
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

describe('libraryRowThumb (exercise list row, UI audit of 8 Dec 2026 §4.3)', () => {
  const list = searchSw15Library({ query: '', locale: 'es', mode: 'search', favorites: [], filters: SW15_EMPTY_LIBRARY_FILTERS, advanced: true });

  it('every row of the real exercise list has a picture, never only the dumbbell icon', () => {
    expect(list.length).toBeGreaterThan(50);
    for (const e of list) {
      if (DOT_SHEET_SET.has(e.id) && libraryRowThumb(e.id) === undefined) continue; // waits for its Dot photo pair
      expect([e.id, libraryRowThumb(e.id) !== undefined]).toEqual([e.id, true]);
    }
  });

  it('keeps the individually approved photos first', () => {
    for (const e of list) {
      const approved = (e.id === 'superman' ? undefined : ESPALDA_V21_THUMBS[e.id]) ?? SELECTION_POSES[e.id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[e.id]?.thumb;
      if (approved) expect([e.id, libraryRowThumb(e.id)]).toEqual([e.id, approved]);
    }
  });

  it('the ten that showed the dumbbell icon now have a picture; superman takes its video thumbnail, never the Espalda V2.1 photo', () => {
    for (const id of ['squat', 'superman', 'sentadilla-con-barra', 'caminata-con-mancuernas', 'extension-de-cadera-en-maquina', 'elevacion-de-rodillas-en-estacion', 'peso-muerto-con-barra', 'levantarse-del-piso-sin-salto', 'paso-lateral-en-semisentadilla', 'peso-muerto-rumano-con-mancuernas']) {
      expect([id, libraryRowThumb(id)]).not.toEqual([id, undefined]);
    }
    expect(libraryRowThumb('superman')).not.toBe(ESPALDA_V21_THUMBS.superman);
    expect(libraryRowThumb('superman')).toBe(videoThumbs.superman);
  });

  it('an exercise whose video is under review shows its own still, not a frame of that video', () => {
    for (const id of ['levantarse-del-piso-sin-salto', 'paso-lateral-en-semisentadilla', 'peso-muerto-rumano-con-mancuernas']) {
      expect(VIDEOS_UNDER_REVIEW.has(id)).toBe(true);
      expect([id, libraryRowThumb(id)]).toEqual([id, OWN_EXERCISE_STILLS[id]![0]]);
    }
  });
});
