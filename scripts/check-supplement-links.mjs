#!/usr/bin/env node
/*
 * Audit point 34: checks every source link of the supplement catalog (src/data/supplements/batch-*.json) and writes a report
 * to docs/reportes/enlaces-suplementos-<fecha>.md. It never edits the data: a person reads the report and, for each source
 * they have checked, updates `checkedAt` (YYYY-MM-DD) by hand.
 *
 *   npm run check:supplement-links [-- --date=2026-12-07 --concurrency=6 --timeout=15000 --limit=50 --out=<file> --fail-on-broken]
 *
 * Every URL is requested once (HEAD, then GET when HEAD is refused or fails), with a concurrency ceiling and a timeout, and
 * redirects are not followed so the report can name where each one goes. Result per URL:
 *   ok          2xx.
 *   redirected  3xx (the first Location is reported).
 *   broken      404, 410, other 4xx and 5xx: the page is gone or the server fails.
 *   unverified  timeout, network error, 401, 403, 408, 429: the check could not tell (a bot block is not a broken link).
 * The functions are exported with an injectable fetch, clock and file system so tests run with no network.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_CONCURRENCY = 6;
export const DEFAULT_TIMEOUT_MS = 15000;
const UNVERIFIED_STATUS = new Set([401, 403, 408, 429]);
const USER_AGENT = 'Mozilla/5.0 (compatible; ComeFelizLinkCheck/1.0)';

/** Every distinct source URL of the batches with the entries that cite it and the stored `checkedAt` dates. */
export function collectSources(batches) {
  const byUrl = new Map();
  let sourceCount = 0;
  let withDate = 0;
  let oldest = null;
  for (const entries of batches) {
    for (const entry of entries) {
      for (const src of entry.sources ?? []) {
        sourceCount += 1;
        if (typeof src.checkedAt === 'string') {
          withDate += 1;
          if (oldest === null || src.checkedAt < oldest) oldest = src.checkedAt;
        }
        const row = byUrl.get(src.url) ?? { url: src.url, ids: [] };
        if (!row.ids.includes(entry.id)) row.ids.push(entry.id);
        byUrl.set(src.url, row);
      }
      // The citations of the per-field blocks (points 29, 31, 32) are links too; they are checked but not counted as sources.
      const refs = [...(entry.evidenceByUse ?? []).map((u) => u.source), entry.upperLimit?.source, ...(entry.pregnancy?.sources ?? [])];
      for (const ref of refs) {
        if (!ref || typeof ref.url !== 'string') continue;
        const row = byUrl.get(ref.url) ?? { url: ref.url, ids: [] };
        if (!row.ids.includes(entry.id)) row.ids.push(entry.id);
        byUrl.set(ref.url, row);
      }
    }
  }
  return { urls: [...byUrl.values()], sourceCount, withDate, oldest };
}

/** The class of an HTTP status: see the header. `location` is the (already resolved) target of a redirect. */
export function classifyStatus(status, location) {
  if (status >= 200 && status < 300) return { kind: 'ok', status };
  if (status >= 300 && status < 400) return { kind: 'redirected', status, target: location ?? null };
  if (UNVERIFIED_STATUS.has(status)) return { kind: 'unverified', status, reason: `HTTP ${status}` };
  return { kind: 'broken', status, reason: `HTTP ${status}` };
}

async function request(fetchImpl, url, method, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { method, redirect: 'manual', signal: controller.signal, headers: { 'user-agent': USER_AGENT, accept: '*/*' } });
    try {
      // The body is never read: drop it so the connection is released.
      await res.body?.cancel?.();
    } catch {
      /* nothing to release */
    }
    const location = res.headers?.get?.('location');
    let target = null;
    if (location) {
      try {
        target = new URL(location, url).href;
      } catch {
        target = location;
      }
    }
    return { ok: true, status: res.status, target };
  } catch (error) {
    return { ok: false, timeout: controller.signal.aborted, message: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
}

/** Checks one URL: HEAD first, GET when HEAD is refused (status >= 400) or fails. Never throws. */
export async function checkUrl(url, { fetch: fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  let res = await request(fetchImpl, url, 'HEAD', timeoutMs);
  if (!res.ok || res.status >= 400) {
    const second = await request(fetchImpl, url, 'GET', timeoutMs);
    // Keep the GET answer; if both failed, keep the more informative failure (the GET one).
    res = second;
  }
  if (!res.ok) return { url, kind: 'unverified', reason: res.timeout ? `sin respuesta en ${Math.round(timeoutMs / 1000)} s` : `error de red: ${res.message}` };
  return { url, ...classifyStatus(res.status, res.target) };
}

/** Runs `worker` over `items` with at most `limit` in flight at once; keeps the order of the results. */
export async function mapWithLimit(items, limit, worker) {
  const out = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await worker(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, lane));
  return out;
}

/** Checks all the URLs (see `collectSources`) and returns one result per URL with the entry ids that cite it. */
export async function checkAll(urls, { fetch: fetchImpl, concurrency = DEFAULT_CONCURRENCY, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  return mapWithLimit(urls, concurrency, async (row) => ({ ...(await checkUrl(row.url, { fetch: fetchImpl, timeoutMs })), ids: row.ids }));
}

const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const ids = (row) => row.ids.map((id) => `\`${id}\``).join(', ');

/** The report, in Spanish, as Markdown. `date` is YYYY-MM-DD. */
export function renderReport(results, { date, sourceCount = 0, withDate = 0, oldest = null } = {}) {
  const by = (kind) => results.filter((r) => r.kind === kind);
  const [ok, redirected, broken, unverified] = ['ok', 'redirected', 'broken', 'unverified'].map(by);
  const lines = [
    `# Enlaces de las fuentes de suplementos · ${date}`,
    '',
    'Informe generado por `npm run check:supplement-links`. **No modifica los datos**: se revisa a mano y, por cada fuente comprobada, se actualiza `checkedAt` (AAAA-MM-DD) en `src/data/supplements/batch-*.json`.',
    '',
    '## Resumen',
    '',
    `- Enlaces distintos comprobados: ${results.length} (fuentes en el catálogo: ${sourceCount})`,
    `- Bien (2xx): ${ok.length}`,
    `- Redirigidos (3xx): ${redirected.length}`,
    `- Rotos (404, 410, otros 4xx, 5xx): ${broken.length}`,
    `- Sin poder verificar (tiempo agotado, error de red, 401, 403, 408, 429): ${unverified.length}`,
    `- Fuentes con \`checkedAt\`: ${withDate} de ${sourceCount}${oldest ? ` (la más antigua: ${oldest})` : ''}`,
    '',
  ];
  const table = (title, rows, header, line, empty) => {
    lines.push(`## ${title}`, '');
    if (rows.length === 0) lines.push(empty, '');
    else lines.push(header, header.replace(/[^|]/g, '-'), ...rows.map(line), '');
  };
  table('Rotos', broken, '| Enlace | Motivo | Fichas |', (r) => `| ${cell(r.url)} | ${cell(r.reason)} | ${ids(r)} |`, 'Ninguno.');
  table('Redirigidos', redirected, '| Enlace | Código | Destino | Fichas |', (r) => `| ${cell(r.url)} | ${r.status} | ${cell(r.target ?? '(sin destino)')} | ${ids(r)} |`, 'Ninguno.');
  table('Sin poder verificar', unverified, '| Enlace | Motivo | Fichas |', (r) => `| ${cell(r.url)} | ${cell(r.reason)} | ${ids(r)} |`, 'Ninguno.');
  lines.push('Un 403 o 429 suele ser el sitio bloqueando a un programa, no un enlace roto: ábrelo en un navegador antes de cambiar nada.', '');
  return lines.join('\n');
}

/** Reads every batch of the catalog under `root`. */
export function readBatches(root) {
  const dir = join(root, 'src/data/supplements');
  return readdirSync(dir)
    .filter((f) => /^batch-\d+\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

export function reportPath(root, date) {
  return join(root, 'docs/reportes', `enlaces-suplementos-${date}.md`);
}

export function parseArgs(argv) {
  const opts = { concurrency: DEFAULT_CONCURRENCY, timeoutMs: DEFAULT_TIMEOUT_MS, limit: Infinity, failOnBroken: false };
  for (const arg of argv) {
    const [k, v] = arg.split('=');
    if (k === '--date') opts.date = v;
    else if (k === '--concurrency') opts.concurrency = Math.max(1, Number(v) || DEFAULT_CONCURRENCY);
    else if (k === '--timeout') opts.timeoutMs = Math.max(1000, Number(v) || DEFAULT_TIMEOUT_MS);
    else if (k === '--limit') opts.limit = Math.max(1, Number(v) || Infinity);
    else if (k === '--out') opts.out = v;
    else if (k === '--fail-on-broken') opts.failOnBroken = true;
  }
  return opts;
}

/** The whole run, with every outside thing injectable. Returns the results and the path written. */
export async function run({ root, argv = [], fetch: fetchImpl = globalThis.fetch, today = () => new Date().toISOString().slice(0, 10), log = console.log } = {}) {
  const opts = parseArgs(argv);
  const date = opts.date ?? today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Fecha no válida: ${date}`);
  const { urls, sourceCount, withDate, oldest } = collectSources(readBatches(root));
  const chosen = urls.slice(0, opts.limit);
  log(`Comprobando ${chosen.length} enlaces (concurrencia ${opts.concurrency}, tiempo máximo ${opts.timeoutMs} ms)...`);
  const results = await checkAll(chosen, { fetch: fetchImpl, concurrency: opts.concurrency, timeoutMs: opts.timeoutMs });
  const path = opts.out ?? reportPath(root, date);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, renderReport(results, { date, sourceCount, withDate, oldest }));
  const count = (kind) => results.filter((r) => r.kind === kind).length;
  log(`Informe: ${path}\nbien ${count('ok')} · redirigidos ${count('redirected')} · rotos ${count('broken')} · sin verificar ${count('unverified')}`);
  return { results, path, failOnBroken: opts.failOnBroken };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  run({ root, argv: process.argv.slice(2) })
    .then(({ results, failOnBroken }) => {
      if (failOnBroken && results.some((r) => r.kind === 'broken')) process.exit(1);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(2);
    });
}
