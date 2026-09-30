/** Atomic brute-force limits: admin login and /v1/redeem-code (real SQL on SQLite). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hourBucket } from "../src/lib/dates";
import { HttpError } from "../src/lib/http";
import { MAX_FAILED_LOGINS_PER_HOUR, requireAdmin } from "../src/routes/admin";
import { handleRedeemCode, MAX_REDEEM_ATTEMPTS_PER_HOUR } from "../src/routes/coach";
import { ADMIN_PASSWORD, makeEnv, NOW } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const IP = "192.0.2.44";
const adminReq = (password: string) =>
  new Request("https://worker.test/admin/api/codes", {
    headers: { Authorization: `Bearer ${password}`, "CF-Connecting-IP": IP },
  });

async function outcome(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return "ok";
  } catch (err) {
    return err instanceof HttpError ? String(err.status) : "throw";
  }
}

describe("admin login limiter", () => {
  it("25 concurrent wrong passwords → exactly 20 × 401 and 5 × 429", async () => {
    const { env } = makeEnv();
    const results = await Promise.all(Array.from({ length: 25 }, () => outcome(requireAdmin(adminReq("wrong"), env, NOW))));
    expect(results.filter((r) => r === "401")).toHaveLength(MAX_FAILED_LOGINS_PER_HOUR);
    expect(results.filter((r) => r === "429")).toHaveLength(5);
    // Locked: even the right password is rejected before it is compared.
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))).toBe("429");
    // Next hour it works again.
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW + 3600_000))).toBe("ok");
  });

  it("a correct password gives its attempt back, so normal use never locks out", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 60; i++) expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))).toBe("ok");
    // Up to 20 requests in flight at once are fine (each holds one slot until the password is checked).
    const results = await Promise.all(
      Array.from({ length: MAX_FAILED_LOGINS_PER_HOUR }, () => outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))),
    );
    expect(results.every((r) => r === "ok")).toBe(true);
    expect(d1.query("SELECT count FROM redeem_attempts WHERE ip = ? AND hour = ?", `admin:${IP}`, hourBucket(NOW))).toEqual([
      { count: 0 },
    ]);
  });

  it("failed attempts stay counted; a later correct password still works below the limit", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 19; i++) expect(await outcome(requireAdmin(adminReq("nope"), env, NOW))).toBe("401");
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))).toBe("ok");
    expect(d1.query("SELECT count FROM redeem_attempts")).toEqual([{ count: 19 }]);
  });
});

describe("redeem-code limiter", () => {
  it("reserves before checking: 25 concurrent attempts from one IP → exactly 20 get through", async () => {
    const { env } = makeEnv();
    const send = () =>
      handleRedeemCode(
        new Request("https://worker.test/v1/redeem-code", {
          method: "POST",
          headers: { "Content-Type": "application/json", "CF-Connecting-IP": IP },
          body: JSON.stringify({ code: "MF-2222-2222", deviceId: "11111111-2222-3333-4444-555555555555" }),
        }),
        env,
      );
    const responses = await Promise.all(Array.from({ length: 25 }, send));
    const statuses = responses.map((r) => r.status);
    expect(statuses.filter((s) => s === 404)).toHaveLength(MAX_REDEEM_ATTEMPTS_PER_HOUR);
    expect(statuses.filter((s) => s === 429)).toHaveLength(5);
  });
});
