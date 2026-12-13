/*
 * Diagnostic for docs/CIFRAS-EJERCICIOS-2026-12-13.md: counts what each exercise figure counts, from the real app modules.
 * Run it with CIFRAS=1 to print the numbers; without it, it only checks the counts agree with each other.
 */
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { libraryRowThumb } from '../exerciseThumb';
import { linkedExerciseVideo, ownExerciseVideo } from '../exerciseVideos';
import { ownExercises } from '../ownExercises';
import { searchSw15Library, SW15_EMPTY_LIBRARY_FILTERS } from '../sw15Library';
import { sw15ApprovedPoses, sw15ExercisePoses } from '../sw15ExerciseDetail';

const extra = require('../../data/own-exercises-extra.json') as { id: string }[];
const base = require('../../data/own-exercises.json') as { id: string }[];
const dotIds: string[] = [
  ...require('./fixtures/dotSheetIds.json'),
  ...require('./fixtures/dotSheetIdsLotes.json'),
  ...require('./fixtures/dotSheetIdsDot1212.json'),
];

it('counts the exercise figures', () => {
  const explorar = searchSw15Library({ query: '', locale: 'es', mode: 'search', favorites: [], filters: SW15_EMPTY_LIBRARY_FILTERS, advanced: false });
  const ids = explorar.map((e) => e.id);
  const inCatalog = new Set(ownExercises().map((e) => e.id));
  const n = (f: (id: string) => unknown) => ids.filter((id) => f(id)).length;
  const figures = {
    explorarTotal: ids.length,
    catalogoOwnExercises: inCatalog.size,
    fichasBase: base.length,
    fichasExtra: extra.length,
    fichasDot: dotIds.length,
    fichasDotEnCatalogo: dotIds.filter((id) => inCatalog.has(id)).length,
    fichasExtraEnCatalogo: extra.filter((e) => inCatalog.has(e.id)).length,
    fotoParAprobado: n((id) => sw15ApprovedPoses(id)),
    fotoParSeleccion: n((id) => SELECTION_POSES[id]),
    fotoParOFijas: n((id) => sw15ExercisePoses(id)),
    fijasInicioFinal: n((id) => OWN_EXERCISE_STILLS[id]),
    miniatura: n((id) => libraryRowThumb(id)),
    videoVinculado: n((id) => linkedExerciseVideo(id, 'marcos')),
    videoQueSeMuestra: n((id) => ownExerciseVideo(id, 'marcos')),
    videoRetenido: n((id) => VIDEOS_UNDER_REVIEW.has(id)),
    ownVideoMediaClaves: Object.keys(ownVideoMedia).length,
    sinFotoNiMiniatura: ids.filter((id) => !sw15ExercisePoses(id) && !libraryRowThumb(id)).length,
  };
  if (process.env.CIFRAS) process.stdout.write(`CIFRAS ${JSON.stringify(figures)}\n`);
  expect(figures.explorarTotal).toBe(figures.catalogoOwnExercises);
  expect(figures.fichasDotEnCatalogo).toBeLessThanOrEqual(figures.fichasDot);
});
