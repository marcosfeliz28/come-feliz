import { buildIntake, type Question } from './intakeForm';
import { startChat, type ChatDeps } from './chatClient';
import { seal, type SealedBox } from './e2e';

/*
 * Sends the health form of a purchased plan (docs/FASE_C_PLAN_PERSONALIZADO.md). Pure: the chat's dependencies
 * (keys, registration of the phone's key) and the server call come in as `deps`, so the screen passes the real
 * ones and the tests pass fakes. The answers are checked and required ones are required BEFORE anything leaves
 * the phone: a missing answer throws `missing:<id>` and nothing is sent.
 */

/** `intakeAt`: when the server first received this plan's form (the 2 business days count from it); older servers leave it out. */
export type PlansIntakeResult = { ok: boolean; state: string; serverTime: number; intakeAt?: number };

export type IntakeSendDeps = {
  /** The chat's dependencies: they give the coach's key and register this phone's key on the server. */
  chat: ChatDeps;
  /** POST /v1/plans/intake (src/lib/api.ts). */
  plansIntake: (serviceId: string, box: SealedBox) => Promise<PlansIntakeResult>;
};

export async function sendIntake(
  deps: IntakeSendDeps,
  serviceId: string,
  questions: Question[],
  answers: Record<string, unknown>,
  confirmedAt: number,
): Promise<PlansIntakeResult> {
  // Throws `missing:<id>` or `not_confirmed` before any network call.
  const payload = buildIntake(serviceId, questions, answers, confirmedAt);
  const session = await startChat(deps.chat);
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  // Sealed for Marcos and for this phone: the phone can read its own form again on a new install.
  const box = seal(plaintext, session.me, [session.coachKey, session.me.publicKey], deps.chat.random);
  return deps.plansIntake(serviceId, box);
}
