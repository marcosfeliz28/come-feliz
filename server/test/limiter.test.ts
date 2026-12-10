/** Atomic brute-force limits of the panel's admin login (real SQL on SQLite). /v1/redeem-code was retired (L3-49). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../src/lib/http";
import { GLOBAL_SLOWDOWN_FAILURES_PER_HOUR, GLOBAL_SLOWDOWN_MS, limiterAddress, MAX_FAILED_LOGINS_PER_HOUR, MIN_ADMIN_PASSWORD_LENGTH, requireAdmin } from "../src/routes/admin";
import { ADMIN_PASSWORD, makeEnv, NOW } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const IP = "192.0.2.44";
const adminReq = (password: string, ip = IP) =>
  new Request("https://worker.test/admin/api/codes", {
    headers: { Authorization: `Bearer ${password}`, "CF-Connecting-IP": ip , "cf-ray": "test-ray"},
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

  it("a correct password resets the counter, so normal use never locks out", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 60; i++) expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))).toBe("ok");
    const results = await Promise.all(
      Array.from({ length: MAX_FAILED_LOGINS_PER_HOUR }, () => outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW))),
    );
    expect(results.every((r) => r === "ok")).toBe(true);
    expect(d1.query("SELECT count FROM redeem_attempts WHERE ip = ?", `adminfail:${IP}`)).toEqual([{ count: 0 }]);
  });

  it("progressive lock: 5 failures → 1 minute, 10 → 15 minutes, 20 → 1 hour", async () => {
    const { env } = makeEnv();
    for (let i = 0; i < 5; i++) expect(await outcome(requireAdmin(adminReq("nope"), env, NOW))).toBe("401");
    // Locked for a minute: even the right password waits.
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW + 30_000))).toBe("429");
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW + 61_000))).toBe("ok");
    // That success reset the counter: 4 more failures are still just 401s.
    for (let i = 0; i < 4; i++) expect(await outcome(requireAdmin(adminReq("nope"), env, NOW + 62_000))).toBe("401");
    // The fifth failure after the reset locks again.
    expect(await outcome(requireAdmin(adminReq("nope"), env, NOW + 63_000))).toBe("401");
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, NOW + 64_000))).toBe("429");
  });

  it("the second and third steps lock for 15 minutes and 1 hour", async () => {
    const { env } = makeEnv();
    let t = NOW;
    for (let i = 0; i < 5; i++) await outcome(requireAdmin(adminReq("nope"), env, t));
    t += 61_000;
    for (let i = 0; i < 5; i++) expect(await outcome(requireAdmin(adminReq("nope"), env, t))).toBe("401"); // attempts 6..10
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, t + 14 * 60_000))).toBe("429");
    t += 15 * 60_000 + 1000;
    for (let i = 0; i < 9; i++) expect(await outcome(requireAdmin(adminReq("nope"), env, t))).toBe("401"); // 11..19 then...
    expect(await outcome(requireAdmin(adminReq("nope"), env, t))).toBe("401"); // 20th
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD), env, t + 59 * 60_000 - 5000))).toBe("429");
  });

  it("an attacker from many addresses cannot lock out the owner's address (only slows everyone down)", async () => {
    const { env } = makeEnv();
    const ipOf = (i: number) => `198.51.${(i >> 8) % 256}.${i & 255}`;
    const sleeps: number[] = [];
    const sleep = async (ms: number) => void sleeps.push(ms);
    for (let i = 0; i < GLOBAL_SLOWDOWN_FAILURES_PER_HOUR + 50; i++) {
      // Two failures per address: below any per-address lock.
      expect(await outcome(requireAdmin(adminReq("wrong", ipOf(i >> 1)), env, NOW, sleep))).toBe("401");
    }
    expect(sleeps.length).toBeGreaterThan(0);
    expect(sleeps.every((ms) => ms === GLOBAL_SLOWDOWN_MS)).toBe(true);
    // The owner, from an address that never failed, still gets in (slowed, not denied).
    sleeps.length = 0;
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "203.0.113.9"), env, NOW, sleep))).toBe("ok");
    expect(sleeps).toEqual([GLOBAL_SLOWDOWN_MS]);
  }, 120_000);

  it("one locked address does not affect another", async () => {
    const { env } = makeEnv();
    for (let i = 0; i < 20; i++) await outcome(requireAdmin(adminReq("nope", "198.51.100.1"), env, NOW));
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "198.51.100.1"), env, NOW))).toBe("429");
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "203.0.113.9"), env, NOW))).toBe("ok");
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
    // The first step of the lock (5 failures) closes the whole /64 for a minute.
    expect(results.filter((r) => r === "401")).toHaveLength(5);
    expect(results.filter((r) => r === "429")).toHaveLength(20);
    // Another /64 is not affected.
    expect(await outcome(requireAdmin(adminReq(ADMIN_PASSWORD, "2001:db8:abcd:13::1"), env, NOW))).toBe("ok");
  });

  it(`an ADMIN_PASSWORD shorter than ${MIN_ADMIN_PASSWORD_LENGTH} characters keeps the panel closed`, async () => {
    const { env } = makeEnv({ ADMIN_PASSWORD: "short-pass-15ch" });
    expect("short-pass-15ch").toHaveLength(15);
    await expect(requireAdmin(adminReq("short-pass-15ch"), env, NOW)).rejects.toMatchObject({ status: 503, code: "weak_password" });
    expect(ADMIN_PASSWORD.length).toBeGreaterThanOrEqual(MIN_ADMIN_PASSWORD_LENGTH);
  });
});
