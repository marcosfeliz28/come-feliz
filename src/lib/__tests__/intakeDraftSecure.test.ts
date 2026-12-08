/// <reference types="jest" />
/*
 * The health-form draft in the phone's secure storage (src/lib/intakeDraftSecure.ts, audit of 7 December 2026, F1):
 * chunked behind a pointer, ASCII-only chunks, the old kv copy moved once and deleted only after the secure copy reads
 * back, and a failed secure write that keeps the kv copy. The secure storage and kv are in memory here.
 */
import { INTAKE_DRAFT_KV, loadIntakeDraft, saveIntakeDraft, type IntakeDraftStore } from '../intakeDraft';
import { createSecureDraftStore, DRAFT_CHUNK_SIZE, type SecureBackend } from '../intakeDraftSecure';
import { provisionalQuestions } from '../intakeQuestions';

jest.mock('../../db/repo', () => ({ kvGet: jest.fn(), kvSet: jest.fn(), kvDelete: jest.fn() }));

function memorySecure() {
  const data = new Map<string, string>();
  const fail = { set: false, setPointer: false, get: false };
  const backend: SecureBackend = {
    getItemAsync: async (k) => {
      if (fail.get) throw new Error('locked');
      return data.get(k) ?? null;
    },
    setItemAsync: async (k, v) => {
      if (fail.set || (fail.setPointer && !/\.\w+\.\d+$/.test(k))) throw new Error('keystore');
      data.set(k, v);
    },
    deleteItemAsync: async (k) => void data.delete(k),
  };
  return { data, fail, backend };
}

function memoryKv(initial?: unknown) {
  const data = new Map<string, unknown>();
  if (initial !== undefined) data.set(INTAKE_DRAFT_KV, initial);
  const store: IntakeDraftStore = {
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => void data.set(k, v),
    remove: async (k) => void data.delete(k),
  };
  return { data, store };
}

const Q = provisionalQuestions('es');

describe('intake draft in the secure storage', () => {
  it('saves, reads back and removes; nothing lands in kv', async () => {
    const secure = memorySecure();
    const kv = memoryKv();
    const store = createSecureDraftStore(secure.backend, kv.store);
    await expect(saveIntakeDraft(store, 'svc1', Q, { objetivo: 'Bajar grasa', no_come: 'Piña y ñame' }, 2)).resolves.toBe(true);
    expect(kv.data.size).toBe(0);
    expect(await loadIntakeDraft(store, 'svc1', Q)).toEqual({ answers: { objetivo: 'Bajar grasa', no_come: 'Piña y ñame' }, step: 2 });
    await store.remove(INTAKE_DRAFT_KV);
    expect(secure.data.size).toBe(0);
    expect(await store.get(INTAKE_DRAFT_KV)).toBeNull();
  });

  it('cuts a long draft into ASCII chunks and keeps only the latest version', async () => {
    const secure = memorySecure();
    const store = createSecureDraftStore(secure.backend, memoryKv().store);
    const long = { text: 'ñ😀á'.repeat(2000) };
    await store.set(INTAKE_DRAFT_KV, long);
    const chunks = [...secure.data.entries()].filter(([k]) => /\.\d+$/.test(k));
    expect(chunks.length).toBeGreaterThan(1);
    for (const [, v] of chunks) {
      expect(v.length).toBeLessThanOrEqual(DRAFT_CHUNK_SIZE);
      expect(/^[\x20-\x7e]*$/.test(v)).toBe(true);
    }
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual(long);
    await store.set(INTAKE_DRAFT_KV, { text: 'corto' });
    expect(secure.data.size).toBe(2);
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual({ text: 'corto' });
  });

  it('refuses a draft too large for the secure storage (the form then says it was not saved)', async () => {
    const store = createSecureDraftStore(memorySecure().backend, memoryKv().store);
    await expect(store.set(INTAKE_DRAFT_KV, { text: 'x'.repeat(DRAFT_CHUNK_SIZE * 200) })).rejects.toThrow('intake_draft_too_large');
  });

  it('moves the old kv draft once, deleting kv only after the secure copy reads back', async () => {
    const old = { v: 1, serviceId: 'svc1', step: 1, answers: { objetivo: 'Ganar músculo' } };
    const secure = memorySecure();
    const kv = memoryKv(old);
    const store = createSecureDraftStore(secure.backend, kv.store);
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual(old);
    expect(kv.data.has(INTAKE_DRAFT_KV)).toBe(false);
    expect(await createSecureDraftStore(secure.backend, memoryKv().store).get(INTAKE_DRAFT_KV)).toEqual(old);
  });

  it('a failed secure write keeps the kv copy, which is still the draft, and the next read tries again', async () => {
    const old = { v: 1, serviceId: 'svc1', step: 1, answers: { objetivo: 'Ganar músculo' } };
    const secure = memorySecure();
    const kv = memoryKv(old);
    const store = createSecureDraftStore(secure.backend, kv.store);
    secure.fail.set = true;
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual(old);
    expect(kv.data.get(INTAKE_DRAFT_KV)).toEqual(old);
    expect(secure.data.size).toBe(0);
    secure.fail.set = false;
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual(old);
    expect(kv.data.has(INTAKE_DRAFT_KV)).toBe(false);
  });

  it('a failed pointer write leaves the previous version committed', async () => {
    const secure = memorySecure();
    const store = createSecureDraftStore(secure.backend, memoryKv().store);
    await store.set(INTAKE_DRAFT_KV, { a: 1 });
    secure.fail.setPointer = true;
    await expect(store.set(INTAKE_DRAFT_KV, { a: 2 })).rejects.toThrow();
    secure.fail.setPointer = false;
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual({ a: 1 });
  });

  it('a secure storage that cannot be read throws (the form shows its read error, never writes over the draft)', async () => {
    const secure = memorySecure();
    const store = createSecureDraftStore(secure.backend, memoryKv().store);
    await store.set(INTAKE_DRAFT_KV, { a: 1 });
    secure.fail.get = true;
    await expect(store.get(INTAKE_DRAFT_KV)).rejects.toThrow('locked');
  });

  it('saves land in call order', async () => {
    const secure = memorySecure();
    const store = createSecureDraftStore(secure.backend, memoryKv().store);
    await Promise.all([1, 2, 3, 4].map((n) => store.set(INTAKE_DRAFT_KV, { n })));
    expect(await store.get(INTAKE_DRAFT_KV)).toEqual({ n: 4 });
    expect(secure.data.size).toBe(2);
  });

  it('the check-in draft (L2-04) shares the backend under its own key and pointer, without touching the health form', async () => {
    const secure = memorySecure();
    const intake = createSecureDraftStore(secure.backend, memoryKv().store);
    const checkin = createSecureDraftStore(secure.backend, memoryKv().store, { key: 'checkinDraft', pointer: 'come-feliz.checkin-draft.v1' });
    await intake.set(INTAKE_DRAFT_KV, { a: 1 });
    await checkin.set('checkinDraft', { b: 2 });
    expect(await intake.get(INTAKE_DRAFT_KV)).toEqual({ a: 1 });
    expect(await checkin.get('checkinDraft')).toEqual({ b: 2 });
    await checkin.remove('checkinDraft');
    expect(await intake.get(INTAKE_DRAFT_KV)).toEqual({ a: 1 });
    expect([...secure.data.keys()].every((k) => k.startsWith('come-feliz.intake-draft.v1'))).toBe(true);
    await expect(checkin.get(INTAKE_DRAFT_KV)).rejects.toThrow('intake_draft_key');
  });

  it('only holds the draft key', async () => {
    const store = createSecureDraftStore(memorySecure().backend, memoryKv().store);
    await expect(store.get('other')).rejects.toThrow('intake_draft_key');
  });
});
