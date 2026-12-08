/*
 * Test harness for Central de Marcos (NOT part of the repo). Runs in Electron's main process BEFORE the app's
 * dist/main.js: blocks every network exit (Node sockets, DNS, TLS, global fetch, electron.net, Chromium traffic),
 * answers requests addressed to the app's server with an in-memory SIMULATED server, and fakes the file dialogs.
 */
import { app, BrowserWindow, dialog, ipcMain, net as enet, Notification, session, shell } from 'electron';
import dns from 'node:dns';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import nodeNet from 'node:net';
import path from 'node:path';
import tls from 'node:tls';
import { createHash, randomBytes } from 'node:crypto';
import { deliveryCountdown } from '../../../a52-H/src/lib/planDelivery';
import { ed25519 } from '@noble/curves/ed25519';

import { fromBase64Url, toBase64Url } from '../../../a52-H/src/lib/base64';
import { decodePdfHeader, joinPdf } from '../../../a52-H/src/lib/chatPdf';
import { decodeText, encodeText } from '../../../a52-H/src/lib/chatPayload';
import { generateBoxKeys, open, seal, type BoxKeys, type SealedBox } from '../../../a52-H/src/lib/e2e';
import { signedText, DEFAULT_SERVER } from '../../../a52-H/coach-app/src/core';

const H = 'C:/Users/marco/cf-noche/e52/H';
const RUN = process.env.HARNESS_RUN ?? path.join(H, 'run52');
const APP_MAIN = 'C:/Users/marco/cf-noche/a52-H/coach-app/dist/main.js';
fs.mkdirSync(RUN, { recursive: true });
const LOG = path.join(RUN, 'network.log');
fs.writeFileSync(LOG, '');
const log = (kind: string, detail: string) => fs.appendFileSync(LOG, `${new Date().toISOString()} ${kind} ${detail}\n`);
const blocked: string[] = [];
// Every process warning (Electron deprecations included) from the very first line, before the app loads.
const warnings: string[] = [];
process.on('warning', (w) => {
  warnings.push(`${w.name}: ${w.message}`);
  log('WARNING', `${w.name}: ${w.message}`);
});
const block = (where: string, what: string) => {
  blocked.push(`${where} ${what}`);
  log('BLOCKED', `${where} ${what}`);
};

/* ---------- 1. Block every exit ---------- */
nodeNet.Socket.prototype.connect = function (this: nodeNet.Socket, ...a: unknown[]) {
  block('node:net', JSON.stringify(a[0])?.slice(0, 200) ?? '?');
  process.nextTick(() => this.destroy(new Error('blocked_by_harness')));
  return this;
} as never;
(tls as { connect: unknown }).connect = (...a: unknown[]) => {
  block('node:tls', JSON.stringify(a[0])?.slice(0, 200) ?? '?');
  throw new Error('blocked_by_harness');
};
for (const mod of [http, https] as { request: unknown; get: unknown }[]) {
  mod.request = mod.get = (...a: unknown[]) => {
    block('node:http(s)', String(a[0]).slice(0, 200));
    throw new Error('blocked_by_harness');
  };
}
(dns as { lookup: unknown }).lookup = (host: string, ...rest: unknown[]) => {
  block('node:dns', host);
  const cb = rest.at(-1) as (e: Error) => void;
  process.nextTick(() => cb(new Error('blocked_by_harness')));
};
const originalNetFetch = enet.fetch.bind(enet);
(enet as { fetch: unknown }).fetch = async (u: unknown) => {
  block('electron.net.fetch', String(u));
  throw new Error('blocked_by_harness');
};
(enet as { request: unknown }).request = (u: unknown) => {
  block('electron.net.request', JSON.stringify(u));
  throw new Error('blocked_by_harness');
};
const openedExternal: string[] = [];
(shell as { openExternal: unknown }).openExternal = async (u: string) => {
  openedExternal.push(u); // intercepted: the real browser never opens
  block('shell.openExternal', u);
};
const openedPaths: string[] = [];
(shell as { openPath: unknown }).openPath = async (p: string) => { openedPaths.push(p); log('OPENPATH(intercepted)', p); return ''; };
const notifications: { title: string; body: string }[] = [];
const originalShow = Notification.prototype.show;
Notification.prototype.show = function (this: Notification) {
  notifications.push({ title: this.title, body: this.body });
  log('NOTIFICATION', `${this.title}: ${this.body}`);
  return originalShow.call(this);
};
// Chromium's own network stack: dead proxy + no background traffic; webRequest below blocks and logs the rest.
app.commandLine.appendSwitch('proxy-server', 'http://127.0.0.1:9');
app.commandLine.appendSwitch('proxy-bypass-list', '<-loopback>');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('no-pings');
app.setPath('userData', path.join(RUN, 'userdata'));

/* ---------- 2. Simulated server (in memory) ---------- */
const random = (n: number) => new Uint8Array(randomBytes(n));
const CLIENT_ID = 'u_ficticio_cliente_prueba_01';
const clientKeys = generateBoxKeys(random); // the fictitious client's phone keys
const SEED = 230;
type Stored = { seq: number; id: string; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; box: SealedBox; createdAt: number; readAt: number | null };
const msgs: Stored[] = [];
const parts = new Map<string, SealedBox[]>();
let coach: { COACH_APP_PUBLIC_KEY: string; COACH_BOX_KEY: string } | null = null;
let lastTs = 0;
const evidence: Record<string, unknown> = { requests: [] as string[] };
const base = Date.now() - SEED * 3600_000;

function seedOnce() {
  if (msgs.length || !coach) return;
  for (let i = 1; i <= SEED; i++) {
    const box = seal(encodeText(`Mensaje de prueba n.º ${i} (cliente ficticio)`), clientKeys, [coach.COACH_BOX_KEY, clientKeys.publicKey], random);
    msgs.push({ seq: i, id: toBase64Url(random(18)), sender: 'client', kind: 'text', box, createdAt: base + i * 3600_000, readAt: null });
  }
}

/* Fake plan clients (ids like the server's cf_ + 43 chars) and their purchases. Keys kept in RUN so a reopen sees the same ones. */
const KEYS_FILE = path.join(RUN, 'fake-client-keys.json');
const storedKeys: Record<string, BoxKeys> = fs.existsSync(KEYS_FILE) ? JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8')) : {};
const fakeClients: { id: string; keys: BoxKeys }[] = ['A', 'B', 'C', 'D', 'E'].map((tag) => {
  const id = 'cf_' + toBase64Url(new Uint8Array(createHash('sha256').update(`cliente-ficticio-${tag}`).digest()));
  storedKeys[id] ??= generateBoxKeys(random);
  return { id, keys: storedKeys[id]! };
});
fs.writeFileSync(KEYS_FILE, JSON.stringify(storedKeys));
const NOW = Date.now();
// intakeAt for each level, found with the app's own deliveryCountdown (so the color comes from planDelivery.ts, not from us).
const intakeFor = (level: string) => {
  for (let h = 0; h < 24 * 14; h++) if (deliveryCountdown(NOW - h * 3600_000, NOW).level === level) return NOW - h * 3600_000;
  throw new Error('no intakeAt for ' + level);
};
const svc = (id: string, c: number, state: string, intakeAt: number | null, product = 'plan_4', line = 'plan', weeks: number | null = 4) => ({ id, client: fakeClients[c]!.id, product, line, state, weeks, createdAt: (intakeAt ?? NOW) - 3600_000, startDate: null, endDate: null, hasIntake: intakeAt !== null, intakeAt, dueFrom: intakeAt });
// Encargo 50 (pasos del 47 y 48): un plan de cada tipo, uno reembolsado, uno simultáneo (concurrent) y una compra de prueba.
const SERVICES = [
  svc('svc_plan_0001', 0, 'in_review', intakeFor('ok'), 'plan_4', 'plan', 4),
  svc('svc_gluteos_0002', 1, 'in_review', intakeFor('soon'), 'gluteos_8', 'gluteos', 8),
  svc('svc_rutina_0003', 2, 'in_review', intakeFor('late'), 'rutina_4', 'solo-rutina', 4),
  svc('svc_dieta_0004', 3, 'in_review', intakeFor('ok'), 'dieta_4', 'solo-dieta', 4),
  svc('svc_reemb_0006', 1, 'refunded', intakeFor('ok'), 'plan_4', 'plan', 4),
  { ...svc('svc_doble_0007', 0, 'in_review', intakeFor('ok'), 'plan_8', 'plan', 8), concurrent: true },
  { ...svc('svc_sandbox_test_0005', 4, 'in_review', intakeFor('ok')), test: true },
  // Encargo 52: a running 12-week plan with the L3-05 fields the cand19 server adds (adjustmentDays, nextAdjustment).
  { ...svc('svc_activo_0008', 3, 'active', intakeFor('ok'), 'plan_12', 'plan', 12), startDate: new Date(NOW - 20 * 86400_000).toISOString().slice(0, 10), endDate: new Date(NOW + 64 * 86400_000).toISOString().slice(0, 10) },
].map((x) => ({ ...x, adjustmentDays: x.weeks === 12 ? [28, 56] : x.weeks === 8 ? [28] : [], nextAdjustment: x.state === 'active' ? { day: 28, date: new Date(NOW + 8 * 86400_000).toISOString().slice(0, 10) } : null }));
const CLIENT_PURCHASES = [
  { client: fakeClients[2]!.id, kind: 'reto', product: 'guide_cut', label: 'Reto Secado · 28 días', state: 'active', purchasedAt: NOW - 5 * 86400_000, refunded: false, test: false },
];
const HISTORY: Record<string, unknown[]> = {
  svc_plan_0001: [
    { seq: 3, action: 'coach', from: 'marcos', to: 'genesis', coach: 'marcos', source: 'central', at: NOW - 2 * 3600_000 },
    { seq: 2, action: 'state', from: 'form_pending', to: 'in_review', coach: null, source: 'server', at: NOW - 30 * 3600_000 },
  ],
  svc_reemb_0006: [
    { seq: 5, action: 'state', from: 'in_review', to: 'refunded', coach: null, source: 'store', at: NOW - 3600_000 },
    { seq: 4, action: 'state', from: 'delivered', to: 'in_review', coach: 'marcos', source: 'central', at: NOW - 50 * 3600_000 },
    { seq: 1, action: 'state', from: 'in_review', to: 'delivered', coach: 'marcos', source: 'central', at: NOW - 70 * 3600_000 },
  ],
};
let planLimit = { limit: 10, usedThisWeek: 3, resetsAt: NOW + 3 * 86400_000, history: [{ seq: 9, action: 'plan_limit', from: null, to: '10', coach: 'marcos', source: 'central', at: NOW - 86400_000 }] as unknown[] };
evidence.services = SERVICES.map((s) => ({ id: s.id, client: s.client, state: s.state, intakeAt: s.intakeAt && new Date(s.intakeAt).toISOString(), level: s.intakeAt && deliveryCountdown(s.intakeAt, NOW).level }));

class Http extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

const page = (list: Stored[]) => list.map((m) => ({ ...m }));
function route(p: string, body: Record<string, unknown>): unknown {
  seedOnce();
  if (p === '/v1/coach-app/threads') {
    // Only the fake plan clients (stable keys across launches, so the PC's key book never sees a «changed» key).
    return { threads: fakeClients.map((c) => ({ client: c.id, clientKey: c.keys.publicKey, lastSeq: null, lastAt: null, unread: 0 })) };
  }
  if (p === '/v1/coach-app/messages' && fakeClients.some((c) => c.id === body.client)) return { messages: [], more: false, clientKey: fakeClients.find((c) => c.id === body.client)!.keys.publicKey };
  if (body.client !== undefined && body.client !== CLIENT_ID) throw new Http(404, 'not_found');
  if (p === '/v1/coach-app/messages') {
    const out = (r: { messages: Stored[]; more: boolean }) => ({ ...r, clientKey: clientKeys.publicKey });
    if (body.latest === true || typeof body.before === 'number') {
      const pool = typeof body.before === 'number' ? msgs.filter((m) => m.seq < (body.before as number)) : msgs;
      return out({ messages: page(pool.slice(-100)), more: pool.length > 100 });
    }
    const after = msgs.filter((m) => m.seq > Number(body.after ?? 0));
    return out({ messages: page(after.slice(0, 100)), more: after.length > 100 });
  }
  if (p === '/v1/coach-app/read') {
    for (const m of msgs) if (m.sender === 'client' && m.seq <= Number(body.upTo) && !m.readAt) m.readAt = Date.now();
    return { ok: true };
  }
  const box = body.box as SealedBox;
  const checkBox = () => {
    if (box.from !== coach!.COACH_BOX_KEY) throw new Http(400, 'wrong_sender');
    if (!box.keys.some((k) => k.to === clientKeys.publicKey)) throw new Http(400, 'wrong_recipient');
  };
  if (p === '/v1/coach-app/file-part') {
    checkBox();
    const list = parts.get(String(body.id)) ?? [];
    list[Number(body.idx)] = box;
    parts.set(String(body.id), list);
    (evidence.fileParts as unknown[] | undefined) ?? (evidence.fileParts = []);
    (evidence.fileParts as unknown[]).push({ id: body.id, idx: body.idx, total: body.total, ctChars: box.ct.length, ctContainsPdfMagic: Buffer.from(fromBase64Url(box.ct)!).includes('%PDF') });
    return { ok: true };
  }
  if (p === '/v1/coach-app/send') {
    checkBox();
    const kind = body.kind as Stored['kind'];
    // The client side of the protocol: the fictitious phone opens what Marcos sent, with its own key only.
    const plain = open(box, clientKeys, coach!.COACH_BOX_KEY);
    if (kind === 'pdf') {
      const header = decodePdfHeader(plain);
      const got = parts.get(String(body.id)) ?? [];
      if (got.length !== header.parts || got.some((x) => !x)) throw new Http(409, 'file_incomplete');
      const file = joinPdf(got.map((b) => open(b, clientKeys, coach!.COACH_BOX_KEY)), header);
      const fixture = fs.readFileSync(path.join(H, 'fixtures', 'dieta-prueba.pdf'));
      evidence.pdf = { header, clientOpenedAndJoined: true, identicalToFixture: Buffer.from(file).equals(fixture), headerCtContainsName: box.ct.includes(header.name) };
    } else if (kind === 'text') evidence.lastText = decodeText(plain);
    const seq = (msgs.at(-1)?.seq ?? 0) + 1;
    msgs.push({ seq, id: String(body.id), sender: 'coach', kind, box, createdAt: Date.now(), readAt: null });
    return { seq, createdAt: Date.now(), notified: false };
  }
  if (p === '/v1/coach-app/services') { evidence.includeTestAsked = (evidence.includeTestAsked ?? 0) + (body.includeTest === true ? 1 : 0); return { services: SERVICES.filter((s) => !(s as { test?: boolean }).test || body.includeTest === true), clientPurchases: CLIENT_PURCHASES }; }
  if (p === '/v1/coach-app/plan-limit') { if (typeof body.limit === 'number') { planLimit = { ...planLimit, history: [{ seq: 10, action: 'plan_limit', from: String(planLimit.limit), to: String(body.limit), coach: 'marcos', source: 'central', at: Date.now() }, ...planLimit.history], limit: body.limit }; evidence.planLimitSet = body.limit; } return planLimit; }
  if (p === '/v1/coach-app/service-history') return { history: HISTORY[String(body.serviceId)] ?? [] };
  if (p === '/v1/coach-app/intake') {
    const s = SERVICES.find((x) => x.id === body.serviceId && x.hasIntake);
    if (!s) throw new Http(404, 'not_found');
    const c = fakeClients.find((x) => x.id === s.client)!;
    const form = { v: 1, serviceId: s.id, confirmedAt: s.intakeAt, items: [
      { id: 'objetivo', pregunta: 'Objetivo (respuesta de prueba)', respuesta: 'Bajar grasa (dato ficticio)' },
      { id: 'dias', pregunta: 'Días de entrenamiento', respuesta: 4 },
      { id: 'alergias', pregunta: '¿Alergias?', respuesta: false },
    ] };
    return { box: seal(new TextEncoder().encode(JSON.stringify(form)), c.keys, [coach!.COACH_BOX_KEY, c.keys.publicKey], random), updatedAt: s.intakeAt };
  }
  // «Entregar» and plan uploads are refused: nothing is delivered, not even to the simulated server.
  if (p === '/v1/coach-app/plan-put' || p === '/v1/coach-app/service-status') {
    (evidence.refusedDeliver as string[] | undefined) ?? (evidence.refusedDeliver = []);
    (evidence.refusedDeliver as string[]).push(p);
    throw new Http(403, 'harness_refuses_delivery');
  }
  if (p === '/v1/coach-app/plan-list') return { plans: [] };
  if (p.startsWith('/v1/coach-app/plan') || p.startsWith('/v1/coach-app/assistant')) throw new Http(503, 'not_enabled');
  throw new Http(404, 'not_found');
}

function verify(p: string, headers: Record<string, string>, raw: Uint8Array): void {
  if (!coach) throw new Http(503, 'not_configured');
  const ts = Number(headers['X-Coach-Timestamp']);
  const sig = fromBase64Url(headers['X-Coach-Signature'] ?? '');
  const ok = sig && ed25519.verify(sig, new TextEncoder().encode(signedText(p, ts, raw)), fromBase64Url(coach.COACH_APP_PUBLIC_KEY)!);
  if (!ok) throw new Http(401, 'coach_unauthorized');
  if (ts <= lastTs) throw new Http(401, 'coach_replay');
  lastTs = ts;
}

const json = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input);
  if (!url.startsWith(DEFAULT_SERVER + '/')) {
    block('global fetch', url);
    throw new TypeError('blocked_by_harness');
  }
  const p = new URL(url).pathname;
  log('SIMULATED', `${init?.method ?? 'GET'} ${p} (never left this process)`);
  (evidence.requests as string[]).push(p);
  if ((init?.method ?? 'GET') === 'GET') return json(404, { error: 'not_found' });
  try {
    const raw = init!.body as Uint8Array;
    verify(p, init!.headers as Record<string, string>, raw);
    return json(200, route(p, JSON.parse(new TextDecoder().decode(raw))));
  } catch (e) {
    if (e instanceof Http) return json(e.status, { error: e.code, message: e.code });
    log('MOCK_ERROR', String(e));
    return json(500, { error: 'mock', message: String(e) });
  }
}) as typeof fetch;

/* ---------- 3. Dialogs and key capture ---------- */
const BACKUP = process.env.HARNESS_BACKUP ?? path.join(RUN, 'copia-llave-42.json');
(dialog as { showOpenDialog: unknown }).showOpenDialog = async (...a: unknown[]) => {
  const opts = a.at(-1) as { filters?: { extensions: string[] }[] };
  const wantsJson = opts?.filters?.some((f) => f.extensions.includes('json'));
  return { canceled: false, filePaths: [wantsJson ? BACKUP : path.join(H, 'fixtures', 'dieta-prueba.pdf')] };
};
let pdfN = 0;
const savedPdfs: string[] = [];
(dialog as { showSaveDialog: unknown }).showSaveDialog = async (...a: unknown[]) => {
  const opts = a.at(-1) as { filters?: { extensions: string[] }[]; defaultPath?: string };
  if (opts?.filters?.some((f) => f.extensions.includes('pdf'))) { const f = path.join(RUN, `central-ver-pdf-${++pdfN}.pdf`); savedPdfs.push(f); log('SAVE_PDF', `${opts.defaultPath} -> ${f}`); return { canceled: false, filePath: f }; }
  return { canceled: false, filePath: BACKUP };
};
// Every printToPDF of the app is recorded with its options; the same page is printed again as Carta (Letter) and as A4
// with planPdfPrintOptions, the cand19 library options the Central does not use yet (L3-40/L3-47), only for comparison.
import { planPdfPrintOptions } from '../../../a52-H/src/lib/planPdf';
const prints: unknown[] = [];
let libPrinting = false;
app.on('web-contents-created', (_e, wc) => {
  const orig = wc.printToPDF.bind(wc);
  (wc as { printToPDF: unknown }).printToPDF = async (opts: Electron.PrintToPDFOptions) => {
    const out = await orig(opts);
    if (libPrinting) return out; // the harness's own comparison prints are not wrapped again
    libPrinting = true;
    const n = prints.length + 1;
    const appFile = path.join(RUN, `app-print-${n}.pdf`);
    fs.writeFileSync(appFile, out);
    const rec: Record<string, unknown> = { n, appOptions: { ...opts, footerTemplate: undefined }, appFile };
    try {
      const src = decodeURIComponent(new URL(wc.getURL()).pathname.replace(/^\//, ''));
      const html = fs.readFileSync(src, 'utf8');
      rec.cssPage = (html.match(/@page\{size:[^;]+/) || [''])[0];
      fs.writeFileSync(path.join(RUN, `app-print-${n}.html`), html);
      for (const paper of ['letter', 'a4'] as const) {
        const tmp = path.join(RUN, `lib-${paper}-${n}.html`);
        fs.writeFileSync(tmp, html.replace(/@page\{size:[^;]+;/, `@page{size:${paper === 'letter' ? 'letter' : 'A4'};`));
        const w = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true } });
        await w.loadFile(tmp);
        const lo = { ...planPdfPrintOptions('es', paper), footerTemplate: opts.footerTemplate, headerTemplate: opts.headerTemplate };
        const buf = await w.webContents.printToPDF(lo as Electron.PrintToPDFOptions);
        w.destroy();
        const f = path.join(RUN, `lib-${paper}-${n}.pdf`);
        fs.writeFileSync(f, buf);
        rec[`lib_${paper}`] = { file: f, pageSize: (lo as { pageSize: string }).pageSize };
      }
    } catch (e) { rec.libError = String(e); }
    libPrinting = false;
    prints.push(rec);
    log('PRINT', JSON.stringify(rec));
    return out;
  };
});
const origHandle = ipcMain.handle.bind(ipcMain);
(ipcMain as { handle: unknown }).handle = (ch: string, fn: (...a: unknown[]) => Promise<{ ok: boolean; data?: unknown }>) =>
  origHandle(ch, async (...a: unknown[]) => {
    const r = await fn(...a);
    if ((ch === 'setup:create' || ch === 'setup:publicKeys' || ch === 'setup:restore') && r?.ok && (r.data as { COACH_BOX_KEY?: string })?.COACH_BOX_KEY) coach = r.data as typeof coach;
    return r;
  });

/* ---------- 4. Self-test of the block, then the app ---------- */
async function selfTest() {
  const results: Record<string, string> = {};
  const tryIt = async (name: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      results[name] = 'NOT BLOCKED';
    } catch (e) {
      results[name] = `blocked (${e instanceof Error ? e.message : e})`;
    }
  };
  await tryIt('global fetch https://example.com', () => fetch('https://example.com/'));
  await tryIt('electron.net.fetch', () => enet.fetch('https://example.com/'));
  await tryIt('https.get', async () => https.get('https://example.com/'));
  await tryIt('node:net socket', () => new Promise((res, rej) => nodeNet.connect(443, '93.184.215.14').on('connect', res).on('error', rej)));
  await tryIt('dns.lookup', () => new Promise((res, rej) => dns.lookup('example.com', (e: Error | null) => (e ? rej(e) : res(0)))));
  await tryIt('chromium session (original net.fetch)', async () => {
    const r = await originalNetFetch('https://example.com/');
    if (!r.ok) throw new Error(`status ${r.status}`);
  });
  fs.writeFileSync(path.join(RUN, 'selftest.json'), JSON.stringify(results, null, 2));
}

app.whenReady().then(async () => {
  session.defaultSession.setSpellCheckerDictionaryDownloadURL('http://127.0.0.1:9/');
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => {
    const ok = /^(file|devtools|data|blob|chrome-extension):/.test(d.url);
    if (!ok) block('chromium webRequest', d.url);
    cb({ cancel: !ok });
  });
  await selfTest();
  if (process.env.HARNESS_SELFTEST_ONLY) app.quit();
});

(globalThis as Record<string, unknown>).__harness = {
  evidence: () => ({ ...evidence, prints, savedPdfs, openedPaths, blocked, warnings, openedExternal, notifications, coachKnown: !!coach, messages: msgs.length }),
  // L3-32: the client «changes phone»: a NEW invented key (generated here, never real) for fake client i.
  rotateKey: (i: number) => { fakeClients[i] = { id: fakeClients[i]!.id, keys: generateBoxKeys(random) }; return fakeClients[i]!.id; },
  addClientMessage: (text: string) => {
    seedOnce();
    const box = seal(encodeText(text), clientKeys, [coach!.COACH_BOX_KEY, clientKeys.publicKey], random);
    msgs.push({ seq: (msgs.at(-1)?.seq ?? 0) + 1, id: toBase64Url(random(18)), sender: 'client', kind: 'text', box, createdAt: Date.now(), readAt: null });
  },
};
if (!process.env.HARNESS_SELFTEST_ONLY && !process.env.HARNESS_NO_APP) module.require(APP_MAIN);
