/// <reference types="jest" />
import { DEVICE_ONLY_KV } from '../backup';
import { clearIntakeDraft, INTAKE_DRAFT_KV, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../intakeDraft';
import { provisionalQuestions } from '../intakeQuestions';

const Q = provisionalQuestions('es');

function memoryStore(): IntakeDraftStore & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => {
      data.set(k, JSON.parse(JSON.stringify(v)));
    },
    remove: async (k) => {
      data.delete(k);
    },
  };
}

const answers = { objetivo: 'Bajar grasa', dias: '3', alergias: true, no_come: 'Cilantro' };

describe('intake draft', () => {
  it('saves and restores the answers and the step', async () => {
    const s = memoryStore();
    await saveIntakeDraft(s, 'svc1', Q, answers, 3);
    expect(await loadIntakeDraft(s, 'svc1', Q)).toEqual({ answers, step: 3 });
  });

  it('is device-only: its key is excluded from backups', () => {
    expect(DEVICE_ONLY_KV.has(INTAKE_DRAFT_KV)).toBe(true);
  });

  it('is cleared (and nothing is kept for empty answers)', async () => {
    const s = memoryStore();
    await saveIntakeDraft(s, 'svc1', Q, answers, 1);
    await clearIntakeDraft(s);
    expect(s.data.size).toBe(0);
    expect(await loadIntakeDraft(s, 'svc1', Q)).toBeNull();
    await saveIntakeDraft(s, 'svc1', Q, {}, 0);
    expect(s.data.size).toBe(0);
  });

  it('ignores a draft of another service', async () => {
    const s = memoryStore();
    await saveIntakeDraft(s, 'svc1', Q, answers, 1);
    expect(await loadIntakeDraft(s, 'svc2', Q)).toBeNull();
  });

  it('ignores corrupted drafts, and drops answers that no longer fit the questions', async () => {
    const s = memoryStore();
    for (const bad of ['garbage', 42, [], { v: 2, serviceId: 'svc1', answers }, { v: 1, serviceId: 'svc1', answers: 'x' }, { v: 1, serviceId: 'svc1', answers: { objetivo: 'Otra cosa', dias: 5 } }]) {
      s.data.set(INTAKE_DRAFT_KV, bad);
      expect(await loadIntakeDraft(s, 'svc1', Q)).toBeNull();
    }
    s.data.set(INTAKE_DRAFT_KV, { v: 1, serviceId: 'svc1', step: 99, answers: { objetivo: 'Bajar grasa', dias: 7, zzz: 'x' } });
    expect(await loadIntakeDraft(s, 'svc1', Q)).toEqual({ answers: { objetivo: 'Bajar grasa' }, step: Q.length });
  });

  it('says whether the draft was saved: true after a confirmed write or removal, false when the storage fails', async () => {
    const s = memoryStore();
    await expect(saveIntakeDraft(s, 'svc1', Q, answers, 1)).resolves.toBe(true);
    await expect(saveIntakeDraft(s, 'svc1', Q, {}, 0)).resolves.toBe(true);
    const failingSet: IntakeDraftStore = { ...s, set: async () => { throw new Error('disk full'); } };
    await expect(saveIntakeDraft(failingSet, 'svc1', Q, answers, 1)).resolves.toBe(false);
    const failingRemove: IntakeDraftStore = { ...s, remove: async () => { throw new Error('locked'); } };
    await expect(saveIntakeDraft(failingRemove, 'svc1', Q, {}, 0)).resolves.toBe(false);
  });

  it('never throws when the storage fails', async () => {
    const boom: IntakeDraftStore = { get: async () => { throw new Error('x'); }, set: async () => { throw new Error('x'); }, remove: async () => { throw new Error('x'); } };
    await expect(saveIntakeDraft(boom, 'svc1', Q, answers, 1)).resolves.toBe(false);
    await expect(loadIntakeDraft(boom, 'svc1', Q)).resolves.toBeNull();
    await expect(clearIntakeDraft(boom)).resolves.toBeUndefined();
  });
});
