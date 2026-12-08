#!/usr/bin/env node
/*
 * Rehearsal of the D1 migrations on a LOCAL copy (decision of 8 Dec 2026, L1-09). Never touches the remote database: every
 * wrangler call carries --local and a temporary --persist-to directory, and the config it uses is a temporary one whose
 * migrations folder receives one file at a time, so each migration is applied and checked on its own.
 *
 *   node server/scripts/rehearse-migrations.mjs            (from the repository root or from server/)
 *
 * Steps: applies 0001 to 0018 (what production has), seeds synthetic rows in the tables 0019 to 0024 rebuild or alter
 * (chat_messages, coach_plans, plan_services, chat files, plan_intakes, plan_purchases, accounts), then applies 0019 to the
 * last migration one by one. After every step it counts the rows of the seeded tables (they must not change) and checks
 * the schema the migration promises. At the end it checks that central_audit refuses an UPDATE. Exits 1 on any mismatch.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const server = fileURLToPath(new URL('..', import.meta.url));
const migrationsDir = join(server, 'migrations');
const files = readdirSync(migrationsDir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const PRODUCTION_HAS = '0018';

const tmp = mkdtempSync(join(tmpdir(), 'cf-d1-rehearsal-'));
const stepDir = join(tmp, 'migrations');
const persist = join(tmp, 'state');
mkdirSync(stepDir);
const config = join(tmp, 'wrangler.jsonc');
writeFileSync(
  config,
  JSON.stringify({
    name: 'come-feliz-rehearsal',
    compatibility_date: '2024-09-23',
    d1_databases: [{ binding: 'DB', database_name: 'come-feliz-rehearsal', database_id: '00000000-0000-0000-0000-000000000000', migrations_dir: 'migrations' }],
  }),
);
const wranglerBin = join(server, 'node_modules', '.bin', process.platform === 'win32' ? 'wrangler.cmd' : 'wrangler');
const env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false', NO_D1_WARNING: 'true' };

function wrangler(args, { allowFail = false } = {}) {
  const r = spawnSync(wranglerBin, ['d1', ...args, '--local', '--persist-to', persist, '-c', config], { cwd: tmp, env, encoding: 'utf8' });
  if (r.status !== 0 && !allowFail) {
    console.error(r.stdout, r.stderr);
    throw new Error(`wrangler d1 ${args[0]} failed`);
  }
  return r;
}

function query(sql) {
  const r = wrangler(['execute', 'DB', '--json', '--command', sql]);
  const start = r.stdout.indexOf('[');
  const parsed = JSON.parse(r.stdout.slice(start));
  return parsed[0]?.results ?? [];
}

function apply(file) {
  copyFileSync(join(migrationsDir, file), join(stepDir, file));
  wrangler(['migrations', 'apply', 'DB']);
}

const SEEDED = ['accounts', 'plan_purchases', 'plan_services', 'plan_intakes', 'coach_plans', 'chat_messages'];
const t0 = 1_765_000_000_000;
const SEED_SQL = [
  `INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acc_1', 'cf_rehearsal_a', ${t0}), ('acc_2', 'cf_rehearsal_b', ${t0})`,
  `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES
     ('app_store:1', 'cf_rehearsal_a', 'plan_4', 'app_store', 0, ${t0}, NULL, ${t0}),
     ('play_store:2', 'cf_rehearsal_b', 'guide_cut', 'play_store', 1, ${t0}, ${t0 + 1000}, ${t0})`,
  `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, template, start_date, end_date, paused_at, created_at, updated_at) VALUES
     ('svc_1', 'cf_rehearsal_a', 'app_store:1', 'plan_4', 'plan', 'form_pending', 1, NULL, NULL, NULL, NULL, ${t0}, ${t0}),
     ('svc_2', 'cf_rehearsal_b', 'play_store:2', 'guide_cut', 'guide', 'active', 1, '{"v":1}', '2026-12-01', '2026-12-28', NULL, ${t0}, ${t0})`,
  `INSERT INTO plan_intakes (service_id, box, created_at, updated_at) VALUES ('svc_1', '{"v":"cf-box-v1","c":"synthetic"}', ${t0}, ${t0})`,
  `INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, deleted_at, service_id) VALUES
     ('plan_a', 'cf_rehearsal_a', 'full', '{"v":"cf-box-v1"}', 17, ${t0}, ${t0}, NULL, 'svc_1'),
     ('plan_old', 'cf_rehearsal_b', 'diet', '{"v":"cf-box-v1"}', 17, ${t0}, ${t0}, ${t0 + 5}, NULL)`,
  `INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at, read_at) VALUES
     ('m1', 'cf_rehearsal_a', 'client', 'text', '{"v":"cf-box-v1"}', 17, ${t0}, ${t0 + 10}),
     ('m2', 'cf_rehearsal_a', 'coach', 'audio', '{"v":"cf-box-v1"}', 17, ${t0 + 1}, NULL),
     ('m3', 'cf_rehearsal_b', 'client', 'text', '{"v":"cf-box-v1"}', 17, ${t0 + 2}, NULL)`,
];
const EXPECTED = { accounts: 2, plan_purchases: 2, plan_services: 2, plan_intakes: 1, coach_plans: 2, chat_messages: 3 };

const columns = (table) => query(`PRAGMA table_info(${table})`).map((r) => r.name);
const tables = () => new Set(query("SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => r.name));
/** What each migration promises, checked right after it. */
const PROMISES = {
  '0019': () => [tables().has('chat_files'), tables().has('chat_file_parts'), query("SELECT sql FROM sqlite_master WHERE name = 'chat_messages'")[0]?.sql.includes("'pdf'")],
  '0020': () => [columns('chat_files').includes('plan_id'), columns('plan_services').includes('coach')],
  '0021': () => [columns('coach_plans').includes('version'), tables().has('coach_plan_versions'), query('SELECT MIN(version) AS v FROM coach_plans')[0]?.v === 1],
  '0022': () => [columns('chat_files').includes('sender')],
  '0023': () => [columns('plan_services').includes('renewal_of'), tables().has('tool_purchases'), tables().has('coach_settings'), tables().has('plan_slot_holds')],
  '0024': () => [tables().has('central_audit'), query("SELECT name FROM sqlite_master WHERE type = 'trigger' AND name = 'central_audit_insert_only'").length === 1],
};

const problems = [];
const counts = () => Object.fromEntries(SEEDED.filter((t) => tables().has(t)).map((t) => [t, query(`SELECT COUNT(*) AS n FROM ${t}`)[0]?.n]));
let seeded = false;
try {
  console.log(`Local D1 rehearsal in ${tmp} (wrangler --local, persist-to a temp dir; the remote database is never touched)`);
  for (const file of files) {
    const id = file.slice(0, 4);
    apply(file);
    if (id <= PRODUCTION_HAS) {
      if (id === PRODUCTION_HAS) console.log(`applied 0001..${PRODUCTION_HAS} (${files.filter((f) => f.slice(0, 4) <= PRODUCTION_HAS).length} files): what production has`);
      if (id === PRODUCTION_HAS) {
        for (const sql of SEED_SQL) query(sql);
        seeded = true;
        console.log(`seeded synthetic rows: ${JSON.stringify(counts())}`);
      }
      continue;
    }
    const now = counts();
    const lost = SEEDED.filter((t) => now[t] !== EXPECTED[t]);
    const promises = (PROMISES[id]?.() ?? []).map(Boolean);
    const ok = lost.length === 0 && promises.every(Boolean);
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${file}: rows ${JSON.stringify(now)}; schema checks ${promises.filter(Boolean).length}/${promises.length}`);
    if (!ok) problems.push(`${file}: ${lost.length ? `row counts changed in ${lost.join(', ')}` : 'schema check failed'}`);
  }
  if (!seeded) problems.push(`migration ${PRODUCTION_HAS} not found: nothing was seeded`);
  // Values kept by the rebuilds (0019 chat_messages): ids, order and read marks.
  const chat = query('SELECT seq, id, read_at FROM chat_messages ORDER BY seq');
  const chatOk = JSON.stringify(chat.map((r) => [r.id, r.read_at])) === JSON.stringify([['m1', t0 + 10], ['m2', null], ['m3', null]]);
  console.log(`${chatOk ? 'OK  ' : 'FAIL'} chat_messages kept ids, order and read marks after the rebuild`);
  if (!chatOk) problems.push('chat_messages values changed');
  const intake = query("SELECT box FROM plan_intakes WHERE service_id = 'svc_1'")[0]?.box;
  if (intake !== '{"v":"cf-box-v1","c":"synthetic"}') problems.push('plan_intakes box changed');
  // central_audit is insert-only (0024).
  query("INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, source, created_at) VALUES ('svc_1', 'cf_rehearsal_a', 'state', 'form_pending', 'in_review', 'marcos', 'central', 1)");
  const update = wrangler(['execute', 'DB', '--command', "UPDATE central_audit SET to_value = 'x'"], { allowFail: true });
  const refused = update.status !== 0 && /insert-only/.test(update.stdout + update.stderr);
  console.log(`${refused ? 'OK  ' : 'FAIL'} central_audit refuses UPDATE (trigger central_audit_insert_only)`);
  if (!refused) problems.push('central_audit accepted an UPDATE');
  const applied = query('SELECT name FROM d1_migrations ORDER BY id').map((r) => r.name);
  console.log(`d1_migrations: ${applied.length} rows, ${applied[0]} .. ${applied[applied.length - 1]}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (problems.length) {
  console.error(`FAIL:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: ${files.length} migrations applied in order on a local D1; seeded rows intact after every step from ${files.find((f) => f.slice(0, 4) > PRODUCTION_HAS)} on.`);
