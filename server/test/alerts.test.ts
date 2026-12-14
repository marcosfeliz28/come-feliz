/** Point 258: owner alerts by email from the scheduled run (never throws, once per problem per 6 h, one all-clear). */
import { describe, expect, it, vi } from "vitest";
import { ALERT_REPEAT_MS, describeError, notifyProblems } from "../src/lib/alerts";
import { RECONCILE_CRON, runScheduled } from "../src/lib/maintenance";
import { makeEnv, NOW } from "./helpers/setup";

function envWithAlerts() {
  const { d1, env } = makeEnv();
  // The binding only has to exist: the injected sender replaces Cloudflare's.
  return { d1, env: { ...env, ALERT_EMAIL: {} as SendEmail, ALERT_TO: "owner@example.test" } };
}

describe("notifyProblems", () => {
  it("does nothing without the binding", async () => {
    const { env } = makeEnv();
    const send = vi.fn();
    await notifyProblems(env, [{ key: "backup", text: "x" }], NOW, ["backup"], send);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends once, repeats only after 6 hours, then sends one all-clear", async () => {
    const { env } = envWithAlerts();
    const send = vi.fn().mockResolvedValue(undefined);
    const p = [{ key: "backup", text: "La copia falló." }];
    await notifyProblems(env, p, NOW, ["backup"], send);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[1]).toContain("backup");
    await notifyProblems(env, p, NOW + 60 * 60 * 1000, ["backup"], send);
    expect(send).toHaveBeenCalledTimes(1); // 1 h later: silent
    await notifyProblems(env, p, NOW + ALERT_REPEAT_MS, ["backup"], send);
    expect(send).toHaveBeenCalledTimes(2); // 6 h later: repeats
    await notifyProblems(env, [], NOW + ALERT_REPEAT_MS + 1000, ["backup"], send);
    expect(send).toHaveBeenCalledTimes(3);
    expect(send.mock.calls[2]?.[1]).toBe("Come Feliz: todo en orden");
    await notifyProblems(env, [], NOW + ALERT_REPEAT_MS + 2000, ["backup"], send);
    expect(send).toHaveBeenCalledTimes(3); // nothing left to clear
  });

  it("only clears problems inside its scope", async () => {
    const { env } = envWithAlerts();
    const send = vi.fn().mockResolvedValue(undefined);
    await notifyProblems(env, [{ key: "backup", text: "falló" }], NOW, ["cleanup", "backup"], send);
    expect(send).toHaveBeenCalledTimes(1);
    await notifyProblems(env, [], NOW + 1000, ["reconcile"], send); // the 10-minute run knows nothing of backup
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("never throws when the sender fails", async () => {
    const { env } = envWithAlerts();
    const send = vi.fn().mockRejectedValue(new Error("mail down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(notifyProblems(env, [{ key: "backup", text: "x" }], NOW, ["backup"], send)).resolves.toBeUndefined();
    spy.mockRestore();
  });

  it("describes errors briefly and without breaking lines", () => {
    expect(describeError(new Error("a\nb"))).toBe("Error: a b");
    expect(describeError(new Error("x".repeat(500))).length).toBeLessThanOrEqual(160);
  });
});

describe("runScheduled with alerts configured", () => {
  it("still works when nothing is wrong and sends nothing", async () => {
    const { env } = envWithAlerts();
    await expect(runScheduled(env, RECONCILE_CRON, NOW)).resolves.toBeUndefined();
  });
});
