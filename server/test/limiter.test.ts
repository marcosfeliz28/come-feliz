/** Atomic brute-force limits: admin login and /v1/redeem-code (real SQL on SQLite). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hourBucket } from "../src/lib/dates";
import { HttpError } from "../src/lib/http";
import { limiterAddress, MAX_FAILED_LOGINS_ALL_PER_HOUR, MAX_FAILED_LOGINS_PER_HOUR, MIN_ADMIN_PASSWORD_LENGTH, requireAdmin } from "../src/routes/admin";
import { handleRedeemCode, MAX_REDEEM_ATTEMPTS_PER_HOUR } from "../src/routes/coach";
import { ADMIN_PASSWORD, makeEnv, NOW } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const IP = "192.0.2.44";
const adminReq = (password: string, ip = IP) =>
  new Request("https://worker.test/admin/api/codes", {
    headers: { Authorization: `Bearer ${password}`, "CF-Connecting-IP": ip },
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
    expect(d1.query("SELECT ip, count FROM redeem_attempts ORDER BY ip")).toEqual([
      { ip: "admin:*", count: 19 },
      { ip: `admin:${IP}`, count: 19 },
    ]);
  });

  it("IPv6 addresses are counted by their /64: rotating addresses inside one network does not reset the limit", async () => {
    expect(limiterAddress("2001:db8:abcd:12:1:2:3:4")).toBe("2001:db8:abcd:12::/64");
    expect(limiterAddress("2001:DB8:ABCD:0012::9")).toBe("2001:db8:abcd:12::/64");
    expect(limiterAddress("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(limiterAddress("::ffff:192.0.2.1")).toBe("0:0:0:0::/64");
    expect(limiterAddress("fe80::1%eth0")).toBe("fe80:0:0:0::/64");
    expect(limiterAddress(IP)).toBe(IP);
    expect(limiterAddress("unknown")).toBe("unknown");
    expect(limiterAddress("1:2:3::4::5")).toBe("1:2:3::4::5");
    const { env } = makeEnv();
    const results: string[] = [];
    for (let i = 1; i <= 25; i++) results.push(await outcome(requireAdmin(adminReq("wrong", `2001:db8:abcd:12::${i.toString(16)}`), env, NOW)));
    expect(results.filter((r) => r === "401")).toHaveLength(MAX_FAILED_LOGINS_PER_HOUR);
    expect(results.filter((r) => r === "429")).toHaveLength(5);
    // Another /64 is not affected.
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "2001:db8:abcd:13::1"), env, NOW))).toBe("ok");
  });

  it(`at most ${MAX_FAILED_LOGINS_ALL_PER_HOUR} failed logins per hour from all addresses together`, async () => {
    const { d1, env } = makeEnv();
    const ipOf = (i: number) => `198.51.${i >> 8}.${i & 255}`;
    const results: string[] = [];
    for (let i = 0; i < MAX_FAILED_LOGINS_ALL_PER_HOUR + 10; i++) results.push(await outcome(requireAdmin(adminReq("wrong", ipOf(i)), env, NOW)));
    expect(results.filter((r) => r === "401")).toHaveLength(MAX_FAILED_LOGINS_ALL_PER_HOUR);
    expect(results.filter((r) => r === "429")).toHaveLength(10);
    // Refused before comparing, so the address's own count was given back.
    expect(d1.query("SELECT count FROM redeem_attempts WHERE ip = ?", `admin:${ipOf(MAX_FAILED_LOGINS_ALL_PER_HOUR + 5)}`)).toEqual([{ count: 0 }]);
    // Until the next hour, even the right password waits (the owner can open the panel an hour later).
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "203.0.113.9"), env, NOW))).toBe("429");
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "203.0.113.9"), env, NOW + 3600_000))).toBe("ok");
  });

  it(`an ADMIN_PASSWORD shorter than ${MIN_ADMIN_PASSWORD_LENGTH} characters keeps the panel closed`, async () => {
    const { env } = makeEnv({ ADMIN_PASSWORD: "short-pass-15ch" });
    expect("short-pass-15ch").toHaveLength(15);
    await expect(requireAdmin(adminReq("short-pass-15ch"), env, NOW)).rejects.toMatchObject({ status: 503, code: "weak_password" });
    expect(ADMIN_PASSWORD.length).toBeGreaterThanOrEqual(MIN_ADMIN_PASSWORD_LENGTH);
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
