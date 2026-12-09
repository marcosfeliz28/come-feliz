import { FEATURES } from '../config';
import { libraryExercise } from './exerciseLibrary';
import { exercise } from './guideExample';
import { ownExercise } from './ownExercises';

export type GuideExerciseRequest = {
  /** The guide's exercise id (`squat`, `glute_bridge`…), or a library id from elsewhere. */
  guide?: string;
  id?: string;
  rx?: string;
  character?: string;
  easier?: boolean;
};

export type GuideExerciseHref =
  | { pathname: '/exercise'; params: Record<string, string> }
  | { pathname: '/workout-exercise'; params: { id: string } };

type Deps = {
  plansPreview: boolean;
  hasLibraryExercise: (id: string) => boolean;
  ownId: (id: string) => string | undefined;
};

const defaultDeps = (): Deps => ({
  plansPreview: FEATURES.plansPreview,
  hasLibraryExercise: (id) => libraryExercise(id) !== undefined,
  ownId: (id) => ownExercise(id)?.id,
});

/**
 * Where «Ver cómo se hace» (and the exercise drawing) of the reto guide goes (QA 52, c20: it opened a page that said
 * «Este ejercicio no está en la lista» with a second button to the exercise's own page). The RepDB page `/exercise`
 * only when this build has plans on and RepDB really has the movement the card shows; otherwise straight to the app's
 * own exercise page (`/workout-exercise`) for the same movement. `/exercise` (with its honest message) is kept only for
 * an exercise neither knows. Pure apart from the default lookups, for tests.
 */
export function guideExerciseHref(request: GuideExerciseRequest, deps: Deps = defaultDeps()): GuideExerciseHref {
  const fromGuide = request.guide ? exercise(request.guide) : undefined;
  const libraryId = (request.easier && fromGuide?.easierLibrary ? fromGuide.easierLibrary : fromGuide?.library) ?? request.id ?? '';
  if (deps.plansPreview && libraryId && deps.hasLibraryExercise(libraryId)) {
    const params: Record<string, string> = {};
    if (request.guide) params.guide = request.guide;
    if (request.id) params.id = request.id;
    if (request.rx) params.rx = request.rx;
    if (request.character) params.character = request.character;
    if (request.guide) params.easier = request.easier ? '1' : '0';
    return { pathname: '/exercise', params };
  }
  const own = deps.ownId(fromGuide?.id ?? request.id ?? request.guide ?? '');
  if (own) return { pathname: '/workout-exercise', params: { id: own } };
  const params: Record<string, string> = {};
  if (request.guide) params.guide = request.guide;
  if (request.id) params.id = request.id;
  return { pathname: '/exercise', params };
}
