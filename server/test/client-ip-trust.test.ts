/** CF-Connecting-IP is only trusted on requests that came through Cloudflare (server hardening, 10 December 2026). */
import { describe, expect, it } from "vitest";
import { clientIp, limiterIp } from "../src/lib/http";
import { MAX_FAILED_LOGINS_PER_HOUR, requireAdmin } from "../src/routes/admin";
import { makeEnv, NOW } from "./helpers/setup";

const req = (headers: Record<string, string>) => new Request("https://worker.test/", { headers });

describe("clientIp", () => {
  it("trusts CF-Connecting-IP with cf-ray", () => {
    expect(clientIp(req({ "CF-Connecting-IP": "203.0.113.5", "cf-ray": "8a1b2c3d4e-MIA" }))).toBe("203.0.113.5");
  });

  it("trusts it when the runtime gives the request a `cf` object", () => {
    const r = req({ "CF-Connecting-IP": "203.0.113.6" });
    Object.defineProperty(r, "cf", { value: { colo: "MIA" } });
    expect(clientIp(r)).toBe("203.0.113.6");
  });

  it("without Cloudflare marks the header is ignored: one conservative bucket", () => {
    expect(clientIp(req({ "CF-Connecting-IP": "203.0.113.5" }))).toBe("unknown");
    expect(clientIp(req({}))).toBe("unknown");
    expect(limiterIp(req({ "CF-Connecting-IP": "2001:db8::1" }))).toBe("unknown");
  });

  it("changing the header on every request does not dodge the per-IP limit", async () => {
    const { env } = makeEnv();
    const statuses: number[] = [];
    for (let i = 0; i < MAX_FAILED_LOGINS_PER_HOUR + 5; i++) {
      const r = req({ Authorization: "Bearer wrong", "CF-Connecting-IP": `198.51.100.${i}` });
      statuses.push(await requireAdmin(r, env, NOW).then(() => 200, (e: { status: number }) => e.status));
    }
    // Everything lands in one bucket: the lock after 5 failures stops the rest.
    expect(statuses.filter((s) => s === 401)).toHaveLength(5);
    expect(statuses.filter((s) => s === 429)).toHaveLength(MAX_FAILED_LOGINS_PER_HOUR);
  });
});
