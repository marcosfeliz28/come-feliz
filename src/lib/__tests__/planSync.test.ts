/// <reference types="jest" />
/*
 * «Retos y planes», phase B on the phone: the server's service is parsed strictly, its Ed25519 signature
 * is checked over the same text the server signs (contract test against server/src/lib/plans.ts), the
 * phone's clock never goes back past the server's, and access ends at «valid until».
 */
import { ed25519 } from '@noble/curves/ed25519';

import { signedText as serverSignedText } from '../../../server/src/lib/plans';
import { toBase64Url } from '../identity';
import { chunks, effectiveNow, hasAccess, parseServerService, serviceSignedText, verifyServiceSignature, type ServerService } from '../planSync';

const ACCOUNT = 'cf_account_1';
const secret = ed25519.utils.randomPrivateKey();
const publicKey = toBase64Url(ed25519.getPublicKey(secret));

function signed(over: Partial<ServerService> = {}): ServerService {
  const base: ServerService = {
    id: 'svc_abcdefgh1234',
    product: 'guide_cut',
    kind: 'guide',
    state: 'active',
    round: 1,
    template: 'ejemplo-1',
    startDate: '2026-10-01',
    endDate: '2026-10-21',
    pausesUsed: 0,
    pausedAt: null,
    epoch: 0,
    validUntil: 1_800_000_000_000,
    serverTime: 1_799_000_000_000,
    signature: '',
    marks: [{ target: 'day:1', done: true }],
    ...over,
  };
  base.signature = toBase64Url(ed25519.sign(new TextEncoder().encode(serviceSignedText(ACCOUNT, base)), secret));
  return base;
}

describe('plan sync: the signature', () => {
  it('signs the same text the server does', () => {
    const s = signed();
    expect(serviceSignedText(ACCOUNT, s)).toBe(
      serverSignedText({ appUserId: ACCOUNT, id: s.id, product: s.product, state: s.state, startDate: s.startDate, endDate: s.endDate, validUntil: s.validUntil, epoch: s.epoch, serverTime: s.serverTime }),
    );
    expect(serviceSignedText(ACCOUNT, signed({ startDate: null, endDate: null }))).toContain('\n\n\n');
  });

  it('accepts a service the server signed for this account; anything changed or another account is refused', () => {
    const s = signed();
    expect(verifyServiceSignature(ACCOUNT, s, publicKey)).toBe(true);
    expect(verifyServiceSignature('cf_other', s, publicKey)).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, { ...s, validUntil: s.validUntil + 1 }, publicKey)).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, { ...s, state: 'paused' }, publicKey)).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, { ...s, epoch: 1 }, publicKey)).toBe(false);
  });

  it('a missing or malformed key or signature is «not signed», never an error', () => {
    const s = signed();
    expect(verifyServiceSignature(ACCOUNT, s, '')).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, s, 'not base64!')).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, s, toBase64Url(ed25519.getPublicKey(ed25519.utils.randomPrivateKey())))).toBe(false);
    expect(verifyServiceSignature(ACCOUNT, { ...s, signature: 'abc' }, publicKey)).toBe(false);
  });
});

describe('plan sync: what the server sends', () => {
  it('keeps a well-formed service', () => {
    const s = signed();
    expect(parseServerService(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('refuses unknown products, states, dates, ids and marks', () => {
    const s = signed();
    for (const bad of [
      { product: 'plan_31' },
      { state: 'hacked' },
      { kind: 'other' },
      { startDate: '1 de octubre' },
      { id: 'x' },
      { epoch: -1 },
      { round: 0 },
      { validUntil: 'mañana' },
      { marks: [{ target: '<script>', done: true }] },
      { marks: [{ target: 'day:1', done: 'yes' }] },
      { marks: 'none' },
    ]) {
      expect([bad, parseServerService({ ...s, ...bad })]).toEqual([bad, null]);
    }
    expect(parseServerService(null)).toBeNull();
  });
});

describe('plan sync: clock and access', () => {
  it('the phone clock never goes back past the last server time', () => {
    expect(effectiveNow(1000, null)).toBe(1000);
    expect(effectiveNow(1000, 5000)).toBe(5000);
    expect(effectiveNow(9000, 5000)).toBe(9000);
  });

  it('access needs a state with access and «valid until» not passed', () => {
    expect(hasAccess({ state: 'active', validUntil: 100 }, 100)).toBe(true);
    expect(hasAccess({ state: 'active', validUntil: 100 }, 101)).toBe(false);
    expect(hasAccess({ state: 'assigned', validUntil: 100 }, 50)).toBe(true);
    for (const state of ['refunded', 'deleted', 'finished', 'form_pending'] as const) expect(hasAccess({ state, validUntil: 100 }, 50)).toBe(false);
    expect(hasAccess({ state: 'active', validUntil: null }, 0)).toBe(false);
  });

  it('sends the queue in groups of at most 200', () => {
    expect(chunks(Array.from({ length: 450 }, (_, i) => i)).map((c) => c.length)).toEqual([200, 200, 50]);
    expect(chunks([])).toEqual([]);
  });
});
