import { describe, expect, it, vi } from "vitest";
import { activeEntitlements, allowsPhotos, fetchTier, RevenueCatError, tierFromSubscriber } from "../src/lib/revenuecat";

const NOW = Date.parse("2026-09-30T12:00:00Z");

/** Trimmed example of GET /v1/subscribers/{app_user_id}. */
const sample = {
  request_date: "2026-09-30T12:00:00Z",
  request_date_ms: NOW,
  subscriber: {
    original_app_user_id: "$RCAnonymousID:8f1c2b3a",
    first_seen: "2026-09-01T10:00:00Z",
    entitlements: {
      basic: {
        expires_date: null,
        grace_period_expires_date: null,
        product_identifier: "come_feliz_plus",
        purchase_date: "2026-09-02T10:00:00Z",
      },
      plus: {
        expires_date: null,
        grace_period_expires_date: null,
        product_identifier: "come_feliz_plus",
        purchase_date: "2026-09-02T10:00:00Z",
      },
      coach: {
        expires_date: "2026-09-01T00:00:00Z",
        grace_period_expires_date: null,
        product_identifier: "come_feliz_coach_promo",
        purchase_date: "2026-08-01T10:00:00Z",
      },
    },
    subscriptions: {},
    non_subscriptions: {},
  },
};

describe("RevenueCat entitlement parsing", () => {
  it("finds active entitlements (null expiry = lifetime, past expiry = inactive)", () => {
    expect(activeEntitlements(sample, NOW).sort()).toEqual(["basic", "plus"]);
    expect(tierFromSubscriber(sample, NOW)).toBe("plus");
    expect(allowsPhotos(tierFromSubscriber(sample, NOW))).toBe(true);
  });

  it("detects coach with a future expiry and grace periods", () => {
    const withCoach = structuredClone(sample);
    withCoach.subscriber.entitlements.coach.expires_date = "2026-10-01T00:00:00Z";
    expect(tierFromSubscriber(withCoach, NOW)).toBe("coach");

    const grace = structuredClone(sample) as any;
    grace.subscriber.entitlements = {
      plus: { expires_date: "2026-09-29T00:00:00Z", grace_period_expires_date: "2026-10-05T00:00:00Z" },
    };
    expect(tierFromSubscriber(grace, NOW)).toBe("plus");
  });

  it("basic alone does not allow photos", () => {
    const basic = { subscriber: { entitlements: { basic: { expires_date: null } } } };
    expect(tierFromSubscriber(basic, NOW)).toBe("basic");
    expect(allowsPhotos("basic")).toBe(false);
  });

  it("handles empty or malformed responses", () => {
    expect(tierFromSubscriber({ subscriber: { entitlements: {} } }, NOW)).toBe("free");
    expect(tierFromSubscriber({}, NOW)).toBe("free");
    expect(tierFromSubscriber(null, NOW)).toBe("free");
    expect(tierFromSubscriber({ subscriber: { entitlements: { plus: { expires_date: "garbage" } } } }, NOW)).toBe(
      "free",
    );
    expect(tierFromSubscriber({ subscriber: { entitlements: { plus: {} } } }, NOW)).toBe("free");
  });

  it("calls the REST API with the secret key and an encoded user id", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(sample), { status: 200 }));
    const tier = await fetchTier("$RCAnonymousID:8f1c/2b3a", "sk_test", fetchMock as unknown as typeof fetch, NOW);
    expect(tier).toBe("plus");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.revenuecat.com/v1/subscribers/%24RCAnonymousID%3A8f1c%2F2b3a");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer sk_test");
  });

  it("throws on server errors", async () => {
    const fetchMock = vi.fn(async () => new Response("oops", { status: 500 }));
    await expect(fetchTier("user", "sk", fetchMock as unknown as typeof fetch, NOW)).rejects.toBeInstanceOf(
      RevenueCatError,
    );
  });
});
