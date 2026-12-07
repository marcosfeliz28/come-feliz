import { safetyCode } from './e2e';

/*
 * The coach's chat key (X25519, docs/CENTRAL_COACH.md) as the phone trusts it (security audit of 7 December 2026, B1).
 * The server hands it over in /v1/chat/info, so whoever controls the server could swap it and read what the phone
 * seals. Two defences, checked before anything is sealed or the phone's own key is registered:
 *
 *  - Pinned: the build carries the key (COACH_BOX_PUBLIC_KEY in src/config.ts, from EXPO_PUBLIC_COACH_BOX_KEY). Any
 *    other key from the server is refused. The pin wins over anything remembered, so a new build can follow a new key.
 *  - Trust on first use: without a pin, the first key this install sees is remembered in the secure storage, and a
 *    different one later is refused with a warning. Nothing is sent to an unknown key in either case.
 *
 * Every doubt fails closed: a malformed pin, a malformed key from the server, or a secure storage that cannot be read
 * or written stops the chat, the form and the plans with a CoachKeyError; it never trusts the new key.
 */

export type CoachKeyPin = {
  /** The key the build carries, or '' for trust on first use. */
  pinned: string;
  /** The key remembered on first use, or null when none was seen yet. Throws when the storage cannot be read. */
  get: () => Promise<string | null>;
  set: (key: string) => Promise<void>;
};

export type CoachKeyProblem = 'coach_key_mismatch' | 'coach_key_changed' | 'coach_key_invalid' | 'coach_key_unavailable';

export class CoachKeyError extends Error {
  constructor(
    readonly code: CoachKeyProblem,
    /** Safety code of the key the server offered, when it is a well-formed key: to compare with Marcos's program. */
    readonly offeredCode: string | null = null,
  ) {
    super(code);
    this.name = 'CoachKeyError';
  }
}

const KEY = /^[A-Za-z0-9_-]{43}$/;

function codeOf(key: unknown): string | null {
  if (typeof key !== 'string' || !KEY.test(key)) return null;
  try {
    return safetyCode(key);
  } catch {
    return null;
  }
}

let tail: Promise<unknown> = Promise.resolve();

/** The coach key to seal for, after checking the server's against the pin or the first one seen. Throws CoachKeyError. */
export function verifyCoachKey(serverKey: unknown, pin: CoachKeyPin): Promise<string> {
  const run = async (): Promise<string> => {
    if (pin.pinned) {
      if (!KEY.test(pin.pinned) || codeOf(pin.pinned) === null) throw new CoachKeyError('coach_key_invalid');
      if (serverKey !== pin.pinned) throw new CoachKeyError('coach_key_mismatch', codeOf(serverKey));
      return pin.pinned;
    }
    if (typeof serverKey !== 'string' || codeOf(serverKey) === null) throw new CoachKeyError('coach_key_invalid');
    let known: string | null;
    try {
      known = await pin.get();
    } catch {
      throw new CoachKeyError('coach_key_unavailable');
    }
    if (known === null) {
      try {
        await pin.set(serverKey);
        if ((await pin.get()) !== serverKey) throw new Error('not_saved');
      } catch {
        throw new CoachKeyError('coach_key_unavailable');
      }
      return serverKey;
    }
    if (!KEY.test(known)) throw new CoachKeyError('coach_key_unavailable');
    if (known !== serverKey) throw new CoachKeyError('coach_key_changed', codeOf(serverKey));
    return serverKey;
  };
  // One check at a time: two first uses at once must not both decide they are the first.
  const current = tail.then(run);
  tail = current.then(() => {}, () => {});
  return current;
}

/** What a screen says for a CoachKeyError (i18n keys under `coachKey`), or null for any other error. */
export function coachKeyNotice(error: unknown): { text: 'coachKey.changed' | 'coachKey.unavailable'; code: string | null } | null {
  if (!(error instanceof CoachKeyError)) return null;
  return { text: error.code === 'coach_key_unavailable' ? 'coachKey.unavailable' : 'coachKey.changed', code: error.offeredCode };
}
