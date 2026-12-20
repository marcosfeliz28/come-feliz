/**
 * Daily backup of the important D1 tables to R2 (binding BACKUPS, bucket come-feliz-backups), L1-10.
 * Called by the daily cron only (lib/maintenance.ts). One gzip-compressed JSON file per UTC day:
 * backups/come-feliz-YYYY-MM-DD.json.gz; only the newest KEEP_BACKUPS files are kept.
 *
 * What goes in: an explicit ALLOWLIST of tables (accounts, purchases, credits, plans, chat messages, settings, the coach's
 * broadcast messages).
 * Anything not listed is left out, so a table added later never leaks into a backup by accident.
 * Deliberately NOT included (tokens, keys or throw-away data): codes and code_devices (coach codes),
 * push_tokens (notification tokens), auth_nonces and auth_used_tokens (sign-in one-time values),
 * entitlement_cache and entitlement_invalidations, redeem_attempts, session_timestamps, usage counters,
 * ai_requests, ai_calls, ai_reports, revenuecat_events, coach_app_state, and chat_files / chat_file_parts: those hold the
 * SEALED plan PDFs and the clients' check-in photos, up to about 50 MB of ciphertext per client (src/lib/chat.ts). One JSON
 * file read whole into the Worker's memory could not carry them without risking the whole backup, and the content is
 * regenerable (a plan's PDF is made again from coach_plan_versions, which IS backed up) or also on the client's phone.
 * If they ever need a backup of their own, it has to be streamed to R2 part by part, not added to this list. Worker secrets are never in the database, so they are never in the file.
 * Tables that do not exist yet (migrations not applied) are skipped.
 */
import type { Env } from "../env";

/** How many daily files are kept (the older ones are deleted after a successful backup). */
export const KEEP_BACKUPS = 14;
export const BACKUP_PREFIX = "backups/";
const BACKUP_NAME = /^backups\/come-feliz-(\d{4}-\d{2}-\d{2})\.json\.gz$/;
const PAGE = 500;

export const BACKUP_TABLES = [
  "accounts",
  "account_identities",
  "account_devices",
  "device_revocations",
  "credit_pools",
  "photo_credits",
  "plan_purchases",
  "plan_services",
  "plan_events",
  "plan_marks",
  "plan_accounts",
  "plan_slot_holds",
  "plan_intakes",
  "tool_purchases",
  "coach_settings",
  "coach_messages",
  "coach_plans",
  "coach_plan_versions",
  "content_templates",
  "chat_keys",
  "chat_messages",
  "central_audit",
] as const;

export type BackupResult =
  | { status: "skipped"; reason: "no_binding" }
  | { status: "ok"; key: string; tables: number; rows: number; bytes: number; deleted: number };

export function backupKey(now: number): string {
  return `${BACKUP_PREFIX}come-feliz-${new Date(now).toISOString().slice(0, 10)}.json.gz`;
}

async function gzip(text: string): Promise<Uint8Array> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Reads one table in pages (rowid order, so a long table never loads in one query). */
async function readTable(db: D1Database, table: string): Promise<Record<string, unknown>[]> {
  const rows: Record<string, unknown>[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = await db.prepare(`SELECT * FROM ${table} ORDER BY rowid LIMIT ? OFFSET ?`).bind(PAGE, offset).all<Record<string, unknown>>();
    rows.push(...page.results);
    if (page.results.length < PAGE) return rows;
  }
}

/** Writes today's backup and prunes old ones. Throws on failure (the caller logs it). No-op without the BACKUPS binding. */
export async function backupDatabase(env: Env, now: number = Date.now()): Promise<BackupResult> {
  const bucket = env.BACKUPS;
  if (!bucket) return { status: "skipped", reason: "no_binding" };

  const existing = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all<{ name: string }>();
  const present = new Set(existing.results.map((r) => r.name));
  const tables: Record<string, Record<string, unknown>[]> = {};
  let rows = 0;
  for (const table of BACKUP_TABLES) {
    if (!present.has(table)) continue;
    tables[table] = await readTable(env.DB, table);
    rows += tables[table]!.length;
  }

  const body = await gzip(JSON.stringify({ format: "come-feliz-backup-v1", createdAt: new Date(now).toISOString(), tables }));
  const key = backupKey(now);
  await bucket.put(key, body, { httpMetadata: { contentType: "application/gzip" } });

  // Prune only after the new file is safely written; only names this module made are ever deleted.
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const listing = await bucket.list({ prefix: BACKUP_PREFIX, cursor });
    for (const o of listing.objects) if (BACKUP_NAME.test(o.key)) names.push(o.key);
    cursor = listing.truncated ? listing.cursor : undefined;
  } while (cursor);
  names.sort().reverse(); // the date in the name sorts newest first
  const old = names.slice(KEEP_BACKUPS);
  if (old.length > 0) await bucket.delete(old);

  return { status: "ok", key, tables: Object.keys(tables).length, rows, bytes: body.byteLength, deleted: old.length };
}
