/// <reference types="jest" />
import { INTAKE_DRAFT_KV, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../intakeDraft';
import { parseQuestions } from '../intakeForm';
import { allProvisionalQuestions, intakeConfirmation, provisionalQuestions } from '../intakeQuestions';

const es = provisionalQuestions('es');
const en = provisionalQuestions('en');

function memoryStore(initial?: unknown): IntakeDraftStore & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  if (initial) data.set(INTAKE_DRAFT_KV, initial);
  return { data, get: async (k) => data.get(k) ?? null, set: async (k, v) => void data.set(k, JSON.parse(JSON.stringify(v))), remove: async (k) => void data.delete(k) };
}

describe('provisional questions in two languages', () => {
  it('keep the same ids, types, required flags, order and number of options', () => {
    for (const list of [es, en]) expect(parseQuestions(list)).toHaveLength(8);
    expect(en.map((q) => [q.id, q.tipo, q.obligatoria, q.opciones?.length, !!q.ayuda])).toEqual(es.map((q) => [q.id, q.tipo, q.obligatoria, q.opciones?.length, !!q.ayuda]));
  });

  it('the Spanish stays word for word', () => {
    expect(es[0]).toEqual({ id: 'objetivo', pregunta: '¿Cuál es tu objetivo principal?', tipo: 'una', opciones: ['Bajar grasa', 'Ganar músculo', 'Mantenerme y sentirme mejor'], obligatoria: true });
    expect(es[6].ayuda).toBe('Si dices que sí, cuéntaselo a tu coach en la siguiente pregunta.');
    expect(intakeConfirmation('es')).toBe('Entiendo que Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación, no médicos ni nutricionistas, y que si tengo una condición de salud debo consultar con mi médico antes de empezar.');
  });

  it('the English has no Spanish question text', () => {
    expect(en[0].pregunta).toBe('What is your main goal?');
    expect(intakeConfirmation('en')).toMatch(/^I understand that Marcos Feliz and Génesis Vargas are fitness and transformation coaches/);
  });
});

describe('draft across languages', () => {
  it('a Spanish draft (the format saved before translation) opens in English with the same choices', async () => {
    const s = memoryStore({ v: 1, serviceId: 'svc', step: 2, answers: { objetivo: 'Ganar músculo', dias: '5 o más', no_come: 'Cilantro', alergias: false } });
    const draft = await loadIntakeDraft(s, 'svc', en, allProvisionalQuestions());
    expect(draft).toEqual({ step: 2, answers: { objetivo: 'Build muscle', dias: '5 or more', no_come: 'Cilantro', alergias: false } });
  });

  it('an English draft opens in Spanish, and without alternates a foreign option is dropped, never an error', async () => {
    const stored = { v: 1, serviceId: 'svc', step: 1, answers: { lugar: 'At the gym' } };
    expect((await loadIntakeDraft(memoryStore(stored), 'svc', es, allProvisionalQuestions()))?.answers).toEqual({ lugar: 'En el gimnasio' });
    expect(await loadIntakeDraft(memoryStore(stored), 'svc', es)).toBeNull();
  });

  it('saves with the current language and reads back unchanged', async () => {
    const s = memoryStore();
    await saveIntakeDraft(s, 'svc', en, { objetivo: 'Lose body fat' }, 1);
    expect((await loadIntakeDraft(s, 'svc', en, allProvisionalQuestions()))?.answers).toEqual({ objetivo: 'Lose body fat' });
  });
});
