import { describe, expect, it } from "vitest";
import { base64UrlToBytes, bytesToBase64Url, base64UrlToString, stringToBase64Url } from "../src/lib/base64url";
import { timingSafeEqualBytes, timingSafeEqualStrings } from "../src/lib/crypto";
import { signToken, verifyToken } from "../src/lib/token";

const SECRET = "test-secret-0123456789abcdef";
const NOW = Date.UTC(2026, 8, 30, 12, 0, 0);
const payload = { cid: "code-123", did: "device-abcdef12", tier: "coach" as const, exp: NOW + 86_400_000 };

describe("base64url", () => {
  it("round-trips bytes and strings", () => {
    for (let len = 0; len < 40; len++) {
      const bytes = new Uint8Array(len).map((_, i) => (i * 37 + len) & 0xff);
      const enc = bytesToBase64Url(bytes);
      expect(enc).not.toMatch(/[+/=]/);
      expect(Array.from(base64UrlToBytes(enc)!)).toEqual(Array.from(bytes));
    }
    expect(base64UrlToString(stringToBase64Url("¡Hola, niño! 🎉"))).toBe("¡Hola, niño! 🎉");
  });

  it("rejects invalid input", () => {
    expect(base64UrlToBytes("abc+")).toBeNull();
    expect(base64UrlToBytes("a")).toBeNull();
  });
});

describe("constant-time comparison", () => {
  it("compares bytes and strings", async () => {
    expect(timingSafeEqualBytes(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(timingSafeEqualBytes(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(timingSafeEqualBytes(new Uint8Array([1, 2]), new Uint8Array([1, 2, 0]))).toBe(false);
    expect(await timingSafeEqualStrings("secret", "secret")).toBe(true);
    expect(await timingSafeEqualStrings("secret", "secreT")).toBe(false);
    expect(await timingSafeEqualStrings("", "secret")).toBe(false);
  });
});

describe("coach tokens", () => {
  it("signs and verifies", async () => {
    const token = await signToken(payload, SECRET);
    expect(token.split(".")).toHaveLength(2);
    const res = await verifyToken(token, SECRET, NOW);
    expect(res).toEqual({ ok: true, payload });
  });

  it("rejects a tampered payload", async () => {
    const token = await signToken(payload, SECRET);
    const [, sig] = token.split(".");
    const forged = stringToBase64Url(JSON.stringify({ ...payload, exp: payload.exp + 365 * 86_400_000 }));
    expect(await verifyToken(`${forged}.${sig}`, SECRET, NOW)).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects a tampered signature", async () => {
    const token = await signToken(payload, SECRET);
    const dot = token.indexOf(".");
    const i = dot + 5;
    const flipped = token.slice(0, i) + (token[i] === "A" ? "B" : "A") + token.slice(i + 1);
    expect(await verifyToken(flipped, SECRET, NOW)).toEqual({ ok: false, reason: "invalid" });
    // Changing only the unused trailing bits of the last character is also rejected.
    const last = token.at(-1) === "A" ? "B" : "A";
    expect((await verifyToken(token.slice(0, -1) + last, SECRET, NOW)).ok).toBe(false);
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signToken(payload, "another-secret");
    expect(await verifyToken(token, SECRET, NOW)).toEqual({ ok: false, reason: "invalid" });
  });

  it("reports expired tokens, unless expiry checking is disabled", async () => {
    const token = await signToken({ ...payload, exp: NOW - 1 }, SECRET);
    expect(await verifyToken(token, SECRET, NOW)).toMatchObject({ ok: false, reason: "expired" });
    expect(await verifyToken(token, SECRET, NOW, false)).toMatchObject({ ok: true });
  });

  it("rejects garbage", async () => {
    for (const bad of ["", "abc", "a.b.c", ".", "x".repeat(5000), "e30.AAAA"]) {
      expect((await verifyToken(bad, SECRET, NOW)).ok).toBe(false);
    }
  });

  it("rejects a validly signed token with the wrong payload shape", async () => {
    const { hmacSha256 } = await import("../src/lib/crypto");
    const body = stringToBase64Url(JSON.stringify({ cid: "x", did: "y", tier: "plus", exp: NOW + 1000 }));
    const sig = bytesToBase64Url(await hmacSha256(SECRET, body));
    expect(await verifyToken(`${body}.${sig}`, SECRET, NOW)).toEqual({ ok: false, reason: "invalid" });
  });
});
