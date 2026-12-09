/**
 * Leaving a form with unsaved changes (QA encargo 51, punto 3: Atrás descartaba sin preguntar lo escrito en la bienvenida,
 * Crear alimento y Editar rutina). A form is dirty when what is on screen differs from its baseline: the empty form, or
 * the saved values once they have been read. Pure functions here, so the decision can be tested without navigation.
 */

/** A stable text for a form's values: the same values give the same text whatever the order of their keys. */
export function formSnapshot(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    }
    return v;
  });
}

/**
 * True when `current` differs from `baseline`. A null baseline (the saved values are still being read, or could not be
 * read) is never dirty: nothing typed can be lost before the form is shown.
 */
export function isFormDirty(baseline: string | null, current: unknown): boolean {
  if (baseline === null) return false;
  return formSnapshot(current) !== baseline;
}

/** Whether leaving must be confirmed: only a dirty form, and never once the screen itself is leaving (saved, deleted). */
export function shouldConfirmLeave(dirty: boolean, leaving: boolean): boolean {
  return dirty && !leaving;
}

/** The welcome's values that count as typed: everything the person filled in or chose, and the 18+ confirmation. */
export function onboardingDraft(values: unknown, adultConfirmed: boolean): unknown {
  return { values, adultConfirmed };
}

/**
 * A routine as typed, without the list keys (they are new on every open): its name and, in order, each exercise with its
 * sets and reps or seconds as text.
 */
export function routineDraftSnapshot<T extends { exercise: string; setsText: string; valueText: string; timed: boolean }>(name: string, items: readonly T[]): unknown {
  return { name, items: items.map(({ exercise, setsText, valueText, timed }) => ({ exercise, setsText, valueText, timed })) };
}
