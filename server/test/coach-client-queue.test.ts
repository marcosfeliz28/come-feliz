/*
 * Central de Marcos (coach-app/src/core.ts), QA86b: «Esta petición ya se usó.» (coach_replay) al publicar con la lista abierta.
 * Las peticiones firmadas salen una por una, con marca de tiempo estrictamente creciente; un coach_replay se reintenta UNA vez.
 */
import { describe, expect, it } from "vitest";

import { CoachClient, createCoachKeys, ServerError } from "../../coach-app/src/core";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** A fake server with the real rule: the timestamp must be strictly higher than the last accepted one. Answers after a random delay. */
function fakeServer(opts: { forceReplay?: number } = {}) {
  let last = 0;
  let inFlight = 0;
  let maxInFlight = 0;
  let replaysLeft = opts.forceReplay ?? 0;
  const stats = { calls: 0, rejected401: 0 };
  const fetchImpl = (async (_url: string, init: RequestInit) => {
    stats.calls++;
    inFlight++;
    maxInFlight = Math.max(maxInFlight, inFlight);
    const ts = Number((init.headers as Record<string, string>)["X-Coach-Timestamp"]);
    await new Promise((r) => setTimeout(r, Math.random() * 5));
    inFlight--;
    if (replaysLeft > 0 || ts <= last) {
      if (replaysLeft > 0) replaysLeft--;
      stats.rejected401++;
      return json(401, { error: "coach_replay", message: "Esta petición ya se usó." });
    }
    last = ts;
    return json(200, { ok: true, ts });
  }) as unknown as typeof fetch;
  return { fetchImpl, stats, maxInFlight: () => maxInFlight };
}

describe("CoachClient: peticiones firmadas en cola", () => {
  for (const n of [10, 50]) {
    it(`${n} peticiones en paralelo: 0 respuestas 401 y todas completadas`, async () => {
      const server = fakeServer();
      const fixed = () => 1_000_000; // the clock does not move: only the client's own counter keeps timestamps apart
      const client = new CoachClient("https://x.test", createCoachKeys(random), random, server.fetchImpl, fixed);
      const results = await Promise.all(Array.from({ length: n }, (_, i) => client.request<{ ok: boolean }>(`/v1/coach-app/p${i}`, { i })));
      expect(results).toHaveLength(n);
      expect(results.every((r) => r.ok)).toBe(true);
      expect(server.stats.rejected401).toBe(0);
      expect(server.stats.calls).toBe(n);
      expect(server.maxInFlight()).toBe(1);
    });
  }

  it("dos clientes con la misma clave (connect() repetido) comparten cola y marca", async () => {
    const server = fakeServer();
    const keys = createCoachKeys(random);
    const a = new CoachClient("https://x.test", keys, random, server.fetchImpl, () => 5);
    const b = new CoachClient("https://x.test", keys, random, server.fetchImpl, () => 5);
    await Promise.all([a.request("/a", {}), b.request("/b", {}), a.request("/c", {}), b.request("/d", {})]);
    expect(server.stats.rejected401).toBe(0);
    expect(server.maxInFlight()).toBe(1);
  });

  it("tras un coach_replay forzado reintenta una vez con marca nueva", async () => {
    const server = fakeServer({ forceReplay: 1 });
    const client = new CoachClient("https://x.test", createCoachKeys(random), random, server.fetchImpl, () => 10);
    await expect(client.request("/v1/coach-app/threads", {})).resolves.toMatchObject({ ok: true });
    expect(server.stats.calls).toBe(2);
  });

  it("si el reintento también da coach_replay propaga el error (sin bucle) y la cola sigue", async () => {
    const server = fakeServer({ forceReplay: 2 });
    const client = new CoachClient("https://x.test", createCoachKeys(random), random, server.fetchImpl, () => 10);
    const err = await client.request("/x", {}).catch((e) => e);
    expect(err).toBeInstanceOf(ServerError);
    expect(err).toMatchObject({ status: 401, code: "coach_replay", message: "Esta petición ya se usó." });
    expect(server.stats.calls).toBe(2);
    await expect(client.request("/y", {})).resolves.toMatchObject({ ok: true });
  });

  it("otros errores no se reintentan", async () => {
    let calls = 0;
    const fetchImpl = (async () => (calls++, json(401, { error: "coach_clock", message: "hora" }))) as unknown as typeof fetch;
    const client = new CoachClient("https://x.test", createCoachKeys(random), random, fetchImpl, () => 10);
    await expect(client.request("/x", {})).rejects.toMatchObject({ code: "coach_clock" });
    expect(calls).toBe(1);
  });
});
