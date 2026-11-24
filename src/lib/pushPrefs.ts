import { kvGet, kvSet } from '../db/repo';
import { unregisterPushToken } from './api';

/*
 * The two notification switches share one push token on the server: the coach's messages (coachMessages.ts,
 * kv `coachPush`) and «Marcos te respondió» (chatPush.ts, kv `chatPush`). Each switch keeps its own flag. The token
 * leaves the server only when a switch goes off and the other one is off too.
 */

export type PushPref = 'coach' | 'chat';

const KV_KEY: Record<PushPref, string> = { coach: 'coachPush', chat: 'chatPush' };

/** Whether the token must be removed from the server after a switch goes off: only when neither switch is on. */
export function shouldUnregister(coachOn: boolean, chatOn: boolean): boolean {
  return !coachOn && !chatOn;
}

async function isOn(which: PushPref): Promise<boolean> {
  return (await kvGet<unknown>(KV_KEY[which])) === true;
}

/** Saves one switch as off, then removes the token from the server if the other switch is off too. */
export async function turnOffPushPref(which: PushPref): Promise<void> {
  await kvSet(KV_KEY[which], false);
  if (shouldUnregister(await isOn('coach'), await isOn('chat'))) await unregisterPushToken();
}
