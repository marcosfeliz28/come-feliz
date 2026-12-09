/*
 * The Central's half of the guided key check (decision of 8 Dec 2026, L3-32; CL-039) and the plans sent again after it
 * (L1-17's Central part; CL-040). Pure: the window (renderer/app.ts) shows the steps, the main process (main.ts) accepts the
 * key and seals the plans again. The phone's half is src/app/key-check.tsx: the client sees the same 24-digit safety code
 * the Central shows as «Código nuevo» and sends it by WhatsApp.
 */
import type { PlanContent } from '../../src/lib/planContent';

/**
 * What the coach sends the client by WhatsApp (not by the app's chat, which is what is being checked). Without the client's
 * name: the Central's names are private nicknames.
 */
export function keyCheckRequest(): string {
  return `Hola. Tu chat de Come Feliz cambió de llave (por ejemplo, por un teléfono nuevo o porque reinstalaste la app). Para seguir enviándote tus planes de forma segura necesito comprobarla: en la app abre el chat, pulsa «Comprobar mi código de seguridad» y envíame por aquí el código de 24 números que aparece. Gracias.`;
}

/** The digits of a safety code as typed or pasted (spaces, dashes, a line break…), or null when it is not 24 digits. */
export function safetyCodeDigits(typed: string): string | null {
  const digits = typed.replace(/[\s\-.·]/g, '');
  return /^\d{24}$/.test(digits) ? digits : null;
}

/** Whether the code the client sent is the new code the Central shows (spaces and dashes do not matter). */
export function sameSafetyCode(typed: string, offered: string): boolean {
  const a = safetyCodeDigits(typed);
  return a !== null && a === safetyCodeDigits(offered);
}

/** The «Qué cambió» of a plan sent again for the new key: nothing in the plan changed. */
export function resendChangesNote(locale: 'es' | 'en'): string {
  return locale === 'en'
    ? 'Sent again for the new key of your chat (new phone or app reinstalled). The plan itself did not change.'
    : 'Reenviado para la llave nueva de tu chat (teléfono nuevo o app reinstalada). El plan no cambió.';
}

export type StoredPlan = { id: string; version: number; ok: boolean; plan?: PlanContent };
export type ServiceState = { id: string; state: string; locale?: 'es' | 'en' | null };

/**
 * What to do with each plan of the client once the new key is accepted:
 *  - `version`: a plan delivered for a purchase (svcplan_<id>, delivered, active or paused): sent as version N+1 with the note
 *    «Reenviado…», sealed for the new key (the earlier versions stay sealed for the old one);
 *  - `replace`: any other plan the client sees (a diet or routine sent from «Planes»): uploaded again with the same id;
 *  - `skip`: a plan still being prepared (it is sealed for the new key when it is delivered), one for a purchase that is no
 *    longer open (refunded, not viable), or one this PC cannot open (nothing to send).
 */
export type ResendStep =
  | { kind: 'version'; id: string; serviceId: string; plan: PlanContent; version: number; locale: 'es' | 'en' | null }
  | { kind: 'replace'; id: string; plan: PlanContent }
  | { kind: 'skip'; id: string; reason: 'preparing' | 'closed' | 'unreadable' };

export function resendSteps(plans: readonly StoredPlan[], services: readonly ServiceState[]): ResendStep[] {
  const byId = new Map(services.map((s) => [s.id, s]));
  return plans.map((p): ResendStep => {
    if (!p.ok || !p.plan) return { kind: 'skip', id: p.id, reason: 'unreadable' };
    if (!p.id.startsWith('svcplan_')) return { kind: 'replace', id: p.id, plan: p.plan };
    const serviceId = p.id.slice('svcplan_'.length);
    const service = byId.get(serviceId);
    if (service?.state === 'in_review') return { kind: 'skip', id: p.id, reason: 'preparing' };
    if (!service || (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') || p.plan.v !== 2) return { kind: 'skip', id: p.id, reason: 'closed' };
    return { kind: 'version', id: p.id, serviceId, plan: p.plan, version: p.version + 1, locale: service.locale ?? null };
  });
}

/** The plan's title for the coach's summary. */
export const planTitle = (plan: PlanContent | undefined): string => plan?.title || 'Plan';
