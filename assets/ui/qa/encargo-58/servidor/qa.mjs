// QA 58 - server security tests. ONLY talks to http://127.0.0.1:<port>. Usage: node qa.mjs <port> <server-dir>
import { execFileSync } from "node:child_process";
import { createHash, createHmac } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const PORT = process.argv[2] ?? "8858";
const SERVER_DIR = process.argv[3];
const BASE = `http://127.0.0.1:${PORT}`;
const SRV = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const keys = JSON.parse(readFileSync(`${SRV}/test_keys_LOCAL_ONLY.json`, "utf8"));
const TOKEN_SECRET = "FAKE-LOCAL-QA58-token-secret-not-real-0000000000000000";
const ADMIN_PASSWORD = "FAKE-LOCAL-QA58-admin-pass";
const b64u = (b) => Buffer.from(b).toString("base64url");
const results = [];

async function req(method, path, { body, headers = {}, raw } = {}) {
  const url = new URL(path, BASE);
  if (url.hostname !== "127.0.0.1" || url.port !== PORT) throw new Error("refusing non-local URL " + url);
  const init = { method, headers: { ...headers } };
  if (raw !== undefined) { init.body = raw; if (raw instanceof ReadableStream) init.duplex = "half"; }
  else if (body !== undefined) { init.body = typeof body === "string" ? body : JSON.stringify(body); init.headers["Content-Type"] ??= "application/json"; }
  const t = Date.now();
  try {
    const res = await fetch(url, init);
    const text = await res.text();
    return { status: res.status, text: text.slice(0, 200000), headers: Object.fromEntries(res.headers), ms: Date.now() - t };
  } catch (e) {
    return { status: 0, text: "FETCH_ERROR " + (e.cause?.code ?? e.message), headers: {}, ms: Date.now() - t };
  }
}
function rec(group, route, test, r, expect, note = "") {
  const ok = typeof expect === "function" ? expect(r) : expect.includes(r.status);
  results.push({ group, route, test, status: r.status, body: r.text?.slice(0, 160), ok, note, ms: r.ms });
  console.log(`${ok ? "OK  " : "FAIL"} [${group}] ${route} | ${test} -> ${r.status} ${r.text?.slice(0, 120)}`);
}

/* ---------- devices and sessions ---------- */
async function newDevice() {
  const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const keyHash = b64u(createHash("sha256").update(pub).digest());
  return { pair, pub: b64u(pub), keyHash, id: `cf_${keyHash}`, ts: Date.now() - 60_000 };
}
async function sessionBody(dev, appUserId = dev.id, sigOverride) {
  dev.ts += 1;
  const msg = `come-feliz/session/v1\n${appUserId}\n${dev.ts}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, dev.pair.privateKey, new TextEncoder().encode(msg)));
  return { appUserId, publicKey: dev.pub, timestamp: dev.ts, signature: sigOverride ?? b64u(sig) };
}
async function openSession(dev) {
  const r = await req("POST", "/v1/session", { body: await sessionBody(dev) });
  if (r.status !== 200) throw new Error("session failed " + r.status + r.text);
  dev.token = JSON.parse(r.text).token;
  return dev.token;
}
const auth = (dev) => ({ Authorization: `Bearer ${dev.token}` });

/* ---------- coach-app signing ---------- */
const coachKey = await crypto.subtle.importKey("pkcs8", Buffer.from(keys.coachPriv, "base64url"), { name: "Ed25519" }, false, ["sign"]);
const otherKey = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])).privateKey;
let coachTs = Date.now() - 120_000;
async function coachHeaders(path, bodyText, { key = coachKey, ts } = {}) {
  ts ??= ++coachTs;
  const hash = createHash("sha256").update(Buffer.from(bodyText, "utf8")).digest("hex");
  const msg = `come-feliz/coach-app/v1\n${path}\n${ts}\n${hash}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(msg)));
  return { "X-Coach-Timestamp": String(ts), "X-Coach-Signature": b64u(sig), "Content-Type": "application/json" };
}
async function coachReq(path, bodyObj, opts) {
  const text = JSON.stringify(bodyObj);
  return req("POST", path, { raw: text, headers: await coachHeaders(path, text, opts) });
}

/* ---------- boxes (well-formed cf-box-v1 shapes; content is random, server can't read it anyway) ---------- */
const rnd = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const box = (from, to, ctLen = 40) => ({ v: 1, from, eph: rnd(32), nonce: rnd(24), ct: rnd(ctLen), keys: [{ to, nonce: rnd(24), key: rnd(48) }] });

/* ---------- local D1 seed (wrangler d1 execute --local ONLY) ---------- */
function d1(sql) {
  const file = `${SRV}/seed_tmp.sql`;
  writeFileSync(file, sql);
  const out = execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["wrangler", "d1", "execute", "come-feliz", "--local", "--file", file, "--json"], {
    cwd: SERVER_DIR, shell: true, encoding: "utf8",
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", CLOUDFLARE_CF_FETCH_ENABLED: "false", npm_config_registry: "http://127.0.0.1:9/", CLOUDFLARE_API_TOKEN: "" },
  });
  return out;
}
function d1q(sql) {
  const out = d1(sql);
  return JSON.parse(out.slice(out.indexOf("[")))[0].results;
}

/* =================================================================== */
const A = await newDevice(), B = await newDevice(), C = await newDevice();
const now = Date.now(); const RUN = String(now).slice(-6);
const seed = [A, B].map((u, i) => {
  const n = i === 0 ? "a" : "b";
  return `INSERT INTO accounts (id, app_user_id, created_at) VALUES ('qa58_acct_${RUN}_${n}', '${u.id}', ${now});
INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES ('qa58_acct_${RUN}_${n}', '${u.keyHash}', ${now}, ${now});
INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, created_at) VALUES ('qa58:${RUN}:${n}', '${u.id}', 'plan_4', 'test', 1, ${now}, ${now});
INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, created_at, updated_at) VALUES ('qa58svc_${RUN}_${n}', '${u.id}', 'qa58:${RUN}:${n}', 'plan_4', 'plan', 'in_review', ${now}, ${now});`;
}).join("\n");
d1(seed);
for (const u of [A, B, C]) await openSession(u);
console.log("users", A.id, B.id, C.id);

/* ---------- 1. no session / bad session ---------- */
const sessionRoutes = [
  "/v1/ai/report", "/v1/chat/info", "/v1/chat/key", "/v1/chat/send", "/v1/chat/list", "/v1/chat/read", "/v1/chat/file", "/v1/chat/plans",
  "/v1/credits", "/v1/account/nonce", "/v1/account/link", "/v1/account/unlink", "/v1/account/delete", "/v1/account/devices", "/v1/account/revoke",
  "/v1/coach/messages", "/v1/push/register", "/v1/push/unregister", "/v1/plans/sync", "/v1/plans/activate", "/v1/plans/pause",
  "/v1/plans/resume", "/v1/plans/events", "/v1/plans/delete", "/v1/plans/intake",
];
const forgedExpired = (() => {
  const p = b64u(JSON.stringify({ typ: "session", sub: B.id, dev: B.keyHash, iat: 1, exp: 2 }));
  return `${p}.${b64u(createHmac("sha256", TOKEN_SECRET).update("session." + p).digest())}`;
})();
const forgedWrongSecret = (() => {
  const p = b64u(JSON.stringify({ typ: "session", sub: B.id, dev: B.keyHash, iat: now, exp: now + 3600_000 }));
  return `${p}.${b64u(createHmac("sha256", "attacker-guess-secret-0000000000000000").update("session." + p).digest())}`;
})();
const algNone = `${b64u(JSON.stringify({ typ: "session", sub: B.id, iat: now, exp: now + 3600_000 }))}.`;
for (const r of sessionRoutes) {
  rec("1-sin-sesion", r, "sin Authorization", await req("POST", r, { body: {} }), [401]);
  rec("1-sin-sesion", r, "Bearer basura", await req("POST", r, { body: {}, headers: { Authorization: "Bearer xxx.yyy" } }), [401]);
}
for (const [name, tok] of [["token firmado con secreto falso (sub=B)", forgedWrongSecret], ["token sin firma (alg none)", algNone], ["token vencido", forgedExpired]]) {
  rec("1-sin-sesion", "/v1/chat/list", name, await req("POST", "/v1/chat/list", { body: {}, headers: { Authorization: `Bearer ${tok}` } }), [401]);
}
rec("1-sin-sesion", "/v1/analyze-photo", "sin Authorization", await req("POST", "/v1/analyze-photo", { body: {} }), [401, 503], "local sin ANTHROPIC_API_KEY: 503 antes de la sesión");
rec("1-sin-sesion", "/admin/api/codes", "GET sin contraseña", await req("GET", "/admin/api/codes"), [401]);
rec("1-sin-sesion", "/panel/api/messages", "GET sin contraseña", await req("GET", "/panel/api/messages"), [401]);
rec("1-sin-sesion", "/v1/webhooks/revenuecat", "sin Authorization", await req("POST", "/v1/webhooks/revenuecat", { body: { event: { id: "x" } } }), [401]);
rec("1-sin-sesion", "/v1/webhooks/revenuecat", "Bearer incorrecto", await req("POST", "/v1/webhooks/revenuecat", { body: { event: { id: "x" } }, headers: { Authorization: "Bearer nope" } }), [401]);
rec("1-sin-sesion", "/v1/session", "firma de otra clave", await req("POST", "/v1/session", { body: await sessionBody(C, C.id, rnd(64)) }), [401]);
rec("1-sin-sesion", "/v1/session", "C pide sesión con el id de A (su firma)", await req("POST", "/v1/session", { body: await sessionBody(C, A.id) }), [401]);
// Replay of an old session body
{ const bodyOld = await sessionBody(C); await req("POST", "/v1/session", { body: bodyOld });
  rec("1-sin-sesion", "/v1/session", "replay del mismo cuerpo firmado", await req("POST", "/v1/session", { body: bodyOld }), [401]); }

/* ---------- 2. IDOR A vs B ---------- */
for (const u of [A, B]) {
  u.box = rnd(32);
  rec("2-idor", "/v1/chat/key", `registra llave ${u === A ? "A" : "B"}`, await req("POST", "/v1/chat/key", { body: { publicKey: u.box }, headers: auth(u) }), [200]);
}
const msgB = rnd(16);
rec("2-idor", "/v1/chat/send", "B envía mensaje", await req("POST", "/v1/chat/send", { body: { id: msgB, kind: "text", box: box(B.box, keys.boxKey) }, headers: auth(B) }), [200]);
const listA = await req("POST", "/v1/chat/list", { body: { after: 0 }, headers: auth(A) });
rec("2-idor", "/v1/chat/list", "A lista: no debe ver el mensaje de B", listA, (r) => r.status === 200 && !r.text.includes(msgB));
rec("2-idor", "/v1/chat/send", "A reusa el id del mensaje de B", await req("POST", "/v1/chat/send", { body: { id: msgB, kind: "text", box: box(A.box, keys.boxKey) }, headers: auth(A) }), [409]);
rec("2-idor", "/v1/chat/send", "A envía con from = llave de B", await req("POST", "/v1/chat/send", { body: { id: rnd(16), kind: "text", box: box(B.box, keys.boxKey) }, headers: auth(A) }), [400]);
// Coach uploads a PDF for B; A tries to read it
const fileB = rnd(16);
rec("2-idor", "/v1/coach-app/file-part", "coach sube PDF para B (firma válida)", await coachReq("/v1/coach-app/file-part", { client: B.id, id: fileB, idx: 0, total: 1, box: box(keys.boxKey, B.box) }), [200]);
rec("2-idor", "/v1/coach-app/send", "coach envía mensaje pdf a B", await coachReq("/v1/coach-app/send", { client: B.id, id: fileB, kind: "pdf", box: box(keys.boxKey, B.box) }), [200]);
rec("2-idor", "/v1/chat/file", "B lee su PDF", await req("POST", "/v1/chat/file", { body: { id: fileB, idx: 0 }, headers: auth(B) }), [200]);
rec("2-idor", "/v1/chat/file", "A lee el PDF de B", await req("POST", "/v1/chat/file", { body: { id: fileB, idx: 0 }, headers: auth(A) }), [404]);
rec("2-idor", "/v1/coach-app/plan-put", "coach pone plan a B", await coachReq("/v1/coach-app/plan-put", { client: B.id, id: `qa58planB_${RUN}`, kind: "diet", box: box(keys.boxKey, B.box) }), [200]);
rec("2-idor", "/v1/chat/plans", "A lista planes: no ve el de B", await req("POST", "/v1/chat/plans", { body: {}, headers: auth(A) }), (r) => r.status === 200 && !r.text.includes("qa58planB"));
for (const [route, body] of [["/v1/plans/pause", { serviceId: `qa58svc_${RUN}_b` }], ["/v1/plans/resume", { serviceId: `qa58svc_${RUN}_b` }], ["/v1/plans/delete", { serviceId: `qa58svc_${RUN}_b` }], ["/v1/plans/activate", { serviceId: `qa58svc_${RUN}_b`, startDate: "2026-12-10" }], ["/v1/plans/intake", { serviceId: `qa58svc_${RUN}_b`, box: box(A.box, keys.boxKey) }]]) {
  rec("2-idor", route, "A usa el serviceId de B", await req("POST", route, { body, headers: auth(A) }), [404, 400]);
}
rec("2-idor", "/v1/plans/events", "A marca eventos en el servicio de B", await req("POST", "/v1/plans/events", { body: { events: [{ id: rnd(12), serviceId: `qa58svc_${RUN}_b`, target: "2026-12-10:meal:1", done: true, at: now }] }, headers: auth(A) }), [400, 404, 409, 200], "ver body: no debe aplicar");
rec("2-idor", "/v1/account/devices", "A lista dispositivos: solo los suyos", await req("POST", "/v1/account/devices", { body: {}, headers: auth(A) }), (r) => r.status === 200 && !r.text.includes(B.keyHash.slice(0, 16)));
rec("2-idor", "/v1/chat/read", "A marca leído (solo afecta lo suyo)", await req("POST", "/v1/chat/read", { body: { upTo: 999999 }, headers: auth(A) }), [200]);
const unreadB = d1q(`SELECT read_at FROM chat_messages WHERE id='${fileB}'`);
rec("2-idor", "/v1/chat/read", "el PDF de B sigue sin leer tras chat/read de A", { status: 200, text: JSON.stringify(unreadB) }, (r) => r.text.includes("null"));
rec("2-idor", "/v1/session", "B con token de A en otra ruta (sub manda)", await req("POST", "/v1/chat/list", { body: {}, headers: auth(A) }), (r) => !r.text.includes(msgB));
const evB = d1q(`SELECT COUNT(*) AS n FROM plan_marks WHERE service_id='qa58svc_${RUN}_b'`);
rec("2-idor", "/v1/plans/events", "no hay marcas en el servicio de B", { status: 200, text: JSON.stringify(evB) }, (r) => r.text.includes('"n":0'));

/* ---------- 3. huge bodies ---------- */
const big = (mb) => JSON.stringify({ x: "A".repeat(mb * 1024 * 1024) });
const bigRoutes = [["/v1/session", {}], ["/v1/chat/send", auth(A)], ["/v1/plans/intake", auth(A)], ["/v1/coach-app/send", {}], ["/v1/coach-app/template-put", {}], ["/v1/webhooks/revenuecat", { Authorization: "Bearer FAKE-LOCAL-QA58-webhook" }], ["/v1/ai/report", auth(A)]];
for (const mb of [1, 10, 50]) {
  const payload = big(mb);
  for (const [route, h] of bigRoutes) {
    rec("3-cuerpo-grande", route, `${mb} MB JSON`, await req("POST", route, { raw: payload, headers: { ...h, "Content-Type": "application/json" } }), [413, 401, 400]);
  }
}
// Chunked (no Content-Length): the stream limit must stop it
for (const route of ["/v1/session", "/v1/chat/send", "/v1/coach-app/send"]) {
  let sent = 0;
  const chunk = new TextEncoder().encode("A".repeat(1024 * 1024));
  const stream = new ReadableStream({ pull(c) { if (sent >= 20) return c.close(); sent++; c.enqueue(chunk); } });
  rec("3-cuerpo-grande", route, "20 MB chunked sin Content-Length", await req("POST", route, { raw: stream, headers: { ...(route === "/v1/chat/send" ? auth(A) : {}), "Content-Type": "application/json" } }), [413, 401]);
}
rec("3-cuerpo-grande", "/health", "servidor vivo tras cuerpos grandes", await req("GET", "/health"), [200]);

/* ---------- 4. SQL injection ---------- */
const evil = ["' OR 1=1 --", "\"; DROP TABLE chat_messages; --", "1; DELETE FROM accounts", "ʼ OR ʼ1ʼ=ʼ1", "' UNION SELECT token,locale FROM push_tokens --", "\u0000'--", "😀' OR '😀'='😀", "%27%20OR%201%3D1"];
for (const e of evil) {
  rec("4-sqli", "/v1/session", `appUserId=${e}`, await req("POST", "/v1/session", { body: { ...(await sessionBody(C)), appUserId: e } }), [400]);
  rec("4-sqli", "/v1/chat/send", `id=${e}`, await req("POST", "/v1/chat/send", { body: { id: e, kind: "text", box: box(A.box, keys.boxKey) }, headers: auth(A) }), [400]);
  rec("4-sqli", "/v1/chat/send", `kind=${e}`, await req("POST", "/v1/chat/send", { body: { id: rnd(16), kind: e, box: box(A.box, keys.boxKey) }, headers: auth(A) }), [400]);
  rec("4-sqli", "/v1/chat/list", `after=${e}`, await req("POST", "/v1/chat/list", { body: { after: e, before: e }, headers: auth(A) }), (r) => r.status === 200 && !r.text.includes(msgB));
  rec("4-sqli", "/v1/chat/file", `id=${e}`, await req("POST", "/v1/chat/file", { body: { id: e, idx: 0 }, headers: auth(A) }), [400, 404]);
  rec("4-sqli", "/v1/plans/pause", `serviceId=${e}`, await req("POST", "/v1/plans/pause", { body: { serviceId: e }, headers: auth(A) }), [400, 404]);
  rec("4-sqli", "/v1/coach-app/messages", `client=${e}`, await coachReq("/v1/coach-app/messages", { client: e }), [400, 404]);
  rec("4-sqli", "/v1/coach-app/plan-delete", `client=${e}`, await coachReq("/v1/coach-app/plan-delete", { client: e, id: `qa58planB_${RUN}` }), [400, 404]);
  rec("4-sqli", "/v1/products/:code", `code=${e}`, await req("GET", "/v1/products/" + encodeURIComponent(e)), [400, 404]);
  rec("4-sqli", "/admin/api/codes/:id/revoke", `id=${e}`, await req("POST", "/admin/api/codes/" + encodeURIComponent(e) + "/revoke", { headers: { Authorization: `Bearer ${ADMIN_PASSWORD}` } }), [400, 404]);
  rec("4-sqli", "/v1/redeem-code", `code=${e}`, await req("POST", "/v1/redeem-code", { body: { code: e, deviceId: e } }), [400, 404, 429]);
}
const panelText = evil.join(" | ");
rec("4-sqli", "/panel/api/messages", "texto con inyección se guarda literal", await req("POST", "/panel/api/messages", { body: { textEs: panelText, textEn: panelText, audience: "all", days: 1, push: false }, headers: { Authorization: `Bearer ${ADMIN_PASSWORD}` } }), [200, 201, 400]);
const tables = d1q(`SELECT name FROM sqlite_master WHERE type='table' AND name IN ('chat_messages','accounts','push_tokens','coach_plans')`);
rec("4-sqli", "(D1)", "tablas intactas tras inyecciones", { status: 200, text: JSON.stringify(tables) }, (r) => (r.text.match(/name/g) ?? []).length === 4);
const accts = d1q(`SELECT COUNT(*) AS n FROM accounts WHERE id LIKE 'qa58_acct_${RUN}%'`);
rec("4-sqli", "(D1)", "cuentas de prueba siguen ahí", { status: 200, text: JSON.stringify(accts) }, (r) => r.text.includes('"n":2'));

/* ---------- 6. coach-app signatures ---------- */
const coachRoutes = ["/v1/coach-app/threads", "/v1/coach-app/messages", "/v1/coach-app/send", "/v1/coach-app/read", "/v1/coach-app/file-part", "/v1/coach-app/plan-put", "/v1/coach-app/plan-list", "/v1/coach-app/plan-delete", "/v1/coach-app/services", "/v1/coach-app/intake", "/v1/coach-app/service-status", "/v1/coach-app/template-put", "/v1/coach-app/assistant/draft", "/v1/coach-app/assistant/summary", "/v1/coach-app/assistant/classify"];
for (const r of coachRoutes) {
  const body = JSON.stringify({ client: B.id });
  rec("6-firma-coach", r, "sin firma", await req("POST", r, { raw: body, headers: { "Content-Type": "application/json" } }), [401]);
  rec("6-firma-coach", r, "firma de otra clave", await req("POST", r, { raw: body, headers: await coachHeaders(r, body, { key: otherKey }) }), [401]);
  rec("6-firma-coach", r, "firma basura", await req("POST", r, { raw: body, headers: { "X-Coach-Timestamp": String(Date.now()), "X-Coach-Signature": rnd(64) } }), [401]);
}
{
  const p = "/v1/coach-app/threads", body = "{}";
  const h = await coachHeaders(p, body);
  rec("6-firma-coach", p, "firma válida", await req("POST", p, { raw: body, headers: h }), [200]);
  rec("6-firma-coach", p, "replay exacto", await req("POST", p, { raw: body, headers: h }), [401]);
  const h2 = await coachHeaders(p, body);
  rec("6-firma-coach", "/v1/coach-app/plan-list", "firma de /threads usada en otra ruta", await req("POST", "/v1/coach-app/plan-list", { raw: body, headers: h2 }), [401]);
  const h3 = await coachHeaders("/v1/coach-app/messages", JSON.stringify({ client: A.id }));
  rec("6-firma-coach", "/v1/coach-app/messages", "cuerpo cambiado tras firmar (client A→B)", await req("POST", "/v1/coach-app/messages", { raw: JSON.stringify({ client: B.id }), headers: h3 }), [401]);
  rec("6-firma-coach", p, "timestamp 10 min atrás", await req("POST", p, { raw: body, headers: await coachHeaders(p, body, { ts: Date.now() - 600_000 }) }), [401]);
  rec("6-firma-coach", "/V1/COACH-APP/THREADS", "ruta en mayúsculas", await req("POST", "/V1/COACH-APP/THREADS", { raw: body, headers: await coachHeaders("/V1/COACH-APP/THREADS", body) }), [404, 401]);
}

/* ---------- 5. rate limits ---------- */
async function burst(n, fn) { const codes = {}; let first429 = null; for (let i = 0; i < n; i++) { const r = await fn(i); codes[r.status] = (codes[r.status] ?? 0) + 1; if (r.status === 429 && first429 === null) first429 = i + 1; } return { codes, first429 }; }
const show = (b) => ({ status: b.first429 ? 429 : 200, text: `códigos=${JSON.stringify(b.codes)} primer 429 en #${b.first429}` });
{
  const D = await newDevice(); await openSession(D);
  const b = await burst(200, async () => req("POST", "/v1/session", { body: await sessionBody(D) }));
  rec("5-rate-limit", "/v1/session", "200 sesiones del mismo teléfono (tope 30/h)", show(b), (r) => r.status === 429);
}
{
  const b = await burst(200, async () => req("POST", "/v1/session", { body: await sessionBody(await newDevice(), undefined, rnd(64)) }));
  rec("5-rate-limit", "/v1/session", "200 firmas inválidas desde la misma IP (tope 300/h)", show(b), () => true, "200 < 300: no llega al tope por IP");
}
{
  const b = await burst(200, () => req("GET", "/admin/api/codes", { headers: { Authorization: "Bearer wrong-password-guess" } }));
  rec("5-rate-limit", "/admin/api/codes", "200 contraseñas malas (tope 20/h por IP)", show(b), (r) => r.status === 429);
}
{
  const b = await burst(200, () => req("POST", "/v1/chat/send", { body: { id: rnd(16), kind: "text", box: box(B.box, keys.boxKey) }, headers: auth(B) }));
  rec("5-rate-limit", "/v1/chat/send", "200 mensajes de texto (tope 60/h)", show(b), (r) => r.status === 429);
}
{
  const b = await burst(200, () => req("POST", "/v1/chat/list", { body: {}, headers: auth(A) }));
  rec("5-rate-limit", "/v1/chat/list", "200 listados (tope 240/h)", show(b), () => true, "200 < 240");
}
{
  const b = await burst(200, () => req("POST", "/v1/coach-app/threads", { raw: "{}", headers: { "X-Coach-Timestamp": String(Date.now()), "X-Coach-Signature": rnd(64) } }));
  rec("5-rate-limit", "/v1/coach-app/threads", "200 firmas inválidas al programa del coach", show(b), () => true, "sin tope antes de verificar la firma");
}
{
  const b = await burst(200, (i) => req("POST", "/v1/session", { body: { appUserId: "x" }, headers: { "CF-Connecting-IP": `10.9.${i >> 8}.${i & 255}` } }));
  rec("5-rate-limit", "/v1/session", "200 cuerpos malos con CF-Connecting-IP rotando", show(b), () => true);
}

/* ---------- 7. CORS / errors ---------- */
const opt = await req("OPTIONS", "/v1/chat/list", { headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST" } });
rec("7-otros", "/v1/chat/list", "OPTIONS preflight desde otro origen", { ...opt, text: opt.text + " ACAO=" + (opt.headers["access-control-allow-origin"] ?? "(ninguno)") }, (r) => !r.headers["access-control-allow-origin"]);
const withOrigin = await req("POST", "/v1/chat/list", { body: {}, headers: { ...auth(A), Origin: "https://evil.example" } });
rec("7-otros", "/v1/chat/list", "POST con Origin ajeno: cabecera CORS", { ...withOrigin, text: "ACAO=" + (withOrigin.headers["access-control-allow-origin"] ?? "(ninguno)") }, (r) => !r.headers["access-control-allow-origin"]);
for (const [name, r] of [
  ["JSON roto", await req("POST", "/v1/chat/list", { raw: "{bad", headers: { ...auth(A), "Content-Type": "application/json" } })],
  ["UTF-8 inválido", await req("POST", "/v1/session", { raw: new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]) })],
  ["JSON profundo (1000 niveles)", await req("POST", "/v1/chat/list", { raw: "[".repeat(1000) + "]".repeat(1000), headers: auth(A) })],
  ["ruta inexistente", await req("GET", "/v1/../../etc/passwd")],
  ["método no permitido", await req("DELETE", "/v1/session")],
  ["%-escape roto en :code", await req("GET", "/v1/products/%E0%A4%A")],
]) rec("7-otros", "(varias)", `errores sin traza: ${name}`, r, (x) => x.status >= 400 && x.status < 500 && !/at .*\(|stack|SQLITE|D1_ERROR|\.ts:\d/.test(x.text));
const hdr = await req("GET", "/health");
rec("7-otros", "/health", "cabeceras de seguridad", { ...hdr, text: JSON.stringify({ nosniff: hdr.headers["x-content-type-options"], ref: hdr.headers["referrer-policy"], cache: hdr.headers["cache-control"] }) }, (r) => r.headers["x-content-type-options"] === "nosniff");

writeFileSync(`${SRV}/results.json`, JSON.stringify(results, null, 2));
const fails = results.filter((r) => !r.ok);
console.log(`\nTOTAL ${results.length} pruebas, ${fails.length} fuera de lo esperado`);
for (const f of fails) console.log("  FAIL", f.group, f.route, f.test, f.status, f.body);
