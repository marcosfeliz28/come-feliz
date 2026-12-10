/**
 * Audit of 19 October 2026, M-1: new phones and RevenueCat lookups are also limited per IPv6 /48 and in total per
 * hour, so renting many /64s or many IPs cannot create unlimited identities or empty the D1 and RevenueCat quotas.
 */
import { describe, expect, it } from "vitest";
import { HttpError, limiterNetwork, reserveAll } from "../src/lib/http";

const req = (ip: string) => new Request("https://worker.test/", { headers: { "CF-Connecting-IP": ip , "cf-ray": "test-ray"} });

describe("limiterNetwork", () => {
  it("the /48 of an IPv6 address, null for IPv4", () => {
    expect(limiterNetwork(req("2001:db8:abcd:12::1"))).toBe("2001:db8:abcd::/48");
    expect(limiterNetwork(req("2001:db8:abcd:ffff:1:2:3:4"))).toBe("2001:db8:abcd::/48");
    expect(limiterNetwork(req("2001:0DB8:ABCD:0012::1"))).toBe("2001:db8:abcd::/48");
    expect(limiterNetwork(req("203.0.113.7"))).toBeNull();
    expect(limiterNetwork(req("garbage"))).toBeNull();
  });
});

describe("reserveAll", () => {
  function counter() {
    const used = new Map<string, number>();
    return {
      used,
      reserve: async (key: string, limit: number) => {
        const n = (used.get(key) ?? 0) + 1;
        if (n > limit) return null;
        used.set(key, n);
        return n;
      },
    };
  }

  it("stops at the first full limit, with its name; null keys do not apply", async () => {
    const c = counter();
    const limits = [
      { name: "ip", key: "ip:1", limit: 5 },
      { name: "network", key: null, limit: 1 },
      { name: "total", key: "total", limit: 2 },
    ];
    await reserveAll(c.reserve, limits);
    await reserveAll(c.reserve, limits);
    const third = await reserveAll(c.reserve, limits).catch((e: HttpError) => e);
    expect(third).toBeInstanceOf(HttpError);
    expect((third as HttpError).status).toBe(429);
    expect(c.used.get("total")).toBe(2);
  });

  it("many /64s of one /48 hit the /48 limit", async () => {
    const c = counter();
    let refused = 0;
    for (let i = 0; i < 20; i++) {
      const ip = `2001:db8:abcd:${i.toString(16)}::1`;
      const network = limiterNetwork(req(ip));
      await reserveAll(c.reserve, [
        { name: "ip", key: `ip:${ip}`, limit: 300 },
        { name: "network", key: network && `net:${network}`, limit: 10 },
      ]).catch(() => refused++);
    }
    expect(refused).toBe(10);
  });
});
