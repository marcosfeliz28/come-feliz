import type { Question } from './intakeForm';
import { INTAKE_LIMITS } from './intakeForm';

/*
 * The in-progress answers of the health form, kept on this phone so leaving the screen does not lose them. They
 * are health answers: the draft lives in the local kv table under a DEVICE_ONLY_KV key (src/lib/backup.ts), so it is
 * never exported in a backup, never restored from one, and never sent anywhere (no analytics, no server). It is
 * deleted when the form is sent. An unreadable or foreign draft is ignored, never an error.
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
function keepAnswers(questions: Question[], raw: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const src = raw as Record<string, unknown>;
  for (const q of questions) {
    const v = src[q.id];
    if (v === undefined || v === null) continue;
    switch (q.tipo) {
      case 'una':
        if (typeof v === 'string' && q.opciones!.includes(v)) out[q.id] = v;
        break;
      case 'varias':
        if (Array.isArray(v)) {
          const picked = [...new Set(v)].filter((o): o is string => typeof o === 'string' && q.opciones!.includes(o));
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

/** Saves the draft of this service; nothing is kept while there is nothing to keep. Never throws. */
export async function saveIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[], answers: Record<string, unknown>, step: number): Promise<void> {
  try {
    const kept = keepAnswers(questions, answers);
    if (Object.keys(kept).length === 0) {
      await store.remove(INTAKE_DRAFT_KV);
      return;
    }
    const stored: Stored = { v: 1, serviceId, step: Math.max(0, Math.min(questions.length, Math.trunc(step) || 0)), answers: kept };
    await store.set(INTAKE_DRAFT_KV, stored);
  } catch {
    // The draft is a convenience: a failed save must not disturb the form.
  }
}

/** The draft of this service, or null when there is none, it is for another service, or it is corrupted. */
export async function loadIntakeDraft(store: IntakeDraftStore, serviceId: string, questions: Question[]): Promise<IntakeDraft | null> {
  try {
    const raw = (await store.get(INTAKE_DRAFT_KV)) as Partial<Stored> | null;
    if (!raw || typeof raw !== 'object' || raw.v !== 1 || raw.serviceId !== serviceId) return null;
    const answers = keepAnswers(questions, raw.answers);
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
