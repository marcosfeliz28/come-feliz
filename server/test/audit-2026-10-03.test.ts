/*
 * Audit of 3 October 2026, server batch: per-IP limits by IPv6 /64, a weak TOKEN_SECRET treated as
 * missing, a RevenueCat read that started before a webhook doesn't cache its old answer, and the
 * deploy script applies migrations first. (Account takeover and unlink: test/account.test.ts.)
 */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { creditConfig, MIN_TOKEN_SECRET_LENGTH, usableTokenSecret } from "../src/env";
import { HttpError, limiterIp } from "../src/lib/http";
import { renderLegalPage } from "../src/pages/legal";
import { recordWebhookEvent, resolveRevenueCat } from "../src/lib/revenuecat";
import { cleanup } from "../src/lib/usage";
import { handleSession } from "../src/routes/session";
import { makeEnv, newDevice, NOW, plusSubscriber, sessionBody, sessionRequest } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const ipRequest = (ip: string) => new Request("https://worker.test/v1/session", { headers: { "CF-Connecting-IP": ip , "cf-ray": "test-ray"} });

describe("per-IP limits count an IPv6 /64, not each address", () => {
  it("the limiter key of a request", () => {
    expect(limiterIp(ipRequest("2001:db8:abcd:12:1:2:3:4"))).toBe("2001:db8:abcd:12::/64");
    expect(limiterIp(ipRequest("2001:db8:abcd:12:ffff::9"))).toBe("2001:db8:abcd:12::/64");
    expect(limiterIp(ipRequest("203.0.113.10"))).toBe("203.0.113.10");
  });

  it("new devices from one /64 share the session budget", async () => {
    const { env } = makeEnv({ SESSIONS_PER_IP_PER_HOUR: "2" });
    const open = async (ip: string, at: number) => {
      try {
        return (await handleSession(sessionRequest(await sessionBody(await newDevice(), at), { "CF-Connecting-IP": ip , "cf-ray": "test-ray"}), env, { now: () => at })).status;
      } catch (err) {
        if (err instanceof HttpError) return err.status;
        throw err;
      }
    };
    expect(await open("2001:db8:abcd:12::1", NOW)).toBe(200);
    expect(await open("2001:db8:abcd:12::2", NOW + 1)).toBe(200);
    expect(await open("2001:db8:abcd:12::3", NOW + 2)).toBe(429);
    // Another /64 has its own budget.
    expect(await open("2001:db8:abcd:13::1", NOW + 3)).toBe(200);
  });
});

describe("TOKEN_SECRET must be strong", () => {
  it("short or the example's placeholder: treated as missing", () => {
    expect(usableTokenSecret(undefined)).toBeNull();
    expect(usableTokenSecret("x".repeat(MIN_TOKEN_SECRET_LENGTH - 1))).toBeNull();
    expect(usableTokenSecret("cambia-esto-por-una-cadena-larga-y-aleatoria")).toBeNull();
    expect(usableTokenSecret("a".repeat(MIN_TOKEN_SECRET_LENGTH))).toBe("a".repeat(MIN_TOKEN_SECRET_LENGTH));
  });

  it("with a weak one, sessions answer 503 not_configured", async () => {
    const { env } = makeEnv({ TOKEN_SECRET: "too-short" });
    const err = await handleSession(sessionRequest(await sessionBody(await newDevice(), NOW)), env, { now: () => NOW }).catch((e) => e);
    expect(err).toBeInstanceOf(HttpError);
    expect((err as HttpError).status).toBe(503);
  });
});

describe("a webhook during a RevenueCat read", () => {
  const ID = "cf_audit_user";
  const secretKey = "sk_test";

  it("the read that started before the webhook doesn't cache its answer; the next one does", async () => {
    const { d1, env } = makeEnv();
    let clock = NOW;
    // RevenueCat answers «plus» while, at the same time, a refund webhook arrives for this id.
    const racing = (async () => {
      clock += 1000;
      await recordWebhookEvent(env.DB, "evt-refund-1", [ID], clock);
      return new Response(JSON.stringify(plusSubscriber(ID)), { status: 200, headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;
    const first = await resolveRevenueCat(env.DB, ID, secretKey, creditConfig(env), { now: NOW, fetchImpl: racing, readStart: () => NOW });
    expect(first.entitlementTier).toBe("plus");
    expect(d1.query("SELECT COUNT(*) AS n FROM entitlement_cache")).toEqual([{ n: 0 }]);
    // A later read (after the webhook) is cached as usual.
    const later = clock + 1000;
    const plain = (async () =>
      new Response(JSON.stringify(plusSubscriber(ID)), { status: 200, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;
    await resolveRevenueCat(env.DB, ID, secretKey, creditConfig(env), { now: later, fetchImpl: plain, readStart: () => later });
    expect(d1.query("SELECT app_user_id FROM entitlement_cache")).toEqual([{ app_user_id: ID }]);
  });

  it("a duplicate webhook delivery doesn't move the mark; the daily cleanup drops old marks", async () => {
    const { d1, env } = makeEnv();
    await recordWebhookEvent(env.DB, "evt-1", [ID], NOW);
    await recordWebhookEvent(env.DB, "evt-1", [ID], NOW + 60_000);
    expect(d1.query("SELECT invalidated_at FROM entitlement_invalidations")).toEqual([{ invalidated_at: NOW }]);
    await cleanup(env.DB, NOW + 3 * 3600 * 1000);
    expect(d1.query("SELECT COUNT(*) AS n FROM entitlement_invalidations")).toEqual([{ n: 0 }]);
  });
});

describe("deploying", () => {
  it("applies the migrations before publishing the Worker (0011 and 0012 are needed by this code)", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { scripts: Record<string, string> };
    expect(pkg.scripts.deploy).toBe("wrangler d1 migrations apply come-feliz --remote && wrangler deploy");
  });
});

describe("the public privacy policy (documents batch)", () => {
  const page = (lang: "es" | "en") => renderLegalPage("privacy", lang, makeEnv().env);

  it("discloses the record of phones removed from an account, kept after deleting it", () => {
    expect(page("es")).toContain("Teléfonos quitados de una cuenta vinculada");
    expect(page("es")).toContain("ese registro se conserva aunque elimines la cuenta");
    expect(page("en")).toContain("Phones removed from a linked account");
    expect(page("en")).toContain("this record is kept even if you delete the account");
  });

  it("separates Come Feliz backups from the phone's own backup", () => {
    expect(page("es")).toContain("no van en las copias de seguridad de Come Feliz");
    expect(page("es")).toContain("En Android, la copia de Google incluye solo tu diario, y solo si el teléfono tiene bloqueo de pantalla");
    expect(page("en")).toContain("On Android, the Google backup includes only your diary, and only if the phone has a screen lock");
    expect(page("es")).toContain("no pasa al nuevo");
    expect(page("en")).toContain("does not move to the new one");
  });

  it("says what the coach summary carries, with weight off unless turned on", () => {
    expect(page("es")).toContain("el peso, solo si lo activas");
    expect(page("en")).toContain("weight, only if you turn it on");
  });
});
