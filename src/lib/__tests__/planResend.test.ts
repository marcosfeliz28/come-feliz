/// <reference types="jest" />
/*
 * L1-17 «reenviar el plan tras un cambio de llave», the phone's half (src/lib/chatClient.ts): a plan sealed for the key of
 * the client's previous install is told apart from a tampered one or one from another sender, and only the first asks the
 * server to have it sent again. Only the phone's public key goes out, never content; «requested» only when the server
 * confirmed it. The server's half is server/test/plan-resend.test.ts.
 */
import { notSealedFor, openCoachPlans, requestPlanResend, type ChatSession } from '../chatClient';
import { generateBoxKeys, seal, type SealedBox } from '../e2e';

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const coach = generateBoxKeys(random);
const oldPhone = generateBoxKeys(random);
const newPhone = generateBoxKeys(random);
const plan = { v: 1, kind: 'diet', title: 'Dieta de prueba', days: [{ label: 'Día 1', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }] }] }] };
const sealedFor = (reader: string, sender = coach): SealedBox => seal(new TextEncoder().encode(JSON.stringify(plan)), sender, [reader, coach.publicKey], random);
const session = (me = newPhone): ChatSession => ({ coachKey: coach.publicKey, me });

describe('L1-17: a plan sealed for the previous key', () => {
  it('opens for the phone it was sealed for, and is marked oldKey on a new phone', () => {
    const box = sealedFor(oldPhone.publicKey);
    expect(openCoachPlans([{ id: 'p1', box, updatedAt: 1 }], session(oldPhone))[0]).toMatchObject({ ok: true });
    const [onNew] = openCoachPlans([{ id: 'p1', box, updatedAt: 1, version: 2 }], session(newPhone));
    expect(onNew).toEqual({ id: 'p1', updatedAt: 1, version: 2, ok: false, oldKey: true });
  });

  it('a box for this key that does not open (changed byte, other sender) is unreadable, never «old key»', () => {
    const box = sealedFor(newPhone.publicKey);
    const tampered = { ...box, ct: box.ct.slice(0, -2) + (box.ct.endsWith('A') ? 'BB' : 'AA') };
    const fromStranger = sealedFor(newPhone.publicKey, generateBoxKeys(random));
    for (const b of [tampered, fromStranger]) {
      const [p] = openCoachPlans([{ id: 'p', box: b, updatedAt: 1 }], session());
      expect(p!.ok).toBe(false);
      expect(p!.oldKey).toBeUndefined();
    }
  });

  it('notSealedFor reads only the public recipients and refuses malformed boxes', () => {
    expect(notSealedFor(sealedFor(oldPhone.publicKey), newPhone.publicKey)).toBe(true);
    expect(notSealedFor(sealedFor(newPhone.publicKey), newPhone.publicKey)).toBe(false);
    for (const bad of [null, undefined, {}, { keys: [] }, { keys: 'x' }, { keys: [null] }, { keys: [{ to: 1 }] }]) {
      expect(notSealedFor(bad, newPhone.publicKey)).toBe(false);
    }
  });

  it('asks the server with the public key only, and says «requested» only when the server confirmed it', async () => {
    const sent: unknown[] = [];
    const yes = await requestPlanResend(async (k) => {
      sent.push(k);
      return { needed: true, plans: ['p1'] };
    }, session());
    expect(yes).toBe('requested');
    expect(sent).toEqual([newPhone.publicKey]);
    expect(JSON.stringify(sent)).not.toContain(newPhone.secretKey);
    expect(await requestPlanResend(async () => ({ needed: false, plans: [] }), session())).toBe('not_needed');
    expect(await requestPlanResend(async () => ({ needed: 'true' }), session())).toBe('not_needed');
    await expect(requestPlanResend(async () => Promise.reject(new Error('network')), session())).rejects.toThrow('network');
  });
});
