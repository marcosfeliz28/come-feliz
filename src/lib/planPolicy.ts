/*
 * Plan rules the owner decided that the app, the server and the Central share (one number each, no copies).
 * Pure: no React Native imports, so the Worker (server/) and the Central (coach-app/) can import it.
 */

/**
 * Days a finished plan keeps the chat open for writing (owner, DM-02, 8 Dec 2026: «7 días»). The server's chat gate
 * (server/src/lib/chat.ts) and the plan PDF's retention after the plan's last day (server/src/lib/usage.ts) use it, and
 * the app's «Plan terminado» text and the privacy policy say it.
 */
export const CHAT_GRACE_DAYS = 7;

/**
 * The health form has no time limit (owner, DM-03, 8 Dec 2026: «sin límite»): it stays until «Borrar mis datos del plan»
 * or the account is deleted. But a new plan or renewal whose last form is older than this many calendar months asks for
 * a new form instead of reusing it («solicita rellenarlo después de 6 meses»), and the 2-business-day countdown starts
 * when the new form arrives.
 */
export const INTAKE_REFRESH_MONTHS = 6;

/**
 * Whether a form last sent at `formAt` (ms) is older than INTAKE_REFRESH_MONTHS calendar months at `at` (ms), counted in
 * UTC calendar months (a month without that day ends on its last day: 31 August + 6 months is 28/29 February). Exactly 6
 * months is not older; one millisecond more is.
 */
export function intakeTooOld(formAt: number, at: number, months: number = INTAKE_REFRESH_MONTHS): boolean {
  const d = new Date(formAt);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const limit = Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds());
  return at > limit;
}
