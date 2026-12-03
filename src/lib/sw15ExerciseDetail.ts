import type { ImageSourcePropType } from 'react-native';

import { canonicalOwnId, ownExercise, type OwnLevel } from './ownExercises';
import type { LocalizedText } from './types';

const ID = /^[a-z0-9_-]{1,80}$/;
const MAX_CONTEXT_IDS = 100;

export function sw15ExerciseId(value: unknown): string | null {
  if (typeof value !== 'string' || !ID.test(value)) return null;
  const canonical = canonicalOwnId(value);
  return ownExercise(canonical)?.id ?? null;
}

/** Neighbors must come only from the ordered, bounded originating screen, not the global catalog. */
export function resolveSw15ExerciseNeighbors(id: unknown, exerciseIds: unknown) {
  const empty = { ids: [] as string[], previous: null, next: null };
  const current = sw15ExerciseId(id);
  if (!current || typeof exerciseIds !== 'string' || exerciseIds.length > MAX_CONTEXT_IDS * 81) return empty;
  const values = exerciseIds.split(',');
  if (values.length > MAX_CONTEXT_IDS) return empty;
  const ids = [...new Set(values.map(sw15ExerciseId).filter((value): value is string => value !== null))];
  const index = ids.indexOf(current);
  if (index === -1) return empty;
  return { ids, previous: ids[index - 1] ?? null, next: ids[index + 1] ?? null };
}

export const SW15_LEVELS: Record<OwnLevel, { boxes: number; label: LocalizedText }> = {
  principiante: { boxes: 1, label: { es: 'Principiante', en: 'Beginner' } },
  intermedio: { boxes: 2, label: { es: 'Intermedio', en: 'Intermediate' } },
  avanzado: { boxes: 3, label: { es: 'Avanzado', en: 'Advanced' } },
};

type Pose = { source: ImageSourcePropType; alt: LocalizedText };
type ApprovedPair = { start: Pose; end: Pose };
/** Written per exact canonical exercise, only after editorial approval of the two final images. */
const APPROVED_POSES: Readonly<Partial<Record<string, ApprovedPair>>> = {};
export function sw15ApprovedPoses(id: unknown): ApprovedPair | null {
  const canonical = sw15ExerciseId(id);
  return canonical ? APPROVED_POSES[canonical] ?? null : null;
}

const EDITORIAL: Readonly<Partial<Record<string, { breathing: LocalizedText; tags: LocalizedText[] }>>> = {
  squat: {
    breathing: { es: 'Inhala al bajar y exhala al subir.', en: 'Breathe in as you lower and out as you stand.' },
    tags: [{ es: 'Compuesto', en: 'Compound' }, { es: 'Peso corporal', en: 'Bodyweight' }],
  },
  'peso-muerto-rumano-con-mancuernas': {
    breathing: {
      es: 'Inhala antes de bajar, afirma el abdomen y exhala de forma controlada al subir.',
      en: 'Breathe in before lowering, brace your trunk, and breathe out steadily as you rise.',
    },
    tags: [{ es: 'Compuesto', en: 'Compound' }, { es: 'Peso libre', en: 'Free weights' }],
  },
  'peso-muerto-con-barra': {
    breathing: {
      es: 'Toma aire y afirma el abdomen antes de levantar. Con carga de práctica, suelta el aire gradualmente al completar la subida.',
      en: 'Breathe in and brace before lifting. With a practice load, breathe out steadily as you complete the lift.',
    },
    tags: [{ es: 'Compuesto', en: 'Compound' }, { es: 'Peso libre', en: 'Free weights' }],
  },
};

export function sw15ExerciseEditorial(id: string) {
  const canonical = sw15ExerciseId(id);
  return (canonical ? EDITORIAL[canonical] : undefined) ?? {
    breathing: { es: 'Todavía no hay una pauta específica para este ejercicio.', en: 'There is no exercise-specific breathing cue yet.' },
    tags: [],
  };
}
