/** Scheduled work: reconciliation on every trigger, cleanup on the daily one (wrangler.jsonc crons). */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import { staleAfterMs } from "../src/lib/idempotency";
import { RECONCILE_CRON, runScheduled } from "../src/lib/maintenance";
import { cleanup } from "../src/lib/usage";
import { DAY_MS, makeEnv, NOW, TODAY } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

function seedOpenAttempt(d1: ReturnType<typeof makeEnv>["d1"], updatedAt: number) {
  d1.execSql(
    `INSERT INTO ai_requests (usage_key, idem_key, attempt_id, status, day, daily_unit, credit_unit, pool_key, created_at, updated_at)
     VALUES ('rc:u', 'stale-key-01', 'a1', 'calling', ?, 1, 1, 'p', ?, ?)`,
    TODAY,
    updatedAt,
    updatedAt,
  );
  d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:u', ?, 1)", TODAY);
  d1.execSql("INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at) VALUES ('p', 'x', 5, 1, 0, 0)");
  d1.execSql("INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('rc:u', 'old-done-001', 'done', ?, ?)", NOW - 5 * DAY_MS, NOW - 5 * DAY_MS);
}

describe("runScheduled", () => {
  it("the frequent cron only reconciles; the daily cron also cleans up", async () => {
    const { d1, env } = makeEnv();
    seedOpenAttempt(d1, NOW - staleAfterMs(env) - 1);
    await runScheduled(env, RECONCILE_CRON, NOW);
    expect(d1.query("SELECT idem_key, status, release_pending FROM ai_requests ORDER BY idem_key")).toEqual([
      { idem_key: "old-done-001", status: "done", release_pending: 0 }, // not cleaned by the frequent cron
      { idem_key: "stale-key-01", status: "ambiguous", release_pending: 0 },
    ]);
    expect(d1.query("SELECT used FROM credit_pools")).toEqual([{ used: 0 }]);
    expect(d1.query("SELECT count FROM usage WHERE usage_key = 'rc:u'")).toEqual([{ count: 0 }]);

    await runScheduled(env, "17 8 * * *", NOW);
    expect(d1.query("SELECT idem_key FROM ai_requests")).toEqual([{ idem_key: "stale-key-01" }]);
  });

  it("cleanup never deletes open attempts or owed compensations", async () => {
    const { d1, env } = makeEnv();
    const old = NOW - 10 * DAY_MS;
    d1.execSql(
      `INSERT INTO ai_requests (usage_key, idem_key, status, release_pending, created_at, updated_at)
       VALUES ('rc:u', 'open-0000001', 'calling', 0, ?, ?), ('rc:u', 'owed-0000001', 'failed', 1, ?, ?), ('rc:u', 'done-0000001', 'done', 0, ?, ?)`,
      old, NOW, old, old, old, old,
    );
    await cleanup(env.DB, NOW);
    // The open one is not stale yet (updated just now); the owed one keeps its marker for reconciliation.
    expect(d1.query("SELECT idem_key FROM ai_requests ORDER BY idem_key")).toEqual([
      { idem_key: "open-0000001" },
      { idem_key: "owed-0000001" },
    ]);
  });

  it("the Worker's scheduled handler runs it, and wrangler.jsonc declares both crons", async () => {
    const { d1, env } = makeEnv();
    seedOpenAttempt(d1, Date.now() - DAY_MS); // the handler uses the real clock
    const waits: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p), passThroughOnException: () => undefined } as unknown as ExecutionContext;
    await worker.scheduled!({ cron: RECONCILE_CRON, scheduledTime: NOW, noRetry: () => undefined } as ScheduledController, env, ctx);
    await Promise.all(waits);
    expect(d1.query("SELECT status FROM ai_requests WHERE idem_key = 'stale-key-01'")).toEqual([{ status: "ambiguous" }]);
    const config = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
    expect(config).toContain(`"${RECONCILE_CRON}"`);
    expect(config).toContain('"17 8 * * *"');
  });
});
