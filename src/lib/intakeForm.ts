/*
 * The health form and the plan questionnaire a client fills before Marcos prepares a personalized plan
 * (docs/FASE_C_PLAN_PERSONALIZADO.md). Shared by the app (it draws the form and encrypts the answers) and by
 * Marcos's program (it opens and shows them). The questions come from a JSON reviewed by Marcos (package D of
 * docs/INSTRUCTIVO_CHATGPT_2026-11-24.md); until then, the PROVISIONAL questions below. No diagnoses or medicines.
 */

export const QUESTION_TYPES = ['una', 'varias', 'texto', 'numero', 'si_no'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export type Question = { id: string; pregunta: string; tipo: QuestionType; opciones?: string[]; obligatoria: boolean; ayuda?: string };

export type Answer = string | string[] | number | boolean;

/** What travels encrypted (cf-box-v1) to Marcos: the questions as they were shown, and the answers. */
export type IntakePayload = {
  v: 1;
  serviceId: string;
  /** The exact question texts, so Marcos reads what the client read even if the questions change later. */
  items: { id: string; pregunta: string; respuesta: Answer | null }[];
  /** «Entiendo que Marcos no es médico ni nutricionista…», accepted at this time (ms). */
  confirmedAt: number;
};

export const INTAKE_LIMITS = { questions: 30, text: 1000, option: 120, options: 12 } as const;

const ID = /^[a-z0-9_]{2,40}$/;

/** Questions from the reviewed JSON, checked; throws saying which one is wrong. */
export function parseQuestions(raw: unknown): Question[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > INTAKE_LIMITS.questions) throw new Error('bad_questions');
  const seen = new Set<string>();
  return raw.map((r, i) => {
    const q = (r ?? {}) as Record<string, unknown>;
    if (typeof q.id !== 'string' || !ID.test(q.id) || seen.has(q.id)) throw new Error(`bad_question:${i}`);
    seen.add(q.id);
    if (typeof q.pregunta !== 'string' || !q.pregunta.trim() || q.pregunta.length > 300) throw new Error(`bad_question:${q.id}`);
    if (!(QUESTION_TYPES as readonly unknown[]).includes(q.tipo)) throw new Error(`bad_question:${q.id}`);
    const tipo = q.tipo as QuestionType;
    let opciones: string[] | undefined;
    if (tipo === 'una' || tipo === 'varias') {
      if (!Array.isArray(q.opciones) || q.opciones.length < 2 || q.opciones.length > INTAKE_LIMITS.options) throw new Error(`bad_question:${q.id}`);
      opciones = q.opciones.map((o) => {
        if (typeof o !== 'string' || !o.trim() || o.length > INTAKE_LIMITS.option) throw new Error(`bad_question:${q.id}`);
        return o.trim();
      });
    }
    const ayuda = typeof q.ayuda === 'string' && q.ayuda.trim() ? q.ayuda.trim().slice(0, 300) : undefined;
    return { id: q.id, pregunta: q.pregunta.trim(), tipo, ...(opciones ? { opciones } : {}), obligatoria: q.obligatoria === true, ...(ayuda ? { ayuda } : {}) };
  });
}

/** The answer to one question, cleaned; null when empty; throws when it doesn't fit the question. */
export function cleanAnswer(q: Question, value: unknown): Answer | null {
  if (value === undefined || value === null || value === '') return null;
  switch (q.tipo) {
    case 'una':
      if (typeof value !== 'string' || !q.opciones!.includes(value)) throw new Error(`bad_answer:${q.id}`);
      return value;
    case 'varias': {
      if (!Array.isArray(value)) throw new Error(`bad_answer:${q.id}`);
      const picked = [...new Set(value)];
      if (picked.some((v) => typeof v !== 'string' || !q.opciones!.includes(v))) throw new Error(`bad_answer:${q.id}`);
      return picked.length ? (picked as string[]) : null;
    }
    case 'texto': {
      if (typeof value !== 'string') throw new Error(`bad_answer:${q.id}`);
      const t = value.trim().slice(0, INTAKE_LIMITS.text);
      return t || null;
    }
    case 'numero': {
      const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.'));
      if (!Number.isFinite(n) || n < 0 || n > 100000) throw new Error(`bad_answer:${q.id}`);
      return n;
    }
    case 'si_no':
      if (typeof value !== 'boolean') throw new Error(`bad_answer:${q.id}`);
      return value;
  }
}

/** Builds the payload; throws `missing:<id>` for a required question without answer. */
export function buildIntake(serviceId: string, questions: Question[], answers: Record<string, unknown>, confirmedAt: number): IntakePayload {
  if (!(confirmedAt > 0)) throw new Error('not_confirmed');
  const items = questions.map((q) => {
    const respuesta = cleanAnswer(q, answers[q.id]);
    if (respuesta === null && q.obligatoria) throw new Error(`missing:${q.id}`);
    return { id: q.id, pregunta: q.pregunta, respuesta };
  });
  return { v: 1, serviceId, items, confirmedAt };
}

/** Marcos's program: the payload it opened, checked (never trusted as it comes). */
export function parseIntake(raw: unknown): IntakePayload {
  const p = (raw ?? {}) as Record<string, unknown>;
  if (p.v !== 1 || typeof p.serviceId !== 'string' || !Array.isArray(p.items) || p.items.length > INTAKE_LIMITS.questions || typeof p.confirmedAt !== 'number') throw new Error('bad_intake');
  const items = p.items.map((it) => {
    const o = (it ?? {}) as Record<string, unknown>;
    if (typeof o.id !== 'string' || typeof o.pregunta !== 'string') throw new Error('bad_intake');
    const r = o.respuesta;
    const ok = r === null || typeof r === 'string' || typeof r === 'number' || typeof r === 'boolean' || (Array.isArray(r) && r.every((x) => typeof x === 'string'));
    if (!ok) throw new Error('bad_intake');
    return { id: o.id.slice(0, 40), pregunta: o.pregunta.slice(0, 300), respuesta: typeof r === 'string' ? r.slice(0, INTAKE_LIMITS.text) : (r as Answer | null) };
  });
  return { v: 1, serviceId: p.serviceId, items, confirmedAt: p.confirmedAt };
}

/** One answer as plain text, for the program and for the client's own summary. */
export function answerText(a: Answer | null): string {
  if (a === null) return '—';
  if (Array.isArray(a)) return a.join(', ');
  if (typeof a === 'boolean') return a ? 'Sí' : 'No';
  return String(a);
}

/** PROVISIONAL questions until Marcos approves the reviewed ones (package D1 of the ChatGPT instructions). */
export const PROVISIONAL_QUESTIONS: Question[] = [
  { id: 'objetivo', pregunta: '¿Cuál es tu objetivo principal?', tipo: 'una', opciones: ['Bajar grasa', 'Ganar músculo', 'Mantenerme y sentirme mejor'], obligatoria: true },
  { id: 'experiencia', pregunta: '¿Cuánta experiencia tienes entrenando?', tipo: 'una', opciones: ['Ninguna', 'Algo (menos de 6 meses)', 'Bastante (más de 6 meses)'], obligatoria: true },
  { id: 'dias', pregunta: '¿Cuántos días a la semana puedes entrenar?', tipo: 'una', opciones: ['2', '3', '4', '5 o más'], obligatoria: true },
  { id: 'lugar', pregunta: '¿Dónde vas a entrenar?', tipo: 'una', opciones: ['En casa sin equipo', 'En casa con algo de equipo', 'En el gimnasio'], obligatoria: true },
  { id: 'comidas', pregunta: '¿Cuántas comidas haces al día?', tipo: 'una', opciones: ['3', '4', '5'], obligatoria: true },
  { id: 'no_come', pregunta: '¿Qué alimentos no comes o no te gustan?', tipo: 'texto', obligatoria: false },
  { id: 'alergias', pregunta: '¿Tienes alguna alergia a alimentos?', tipo: 'si_no', obligatoria: true, ayuda: 'Si dices que sí, cuéntaselo a Marcos en la siguiente pregunta.' },
  { id: 'limitaciones', pregunta: '¿Algún dolor o lesión que limite el ejercicio? ¿Algo más que Marcos deba saber?', tipo: 'texto', obligatoria: false },
];

export const INTAKE_CONFIRMATION =
  'Entiendo que Marcos es coach de entrenamiento, no médico ni nutricionista, y que si tengo una condición de salud debo consultar con mi médico antes de empezar.';
