// COPIA con rutas relativas (original: central85/prueba.ts, ejecutada el 14-dic 10:08-10:10 contra el worker local http://127.0.0.1:8799). Clientes ficticios A/B/C.
// Nota: el original escribia sus salidas en central85/evidencia/; aqui ROOT es relativo.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { CoachClient, ServerError, ClientKeyChanged, parseCoachKeys } from '../../../cand82/coach-app/src/core';
import { planBroadcastSend, newAnnouncementId, newRun, runBroadcast, reportLine, sendWindow, broadcastMessageId, BATCH_SIZE } from '../../../cand82/coach-app/src/broadcastSend';
import { generateBoxKeys, open, seal } from '../../../cand82/src/lib/e2e';
import { decodeText, encodeText } from '../../../cand82/src/lib/chatPayload';
import { sessionMessage, appUserIdFromPublicKey } from '../../../cand82/server/src/lib/session';
import { bytesToBase64Url } from '../../../cand82/server/src/lib/base64url';

const BASE = 'http://127.0.0.1:8799';
const ROOT = process.env.QA_ROOT ?? '../../..'; // carpeta cf-noche; ejecutar con cwd = central85/entrega86b/scripts
const random = (n: number) => new Uint8Array(randomBytes(n));
const log: string[] = [];
const say = (s: string) => { console.log(s); log.push(s); };
const checks: { punto: string; ok: boolean; detalle: string }[] = [];
const check = (punto: string, ok: boolean, detalle = '') => { checks.push({ punto, ok, detalle }); say(`${ok ? 'PASA ' : 'FALLA'} ${punto}${detalle ? ' :: ' + detalle : ''}`); };
const short = (id: string) => `…${id.slice(-4)}`;

const coachKeys = parseCoachKeys(JSON.parse(readFileSync(`${ROOT}/central85/coach-keys.local.json`, 'utf8')));
const coachBoxPub = coachKeys.box.publicKey;

type Phone = { label: string; id: string; pub: string; priv: CryptoKey; box: ReturnType<typeof generateBoxKeys>; token: string; seen: string[] };
async function makePhone(label: string): Promise<Phone> {
  const pair = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer);
  const id = await appUserIdFromPublicKey(raw);
  return { label, id, pub: bytesToBase64Url(raw), priv: pair.privateKey, box: generateBoxKeys(random), token: '', seen: [] };
}
async function post(path: string, body: unknown, token?: string) {
  const res = await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  return { status: res.status, json: (await res.json().catch(() => ({}))) as any };
}
async function login(p: Phone) {
  const ts = Date.now();
  const sig = bytesToBase64Url(new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, p.priv, new TextEncoder().encode(sessionMessage(p.id, ts)))));
  const r = await post('/v1/session', { appUserId: p.id, publicKey: p.pub, timestamp: ts, signature: sig });
  if (r.status !== 200) throw new Error(`session ${p.label}: ${r.status} ${r.json.error}`);
  p.token = r.json.token;
}
async function inbox(p: Phone) {
  const r = await post('/v1/chat/list', { after: 0 }, p.token);
  if (r.status !== 200) throw new Error(`chat/list ${p.label}: ${r.status} ${JSON.stringify(r.json)}`);
  return (r.json.messages as any[]).filter((m) => m.sender === 'coach').map((m) => ({ seq: m.seq, id: m.id as string, text: decodeText(open(m.box, p.box, coachBoxPub)) }));
}
const sql = (file: string) => execFileSync(process.execPath, [`${ROOT}/cand82/server/node_modules/wrangler/bin/wrangler.js`, 'd1', 'execute', 'come-feliz', '--local', '--persist-to', `${ROOT}/central85/state`, '--file', file], { cwd: `${ROOT}/cand82/server`, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

async function main() {
  const now0 = Date.now();
  say(`Reloj real ${new Date(now0).toISOString()} | ventana de envío abierta (Santo Domingo 8:00-20:00): ${sendWindow(now0).open}`);
  // --- clientes inventados
  const A = await makePhone('Cliente Ejemplo A'), B = await makePhone('Cliente Ejemplo B'), C = await makePhone('Cliente Ejemplo C');
  const phones = [A, B, C];
  const today = new Date(now0).toISOString().slice(0, 10);
  const end = new Date(now0 + 28 * 86400000).toISOString().slice(0, 10);
  const states: Record<string, string> = { A: 'active', B: 'delivered', C: 'form_pending' };
  const seed = "DELETE FROM chat_messages; DELETE FROM chat_keys; DELETE FROM account_devices WHERE account_id LIKE 'acct-qa-%'; DELETE FROM accounts WHERE id LIKE 'acct-qa-%'; DELETE FROM plan_services WHERE id LIKE 'svc-qa-%'; DELETE FROM plan_purchases WHERE purchase_key LIKE 'qa-local:%';\n" + phones.map((p, i) => {
    const k = 'ABC'[i]!;
    const key = `qa-local:${k}:${p.id.slice(-8)}`;
    return `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES ('${key}', '${p.id}', 'plan_4', 'test', 0, ${now0}, NULL, ${now0});
INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, start_date, end_date, created_at, updated_at) VALUES ('svc-qa-${k}-${p.id.slice(-8)}', '${p.id}', '${key}', 'plan_4', 'plan', '${states[k]}', ${states[k] === 'active' ? `'${today}', '${end}'` : 'NULL, NULL'}, ${now0}, ${now0});
INSERT OR IGNORE INTO accounts (id, app_user_id, created_at) VALUES ('acct-qa-${k}', '${p.id}', ${now0});
INSERT OR IGNORE INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES ('acct-qa-${k}', '${p.id.slice(3)}', ${now0}, ${now0});`;
  }).join('\n');
  writeFileSync(`${ROOT}/central85/seed.sql`, seed);
  sql(`${ROOT}/central85/seed.sql`);
  say('Sembrados 3 clientes ficticios en D1 local (planes: A=active, B=delivered, C=form_pending).');
  for (const p of phones) { await login(p); const r = await post('/v1/chat/key', { publicKey: p.box.publicKey }, p.token); if (r.status !== 200) throw new Error('chat/key ' + r.status + JSON.stringify(r.json)); }
  say('Los 3 teléfonos de prueba abrieron sesión (/v1/session) y registraron su llave de chat (/v1/chat/key).');

  // --- la Central (mismo CoachClient y mismas reglas que main.ts)
  const book = new Map<string, string>();
  const keyBook = { known: (c: string) => book.get(c), remember: async (c: string, k: string) => void book.set(c, k) };
  const central = new CoachClient(BASE, coachKeys, random, fetch, Date.now, keyBook);

  // negativo: petición sin firma válida
  const bad = await post('/v1/coach-app/threads', {});
  check('Petición sin firma de la Central es rechazada', bad.status === 401 || bad.status === 403, `HTTP ${bad.status} ${bad.json.error}`);

  // ===== PARTE A: aviso corto «Mensajes para todos» (broadcast-create)
  const list0 = await central.broadcasts();
  const created = await central.createBroadcast({ textEs: 'QA local: aviso corto para todos los clientes de ejemplo.', textEn: 'QA local: short notice for all example clients.', audience: 'all', days: 1, push: false });
  const shortRecv: Record<string, string | null> = {};
  for (const p of phones) { const r = await post('/v1/coach/messages', { locale: 'es' }, p.token); shortRecv[p.label] = r.json.message?.text ?? null; }
  check('Aviso corto (broadcast-create, audiencia all) llega a los 3 clientes', phones.every((p) => shortRecv[p.label] === created.message.textEs), JSON.stringify(Object.values(shortRecv).map((t) => (t ? 'recibido' : null))));
  const list1 = await central.broadcasts();
  check('broadcast-list de la Central muestra el aviso (antes 0, ahora +1)', list1.messages.length === list0.messages.length + 1 && list1.messages.some((m) => m.id === created.message.id), `antes ${list0.messages.length} despues ${list1.messages.length}, status ${created.message.status}`);
  await central.deleteBroadcast(created.message.id);
  const afterDel: Record<string, string | null> = {};
  for (const p of phones) { const r = await post('/v1/coach/messages', { locale: 'es' }, p.token); afterDel[p.label] = r.json.message?.text ?? null; }
  check('Tras borrar el aviso, los clientes dejan de verlo', phones.every((p) => afterDel[p.label] === null));

  // ===== PARTE B: «Un mensaje a cada cliente» (difusión al chat, broadcastSend)
  const threads = (await central.threads()).threads;
  const services = (await central.services()).services;
  say(`Central ve ${threads.length} hilos y ${services.length} planes (servicios).`);
  const text = 'QA local: mensaje de difusión de prueba a cada cliente de ejemplo.';
  const plan = planBroadcastSend({ text, threads: threads.map((t) => ({ client: t.client, clientKey: t.clientKey, keyChanged: false })), services, now: Date.now(), chatEnabled: true });
  say(`Plan: ${plan.summary}`);
  check('Plan de difusión: 3 destinatarios, 0 omitidos, no bloqueado', plan.counts.recipients === 3 && plan.counts.skipped === 0 && plan.blocked === null, JSON.stringify(plan.counts));
  const annId = newAnnouncementId(random);
  const state = newRun(annId, plan.text, plan.recipients.map((r) => r.client), Date.now());
  const deps = (): Parameters<typeof runBroadcast>[1] => ({
    send: async (client, id) => { const t = (await central.threads()).threads.find((x) => x.client === client); if (!t) throw new Error('no thread'); await central.sendText(client, t.clientKey, state.text, id); },
    isKeyChanged: (e) => e instanceof ClientKeyChanged,
    now: Date.now, sleep: async () => {},
  });
  const done = await runBroadcast(state, deps());
  say(`Resultado Central: ${reportLine(done)} (estado ${done.status}, tanda ${BATCH_SIZE})`);
  check('Central: enviados 3, fallidos 0, pendientes 0', done.sent.length === 3 && done.failed.length === 0 && done.pending.length === 0 && done.status === 'done', reportLine(done));
  const recv: Record<string, string[]> = {};
  for (const p of phones) recv[p.label] = (await inbox(p)).map((m) => m.text);
  const recvCount = phones.filter((p) => recv[p.label]!.length === 1 && recv[p.label]![0] === text).length;
  check('Cada cliente recibe y descifra el mensaje de difusión (3/3)', recvCount === 3, `enviados ${done.sent.length} / recibidos ${recvCount}`);
  // idempotencia: repetir el mismo anuncio no duplica
  const again = await runBroadcast(newRun(annId, text, plan.recipients.map((r) => r.client), Date.now()), deps());
  const afterRepeat = await Promise.all(phones.map(async (p) => (await inbox(p)).length));
  check('Repetir el mismo anuncio (mismo id) no duplica', again.sent.length === 3 && afterRepeat.every((n) => n === 1), `reenvío ${again.sent.length} confirmaciones, mensajes por cliente ${afterRepeat.join(',')}`);
  check('Id fijo por (anuncio, cliente)', (await inbox(A))[0]!.id === broadcastMessageId(annId, A.id));

  // ===== PARTE C: un mensaje a UN cliente (B)
  const one = 'QA local: mensaje solo para Cliente Ejemplo B.';
  const tB = (await central.threads()).threads.find((t) => t.client === B.id)!;
  const sent = await central.sendText(B.id, tB.clientKey, one);
  const after: Record<string, string[]> = {};
  for (const p of phones) after[p.label] = (await inbox(p)).map((m) => m.text);
  check('El cliente B recibe el mensaje individual', after[B.label]!.includes(one) && after[B.label]!.length === 2, `seq ${sent.seq}, notified=${sent.notified}`);
  check('A y C NO reciben el mensaje individual', !after[A.label]!.includes(one) && !after[C.label]!.includes(one) && after[A.label]!.length === 1 && after[C.label]!.length === 1);

  // ===== Extra: seguridad de clave de cliente cambiada se omite
  const keyBook2 = new Map(book); keyBook2.set(C.id, generateBoxKeys(random).publicKey);
  const plan2 = planBroadcastSend({ text: 'x', threads: threads.map((t) => ({ client: t.client, clientKey: t.clientKey, keyChanged: keyBook2.get(t.client) !== t.clientKey })), services, now: Date.now(), chatEnabled: true });
  check('Extra: cliente con llave cambiada se omite del plan', plan2.counts.keyChanged === 1 && plan2.counts.recipients === 2, plan2.summary);

  const out = { generado: new Date().toISOString(), servidor: 'wrangler dev --local (127.0.0.1:8799), D1 local', clientes: phones.map((p) => ({ etiqueta: p.label, id: short(p.id), estadoPlan: states[p.label.slice(-1)] })), resumen: { difusion: { enviados: done.sent.length, recibidos: recvCount, fallidos: done.failed.length }, individual: { destinatario: 'Cliente Ejemplo B', recibidoPorB: after[B.label]!.length === 2, recibidoPorA: after[A.label]!.length - 1, recibidoPorC: after[C.label]!.length - 1 }, avisoCorto: { creado: created.message.id.length > 0, recibidos: Object.values(shortRecv).filter(Boolean).length, trasBorrar: Object.values(afterDel).filter(Boolean).length } }, bandejas: after, checks };
  writeFileSync(`${ROOT}/central85/evidencia/03-difusion-y-envio.json`, JSON.stringify(out, null, 2));
  writeFileSync(`${ROOT}/central85/evidencia/03-difusion-y-envio.log.txt`, log.join('\n') + '\n');
  if (checks.some((c) => !c.ok)) process.exitCode = 1;
}
main().catch((e) => { console.error('ERROR', e instanceof ServerError ? `${e.status} ${e.code} ${e.message}` : e); process.exit(2); });
