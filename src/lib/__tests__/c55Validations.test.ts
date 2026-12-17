import { parseIntake, parseQuestions } from '../intakeForm';
import { readWeightStart } from '../weightStart';
import { sanitizeRoutineRun } from '../restTimer';
import { setInputProblem, validateSetInput } from '../workoutLog';

const item = (id: string, respuesta: unknown) => ({ id, pregunta: 'p', respuesta });
const intake = (over: Record<string, unknown> = {}) => ({ v: 1, serviceId: 's', items: [item('a', 'x')], confirmedAt: 1700000000000, ...over });

describe('QA C55: validaciones', () => {
  test('confirmedAt debe ser finito y positivo', () => {
    for (const bad of [0, -1, Infinity, NaN]) expect(() => parseIntake(intake({ confirmedAt: bad }))).toThrow();
    expect(() => parseIntake(intake())).not.toThrow();
  });
  test('respuestas numéricas dentro de 0–100000', () => {
    for (const bad of [-1, 100001]) expect(() => parseIntake(intake({ items: [item('a', bad)] }))).toThrow();
    expect(() => parseIntake(intake({ items: [item('a', 100000), item('b', 0)] }))).not.toThrow();
  });
  test('ids duplicados se rechazan', () => {
    expect(() => parseIntake(intake({ items: [item('a', 'x'), item('a', 'y')] }))).toThrow();
  });
  test('más de 12 respuestas múltiples se rechazan', () => {
    const many = Array.from({ length: 13 }, (_, i) => `o${i}`);
    expect(() => parseIntake(intake({ items: [item('a', many)] }))).toThrow();
    expect(() => parseIntake(intake({ items: [item('a', many.slice(0, 12))] }))).not.toThrow();
  });
  test('opciones iguales tras recortar espacios se rechazan', () => {
    const q = (opciones: string[]) => [{ id: 'q1', pregunta: 'p', tipo: 'una', opciones }];
    expect(() => parseQuestions(q(['si', ' si ']))).toThrow();
    expect(() => parseQuestions(q(['si', 'no']))).not.toThrow();
  });
  test('peso inicial: fecha imposible se rechaza', () => {
    expect(readWeightStart({ date: '2026-02-30', kg: 80 })).toBeNull();
    expect(readWeightStart({ date: '2026-02-28', kg: 80 })).toEqual({ date: '2026-02-28', kg: 80 });
    expect(readWeightStart({ date: '2028-02-29', kg: 80 })).not.toBeNull();
  });
  test('límite en libras: lo anunciado es lo aceptado', () => {
    expect(validateSetInput('2204', '1', 'lb')).not.toBeNull();
    expect(validateSetInput('2204.5', '1', 'lb')).toBeNull();
    expect(setInputProblem('2204.5', '1', 'lb')).toBe('kg');
  });
  test('una rutina reabierta conserva más de 300 series', () => {
    const now = 1_800_000_000_000;
    const sets = Array.from({ length: 301 }, (_, i) => ({ id: i + 1, step: 0, date: '2026-12-17' }));
    const run = sanitizeRoutineRun({ v: 1, owner: null, routineId: 'r', index: 0, restUntil: null, at: now - 1000, sets }, now);
    expect(run?.sets.length).toBe(301);
  });
});
