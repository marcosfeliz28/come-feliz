import type { ChatDeps } from '../chatClient';
import { generateBoxKeys, open, type BoxKeys, type SealedBox } from '../e2e';
import { provisionalQuestions } from '../intakeQuestions';
import { sendIntake, type IntakeSendDeps } from '../intakeSend';

const PROVISIONAL_QUESTIONS = provisionalQuestions('es');

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const coach: BoxKeys = generateBoxKeys(random);
const client: BoxKeys = generateBoxKeys(random);
const CONFIRMED_AT = 1_700_000_000_000;

const answers = { objetivo: 'Bajar grasa', experiencia: 'Ninguna', dias: '3', lugar: 'En el gimnasio', comidas: '4', alergias: false, no_come: 'Cilantro' };

/** Fake dependencies: the server calls are recorded, nothing touches the network or the phone's storage. */
function fakes(overrides: Partial<IntakeSendDeps> = {}) {
  const chat: ChatDeps = {
    random,
    keys: async () => client,
    info: async () => ({ coachBoxKey: coach.publicKey, myKey: null }),
    registerKey: jest.fn(async () => ({ ok: true })),
    send: jest.fn(async () => ({ seq: 1, createdAt: 1 })),
    list: jest.fn(async () => ({ messages: [], more: false })),
    read: jest.fn(async () => ({ ok: true })),
    file: jest.fn(async () => { throw new Error('no_file'); }),
    coachKeyPin: { pinned: coach.publicKey, get: async () => { throw new Error('unused'); }, set: async () => { throw new Error('unused'); } },
  };
  const plansIntake = jest.fn(async (_serviceId: string, _box: SealedBox) => ({ ok: true, state: 'in_review', serverTime: 1 }));
  return { deps: { chat, plansIntake, ...overrides } as IntakeSendDeps, chat, plansIntake };
}

describe('sendIntake', () => {
  it('sends a box that only the coach or this phone can open, with the answers as shown', async () => {
    const { deps, chat, plansIntake } = fakes();

    const res = await sendIntake(deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, CONFIRMED_AT);

    expect(res).toEqual({ ok: true, state: 'in_review', serverTime: 1 });
    expect(chat.registerKey).toHaveBeenCalledWith(client.publicKey);
    expect(plansIntake).toHaveBeenCalledTimes(1);
    const [serviceId, box] = plansIntake.mock.calls[0]!;
    expect(serviceId).toBe('svc-plan-1');

    // Marcos opens it with his key, and checks who sent it.
    const forCoach = JSON.parse(new TextDecoder().decode(open(box, coach, client.publicKey)));
    expect(forCoach).toMatchObject({ v: 1, serviceId: 'svc-plan-1', confirmedAt: CONFIRMED_AT });
    expect(forCoach.items).toHaveLength(PROVISIONAL_QUESTIONS.length);
    expect(forCoach.items.find((i: { id: string }) => i.id === 'objetivo')).toEqual({
      id: 'objetivo',
      pregunta: '¿Cuál es tu objetivo principal?',
      respuesta: 'Bajar grasa',
    });
    expect(forCoach.items.find((i: { id: string }) => i.id === 'no_come')).toEqual({
      id: 'no_come',
      pregunta: '¿Qué alimentos no comes o no te gustan?',
      respuesta: 'Cilantro',
    });
    expect(forCoach.items.find((i: { id: string }) => i.id === 'alergias')).toMatchObject({ respuesta: false });

    // The phone can read its own copy too (a new install of the same key), and a stranger cannot.
    expect(JSON.parse(new TextDecoder().decode(open(box, client)))).toEqual(forCoach);
    const stranger = generateBoxKeys(random);
    expect(() => open(box, stranger)).toThrow();
  });

  it('sends nothing when a required question is empty', async () => {
    const { deps, chat, plansIntake } = fakes();
    const { objetivo: _omit, ...missing } = answers;

    await expect(sendIntake(deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, missing, CONFIRMED_AT)).rejects.toThrow('missing:objetivo');

    expect(plansIntake).not.toHaveBeenCalled();
    expect(chat.registerKey).not.toHaveBeenCalled();
  });

  it('sends nothing without the confirmation', async () => {
    const { deps, plansIntake } = fakes();

    await expect(sendIntake(deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, 0)).rejects.toThrow('not_confirmed');
    expect(plansIntake).not.toHaveBeenCalled();
  });

  it('passes the server error on (for example key_required) without hiding it', async () => {
    const failing = Object.assign(new Error('key_required'), { code: 'key_required' });
    const { deps } = fakes({ plansIntake: jest.fn(async () => Promise.reject(failing)) });

    await expect(sendIntake(deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, CONFIRMED_AT)).rejects.toBe(failing);
  });

  it('sends nothing when the server offers a coach key other than the pinned one (audit B1)', async () => {
    const other = generateBoxKeys(random);
    const f = fakes();
    f.chat.info = async () => ({ coachBoxKey: other.publicKey, myKey: null });
    await expect(sendIntake(f.deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, CONFIRMED_AT)).rejects.toMatchObject({ code: 'coach_key_mismatch' });
    expect(f.plansIntake).not.toHaveBeenCalled();
    expect(f.chat.registerKey).not.toHaveBeenCalled();
  });

  it('trust on first use: a later different key stops the form before it is sealed', async () => {
    let seen: string | null = null;
    const f = fakes();
    f.chat.coachKeyPin = { pinned: '', get: async () => seen, set: async (k) => { seen = k; } };
    await sendIntake(f.deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, CONFIRMED_AT);
    expect(f.plansIntake).toHaveBeenCalledTimes(1);
    f.chat.info = async () => ({ coachBoxKey: generateBoxKeys(random).publicKey, myKey: null });
    await expect(sendIntake(f.deps, 'svc-plan-1', PROVISIONAL_QUESTIONS, answers, CONFIRMED_AT)).rejects.toMatchObject({ code: 'coach_key_changed' });
    expect(f.plansIntake).toHaveBeenCalledTimes(1);
  });
});
