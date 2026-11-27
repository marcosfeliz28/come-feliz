import { answerText, buildIntake, cleanAnswer, parseIntake, parseQuestions } from '../intakeForm';
import { provisionalQuestions } from '../intakeQuestions';

const PROVISIONAL_QUESTIONS = provisionalQuestions('es');

describe('intake form', () => {
  it('the provisional questions pass the same checks as the reviewed ones will', () => {
    expect(parseQuestions(PROVISIONAL_QUESTIONS)).toHaveLength(8);
    expect(() => parseQuestions([{ id: 'x', pregunta: 'a', tipo: 'una', opciones: ['solo'] }])).toThrow();
    expect(() => parseQuestions([{ id: 'ok_1', pregunta: 'a', tipo: 'magia' }])).toThrow();
    expect(() => parseQuestions([{ id: 'dup', pregunta: 'a', tipo: 'texto' }, { id: 'dup', pregunta: 'b', tipo: 'texto' }])).toThrow();
  });

  it('cleans answers by type and refuses ones that do not fit', () => {
    const [objetivo] = PROVISIONAL_QUESTIONS;
    expect(cleanAnswer(objetivo!, 'Bajar grasa')).toBe('Bajar grasa');
    expect(() => cleanAnswer(objetivo!, 'Volar')).toThrow('bad_answer:objetivo');
    expect(cleanAnswer({ id: 'n', pregunta: 'p', tipo: 'numero', obligatoria: false }, '72,5')).toBe(72.5);
    expect(cleanAnswer({ id: 't', pregunta: 'p', tipo: 'texto', obligatoria: false }, '   ')).toBeNull();
    expect(cleanAnswer({ id: 'v', pregunta: 'p', tipo: 'varias', opciones: ['a', 'b'], obligatoria: false }, ['a', 'a', 'b'])).toEqual(['a', 'b']);
  });

  it('builds the payload with the questions as shown, and requires the confirmation and required answers', () => {
    const answers = { objetivo: 'Bajar grasa', experiencia: 'Ninguna', dias: '3', lugar: 'En el gimnasio', comidas: '4', alergias: false };
    const p = buildIntake('svc-1', PROVISIONAL_QUESTIONS, answers, 1700000000000);
    expect(p.items).toHaveLength(8);
    expect(p.items.find((i) => i.id === 'no_come')).toEqual({ id: 'no_come', pregunta: '¿Qué alimentos no comes o no te gustan?', respuesta: null });
    expect(() => buildIntake('svc-1', PROVISIONAL_QUESTIONS, { ...answers, objetivo: '' }, 1)).toThrow('missing:objetivo');
    expect(() => buildIntake('svc-1', PROVISIONAL_QUESTIONS, answers, 0)).toThrow('not_confirmed');
    expect(parseIntake(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });

  it('the program never trusts what it opens', () => {
    expect(() => parseIntake({ v: 2 })).toThrow('bad_intake');
    expect(() => parseIntake({ v: 1, serviceId: 's', confirmedAt: 1, items: [{ id: 'a', pregunta: 'b', respuesta: { x: 1 } }] })).toThrow('bad_intake');
    expect(answerText(['a', 'b'])).toBe('a, b');
    expect(answerText(true)).toBe('Sí');
    expect(answerText(null)).toBe('—');
  });
});
