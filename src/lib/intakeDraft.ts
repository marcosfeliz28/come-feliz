import type { Question } from './intakeForm';
import { INTAKE_LIMITS } from './intakeForm';

/*
 * The in-progress answers of the health form, kept on this phone so leaving the screen does not lose them. They
 * are health answers: on the phone the draft lives in the secure storage (src/lib/intakeDraftSecure.ts; older versions
 * kept it in the kv table and it is moved from there once), on the web in the browser's storage under a DEVICE_ONLY_KV
 * key (src/lib/backup.ts). It is never exported in a backup, never restored from one, and never sent anywhere (no
 * analytics, no server). It is deleted when the form is sent. An unreadable or foreign draft is ignored, never an error.
 *
 * The answers are stored by question id; the choices are stored as the option text of the language the form was in.
 * Opening a draft in the other language (or an older one, saved before the questions were translated) maps each stored
 * option to the same position of the current question's options, through `others`: the same questions in other languages.
 */

export const INTAKE_DRAFT_KV = 'intakeDraft';

export type IntakeDraftStore = {
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: unknown) => Promise<void>;
  remove: (key: string) => Promise<void>;
};

export type IntakeDraft = { answers: Record<string, unknown>; step: number };

type Stored = { v: 1; serviceId: string; step: number; answers: Record<string, unknown> };

/** Keeps only what each question could hold, in the shape the form edits (raw, not yet cleaned). */
function keepAnswers(questions: Question[], raw: unknown, others: Question[][] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const src = raw as Record<string, unknown>;
  /** The option as the current question words it, or null when it is none of its options in any language. */
  const option = (q: Question, v: unknown): string | null => {
    if (typeof v !== 'string') return null;
    if (q.opciones!.includes(v)) return v;
    for (const list of others) {
      const at = list.find((o) => o.id === q.id)?.opciones?.indexOf(v) ?? -1;
      if (at >= 0 && q.opciones![at] !== undefined) return q.opciones![at];
    }
    return null;
  };
  for (const q of questions) {
    const v = src[q.id];
    if (v === undefined || v === null) continue;
    switch (q.tipo) {
      case 'una':
        if (option(q, v) !== null) out[q.id] = option(q, v);
        break;
      case 'varias':
        if (Array.isArray(v)) {
          const picked = [...new Set(v.map((o) => option(q, o)))].filter((o): o is string => o !== null);
          if (picked.length) out[q.id] = picked;
        }
        break;
      case 'texto':
        if (typeof v === 'string' && v) out[q.id] = v.slice(0, INTAKE_LIMITS.text);
        break;
      case 'numero':
        if (typeof v === 'number' && Number.isFinite(v)) out[q.id] = v;
        else if (typeof v === 'string' && v) out[q.id] = v.slice(0, 12);
        break;
      case 'si_no':
        if (typeof v === 'boolean') out[q.id] = v;
        break;
    }
  }
  return out;
}

/** Saves the draft of this service; nothing is kept while there is nothing to keep. Never throws. Resolves true only when the storage confirmed the write (or the removal), false when it failed. */
export async function saveIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[], answers: Record<string, unknown>, step: number): Promise<boolean> {
  try {
    const kept = keepAnswers(questions, answers);
    if (Object.keys(kept).length === 0) {
      await store.remove(INTAKE_DRAFT_KV);
      return true;
    }
    const stored: Stored = { v: 1, serviceId, step: Math.max(0, Math.min(questions.length, Math.trunc(step) || 0)), answers: kept };
    await store.set(INTAKE_DRAFT_KV, stored);
    return true;
  } catch {
    // The draft is a convenience: a failed save must not disturb the form; the caller learns it did not save.
    return false;
  }
}

/** The draft of this service, or null when there is none, it is for another service, or it is corrupted. */
export async function loadIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[], others: Question[][] = []): Promise<IntakeDraft | null> {
  try {
    const raw = (await store.get(INTAKE_DRAFT_KV)) as Partial<Stored> | null;
    if (!raw || typeof raw !== 'object' || raw.v !== 1 || raw.serviceId !== serviceId) return null;
    const answers = keepAnswers(questions, raw.answers, others);
    if (Object.keys(answers).length === 0) return null;
    const step = typeof raw.step === 'number' && Number.isFinite(raw.step) ? Math.max(0, Math.min(questions.length, Math.trunc(raw.step))) : 0;
    return { answers, step };
  } catch {
    return null;
  }
}

/** Deletes the draft (after a successful send). Never throws. */
export async function clearIntakeDraft(store: IntakeDraftStore): Promise<void> {
  try {
    await store.remove(INTAKE_DRAFT_KV);
  } catch {
    // Nothing to do: the next send or save replaces it.
  }
}
