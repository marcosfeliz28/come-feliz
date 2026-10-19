/// <reference types="jest" />
/*
 * cf-box-v1 (src/lib/e2e.ts, docs/CENTRAL_COACH.md batch C1): only the addressed keys open a box, the sender
 * is checked, any changed byte is refused, and the coach's key backup needs the passphrase.
 */
import { backupSecret, generateBoxKeys, open, openText, restoreSecret, safetyCode, seal, sealText, type SealedBox } from '../e2e';

const random = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const coach = generateBoxKeys(random);
const client = generateBoxKeys(random);
const stranger = generateBoxKeys(random);

const flip = (b64: string) => (b64[3] === 'A' ? `${b64.slice(0, 3)}B${b64.slice(4)}` : `${b64.slice(0, 3)}A${b64.slice(4)}`);

describe('cf-box-v1', () => {
  it('the coach and the sender open it; nobody else', () => {
    const box = sealText('Hola Marcos, ¿cuántas arepas puedo comer? 🫓', client, [coach.publicKey, client.publicKey], random);
    expect(openText(box, coach, client.publicKey)).toBe('Hola Marcos, ¿cuántas arepas puedo comer? 🫓');
    expect(openText(box, client)).toBe('Hola Marcos, ¿cuántas arepas puedo comer? 🫓');
    expect(() => open(box, stranger)).toThrow('not_for_me');
    // Nothing readable travels: the text is not in the box.
    expect(JSON.stringify(box)).not.toMatch(/arepas/);
  });

  it('refuses another sender, a swapped sender key and any changed byte', () => {
    const box = sealText('Tu plan de la semana', coach, [client.publicKey], random);
    expect(() => open(box, client, stranger.publicKey)).toThrow('wrong_sender');
    const tampered: SealedBox[] = [
      { ...box, ct: flip(box.ct) },
      { ...box, nonce: flip(box.nonce) },
      { ...box, eph: generateBoxKeys(random).publicKey },
      { ...box, from: stranger.publicKey },
      { ...box, keys: box.keys.map((k) => ({ ...k, key: flip(k.key) })) },
    ];
    for (const t of tampered) expect(() => open(t, client)).toThrow();
    // A server cannot re-address the box to someone else.
    const readdressed = { ...box, keys: box.keys.map((k) => ({ ...k, to: stranger.publicKey })) };
    expect(() => open(readdressed, stranger)).toThrow();
  });

  it('binary content (an audio) and limits on recipients', () => {
    // getRandomValues gives at most 64 KB at a time.
    const audio = new Uint8Array(200 * 1024);
    for (let i = 0; i < audio.length; i += 65536) audio.set(random(Math.min(65536, audio.length - i)), i);
    const box = seal(audio, client, [coach.publicKey], random);
    expect(open(box, coach)).toEqual(audio);
    expect(() => seal(audio, client, [], random)).toThrow('bad_recipients');
  });

  it('every box is different, even with the same text', () => {
    const a = sealText('ok', client, [coach.publicKey], random);
    const b = sealText('ok', client, [coach.publicKey], random);
    expect(a.ct).not.toBe(b.ct);
    expect(a.eph).not.toBe(b.eph);
  });

  it('safety code: 6 groups of 4 digits, stable and different per key', () => {
    expect(safetyCode(coach.publicKey)).toMatch(/^\d{4}( \d{4}){5}$/);
    expect(safetyCode(coach.publicKey)).toBe(safetyCode(coach.publicKey));
    expect(safetyCode(coach.publicKey)).not.toBe(safetyCode(client.publicKey));
  });

  it('key backup: back with the passphrase, never without it', () => {
    const backup = backupSecret(coach.secretKey, 'mi frase larga y secreta', random, 2 ** 14);
    expect(JSON.stringify(backup)).not.toContain(coach.secretKey);
    expect(restoreSecret(backup, 'mi frase larga y secreta')).toBe(coach.secretKey);
    expect(() => restoreSecret(backup, 'otra frase cualquiera')).toThrow();
    expect(() => backupSecret(coach.secretKey, 'corta', random, 2 ** 14)).toThrow('weak_passphrase');
  });
});
