/**
 * Email alerts for the owner when the scheduled work finds a problem (point 258). The Worker cannot tell by itself that it
 * is DOWN (a dead Worker sends nothing: Cloudflare's own incident notifications cover that); it CAN tell that its database,
 * its reconciliation or its daily backup are failing, and says so by mail through Cloudflare Email Routing's `send_email`
 * binding (ALERT_EMAIL, wrangler.jsonc: it may only send to the verified owner address).
 *
 * Rules: one mail per problem per ALERT_REPEAT_MS; one all-clear mail when a reported problem is gone; the body carries
 * only the problem label, a count and the error class and a short message (never ids, never client data); sending can
 * never throw or break the scheduled work. Without the binding every function is a no-op.
 */
import type { Env } from "../env";

export const ALERT_REPEAT_MS = 6 * 3600 * 1000;
const FROM = "alertas@comefeliz.app";

export interface AlertProblem {
  /** Short stable label, e.g. "reconcile", "cleanup", "backup". */
  key: string;
  /** One plain sentence for the owner. */
  text: string;
}

export type SendFn = (env: Env, subject: string, body: string) => Promise<void>;

/** Short, safe description of an error: class and the first 160 characters of its message. */
export function describeError(err: unknown): string {
  if (err instanceof Error) return `${err.name}: ${err.message}`.replace(/\s+/g, " ").slice(0, 160);
  return String(err).replace(/\s+/g, " ").slice(0, 160);
}

function rawMessage(to: string, subject: string, body: string): string {
  const id = `${Date.now()}.${Math.random().toString(36).slice(2)}@comefeliz.app`;
  return [
    `From: Come Feliz servidor <${FROM}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    `Message-ID: <${id}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    btoa(unescape(encodeURIComponent(body))),
  ].join("\r\n");
}

/** Default sender: Cloudflare's send_email binding (the module exists only inside Workers, so it is imported on demand). */
export const sendWithBinding: SendFn = async (env, subject, body) => {
  const to = env.ALERT_TO;
  if (!env.ALERT_EMAIL || !to) return;
  const { EmailMessage } = await import("cloudflare:email");
  await env.ALERT_EMAIL.send(new EmailMessage(FROM, to, rawMessage(to, subject, body)));
};

/**
 * Reports the current problems of the labels in `scope` (the labels this run is responsible for: the 10-minute run checks
 * "reconcile", the daily run "cleanup" and "backup"; a problem outside the scope is neither reported nor declared solved).
 * Never throws. `send` is injectable for tests.
 */
export async function notifyProblems(env: Env, problems: AlertProblem[], now: number, scope: string[], send: SendFn = sendWithBinding): Promise<void> {
  if (!env.ALERT_EMAIL || !env.ALERT_TO) return;
  try {
    const rows = await env.DB.prepare("SELECT key, last_sent_at FROM alert_state").all<{ key: string; last_sent_at: number }>();
    const known = new Map((rows.results ?? []).filter((r) => scope.includes(r.key)).map((r) => [r.key, r.last_sent_at]));
    const current = new Set(problems.map((p) => p.key));
    const due = problems.filter((p) => !known.has(p.key) || now - (known.get(p.key) as number) >= ALERT_REPEAT_MS);
    if (due.length > 0) {
      await send(
        env,
        `Come Feliz: problema en el servidor (${due.map((p) => p.key).join(", ")})`,
        `El servidor de Come Feliz detectó:\n\n${due.map((p) => `- ${p.text}`).join("\n")}\n\nHora: ${new Date(now).toISOString()}.\nSi sigue igual, se repite este aviso cada 6 horas. Cuando se arregle llega un aviso de «todo en orden».`,
      );
      for (const p of due) {
        await env.DB.prepare("INSERT INTO alert_state (key, last_sent_at) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET last_sent_at = excluded.last_sent_at").bind(p.key, now).run();
      }
    }
    const solved = [...known.keys()].filter((k) => !current.has(k));
    if (solved.length > 0) {
      await send(
        env,
        "Come Feliz: todo en orden",
        `Ya no se detecta el problema (${solved.join(", ")}). Hora: ${new Date(now).toISOString()}.`,
      );
      for (const k of solved) await env.DB.prepare("DELETE FROM alert_state WHERE key = ?").bind(k).run();
    }
  } catch (err) {
    console.error({ event: "alert_failed", error: describeError(err) });
  }
}
