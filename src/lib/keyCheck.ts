import type { TFunction } from 'i18next';

import type { BoxKeys } from './e2e';
import { safetyCode } from './e2e';

/*
 * The phone's half of the guided key check (decision of 8 Dec 2026, L3-32; CL-039): the safety code of this phone's chat key,
 * the same 24 digits the Central shows for the client (coach-app/src/core.ts, checkClientKey), and the text the client sends
 * the coach to compare. src/app/key-check.tsx shows them.
 */

/** The safety code of this phone's chat key (the key is created on first use, like the chat does). */
export async function ownSafetyCode(keys: () => Promise<BoxKeys>): Promise<string> {
  return safetyCode((await keys()).publicKey);
}

const CODE = /^\d{4}( \d{4}){5}$/;

/** A safety code passed to the screen (the one this phone received for the coach's key), or null when it is not one. */
export function safetyCodeParam(raw: unknown): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' && CODE.test(value) ? value : null;
}

/** The text ready to copy or send by WhatsApp: this phone's code and, if this phone warned about it, the coach's. */
export function keyCheckMessage(t: TFunction, code: string, coachCode: string | null): string {
  return [t('keyCheck.message', { code }), coachCode ? t('keyCheck.messageCoach', { code: coachCode }) : ''].filter(Boolean).join(' ');
}
