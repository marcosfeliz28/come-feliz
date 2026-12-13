/** L1-10: daily D1 backup to R2 (simulated bucket). */
import { gunzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BACKUP_TABLES, KEEP_BACKUPS, backupDatabase, backupKey } from "../src/lib/backup";
import { RECONCILE_CRON, runScheduled } from "../src/lib/maintenance";
import { DAY_MS, makeEnv, NOW } from "./helpers/setup";

/** Just enough of R2Bucket for the backup: put, list (with prefix and paging), delete. */
class FakeR2 {
  readonly objects = new Map<string, Uint8Array>();
  failPut = false;
  async put(key: string, value: Uint8Array) {
    if (this.failPut) throw new Error("R2 down");
    this.objects.set(key, value);
  }
  async list(opts: { prefix?: string; cursor?: string } = {}) {
    const keys = [...this.objects.keys()].filter((k) => k.startsWith(opts.prefix ?? "")).sort();
    const start = opts.cursor ? Number(opts.cursor) : 0;
    const slice = keys.slice(start, start + 5); // small pages to exercise the cursor
    const more = start + 5 < keys.length;
    return { objects: slice.map((key) => ({ key })), truncated: more, cursor: more ? String(start + 5) : undefined };
  }
  async delete(keys: string | string[]) {
    for (const k of Array.isArray(keys) ? keys : [keys]) this.objects.delete(k);
  }
}

function envWithR2() {
  const r2 = new FakeR2();
  const { d1, env } = makeEnv();
  return { r2, d1, env: { ...env, BACKUPS: r2 as unknown as R2Bucket } };
}

const read = (r2: FakeR2, key: string) => JSON.parse(new TextDecoder().decode(gunzipSync(r2.objects.get(key)!)));

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe("backupDatabase", () => {
  it("is skipped without error when BACKUPS is not configured", async () => {
    const { env } = makeEnv();
    expect(await backupDatabase(env, NOW)).toEqual({ status: "skipped", reason: "no_binding" });
  });

  it("writes one gzip JSON file named by date with the important tables", async () => {
    const { r2, d1, env } = envWithR2();
    d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('a1', 'cf_u1', 5)");
    d1.execSql("INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at) VALUES ('p', 'x', 5, 1, 0, 0)");
    const result = await backupDatabase(env, NOW);
    expect(result.status).toBe("ok");
    const key = backupKey(NOW);
    expect(key).toMatch(/^backups\/come-feliz-\d{4}-\d{2}-\d{2}\.json\.gz$/);
    const file = read(r2, key);
    expect(file.format).toBe("come-feliz-backup-v1");
    expect(file.tables.accounts).toEqual([{ id: "a1", app_user_id: "cf_u1", created_at: 5 }]);
    expect(file.tables.credit_pools).toHaveLength(1);
  });

  it("never includes token, key or throw-away tables", async () => {
    const { r2, d1, env } = envWithR2();
    d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES ('cf_u1', 'ExponentPushToken[SECRET]', 'es', 1, 1)");
    d1.execSql("INSERT INTO auth_nonces (nonce_hash, app_user_id, expires_at) VALUES ('n', 'cf_u1', 9)");
    await backupDatabase(env, NOW);
    const raw = new TextDecoder().decode(gunzipSync(r2.objects.get(backupKey(NOW))!));
    const file = JSON.parse(raw);
    for (const t of ["push_tokens", "auth_nonces", "auth_used_tokens", "codes", "code_devices", "entitlement_cache", "redeem_attempts", "ai_requests"]) {
      expect(file.tables).not.toHaveProperty(t);
      expect(BACKUP_TABLES as readonly string[]).not.toContain(t);
    }
    expect(raw).not.toContain("SECRET");
    expect(raw).not.toContain("sk-ant-test");
  });

  it("pages through tables bigger than one page", async () => {
    const { r2, d1, env } = envWithR2();
    for (let i = 0; i < 1203; i++) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, 1)", `a${i}`, `cf_${i}`);
    const result = await backupDatabase(env, NOW);
    expect(result.status === "ok" && result.rows).toBe(1203);
    expect(read(r2, backupKey(NOW)).tables.accounts).toHaveLength(1203);
  });

  it("keeps only the newest 14 files and leaves other objects alone", async () => {
    const { r2, env } = envWithR2();
    for (let i = 20; i >= 1; i--) r2.objects.set(backupKey(NOW - i * DAY_MS), new Uint8Array([1]));
    r2.objects.set("backups/notas-de-marcos.txt", new Uint8Array([1]));
    const result = await backupDatabase(env, NOW);
    expect(result.status === "ok" && result.deleted).toBe(7);
    const kept = [...r2.objects.keys()].filter((k) => k.endsWith(".json.gz")).sort();
    expect(kept).toHaveLength(KEEP_BACKUPS);
    expect(kept.at(-1)).toBe(backupKey(NOW));
    expect(r2.objects.has("backups/notas-de-marcos.txt")).toBe(true);
  });

  it("running twice the same day replaces the file and deletes nothing", async () => {
    const { r2, env } = envWithR2();
    await backupDatabase(env, NOW);
    await backupDatabase(env, NOW + 1000);
    expect([...r2.objects.keys()]).toEqual([backupKey(NOW)]);
  });

  it("does not prune when the write fails (older backups stay)", async () => {
    const { r2, env } = envWithR2();
    for (let i = 20; i >= 1; i--) r2.objects.set(backupKey(NOW - i * DAY_MS), new Uint8Array([1]));
    r2.failPut = true;
    await expect(backupDatabase(env, NOW)).rejects.toThrow("R2 down");
    expect(r2.objects.size).toBe(20);
  });
});

describe("runScheduled with backups", () => {
  it("the daily cron backs up; the frequent cron does not", async () => {
    const { r2, env } = envWithR2();
    await runScheduled(env, RECONCILE_CRON, NOW);
    expect(r2.objects.size).toBe(0);
    await runScheduled(env, "17 8 * * *", NOW);
    expect([...r2.objects.keys()]).toEqual([backupKey(NOW)]);
  });

  it("a failing backup never breaks cleanup or reconciliation, and is logged", async () => {
    const { r2, d1, env } = envWithR2();
    r2.failPut = true;
    d1.execSql("INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('rc:u', 'old-done-001', 'done', ?, ?)", NOW - 5 * DAY_MS, NOW - 5 * DAY_MS);
    await expect(runScheduled(env, "17 8 * * *", NOW)).resolves.toBeUndefined();
    expect(d1.query("SELECT idem_key FROM ai_requests")).toEqual([]); // cleanup still ran
    expect(console.error).toHaveBeenCalledWith(expect.objectContaining({ event: "db_backup_failed", error: "R2 down" }));
  });

  it("a failing database read in the backup is also contained", async () => {
    const { d1, env } = envWithR2();
    d1.fault = (sql) => (sql.includes("FROM accounts ORDER BY rowid") ? new Error("boom") : null);
    await expect(runScheduled(env, "17 8 * * *", NOW)).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledWith(expect.objectContaining({ event: "db_backup_failed" }));
  });

  it("without BACKUPS the daily cron works as before", async () => {
    const { env } = makeEnv();
    await expect(runScheduled(env, "17 8 * * *", NOW)).resolves.toBeUndefined();
    expect(console.error).not.toHaveBeenCalled();
  });
});
