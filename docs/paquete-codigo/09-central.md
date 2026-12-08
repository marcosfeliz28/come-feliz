# Come Feliz — paquete 09-central: Central del coach (Electron)

Candidato: `wt/cand18` (65185ba7). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- coach-app/build.mjs
- coach-app/package.json
- coach-app/scripts/flip-fuses.mjs
- coach-app/src/assistant.ts
- coach-app/src/assistantMain.ts
- coach-app/src/clientCare.ts
- coach-app/src/core.ts
- coach-app/src/main.ts
- coach-app/src/preload.ts
- coach-app/src/renderer/app.ts
- coach-app/src/renderer/assistantUi.ts
- coach-app/src/renderer/index.html
- coach-app/src/renderer/style.css
- coach-app/src/todoPlans.ts
- coach-app/tsconfig.json

---

### FILE: coach-app/build.mjs (commit 79b9506b)
```js
 1| // Builds Central de Marcos into dist/ (docs/CENTRAL_COACH.md): main and preload for Node/Electron, the window for the browser.
 2| import { build } from 'esbuild';
 3| import { copyFileSync, mkdirSync } from 'node:fs';
 4| 
 5| const common = { bundle: true, sourcemap: false, minify: false, logLevel: 'warning' };
 6| await build({ ...common, entryPoints: ['src/main.ts'], outfile: 'dist/main.js', platform: 'node', format: 'cjs', external: ['electron'], target: 'node20' });
 7| await build({ ...common, entryPoints: ['src/preload.ts'], outfile: 'dist/preload.js', platform: 'node', format: 'cjs', external: ['electron'], target: 'node20' });
 8| await build({ ...common, entryPoints: ['src/renderer/app.ts'], outfile: 'dist/renderer/app.js', platform: 'browser', format: 'iife', target: 'chrome120' });
 9| mkdirSync('dist/renderer', { recursive: true });
10| copyFileSync('src/renderer/index.html', 'dist/renderer/index.html');
11| copyFileSync('src/renderer/style.css', 'dist/renderer/style.css');
12| // The plan's PDF (audit point 53): the brand typefaces and logo, embedded by the main process when it prints.
13| mkdirSync('dist/brand', { recursive: true });
14| copyFileSync('../assets/fonts/DMSerifDisplay-Regular.ttf', 'dist/brand/DMSerifDisplay-Regular.ttf');
15| copyFileSync('../assets/fonts/IBMPlexSans-Variable.ttf', 'dist/brand/IBMPlexSans-Variable.ttf');
16| copyFileSync('../assets/brand-c/favicon-192.png', 'dist/brand/logo.png');
17| console.log('Central de Marcos: dist/ listo');
```

### FILE: coach-app/package.json (commit b4fb206e)
```json
 1| {
 2|   "name": "central-de-marcos",
 3|   "productName": "Central de Marcos",
 4|   "version": "0.1.0",
 5|   "private": true,
 6|   "description": "Programa de la PC del coach de Come Feliz: chat cifrado con los clientes (docs/CENTRAL_COACH.md).",
 7|   "main": "dist/main.js",
 8|   "scripts": {
 9|     "build": "node build.mjs",
10|     "start": "npm run build && electron .",
11|     "typecheck": "tsc --noEmit",
12|     "package:win": "npm run build && electron-packager . \"Central de Marcos\" --platform=win32 --arch=x64 --out=out --overwrite --asar --ignore=^/src --ignore=^/out --ignore=^/scripts --ignore=build.mjs --ignore=tsconfig.json --ignore=^/node_modules",
13|     "fuses:win": "node scripts/flip-fuses.mjs \"out/Central de Marcos-win32-x64\"",
14|     "package:win:secure": "npm run package:win && npm run fuses:win"
15|   },
16|   "dependencies": {
17|     "@noble/ciphers": "^1.3.0",
18|     "@noble/curves": "^1.9.7",
19|     "@noble/hashes": "^1.8.0"
20|   },
21|   "devDependencies": {
22|     "@electron/packager": "^20.3.1",
23|     "@types/node": "^22.20.5",
24|     "electron": "^45.5.0",
25|     "esbuild": "^0.25.0",
26|     "typescript": "^5.9.0"
27|   }
28| }
```

### FILE: coach-app/scripts/flip-fuses.mjs (commit b4fb206e)
```js
 1| // Flips the Electron fuses of the packaged Central de Marcos (security audit of 7 December 2026, point 66).
 2| //
 3| //   npm run package:win:secure      (package, then this script)
 4| //   node scripts/flip-fuses.mjs "out/Central de Marcos-win32-x64" [--asar-integrity]
 5| //
 6| // Needs the dependency `@electron/fuses`, which is NOT installed by this repository yet:
 7| //   cd coach-app && npm install --save-dev @electron/fuses
 8| // Without it the script stops with that instruction and changes nothing (the plain `npm run package:win` still works).
 9| import { readFileSync } from 'node:fs';
10| import { join } from 'node:path';
11| import { fileURLToPath } from 'node:url';
12| 
13| const here = fileURLToPath(new URL('.', import.meta.url));
14| const config = JSON.parse(readFileSync(join(here, 'fuses.config.json'), 'utf8'));
15| 
16| const args = process.argv.slice(2);
17| const wantIntegrity = args.includes('--asar-integrity');
18| const folder = args.find((a) => !a.startsWith('--')) ?? 'out/Central de Marcos-win32-x64';
19| const exe = join(folder, 'Central de Marcos.exe');
20| 
21| let fuses;
22| try {
23|   fuses = await import('@electron/fuses');
24| } catch {
25|   console.error('Falta la dependencia @electron/fuses. Instálala una vez: cd coach-app && npm install --save-dev @electron/fuses');
26|   process.exit(1);
27| }
28| const { flipFuses, getCurrentFuseWireConfig, FuseVersion, FuseV1Options } = fuses;
29| 
30| const names = {
31|   runAsNode: FuseV1Options.RunAsNode,
32|   enableCookieEncryption: FuseV1Options.EnableCookieEncryption,
33|   enableNodeOptionsEnvironmentVariable: FuseV1Options.EnableNodeOptionsEnvironmentVariable,
34|   enableNodeCliInspectArguments: FuseV1Options.EnableNodeCliInspectArguments,
35|   enableEmbeddedAsarIntegrityValidation: FuseV1Options.EnableEmbeddedAsarIntegrityValidation,
36|   onlyLoadAppFromAsar: FuseV1Options.OnlyLoadAppFromAsar,
37|   loadBrowserProcessSpecificV8Snapshot: FuseV1Options.LoadBrowserProcessSpecificV8Snapshot,
38|   grantFileProtocolExtraPrivileges: FuseV1Options.GrantFileProtocolExtraPrivileges,
39| };
40| 
41| const wire = { version: FuseVersion.V1, strictlyRequireAllFuses: config.strictlyRequireAllFuses };
42| for (const [key, value] of Object.entries(config.fuses)) {
43|   if (!(key in names)) throw new Error(`Fuse desconocido en fuses.config.json: ${key}`);
44|   wire[names[key]] = key === 'enableEmbeddedAsarIntegrityValidation' ? wantIntegrity : value;
45| }
46| 
47| await flipFuses(exe, wire);
48| const now = await getCurrentFuseWireConfig(exe);
49| console.log(`Fuses de ${exe}:`, now);
```

### FILE: coach-app/src/assistant.ts (commit d0a078fd)
```ts
  1| /*
  2|  * Central de Marcos: Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md). Pure functions shared by the main process
  3|  * and the tests. The chat is end-to-end encrypted, so only this program has the text: it sends the pieces Claude
  4|  * needs to the server (signed request), which stores nothing. Nothing here sends a message by itself except the
  5|  * optional «respuestas automáticas básicas», off by default.
  6|  */
  7| import { checkInDisplayText, parseCheckIn } from '../../src/lib/checkin';
  8| import type { OpenedMessage, CoachService } from './core';
  9| import { needsAttention, QUIET_DAYS, type CareThread } from './clientCare';
 10| 
 11| const DAY_MS = 86_400_000;
 12| const days = (from: number, now: number) => Math.max(0, Math.floor((now - from) / DAY_MS));
 13| 
 14| export const ASSISTANT_LIMITS = { contextMessages: 20, draftMessages: 12, messageChars: 2000, faqChars: 6000, autoPerClientHours: 6, autoPerDay: 20, planEndingDays: 3 } as const;
 15| 
 16| export type AssistantSettings = {
 17|   /** «Respuestas automáticas básicas»: OFF unless Marcos turns it on. */
 18|   auto: boolean;
 19|   /** Marcos's own answers to the basic questions: the only facts the assistant may use to answer. */
 20|   faq: string;
 21|   /** Per client: the last message (seq) already looked at, so each one is judged once. */
 22|   done: Record<string, number>;
 23|   /** Per client: last message (seq) the LOCAL red-line wall already looked at (works with the switch off). */
 24|   seen: Record<string, number>;
 25|   /** When the last auto-replies went out (ms), for the limits. */
 26|   sent: { client: string; at: number }[];
 27|   /** Messages the assistant left for Marcos (never auto-answered), newest last. */
 28|   flags: Flag[];
 29|   /** Crises whose fixed safe message has NOT reached the client yet (the urgent alert is already saved). Retried every round until sent or Marcos answers. */
 30|   crisisUnsent: { client: string; seq: number; at: number }[];
 31|   /** Clients Marcos excluded with «No usar el asistente con este cliente»: their text NEVER goes to the server assistant. */
 32|   excluded: string[];
 33| };
 34| 
 35| export type Flag = { client: string; seq: number; at: number; category: string; urgent: boolean };
 36| 
 37| export const DEFAULT_ASSISTANT: AssistantSettings = { auto: false, faq: '', done: {}, seen: {}, sent: [], flags: [], crisisUnsent: [], excluded: [] };
 38| 
 39| export function cleanAssistant(raw: unknown): AssistantSettings {
 40|   const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<AssistantSettings>;
 41|   return {
 42|     auto: r.auto === true,
 43|     faq: typeof r.faq === 'string' ? r.faq.slice(0, ASSISTANT_LIMITS.faqChars) : '',
 44|     seen: typeof r.seen === 'object' && r.seen !== null ? r.seen : {},
 45|     done: typeof r.done === 'object' && r.done !== null ? r.done : {},
 46|     sent: Array.isArray(r.sent) ? r.sent.slice(-200) : [],
 47|     flags: Array.isArray(r.flags) ? r.flags.slice(-100) : [],
 48|     crisisUnsent: Array.isArray(r.crisisUnsent) ? r.crisisUnsent.slice(-50) : [],
 49|     excluded: Array.isArray(r.excluded) ? [...new Set(r.excluded.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 128))].slice(0, 5000) : [],
 50|   };
 51| }
 52| 
 53| /** Allowed unless Marcos excluded this client. */
 54| export const assistantExcluded = (s: Pick<AssistantSettings, 'excluded'>, client: string): boolean => s.excluded.includes(client);
 55| 
 56| export type ChatLine = { from: 'client' | 'coach'; text: string; days?: number };
 57| 
 58| /** The last messages as plain text for Claude: text only (check-ins as their readable part), voice notes as a marker. */
 59| export function toLines(messages: readonly OpenedMessage[], now: number, max: number = ASSISTANT_LIMITS.contextMessages): ChatLine[] {
 60|   const out: ChatLine[] = [];
 61|   for (const m of messages.slice(-max)) {
 62|     if (!m.ok) continue;
 63|     const from = m.sender;
 64|     const text = m.text !== undefined ? checkInDisplayText(m.text).trim() : m.audio ? '[nota de voz, sin transcribir]' : '';
 65|     if (text) out.push({ from, text: text.slice(0, ASSISTANT_LIMITS.messageChars), days: days(m.createdAt, now) });
 66|   }
 67|   return out;
 68| }
 69| 
 70| /** «Plan de 4 semanas · Activo · termina en 3 días» for the client's purchases, or ''. */
 71| export function planStatus(services: readonly CoachService[], client: string, now: number): string {
 72|   const mine = services.filter((s) => s.client === client && s.state !== 'not_viable');
 73|   return mine
 74|     .map((s) => {
 75|       const left = daysLeft(s, now);
 76|       const weeks = s.weeks ? `${s.weeks} semanas` : 'plan personalizado';
 77|       const end = left === null ? '' : left < 0 ? ' · ya terminó' : left === 0 ? ' · termina hoy' : ` · termina en ${left} d`;
 78|       return `${weeks} (${s.state})${end}`;
 79|     })
 80|     .join('; ');
 81| }
 82| 
 83| /** Days until a started plan ends (negative: it already ended); null without start date or length. Pauses count. */
 84| export function daysLeft(s: Pick<CoachService, 'startDate' | 'weeks' | 'state' | 'endDate'>, now: number): number | null {
 85|   if (!s.startDate || !s.weeks || (s.state !== 'active' && s.state !== 'delivered')) return null;
 86|   // The server's last day includes the days the plan was paused; without it (older server), day 1 + its weeks.
 87|   const end = s.endDate ? Date.parse(`${s.endDate}T00:00:00Z`) + DAY_MS : Date.parse(`${s.startDate}T00:00:00Z`) + s.weeks * 7 * DAY_MS;
 88|   if (!Number.isFinite(end)) return null;
 89|   return Math.ceil((end - now) / DAY_MS);
 90| }
 91| 
 92| export function followUpFacts(messages: readonly OpenedMessage[], thread: CareThread, plan: string, now: number) {
 93|   const last = (who: 'client' | 'coach') => [...messages].reverse().find((m) => m.sender === who);
 94|   const c = last('client');
 95|   const k = last('coach');
 96|   return { daysSinceClient: c ? days(c.createdAt, now) : null, daysSinceCoach: k ? days(k.createdAt, now) : null, unread: thread.unread, plan };
 97| }
 98| 
 99| export type TodayReason = 'crisis' | 'flagged' | 'waiting' | 'plan_ending' | 'quiet';
100| export type TodayItem = { client: string; reason: TodayReason; days: number; detail: string };
101| const ORDER: Record<TodayReason, number> = { crisis: 0, flagged: 1, waiting: 2, plan_ending: 3, quiet: 4 };
102| 
103| /**
104|  * «Clientes para hoy»: who needs Marcos, most urgent first. All computed here from data already on this PC (nothing
105|  * leaves it): urgent flags the assistant left, unread messages, plans ending in 3 days or less, and quiet clients.
106|  */
107| export function todayList(threads: readonly CareThread[], tags: Record<string, readonly string[]>, services: readonly CoachService[], flags: readonly Flag[], now: number): TodayItem[] {
108|   const items = new Map<string, TodayItem>();
109|   const put = (it: TodayItem) => {
110|     const old = items.get(it.client);
111|     if (!old || ORDER[it.reason] < ORDER[old.reason]) items.set(it.client, it);
112|   };
113|   const open = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
114|   for (const f of flags) if (open.has(f.client)) put({ client: f.client, reason: f.urgent ? 'crisis' : 'flagged', days: days(f.at, now), detail: f.urgent ? 'Posible crisis: respóndele tú ya' : 'El asistente no lo respondió: es para ti' });
115|   for (const a of needsAttention(threads, tags, now)) put({ client: a.client, reason: a.reason, days: a.days, detail: a.reason === 'waiting' ? 'Te escribió y no has respondido' : `Sin noticias hace ${a.days} días (desde ${QUIET_DAYS})` });
116|   for (const s of services) {
117|     const left = daysLeft(s, now);
118|     if (left !== null && left <= ASSISTANT_LIMITS.planEndingDays && left >= -7) put({ client: s.client, reason: 'plan_ending', days: Math.max(0, left), detail: left < 0 ? 'Su plan ya terminó' : left === 0 ? 'Su plan termina hoy' : `Su plan termina en ${left} d` });
119|   }
120|   return [...items.values()].sort((a, b) => ORDER[a.reason] - ORDER[b.reason] || b.days - a.days);
121| }
122| 
123| /**
124|  * What the assistant may judge for one client now: the client's messages after Marcos's last one, if the last message
125|  * of the chat is the client's, readable, plain text (not a weekly check-in, not a voice note) and not looked at yet.
126|  */
127| export function pendingForAuto(messages: readonly OpenedMessage[], done: number, now: number): { seq: number; lines: ChatLine[] } | null {
128|   const last = messages[messages.length - 1];
129|   if (!last || last.sender !== 'client' || last.seq <= done) return null;
130|   let start = messages.length;
131|   while (start > 0 && messages[start - 1]!.sender === 'client') start--;
132|   const run = messages.slice(start);
133|   if (run.some((m) => !m.ok || m.text === undefined || parseCheckIn(m.text))) return null;
134|   const context = messages.slice(Math.max(0, start - 3), start);
135|   return { seq: last.seq, lines: toLines([...context, ...run.slice(-5)], now) };
136| }
137| 
138| /** At most one automatic reply per client every few hours and a daily cap: a loop or a flood can never happen. */
139| export function autoAllowed(s: AssistantSettings, client: string, now: number): boolean {
140|   const recent = s.sent.filter((x) => now - x.at < DAY_MS);
141|   if (recent.length >= ASSISTANT_LIMITS.autoPerDay) return false;
142|   return !recent.some((x) => x.client === client && now - x.at < ASSISTANT_LIMITS.autoPerClientHours * 3_600_000);
143| }
144| 
145| export type Decision =
146|   | { decision: 'auto'; category: string; reply: string }
147|   | { decision: 'marcos'; category: string; reason: string }
148|   | { decision: 'crisis'; category: string; reply: string; reason: string };
149| 
150| /** Defensive: anything the server says that is not exactly an `auto` with a labeled reply is treated as «for Marcos». */
151| export function readDecision(raw: unknown): Decision {
152|   const d = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
153|   const category = typeof d.category === 'string' ? d.category : 'for_marcos';
154|   if (d.decision === 'crisis' && typeof d.reply === 'string') return { decision: 'crisis', category: 'crisis', reply: d.reply, reason: String(d.reason ?? '') };
155|   if (d.decision === 'auto' && typeof d.reply === 'string' && d.reply.startsWith('🤖 Asistente de Marcos:') && d.reply.length <= 1500) return { decision: 'auto', category, reply: d.reply };
156|   return { decision: 'marcos', category, reason: typeof d.reason === 'string' ? d.reason : 'unknown' };
157| }
```

### FILE: coach-app/src/assistantMain.ts (commit 62cc4cbf)
```ts
  1| /*
  2|  * Central de Marcos, main process side of Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md): the IPC channels the
  3|  * window uses («Sugerir respuesta», «Resumen del cliente», «Clientes para hoy», the switch of the automatic basic
  4|  * answers) and the round that, only if Marcos turned it on, answers FAQ-type questions. Kept out of main.ts so it
  5|  * stays easy to merge.
  6|  */
  7| import { assistantExcluded, autoAllowed, ASSISTANT_LIMITS, cleanAssistant, followUpFacts, pendingForAuto, planStatus, readDecision, todayList, toLines, type AssistantSettings, type Flag } from './assistant';
  8| import { type CoachClient, type CoachService, type OpenedMessage, ServerError } from './core';
  9| import { CRISIS_MESSAGE, labelAuto, redLine } from '../../server/src/lib/redLines';
 10| import type { CareThread } from './clientCare';
 11| 
 12| const BASE = '/v1/coach-app/assistant';
 13| const MAX_PER_ROUND = 3;
 14| 
 15| export type AssistantHost = {
 16|   client(): CoachClient | null;
 17|   assistant(): AssistantSettings;
 18|   setAssistant(next: AssistantSettings): Promise<void>;
 19|   names(): Record<string, string>;
 20|   notes(): Record<string, string>;
 21|   tags(): Record<string, string[]>;
 22|   notify(body: string): void;
 23|   now(): number;
 24| };
 25| 
 26| /**
 27|  * The newest messages of a client (up to ~60): ONE request for the most recent window (`latest`), never paging
 28|  * from the start of the thread (audit G03: with 20 pages of history a crisis word in the last message was missed).
 29|  */
 30| export async function latestMessages(client: CoachClient, id: string): Promise<{ messages: OpenedMessage[]; clientKey: string; keyChanged: boolean }> {
 31|   const res = await client.messages(id, 0, { latest: true });
 32|   return { messages: res.messages.slice(-60), clientKey: res.clientKey, keyChanged: res.keyChange !== undefined };
 33| }
 34| 
 35| /** Said in Marcos's words: the assistant has its own switches on the server. */
 36| export function assistantError(e: unknown): Error {
 37|   if (e instanceof ServerError) {
 38|     if (e.code === 'not_enabled') return new Error('El asistente todavía está apagado en el servidor.');
 39|     if (e.code === 'not_configured') return new Error('Al servidor le falta la llave de Claude. Avísale a quien lo administra.');
 40|     return new Error(e.message);
 41|   }
 42|   return e instanceof Error ? e : new Error('Algo salió mal con el asistente.');
 43| }
 44| 
 45| async function servicesOrEmpty(client: CoachClient): Promise<CoachService[]> {
 46|   try {
 47|     return (await client.services()).services;
 48|   } catch {
 49|     return [];
 50|   }
 51| }
 52| 
 53| export function assistantApi(h: AssistantHost) {
 54|   const need = (): CoachClient => {
 55|     const c = h.client();
 56|     if (!c) throw new Error('Primero crea o recupera la llave del programa.');
 57|     return c;
 58|   };
 59|   /** Checked BEFORE reading or sending anything: an excluded client's text never reaches the server assistant. */
 60|   const allowed = (id: string): void => {
 61|     if (assistantExcluded(h.assistant(), id)) throw new Error('Marcos excluyó a este cliente del asistente: no se envía nada de su chat.');
 62|   };
 63|   const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
 64|     try {
 65|       return await fn();
 66|     } catch (e) {
 67|       throw assistantError(e);
 68|     }
 69|   };
 70| 
 71|   return {
 72|     settings: async () => {
 73|       const s = h.assistant();
 74|       return { auto: s.auto, faq: s.faq, flags: s.flags };
 75|     },
 76| 
 77|     setAuto: async (on: boolean) => {
 78|       await h.setAssistant({ ...h.assistant(), auto: on === true });
 79|       return { auto: on === true };
 80|     },
 81| 
 82|     /** «No usar el asistente con este cliente»: per client, default allowed. */
 83|     setExcluded: async (id: string, excluded: boolean) => {
 84|       const cur = h.assistant();
 85|       const rest = cur.excluded.filter((x) => x !== id);
 86|       await h.setAssistant(cleanAssistant({ ...cur, excluded: excluded ? [...rest, id] : rest }));
 87|       return { excluded: excluded === true };
 88|     },
 89| 
 90|     isExcluded: async (id: string) => ({ excluded: assistantExcluded(h.assistant(), id) }),
 91| 
 92|     setFaq: async (faq: string) => {
 93|       const next = cleanAssistant({ ...h.assistant(), faq });
 94|       await h.setAssistant(next);
 95|       return { faq: next.faq };
 96|     },
 97| 
 98|     /** «Sugerir respuesta»: a draft for Marcos to edit. Nothing is sent. */
 99|     draft: (id: string, hint: string, includeNotes = false) =>
100|       wrap(async () => {
101|         allowed(id);
102|         const now = h.now();
103|         const { messages } = await latestMessages(need(), id);
104|         const res = await need().request<{ draft: string; warnings: string[] }>(`${BASE}/draft`, {
105|           name: h.names()[id] ?? '',
106|           messages: toLines(messages, now, ASSISTANT_LIMITS.draftMessages),
107|           // Private notes leave this PC only when Marcos ticks «Incluir mis notas privadas» for THIS request.
108|           ...(includeNotes ? { includeNotes: true, note: h.notes()[id] ?? '' } : {}),
109|           faq: h.assistant().faq,
110|           hint,
111|         });
112|         return { draft: res.draft, warnings: res.warnings };
113|       }),
114| 
115|     /** «Resumen del cliente»: where this client stands and 1 to 3 next steps. */
116|     summary: (id: string, includeNotes = false) =>
117|       wrap(async () => {
118|         allowed(id);
119|         const now = h.now();
120|         const c = need();
121|         const [{ messages }, { threads }, services] = await Promise.all([latestMessages(c, id), c.threads(), servicesOrEmpty(c)]);
122|         const thread = threads.find((t) => t.client === id);
123|         const facts = followUpFacts(messages, { client: id, lastAt: thread?.lastAt ?? null, unread: thread?.unread ?? 0 }, planStatus(services, id, now), now);
124|         return c.request<{ summary: string; actions: string[] }>(`${BASE}/summary`, {
125|           name: h.names()[id] ?? '',
126|           messages: toLines(messages, now, ASSISTANT_LIMITS.contextMessages),
127|           ...(includeNotes ? { includeNotes: true, note: h.notes()[id] ?? '', tags: h.tags()[id] ?? [] } : {}),
128|           faq: h.assistant().faq,
129|           facts,
130|         });
131|       }),
132| 
133|     /** «Clientes para hoy»: computed on this PC, nothing is sent to Claude. */
134|     today: async () => {
135|       const c = need();
136|       const [{ threads }, services] = await Promise.all([c.threads(), servicesOrEmpty(c)]);
137|       const names = h.names();
138|       return todayList(threads as CareThread[], h.tags(), services, h.assistant().flags, h.now()).map((i) => ({ ...i, name: names[i.client] ?? null }));
139|     },
140|   };
141| }
142| 
143| const CRISIS_NOTICE = 'Urgente: un cliente puede estar en crisis. Respóndele tú ahora.';
144| 
145| /**
146|  * Crisis, in this order: (1) save the urgent alert and the pending acknowledgement ON THIS PC and show it (it is in
147|  * «Clientes para hoy» and notified), whatever the network does; (2) only then try to send the fixed safe text. If the
148|  * sending fails the alert stays urgent and the acknowledgement stays pending: the next round retries it. A crisis is
149|  * never turned into a non-urgent «AI error».
150|  */
151| async function raiseCrisis(h: AssistantHost, client: CoachClient, s0: AssistantSettings, id: string, seq: number, clientKey: string, now: number): Promise<AssistantSettings> {
152|   let s: AssistantSettings = {
153|     ...s0,
154|     done: { ...s0.done, [id]: seq },
155|     flags: [...s0.flags.filter((f) => !(f.client === id && f.urgent)), { client: id, seq, at: now, category: 'crisis', urgent: true }],
156|     crisisUnsent: [...s0.crisisUnsent.filter((x) => x.client !== id), { client: id, seq, at: now }],
157|   };
158|   await h.setAssistant(cleanAssistant(s));
159|   h.notify(CRISIS_NOTICE);
160|   try {
161|     await client.sendText(id, clientKey, labelAuto(CRISIS_MESSAGE));
162|     s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== id) };
163|   } catch {
164|     // Stays pending and urgent; retried next round.
165|   }
166|   return s;
167| }
168| 
169| /** Retries the fixed acknowledgement of crises that could not be delivered, until it goes out or Marcos answers (nothing unread). */
170| async function retryCrisisAcks(client: CoachClient, s0: AssistantSettings, unread: ReadonlySet<string>): Promise<AssistantSettings> {
171|   let s = s0;
172|   for (const p of s0.crisisUnsent) {
173|     if (!unread.has(p.client)) {
174|       s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== p.client) };
175|       continue;
176|     }
177|     try {
178|       const { clientKey } = await latestMessages(client, p.client);
179|       await client.sendText(p.client, clientKey, labelAuto(CRISIS_MESSAGE));
180|       s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== p.client) };
181|     } catch {
182|       // Still pending.
183|     }
184|   }
185|   return s;
186| }
187| 
188| /**
189|  * One round of the automatic basic answers. Does nothing unless Marcos turned them on. Every message is judged once;
190|  * only an `auto` decision with a labeled reply is sent; crisis (found here with the local words BEFORE asking the
191|  * server, or by the server) saves the urgent alert first and then sends the fixed safe message; everything else (and
192|  * every error) is left for Marcos.
193|  */
194| export async function autoRound(h: AssistantHost, threads: readonly (CareThread & { lastSeq: number | null })[]): Promise<void> {
195|   const client = h.client();
196|   let s = h.assistant();
197|   if (!client) return;
198|   const now = h.now();
199|   if (!s.auto) return localWall(h, client, s, threads, now);
200|   // Excluded clients: only the local words on this PC (flag, never a call to the server assistant, never an auto-reply).
201|   if (s.excluded.length) {
202|     await localWall(h, client, s, threads, now, (id) => assistantExcluded(s, id));
203|     s = h.assistant();
204|   }
205|   const unread = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
206|   // Flags of clients Marcos already answered are history.
207|   s = { ...s, flags: s.flags.filter((f) => unread.has(f.client)), sent: s.sent.filter((x) => now - x.at < 86_400_000) };
208|   let changed = false;
209|   if (s.crisisUnsent.length) {
210|     s = await retryCrisisAcks(client, s, unread);
211|     changed = true;
212|   }
213|   let judged = 0;
214|   for (const t of threads) {
215|     if (judged >= MAX_PER_ROUND) break;
216|     if (assistantExcluded(s, t.client)) continue;
217|     if (t.unread <= 0 || (s.done[t.client] ?? 0) >= (t.lastSeq ?? 0)) continue;
218|     let seq = 0;
219|     let crisisNow = false;
220|     try {
221|       const { messages, clientKey, keyChanged } = await latestMessages(client, t.client);
222|       // The client's chat key changed (audit B1): its new messages cannot be opened yet. Left untouched (not marked
223|       // done) so they are judged, crisis words included, once Marcos checks and accepts the key; the window warns him.
224|       if (keyChanged) continue;
225|       seq = messages[messages.length - 1]?.seq ?? 0;
226|       const pending = pendingForAuto(messages, s.done[t.client] ?? 0, now);
227|       if (!pending) {
228|         s = { ...s, done: { ...s.done, [t.client]: seq } };
229|         changed = true;
230|         continue;
231|       }
232|       judged++;
233|       // Local words first: a crisis never depends on the server answering.
234|       if (redLine(pending.lines.filter((l) => l.from === 'client').map((l) => l.text).join('\n')) === 'crisis') {
235|         crisisNow = true;
236|         s = await raiseCrisis(h, client, s, t.client, pending.seq, clientKey, now);
237|         changed = true;
238|         continue;
239|       }
240|       const raw = await client.request<unknown>(`${BASE}/classify`, { name: h.names()[t.client] ?? '', messages: pending.lines.slice(-6), faq: s.faq });
241|       const d = readDecision(raw);
242|       const flag = (urgent: boolean, category: string): Flag => ({ client: t.client, seq: pending.seq, at: now, category, urgent });
243|       if (d.decision === 'crisis') {
244|         crisisNow = true;
245|         s = await raiseCrisis(h, client, s, t.client, pending.seq, clientKey, now);
246|         changed = true;
247|         continue;
248|       }
249|       if (d.decision === 'auto' && autoAllowed(s, t.client, now)) {
250|         await client.sendText(t.client, clientKey, d.reply);
251|         s = { ...s, sent: [...s.sent, { client: t.client, at: now }] };
252|       } else {
253|         s = { ...s, flags: [...s.flags, flag(false, d.decision === 'marcos' ? d.category : 'rate_limited')] };
254|         h.notify('Hay un mensaje que el asistente dejó para ti.');
255|       }
256|       s = { ...s, done: { ...s.done, [t.client]: pending.seq } };
257|       changed = true;
258|     } catch (e) {
259|       // Fail-safe: whatever went wrong, this message is for Marcos and is not tried again.
260|       if (seq) {
261|         s = { ...s, done: { ...s.done, [t.client]: seq }, flags: [...s.flags, { client: t.client, seq, at: now, category: crisisNow ? 'crisis' : e instanceof ServerError && e.code === 'ai_busy' ? 'ai_busy' : 'ai_error', urgent: crisisNow }] };
262|         if (crisisNow) h.notify(CRISIS_NOTICE);
263|         changed = true;
264|       }
265|     }
266|   }
267|   if (changed || s.flags.length !== h.assistant().flags.length) await h.setAssistant(cleanAssistant(s));
268| }
269| 
270| /**
271|  * The switch is OFF: only the local red-line words are checked, on this PC (no Claude, no network besides reading the
272|  * chat). Crisis: urgent flag and notification. Health or diet: a normal flag. NOTHING is ever sent to the client.
273|  */
274| async function localWall(h: AssistantHost, client: CoachClient, s0: AssistantSettings, threads: readonly (CareThread & { lastSeq: number | null })[], now: number, only: (id: string) => boolean = () => true): Promise<void> {
275|   let s = s0;
276|   const unread = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
277|   s = { ...s, flags: s.flags.filter((f) => unread.has(f.client)) };
278|   for (const t of threads) {
279|     if (!only(t.client) || t.unread <= 0 || (s.seen[t.client] ?? 0) >= (t.lastSeq ?? 0)) continue;
280|     try {
281|       const { messages, keyChanged } = await latestMessages(client, t.client);
282|       // As in autoRound: not marked seen while the key is changed, so the local words read them after it is accepted.
283|       if (keyChanged) continue;
284|       const seq = messages[messages.length - 1]?.seq ?? 0;
285|       const fresh = messages.filter((m) => m.sender === 'client' && m.seq > (s.seen[t.client] ?? 0) && m.ok && m.text !== undefined);
286|       const wall = redLine(fresh.map((m) => m.text).join('\n'));
287|       s = { ...s, seen: { ...s.seen, [t.client]: seq } };
288|       if (wall) {
289|         s = { ...s, flags: [...s.flags, { client: t.client, seq, at: now, category: wall === 'crisis' ? 'crisis' : 'health_or_diet', urgent: wall === 'crisis' }] };
290|         await h.setAssistant(cleanAssistant(s));
291|         h.notify(wall === 'crisis' ? 'Urgente: un cliente puede estar en crisis. Respóndele tú ahora.' : 'Hay un mensaje de un cliente que toca salud o dieta: es para ti.');
292|       }
293|     } catch {
294|       // Offline: tried again on the next round.
295|     }
296|   }
297|   await h.setAssistant(cleanAssistant(s));
298| }
299| 
300| export const AUTO_LIMITS = ASSISTANT_LIMITS;
```

### FILE: coach-app/src/clientCare.ts (commit b4fb206e)
```ts
  1| /*
  2|  * Central de Marcos: private notes, tags and saved replies, and the «Necesitan atención» list. Pure functions,
  3|  * shared by the main process and the tests. Notes and tags stay on this PC (settings.bin, protected by the
  4|  * operating system); the server never sees them.
  5|  */
  6| 
  7| export const CARE_LIMITS = { noteChars: 4000, tags: 8, tagChars: 24, replies: 30, replyChars: 1000 } as const;
  8| 
  9| /**
 10|  * A client id is the app user id the server gives each phone («cf_» + 43 base64url characters, server/src/lib/session.ts).
 11|  * It is the key of the names, notes, tags and chat keys kept in settings.bin: anything else (a name like `__proto__` or
 12|  * `constructor`, a long or odd string) is never used as a key (security audit of 7 December 2026).
 13|  */
 14| export const CLIENT_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;
 15| export const isClientId = (v: unknown): v is string => typeof v === 'string' && CLIENT_ID_RE.test(v);
 16| 
 17| /**
 18|  * A per-client map read from settings.bin, rebuilt with only the entries whose key is a client id and whose value
 19|  * passes `clean` (null/undefined drops it). Never trusts the file's own object: the result has a plain prototype.
 20|  */
 21| export function cleanByClient<T>(raw: unknown, clean: (value: unknown) => T | null | undefined): Record<string, T> {
 22|   const out: Record<string, T> = {};
 23|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
 24|   for (const [id, value] of Object.entries(raw)) {
 25|     if (!isClientId(id)) continue;
 26|     const kept = clean(value);
 27|     if (kept !== null && kept !== undefined) out[id] = kept;
 28|   }
 29|   return out;
 30| }
 31| 
 32| /** A client is «quiet» after this many days without any message in the chat. */
 33| export const QUIET_DAYS = 7;
 34| const DAY_MS = 86_400_000;
 35| 
 36| export type CareThread = { client: string; lastAt: number | null; unread: number };
 37| 
 38| export type Attention = { client: string; reason: 'waiting' | 'quiet'; days: number };
 39| 
 40| /**
 41|  * Who needs Marcos now, most urgent first:
 42|  * - «waiting»: the client wrote and Marcos has not read it, oldest message first;
 43|  * - «quiet»: nobody has written for QUIET_DAYS days or more, longest silence first.
 44|  * Clients tagged «pausa» are left out of «quiet» (on holiday, plan finished…).
 45|  */
 46| export function needsAttention(threads: readonly CareThread[], tags: Record<string, readonly string[]>, now: number): Attention[] {
 47|   const waiting: Attention[] = [];
 48|   const quiet: Attention[] = [];
 49|   for (const t of threads) {
 50|     const days = t.lastAt ? Math.max(0, Math.floor((now - t.lastAt) / DAY_MS)) : 0;
 51|     if (t.unread > 0) waiting.push({ client: t.client, reason: 'waiting', days });
 52|     else if (t.lastAt && days >= QUIET_DAYS && !(tags[t.client] ?? []).includes('pausa')) quiet.push({ client: t.client, reason: 'quiet', days });
 53|   }
 54|   waiting.sort((a, b) => b.days - a.days);
 55|   quiet.sort((a, b) => b.days - a.days);
 56|   return [...waiting, ...quiet];
 57| }
 58| 
 59| /** Tags written as «perder grasa, rodilla, Pausa» → ['perder grasa', 'rodilla', 'pausa']: trimmed, lower case, no repeats. */
 60| export function cleanTags(raw: unknown): string[] {
 61|   const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
 62|   const out: string[] = [];
 63|   for (const item of list) {
 64|     if (typeof item !== 'string') continue;
 65|     const tag = item.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, CARE_LIMITS.tagChars);
 66|     if (tag && !out.includes(tag)) out.push(tag);
 67|     if (out.length === CARE_LIMITS.tags) break;
 68|   }
 69|   return out;
 70| }
 71| 
 72| export function cleanNote(raw: unknown): string {
 73|   return typeof raw === 'string' ? raw.slice(0, CARE_LIMITS.noteChars).trim() : '';
 74| }
 75| 
 76| /** Saved replies: non-empty, trimmed, no repeats, within the limits. */
 77| export function cleanReplies(raw: unknown): string[] {
 78|   if (!Array.isArray(raw)) return [];
 79|   const out: string[] = [];
 80|   for (const item of raw) {
 81|     if (typeof item !== 'string') continue;
 82|     const text = item.trim().slice(0, CARE_LIMITS.replyChars);
 83|     if (text && !out.includes(text)) out.push(text);
 84|     if (out.length === CARE_LIMITS.replies) break;
 85|   }
 86|   return out;
 87| }
 88| 
 89| /** «{nombre}» in a saved reply becomes the client's name (or nothing, if Marcos has not named them). */
 90| export function fillReply(text: string, name: string | null): string {
 91|   const filled = name ? text.replace(/\{nombre\}/gi, name) : text.replace(/,?\s*\{nombre\}/gi, '');
 92|   return filled.replace(/ +([,.!?])/g, '$1').replace(/ {2,}/g, ' ').trim();
 93| }
 94| 
 95| /**
 96|  * Brand rules (docs/AUDITORIA.md): Marcos is not a doctor or dietitian, no guaranteed results, no supplements.
 97|  * Only a warning before publishing or saving; Marcos decides.
 98|  */
 99| const BRAND_RULES: [RegExp, string][] = [
100|   [/garantiz/i, 'No prometas resultados garantizados.'],
101|   [/suplement/i, 'No recomiendes suplementos.'],
102|   [/\bsoy (?:tu )?(?:m[eé]dico|nutricionista|doctor)/i, 'No te presentes como médico ni nutricionista.'],
103| ];
104| 
105| export function brandWarnings(text: string): string[] {
106|   return BRAND_RULES.filter(([re]) => re.test(text)).map(([, why]) => why);
107| }
108| 
109| /** Starting replies, written in Marcos's voice; he can change or delete them. Nothing medical, no promises. */
110| export const DEFAULT_REPLIES = [
111|   '¡Hola {nombre}! Ya vi tu mensaje, te respondo con calma hoy mismo.',
112|   '¡Buen trabajo esta semana, {nombre}! Lo importante es la constancia, no la perfección.',
113|   '¿Cómo te fue con el plan esta semana? Cuéntame qué te costó más.',
114|   'Recuerda: si algo te duele o te sientes mal, para y consulta con tu médico.',
115| ];
```

### FILE: coach-app/src/core.ts (commit 08d9ead4)
```ts
  1| /*
  2|  * Central de Marcos, core (docs/CENTRAL_COACH.md, batch C4). Pure logic, no Electron: signing each request for
  3|  * /v1/coach-app/* and opening and sealing the chat boxes with the code the app uses (../../src/lib/e2e.ts). It
  4|  * runs in Electron's main process, so the keys never reach the window.
  5|  */
  6| import { ed25519 } from '@noble/curves/ed25519';
  7| import { sha256 } from '@noble/hashes/sha256';
  8| 
  9| import { fromBase64Url, toBase64Url } from '../../src/lib/base64';
 10| import { decodePdfHeader, encodePdfHeader, pdfHeaderFor, splitPdf, type PdfHeader } from '../../src/lib/chatPdf';
 11| import { decodeAudio, decodeText, encodeAudio, encodeText, type AudioType } from '../../src/lib/chatPayload';
 12| import { parseIntake, type IntakePayload } from '../../src/lib/intakeForm';
 13| import { generateBoxKeys, open, publicKeyOf, safetyCode, seal, type BoxKeys, type Random, type SealedBox } from '../../src/lib/e2e';
 14| import { fetchCheckInPhoto, type CheckInPhotoRef } from '../../src/lib/checkinPhotos';
 15| import { parsePlanContent, type PlanContent, type PlanPdfRef } from '../../src/lib/planContent';
 16| import { planPdfId } from '../../src/lib/planPdf';
 17| import type { CoachId } from '../../src/lib/coaches';
 18| 
 19| export const SIGNED_PREFIX = 'come-feliz/coach-app/v1';
 20| export const DEFAULT_SERVER = 'https://come-feliz-server.marcosfeliz.workers.dev';
 21| 
 22| /** The coach's two keys: Ed25519 to sign requests, X25519 to read and write the chat. Secret. */
 23| export type CoachKeys = { signingSecret: string; box: BoxKeys };
 24| 
 25| export function createCoachKeys(random: Random): CoachKeys {
 26|   return { signingSecret: toBase64Url(random(32)), box: generateBoxKeys(random) };
 27| }
 28| 
 29| const KEY = /^[A-Za-z0-9_-]{43}$/;
 30| 
 31| /**
 32|  * The coach's keys as read from keys.bin or a restored copy, checked: both secrets are 32 bytes in base64url and the box
 33|  * public key is the one its secret gives. Anything else throws 'bad_keys' (audit of 7 December 2026, F3): a wrong file
 34|  * must never become the program's key.
 35|  */
 36| export function parseCoachKeys(raw: unknown): CoachKeys {
 37|   const k = raw as { signingSecret?: unknown; box?: { publicKey?: unknown; secretKey?: unknown } } | null;
 38|   if (!k || typeof k !== 'object' || !k.box || typeof k.box !== 'object') throw new Error('bad_keys');
 39|   const { signingSecret } = k;
 40|   const { publicKey, secretKey } = k.box;
 41|   if (typeof signingSecret !== 'string' || typeof publicKey !== 'string' || typeof secretKey !== 'string') throw new Error('bad_keys');
 42|   if (!KEY.test(signingSecret) || !KEY.test(publicKey) || !KEY.test(secretKey) || fromBase64Url(signingSecret)?.length !== 32) throw new Error('bad_keys');
 43|   try {
 44|     if (publicKeyOf(secretKey) !== publicKey) throw new Error('bad_keys');
 45|     ed25519.getPublicKey(bytes(signingSecret));
 46|   } catch {
 47|     throw new Error('bad_keys');
 48|   }
 49|   return { signingSecret, box: { publicKey, secretKey } };
 50| }
 51| 
 52| /*
 53|  * Each client's chat key as this PC first saw it (audit of 7 December 2026, B1). The server hands the key over with the
 54|  * threads and messages; whoever controls the server could swap it to read what Marcos sends or to forge what a client
 55|  * wrote. The first key seen for a client is remembered (keyed by client id); a different one later blocks sending to that
 56|  * client, opens nothing with it, and shows both safety codes until Marcos checks with the client and accepts it.
 57|  */
 58| export type ClientKeyBook = {
 59|   known: (client: string) => string | undefined;
 60|   remember: (client: string, key: string) => Promise<void>;
 61| };
 62| 
 63| export type ClientKeyChange = { known: string; offered: string; knownCode: string; offeredCode: string };
 64| export type ClientKeyCheck = { status: 'new' | 'same' } | { status: 'changed'; change: ClientKeyChange };
 65| 
 66| /** Two plans with the same content; the PDF reference is left out (a regenerated PDF differs in its bytes, not in the plan). */
 67| export function samePlanApartFromPdf(a: PlanContent, b: PlanContent): boolean {
 68|   const strip = (p: PlanContent) => (p.v === 2 ? { ...p, pdf: undefined } : p);
 69|   return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
 70| }
 71| 
 72| export class ClientKeyChanged extends Error {
 73|   constructor(
 74|     readonly client: string,
 75|     readonly change: ClientKeyChange,
 76|   ) {
 77|     super('client_key_changed');
 78|     this.name = 'ClientKeyChanged';
 79|   }
 80| }
 81| 
 82| /** Compares the key the server offers for a client with the one remembered. Throws 'bad_client_key' for a malformed key. */
 83| export function checkClientKey(book: ClientKeyBook, client: string, offered: string): ClientKeyCheck {
 84|   if (typeof offered !== 'string' || !KEY.test(offered)) throw new Error('bad_client_key');
 85|   const known = book.known(client);
 86|   if (known === undefined) return { status: 'new' };
 87|   if (known === offered) return { status: 'same' };
 88|   return { status: 'changed', change: { known, offered, knownCode: safetyCode(known), offeredCode: safetyCode(offered) } };
 89| }
 90| 
 91| export function signingPublicKey(keys: CoachKeys): string {
 92|   return toBase64Url(ed25519.getPublicKey(bytes(keys.signingSecret)));
 93| }
 94| 
 95| /** What the server needs (public, safe to share): COACH_APP_PUBLIC_KEY and COACH_BOX_KEY. */
 96| export function publicKeys(keys: CoachKeys) {
 97|   return { COACH_APP_PUBLIC_KEY: signingPublicKey(keys), COACH_BOX_KEY: publicKeyOf(keys.box.secretKey), safetyCode: safetyCode(keys.box.publicKey) };
 98| }
 99| 
100| function bytes(b64url: string): Uint8Array {
101|   const b = fromBase64Url(b64url);
102|   if (!b) throw new Error('bad_key');
103|   return b;
104| }
105| 
106| const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
107| 
108| /** Exactly the text the server checks (server/src/lib/chat.ts, coachSignedText). */
109| export function signedText(path: string, timestamp: number, body: Uint8Array): string {
110|   return `${SIGNED_PREFIX}\n${path}\n${timestamp}\n${hex(sha256(body))}`;
111| }
112| 
113| export type Thread = { client: string; clientKey: string; lastSeq: number | null; lastAt: number | null; unread: number };
114| export type WireMessage = { seq: number; id: string; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; box: SealedBox; createdAt: number; readAt: number | null };
115| export type OpenedMessage = Omit<WireMessage, 'box'> & {
116|   text?: string;
117|   audio?: { type: AudioType; seconds: number; base64: string };
118|   /** A PDF sent by Marcos: name, size and hash only; the file stays in the server's parts. */
119|   pdf?: PdfHeader;
120|   /** False when the box did not open (another key, or changed on the way): shown as «no se pudo leer». */
121|   ok: boolean;
122| };
123| 
124| /** A personalized plan purchase («Retos y planes», phase C): its state and whether the client sent the form. */
125| /** One row of the Central's insert-only audit (server migration 0024): states, numbers and coach ids, never content. */
126| export type AuditEntry = { seq: number; action: 'state' | 'plan_limit' | 'coach' | 'plan_version'; from: string | null; to: string | null; coach: string | null; source?: 'central' | 'store' | 'server'; at: number };
127| 
128| export type CoachService = {
129|   id: string;
130|   client: string;
131|   product: string;
132|   state: string;
133|   weeks: number | null;
134|   createdAt: number;
135|   startDate: string | null;
136|   /** Last day of a started plan, with its paused days (an older server leaves it out). */
137|   endDate?: string | null;
138|   hasIntake: boolean;
139|   /** When the server first received the form (the 2 business days count from it); null without a form. */
140|   intakeAt?: number | null;
141|   /** Who attends it (audit point 65); an older server leaves it out (= the default coach). */
142|   coach?: string;
143|   /** The client's phone language as its push registration said, or null (the plan PDF's language, audit point 53). */
144|   locale?: 'es' | 'en' | null;
145|   /** A sandbox purchase (Apple's reviewer, TestFlight, a Google test account): «Prueba», never a real job (only listed when asked). */
146|   test?: boolean;
147|   /** The plan type from the catalogue (plan, gluteos, solo-rutina, solo-dieta) and its label (an older server leaves them out). */
148|   line?: string | null;
149|   label?: string;
150|   /** The service this one renews (same line, the earlier form is reused). */
151|   renewalOf?: string | null;
152|   /**
153|    * When the 2-business-day countdown started: the form's arrival, or the payment of a renewal that reuses the earlier
154|    * form; null while a form is still needed (an older server leaves it out: intakeAt is used then).
155|    */
156|   dueFrom?: number | null;
157|   /** A renewal working from the earlier plan's form (it has none of its own). */
158|   reusesForm?: boolean;
159|   /** DM-03: a renewal whose earlier form was more than 6 months old: a new form was asked (the client has not sent it yet). */
160|   formTooOld?: boolean;
161|   /** The client has another plan open at the same time (not a renewal): the server refuses to deliver this one. */
162|   concurrent?: boolean;
163| };
164| 
165| /** A reto or a tool/photo purchase of a client, read-only (migration 0023). */
166| export type ClientPurchase = { client: string; kind: 'reto' | 'tool'; product: string; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };
167| 
168| export class ServerError extends Error {
169|   constructor(
170|     readonly status: number,
171|     readonly code: string,
172|     message: string,
173|   ) {
174|     super(message);
175|   }
176| }
177| 
178| export class CoachClient {
179|   private lastTs = 0;
180| 
181|   constructor(
182|     private readonly server: string,
183|     private readonly keys: CoachKeys,
184|     private readonly random: Random,
185|     private readonly fetchImpl: typeof fetch = fetch,
186|     private readonly now: () => number = Date.now,
187|     /** The client keys this PC trusts. Without it (tests of the wire format) the server's key is used as given. */
188|     private readonly keyBook?: ClientKeyBook,
189|   ) {}
190| 
191|   /**
192|    * The key to seal for this client: the one remembered (the first use remembers it). A different key from the server
193|    * throws ClientKeyChanged and nothing is sealed or sent.
194|    */
195|   async trustClientKey(client: string, offered: string): Promise<string> {
196|     if (!this.keyBook) return offered;
197|     const check = checkClientKey(this.keyBook, client, offered);
198|     if (check.status === 'changed') throw new ClientKeyChanged(client, check.change);
199|     if (check.status === 'new') await this.keyBook.remember(client, offered);
200|     return offered;
201|   }
202| 
203|   /** Timestamps only go up, even for two requests in the same millisecond: the server refuses repeats. */
204|   private nextTimestamp(): number {
205|     this.lastTs = Math.max(this.now(), this.lastTs + 1);
206|     return this.lastTs;
207|   }
208| 
209|   async request<T>(path: string, body: unknown): Promise<T> {
210|     const raw = new TextEncoder().encode(JSON.stringify(body ?? {}));
211|     const ts = this.nextTimestamp();
212|     const signature = ed25519.sign(new TextEncoder().encode(signedText(path, ts, raw)), bytes(this.keys.signingSecret));
213|     const res = await this.fetchImpl(`${this.server.replace(/\/+$/, '')}${path}`, {
214|       method: 'POST',
215|       headers: { 'Content-Type': 'application/json', 'X-Coach-Timestamp': String(ts), 'X-Coach-Signature': toBase64Url(signature) },
216|       body: raw,
217|     });
218|     const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
219|     if (!res.ok) throw new ServerError(res.status, String(data.error ?? 'server'), String(data.message ?? 'Error del servidor'));
220|     return data as T;
221|   }
222| 
223|   threads(): Promise<{ threads: Thread[] }> {
224|     return this.request('/v1/coach-app/threads', {});
225|   }
226| 
227|   /** `after`: by cursor (new messages). `{ latest: true }`: the newest page. `{ before: seq }`: the page before that message. */
228|   async messages(client: string, after = 0, window?: { latest?: boolean; before?: number }): Promise<{ messages: OpenedMessage[]; more: boolean; clientKey: string; keyChange?: ClientKeyChange }> {
229|     const body: Record<string, unknown> = window?.latest === true ? { client, latest: true } : window?.before !== undefined ? { client, before: window.before } : { client, after };
230|     const res = await this.request<{ messages: WireMessage[]; more: boolean; clientKey: string }>('/v1/coach-app/messages', body);
231|     let openWith = res.clientKey;
232|     let keyChange: ClientKeyChange | undefined;
233|     if (this.keyBook) {
234|       const check = checkClientKey(this.keyBook, client, res.clientKey);
235|       if (check.status === 'new') await this.keyBook.remember(client, res.clientKey);
236|       if (check.status === 'changed') {
237|         // Only the remembered key proves who wrote: boxes from the new one show as «no se pudo leer» until it is accepted.
238|         openWith = check.change.known;
239|         keyChange = check.change;
240|       }
241|     }
242|     return { ...res, messages: res.messages.map((m) => this.openMessage(m, openWith)), ...(keyChange ? { keyChange } : {}) };
243|   }
244| 
245|   /**
246|    * One progress photo of a client's check-in (point 60): its parts fetched, opened only with the client key this PC
247|    * trusts (the remembered one if the server offers another), joined and checked against the reference that came in
248|    * the encrypted check-in (size, SHA-256, JPEG). Kept in memory only; never written to disk.
249|    */
250|   async checkInPhoto(client: string, offeredKey: string, ref: CheckInPhotoRef): Promise<Uint8Array> {
251|     let openWith = offeredKey;
252|     if (this.keyBook) {
253|       const check = checkClientKey(this.keyBook, client, offeredKey);
254|       if (check.status === 'changed') openWith = check.change.known;
255|     }
256|     return fetchCheckInPhoto((id, idx) => this.request<{ box: SealedBox; total: number }>('/v1/coach-app/photo-part', { client, id, idx }), this.keys.box, openWith, ref);
257|   }
258| 
259|   /** Opens a message: the client's must come from the client's key; the coach's own from his key. */
260|   openMessage(m: WireMessage, clientKey: string): OpenedMessage {
261|     const { box, ...rest } = m;
262|     try {
263|       const plain = open(box, this.keys.box, m.sender === 'client' ? clientKey : this.keys.box.publicKey);
264|       if (m.kind === 'text') return { ...rest, ok: true, text: decodeText(plain) };
265|       if (m.kind === 'pdf') return { ...rest, ok: true, pdf: decodePdfHeader(plain) };
266|       const a = decodeAudio(plain);
267|       return { ...rest, ok: true, audio: { type: a.type, seconds: a.seconds, base64: toBase64(a.bytes) } };
268|     } catch {
269|       return { ...rest, ok: false };
270|     }
271|   }
272| 
273|   private newId(): string {
274|     return toBase64Url(this.random(18));
275|   }
276| 
277|   async sendText(client: string, clientKey: string, text: string) {
278|     const to = await this.trustClientKey(client, clientKey);
279|     const box = seal(encodeText(text), this.keys.box, [to, this.keys.box.publicKey], this.random);
280|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: this.newId(), kind: 'text', box });
281|   }
282| 
283|   async sendAudio(client: string, clientKey: string, audio: { type: AudioType; seconds: number; bytes: Uint8Array }) {
284|     const to = await this.trustClientKey(client, clientKey);
285|     const box = seal(encodeAudio(audio), this.keys.box, [to, this.keys.box.publicKey], this.random);
286|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: this.newId(), kind: 'audio', box });
287|   }
288| 
289|   /**
290|    * Sends a PDF (a diet): checked here first (it starts with %PDF, at most 10 MB; the server only sees ciphertext), cut
291|    * into parts, each sealed for the client and for Marcos and uploaded; then the message with the sealed header goes
292|    * last, so the client never sees a file with missing parts. Throws 'not_pdf', 'empty' or 'too_big' before sending.
293|    */
294|   async sendPdf(client: string, clientKey: string, name: string, bytes: Uint8Array, onPart?: (done: number, total: number) => void) {
295|     const header = pdfHeaderFor(name, bytes);
296|     const id = this.newId();
297|     const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
298|     await this.uploadParts(client, id, to, bytes, undefined, onPart);
299|     const box = seal(encodePdfHeader(header), this.keys.box, to, this.random);
300|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id, kind: 'pdf', box });
301|   }
302| 
303|   /** Each part of a file sealed for the client and for Marcos, and uploaded (with `planId`: as that plan's PDF). */
304|   private async uploadParts(client: string, id: string, to: string[], bytes: Uint8Array, planId?: string, onPart?: (done: number, total: number) => void) {
305|     const parts = splitPdf(bytes);
306|     for (let idx = 0; idx < parts.length; idx++) {
307|       await this.request('/v1/coach-app/file-part', { client, id, idx, total: parts.length, box: seal(parts[idx]!, this.keys.box, to, this.random), ...(planId ? { planId } : {}) });
308|       onPart?.(idx + 1, parts.length);
309|     }
310|   }
311| 
312|   /**
313|    * Uploads the PDF of a plan (audit point 53) before the plan itself: no chat message and no notice. Returns the
314|    * reference that goes inside the plan (src/lib/planContent.ts, PlanPdfRef), so the phone can fetch it from «Mi plan»
315|    * and check it. The id is fixed per plan: a retried delivery replaces the same file.
316|    */
317|   async uploadPlanPdf(client: string, clientKey: string, planId: string, name: string, bytes: Uint8Array): Promise<PlanPdfRef> {
318|     const header = pdfHeaderFor(name, bytes);
319|     const id = planPdfId(planId);
320|     const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
321|     await this.uploadParts(client, id, to, bytes, planId);
322|     return { id, ...header };
323|   }
324| 
325|   markRead(client: string, upTo: number) {
326|     return this.request<{ ok: boolean }>('/v1/coach-app/read', { client, upTo });
327|   }
328| 
329|   /**
330|    * Sends (or replaces, with the same id) a diet, a routine or a full plan (v:2, kind 'full') for one client. Checked
331|    * before it leaves the PC. With `serviceId`, the plan is linked to that purchase (the server then allows «Entregar»).
332|    */
333|   async sendPlan(client: string, clientKey: string, content: PlanContent, id?: string, serviceId?: string) {
334|     const plan = parsePlanContent(content);
335|     const to = await this.trustClientKey(client, clientKey);
336|     const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
337|     return this.request<{ ok: boolean; notified: boolean }>('/v1/coach-app/plan-put', {
338|       client,
339|       id: id ?? this.newId(),
340|       kind: plan.kind,
341|       box,
342|       ...(serviceId ? { serviceId } : {}),
343|     });
344|   }
345| 
346|   /**
347|    * «Entregar versión N» (point 48): a new version of the plan delivered for a purchase (delivered, active or paused).
348|    * The plan must say which version it is and carry the change note; the server keeps the earlier versions as they
349|    * were and notifies the client without content. Retrying the same version is safe (nothing new, no second notice).
350|    */
351|   async sendPlanVersion(client: string, clientKey: string, serviceId: string, content: PlanContent) {
352|     const plan = parsePlanContent(content);
353|     if (plan.v !== 2 || !plan.version || plan.version < 2 || !plan.changes) throw new Error('bad_plan:planVersion');
354|     const to = await this.trustClientKey(client, clientKey);
355|     const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
356|     const res = await this.request<{ ok: boolean; version: number; notified: boolean; replay?: boolean }>('/v1/coach-app/plan-version', { client, serviceId, version: plan.version, box });
357|     if (!res.replay) return { ok: res.ok, version: res.version, notified: res.notified };
358|     // The server already had this version number: delivered only if what it holds is exactly this plan (a retry after
359|     // a lost answer). Otherwise another delivery got there first and this draft must stay.
360|     const stored = (await this.plans(client)).find((p) => p.id === `svcplan_${serviceId}`);
361|     if (!stored?.plan || stored.version !== plan.version || !samePlanApartFromPdf(stored.plan, plan)) throw new Error('version_conflict');
362|     return { ok: true, version: res.version, notified: false };
363|   }
364| 
365|   /**
366|    * The plan purchases to work on (never their content). Sandbox (test) purchases only with `includeTest`: the real
367|    * queue never shows them by default.
368|    */
369|   services(options: { includeTest?: boolean } = {}): Promise<{ services: CoachService[]; clientPurchases?: ClientPurchase[] }> {
370|     return this.request('/v1/coach-app/services', options.includeTest ? { includeTest: true } : {});
371|   }
372| 
373|   /** The weekly limit on new coach plans (default 10): read it, or change it with `limit` (0–500). */
374|   planLimit(limit?: number): Promise<{ limit: number; usedThisWeek: number; resetsAt: number; history?: AuditEntry[] }> {
375|     return this.request('/v1/coach-app/plan-limit', limit === undefined ? {} : { limit });
376|   }
377| 
378|   /**
379|    * The health form of a purchase, opened with the client's key (the sender). `ok: false` when it does not open, or
380|    * when it belongs to another purchase: the server cannot read it, and neither should the window. A renewal has no form
381|    * of its own: it reuses the form of the plan it renews, so `formOf` lists the purchases whose form is accepted (this one
382|    * first, then the plans it renews, as the services list says: never chosen by the server).
383|    */
384|   async intake(serviceId: string, clientKey: string, formOf: readonly string[] = [serviceId]): Promise<{ ok: true; form: IntakePayload; updatedAt: number } | { ok: false }> {
385|     const res = await this.request<{ box: SealedBox; updatedAt: number }>('/v1/coach-app/intake', { serviceId });
386|     try {
387|       const form = parseIntake(JSON.parse(new TextDecoder().decode(open(res.box, this.keys.box, clientKey))));
388|       return formOf.includes(form.serviceId) ? { ok: true, form, updatedAt: res.updatedAt } : { ok: false };
389|     } catch {
390|       return { ok: false };
391|     }
392|   }
393| 
394|   /** «Entregar» (delivered) or «No viable» (not_viable). The server checks the step and that the plan was sent. */
395|   /** Who attends a plan (audit point 65): a label for the client and the Central's filter, not access. */
396|   setServiceCoach(serviceId: string, coach: CoachId) {
397|     return this.request<{ ok: boolean; coach: CoachId }>('/v1/coach-app/service-coach', { serviceId, coach });
398|   }
399| 
400|   /** What the Central did on one plan (insert-only record on the server, migration 0024), newest first. */
401|   serviceHistory(serviceId: string): Promise<{ history: AuditEntry[] }> {
402|     return this.request('/v1/coach-app/service-history', { serviceId });
403|   }
404| 
405|   setServiceStatus(serviceId: string, to: 'delivered' | 'not_viable') {
406|     return this.request<{ ok: boolean; state: string; notified: boolean }>('/v1/coach-app/service-status', { serviceId, to });
407|   }
408| 
409|   /** The client's plans, opened with Marcos's key; `version` is 1 for a plan never revised (point 48). */
410|   async plans(client: string): Promise<{ id: string; updatedAt: number; version: number; ok: boolean; plan?: PlanContent }[]> {
411|     const res = await this.request<{ plans: { id: string; box: SealedBox; updatedAt: number; version?: number }[] }>('/v1/coach-app/plan-list', { client });
412|     return res.plans.map((p) => {
413|       const version = typeof p.version === 'number' && p.version >= 1 ? p.version : 1;
414|       try {
415|         return { id: p.id, updatedAt: p.updatedAt, version, ok: true, plan: parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, this.keys.box, this.keys.box.publicKey)))) };
416|       } catch {
417|         return { id: p.id, updatedAt: p.updatedAt, version, ok: false };
418|       }
419|     });
420|   }
421| 
422|   deletePlan(client: string, id: string) {
423|     return this.request<{ ok: boolean }>('/v1/coach-app/plan-delete', { client, id });
424|   }
425| }
426| 
427| function toBase64(b: Uint8Array): string {
428|   let s = '';
429|   for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
430|   return btoa(s);
431| }
```

### FILE: coach-app/src/main.ts (commit d3f73ae7)
```ts
  1| /*
  2|  * Central de Marcos, Electron main process (docs/CENTRAL_COACH.md, batch C4). The keys live here, encrypted on disk
  3|  * with the operating system's protection (Windows DPAPI through safeStorage), and never reach the window: the
  4|  * window asks for actions (list, open, send) through a short list of IPC channels.
  5|  */
  6| import { app, BrowserWindow, dialog, ipcMain, Notification, safeStorage, session, shell } from 'electron';
  7| import { randomBytes } from 'node:crypto';
  8| import { promises as fs } from 'node:fs';
  9| import path from 'node:path';
 10| 
 11| import { backupSecret, restoreSecret, type KeyBackup } from '../../src/lib/e2e';
 12| import { whatsappReply } from '../../src/lib/chatPayload';
 13| import { PDF_MAX_BYTES } from '../../src/lib/chatPdf';
 14| import { sanitizeCheckInPhotoRef } from '../../src/lib/checkinPhotos';
 15| import { parsePlanContent, type PlanContent } from '../../src/lib/planContent';
 16| import { planPdfFooterHtml, planPdfHtml, planPdfName, type PlanPdfInput, type PlanPdfLocale } from '../../src/lib/planPdf';
 17| import { coachByClient, coachIdOf, isCoachFilter, isCoachId, type CoachFilter } from '../../src/lib/coaches';
 18| import { toDateKey } from '../../src/lib/dates';
 19| import { LOCAL_FOODS } from '../../src/data/foods-latam';
 20| import { EXERCISES, exampleTemplate, templateCatalog } from '../../src/lib/guideExample';
 21| import { extendLegacyTemplate, fillTipsFromExample, parseGuideTemplate } from '../../src/lib/guideTemplate';
 22| import { cleanByClient, cleanNote, cleanReplies, cleanTags, DEFAULT_REPLIES, isClientId, needsAttention } from './clientCare';
 23| import { checkClientKey, ClientKeyChanged, CoachClient, createCoachKeys, DEFAULT_SERVER, parseCoachKeys, publicKeys, samePlanApartFromPdf, ServerError, type ClientKeyBook, type ClientKeyChange, type CoachKeys, type CoachService } from './core';
 24| import { cleanDraft, cleanDrafts, draftHasContent, DRAFT_LIMITS, intakeLocale, maxPlanWeeks, planProblem, renewalChain, type PlanDraft } from './todoPlans';
 25| import { provisionalQuestions } from '../../src/lib/intakeQuestions';
 26| import { cleanAssistant, DEFAULT_ASSISTANT, type AssistantSettings } from './assistant';
 27| import { assistantApi, autoRound, type AssistantHost } from './assistantMain';
 28| 
 29| const random = (n: number) => new Uint8Array(randomBytes(n));
 30| const file = (name: string) => path.join(app.getPath('userData'), name);
 31| const WHATSAPP = '18296101655';
 32| const POLL_MS = 30_000;
 33| 
 34| /** Everything here stays on this PC, encrypted by the operating system (settings.bin). */
 35| type Settings = {
 36|   server: string;
 37|   names: Record<string, string>;
 38|   backupDone: boolean;
 39|   notes: Record<string, string>;
 40|   tags: Record<string, string[]>;
 41|   replies: string[];
 42|   assistant?: AssistantSettings;
 43|   /** Each client's chat key as first seen (audit B1): a different one from the server blocks sending to that client. */
 44|   clientKeys?: Record<string, string>;
 45|   /** «Mis clientes» on this PC (audit point 65): everyone, or only Marcos's or Génesis's clients. */
 46|   coachFilter?: CoachFilter;
 47| };
 48| 
 49| let keys: CoachKeys | null = null;
 50| /** keys.bin on disk: none, readable and valid, or present but unreadable (another Windows user, a damaged file…). */
 51| type KeyFile = 'missing' | 'ok' | 'unreadable';
 52| let keyFile: KeyFile = 'missing';
 53| let settings: Settings = { server: DEFAULT_SERVER, names: {}, backupDone: false, notes: {}, tags: {}, replies: [...DEFAULT_REPLIES] };
 54| let client: CoachClient | null = null;
 55| /**
 56|  * The plans Marcos is preparing, by purchase (audit point 49): kept on this PC in drafts.bin, encrypted by the operating
 57|  * system like settings.bin, so closing the Central does not lose them. Removed once the plan is delivered.
 58|  */
 59| let drafts: Record<string, PlanDraft> = {};
 60| let draftsWrite: Promise<void> = Promise.resolve();
 61| 
 62| /** Writes drafts.bin, one write at a time (two at once would race on the same temporary file). */
 63| function saveDrafts(): Promise<void> {
 64|   const next = draftsWrite.then(() => writeProtected('drafts.bin', drafts));
 65|   draftsWrite = next.catch(() => undefined);
 66|   return next;
 67| }
 68| let win: BrowserWindow | null = null;
 69| let lastUnread = -1;
 70| 
 71| async function readProtected<T>(name: string): Promise<T | null> {
 72|   try {
 73|     const raw = await fs.readFile(file(name));
 74|     const { result } = await safeStorage.decryptStringAsync(raw);
 75|     return JSON.parse(result) as T;
 76|   } catch {
 77|     return null;
 78|   }
 79| }
 80| 
 81| async function writeProtected(name: string, value: unknown): Promise<void> {
 82|   if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error('Este equipo no permite guardar la llave protegida.');
 83|   const tmp = file(`${name}.tmp`);
 84|   await fs.writeFile(tmp, await safeStorage.encryptStringAsync(JSON.stringify(value)), { mode: 0o600 });
 85|   await fs.rename(tmp, file(name));
 86| }
 87| 
 88| /** Whether a file exists at all, readable or not: anything but «not found» counts as there (audit F3). */
 89| async function fileExists(name: string): Promise<boolean> {
 90|   try {
 91|     await fs.stat(file(name));
 92|     return true;
 93|   } catch (error) {
 94|     return (error as NodeJS.ErrnoException)?.code !== 'ENOENT';
 95|   }
 96| }
 97| 
 98| /** Reads keys.bin and checks its shape. Never creates or overwrites anything. */
 99| async function loadKeys(): Promise<{ keys: CoachKeys | null; state: KeyFile }> {
100|   if (!(await fileExists('keys.bin'))) return { keys: null, state: 'missing' };
101|   try {
102|     return { keys: parseCoachKeys(await readProtected<unknown>('keys.bin')), state: 'ok' };
103|   } catch {
104|     return { keys: null, state: 'unreadable' };
105|   }
106| }
107| 
108| const keyBook: ClientKeyBook = {
109|   known: (id) => settings.clientKeys?.[id],
110|   remember: async (id, key) => {
111|     settings.clientKeys = { ...(settings.clientKeys ?? {}), [id]: key };
112|     await writeProtected('settings.bin', settings);
113|   },
114| };
115| 
116| function connect(): void {
117|   client = keys ? new CoachClient(settings.server, keys, random, fetch, Date.now, keyBook) : null;
118| }
119| 
120| /** What the window shows for a client whose key changed: only the two safety codes, never the keys' use. */
121| const changeForWindow = (c: ClientKeyChange) => ({ knownCode: c.knownCode, offeredCode: c.offeredCode });
122| 
123| function friendly(error: unknown): string {
124|   if (error instanceof ClientKeyChanged) {
125|     return `La llave de chat de este cliente cambió: no se envió nada. Código que conocías: ${error.change.knownCode}. Código nuevo: ${error.change.offeredCode}. Compruébalo con tu cliente por otro medio antes de aceptarla.`;
126|   }
127|   if (error instanceof Error && error.message === 'bad_client_key') return 'El servidor envió una llave de cliente no válida: no se envió nada.';
128|   if (error instanceof ServerError) {
129|     if (error.code === 'not_enabled') return 'El chat todavía está apagado en el servidor.';
130|     if (error.code === 'coach_unauthorized') return 'El servidor no reconoce la llave de este programa. Revisa COACH_APP_PUBLIC_KEY.';
131|     if (error.code === 'coach_clock') return 'La hora de esta PC no coincide con la del servidor. Corrige la hora de Windows.';
132|     if (error.code === 'file_incomplete') return 'El archivo no se subió completo. Vuelve a enviarlo.';
133|     if (error.code === 'too_many_files') return 'Este cliente ya tiene muchos archivos guardados. Espera a que se borren los viejos.';
134|     if (error.code === 'plan_missing') return 'Primero envía el plan de este cliente.';
135|     if (error.code === 'wrong_state') return 'Este plan ya no admite ese cambio.';
136|     return error.message;
137|   }
138|   return error instanceof Error ? error.message : 'Algo salió mal.';
139| }
140| 
141| /** Every answer to the window: { ok, data } or { ok: false, error } in plain Spanish. */
142| function handle<A extends unknown[], R>(channel: string, fn: (...args: A) => Promise<R>): void {
143|   ipcMain.handle(channel, async (event, ...args) => {
144|     if (event.senderFrame?.url && !event.senderFrame.url.startsWith('file://')) return { ok: false, error: 'Origen no permitido.' };
145|     try {
146|       return { ok: true, data: await fn(...(args as A)) };
147|     } catch (error) {
148|       return { ok: false, error: friendly(error) };
149|     }
150|   });
151| }
152| 
153| function needClient(): CoachClient {
154|   if (!client) throw new Error('Primero crea o recupera la llave del programa.');
155|   return client;
156| }
157| 
158| const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
159| /** The same pattern as the server's SERVICE_ID (server/src/lib/chat.ts). */
160| const isServiceId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(v);
161| 
162| /** The plans routes answer 503 not_enabled until the owner turns them on: said in their own words. */
163| async function plansOnly<T>(fn: () => Promise<T>): Promise<T> {
164|   try {
165|     return await fn();
166|   } catch (e) {
167|     if (e instanceof ServerError && e.code === 'not_enabled') throw new Error('Los planes personalizados todavía están apagados en el servidor.');
168|     throw e;
169|   }
170| }
171| 
172| /** A purchase, and the chat key of its client (the key its plan and form are sealed for). */
173| async function serviceWithKey(serviceId: string): Promise<{ service: CoachService; clientKey: string; formOf: string[] }> {
174|   // Test purchases included: Marcos may open one he chose to show («Mostrar compras de prueba»).
175|   const { services } = await needClient().services({ includeTest: true });
176|   const service = services.find((s) => s.id === serviceId);
177|   if (!service) throw new Error('No encontramos ese plan.');
178|   const { threads } = await needClient().threads();
179|   const thread = threads.find((t) => t.client === service.client);
180|   if (!thread) throw new Error('No encontramos la llave de chat de este cliente. Pídele que abra el chat de la app una vez.');
181|   // The form is opened and the plan sealed only with the key this PC trusts for the client (audit B1).
182|   return { service, clientKey: await needClient().trustClientKey(service.client, thread.clientKey), formOf: renewalChain(services, serviceId) };
183| }
184| 
185| const assistantHost: AssistantHost = {
186|   client: () => client,
187|   assistant: () => settings.assistant ?? DEFAULT_ASSISTANT,
188|   setAssistant: async (next) => {
189|     settings.assistant = next;
190|     await writeProtected('settings.bin', settings);
191|   },
192|   names: () => settings.names,
193|   notes: () => settings.notes,
194|   tags: () => settings.tags,
195|   notify: (body) => {
196|     if (Notification.isSupported()) new Notification({ title: 'Central de Marcos', body }).show();
197|   },
198|   now: () => Date.now(),
199| };
200| 
201| /* ---------- the plan's PDF (audit point 53) ---------- */
202| 
203| /** The brand typefaces and logo copied next to main.js by build.mjs; without them the PDF uses system fonts. */
204| let brandAssets: PlanPdfInput['assets'] | null = null;
205| async function loadBrandAssets(): Promise<NonNullable<PlanPdfInput['assets']>> {
206|   if (brandAssets) return brandAssets;
207|   const read = async (name: string) => {
208|     try {
209|       return (await fs.readFile(path.join(__dirname, 'brand', name))).toString('base64');
210|     } catch {
211|       return undefined;
212|     }
213|   };
214|   brandAssets = { serif: await read('DMSerifDisplay-Regular.ttf'), sans: await read('IBMPlexSans-Variable.ttf'), logo: await read('logo.png') };
215|   return brandAssets;
216| }
217| 
218| /**
219|  * Prints the plan as an A4 PDF (src/lib/planPdf.ts) in a hidden window with no JavaScript, no preload and nothing
220|  * remote (the page's own CSP blocks it too). The page goes through a temporary file of this Windows user, deleted
221|  * right after printing.
222|  */
223| async function printPlanPdf(input: Omit<PlanPdfInput, 'assets'>): Promise<Uint8Array> {
224|   const html = planPdfHtml({ ...input, assets: await loadBrandAssets() });
225|   const tmp = path.join(app.getPath('temp'), `central-plan-${randomBytes(8).toString('hex')}.html`);
226|   const pdfWin = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: false } });
227|   pdfWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
228|   pdfWin.webContents.on('will-navigate', (e) => e.preventDefault());
229|   try {
230|     await fs.writeFile(tmp, html, { mode: 0o600 });
231|     await pdfWin.loadFile(tmp);
232|     const pdf = await pdfWin.webContents.printToPDF({
233|       pageSize: 'A4',
234|       preferCSSPageSize: true,
235|       printBackground: true,
236|       displayHeaderFooter: true,
237|       headerTemplate: '<span></span>',
238|       footerTemplate: planPdfFooterHtml(input.locale),
239|     });
240|     return new Uint8Array(pdf);
241|   } finally {
242|     pdfWin.destroy();
243|     await fs.rm(tmp, { force: true }).catch(() => undefined);
244|   }
245| }
246| 
247| /**
248|  * Who attends each client (audit point 65), from the plan services; with plans off nobody has one (= the default
249|  * coach). Kept a minute: the list is redrawn often (search, poll) and each services call is a signed request.
250|  */
251| let coachCache: { at: number; map: Map<string, string> } | null = null;
252| async function clientCoaches(): Promise<Map<string, string>> {
253|   if (coachCache && Date.now() - coachCache.at < 60_000) return coachCache.map;
254|   let map = new Map<string, string>();
255|   try {
256|     map = coachByClient((await needClient().services()).services);
257|   } catch {
258|     // Plans off or offline: the list still shows, without the coach.
259|   }
260|   coachCache = { at: Date.now(), map };
261|   return map;
262| }
263| 
264| const pdfLocaleOf = (v: unknown, fallback: PlanPdfLocale): PlanPdfLocale => (v === 'es' || v === 'en' ? v : fallback);
265| 
266| /** The language a client filled the form in (the questions it carries), or null when unknown or it does not open. */
267| async function formLocale(serviceId: string, clientKey: string): Promise<PlanPdfLocale | null> {
268|   try {
269|     const res = await needClient().intake(serviceId, clientKey);
270|     return res.ok ? intakeLocale(res.form.items, { es: provisionalQuestions('es'), en: provisionalQuestions('en') }) : null;
271|   } catch {
272|     return null;
273|   }
274| }
275| 
276| /**
277|  * The PDF of one purchase's plan, in the language Marcos picked; else the client's phone language (push registration),
278|  * else the language of the form, else Spanish. The Central's private name for the client never goes in it.
279|  */
280| async function planPdfFor(service: CoachService, clientKey: string, plan: PlanContent, locale: unknown): Promise<{ bytes: Uint8Array; name: string; locale: PlanPdfLocale }> {
281|   const lang = pdfLocaleOf(locale, service.locale ?? (await formLocale(service.id, clientKey)) ?? 'es');
282|   try {
283|     const bytes = await printPlanPdf({ plan, locale: lang, coach: coachIdOf(service.coach), versionDate: toDateKey(new Date()) });
284|     return { bytes, name: planPdfName(plan, lang), locale: lang };
285|   } catch {
286|     throw new Error('No se pudo generar el PDF del plan en esta PC.');
287|   }
288| }
289| 
290| function registerIpc(): void {
291|   const assistant = assistantApi(assistantHost);
292|   handle('assistant:settings', () => assistant.settings());
293|   handle('assistant:setAuto', (on: unknown) => assistant.setAuto(on === true));
294|   handle('assistant:setFaq', (faq: unknown) => {
295|     if (typeof faq !== 'string' || faq.length > 6000) throw new Error('Las preguntas frecuentes son demasiado largas.');
296|     return assistant.setFaq(faq);
297|   });
298|   handle('assistant:draft', (id: unknown, hint: unknown, includeNotes: unknown) => {
299|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
300|     return assistant.draft(id, typeof hint === 'string' ? hint.slice(0, 300) : '', includeNotes === true);
301|   });
302|   handle('assistant:summary', (id: unknown, includeNotes: unknown) => {
303|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
304|     return assistant.summary(id, includeNotes === true);
305|   });
306|   handle('assistant:setExcluded', (id: unknown, on: unknown) => {
307|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
308|     return assistant.setExcluded(id, on === true);
309|   });
310|   handle('assistant:isExcluded', (id: unknown) => {
311|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
312|     return assistant.isExcluded(id);
313|   });
314|   handle('assistant:today', () => assistant.today());
315| 
316|   handle('setup:status', async () => ({ hasKeys: keys !== null, keyFile, backupDone: settings.backupDone, server: settings.server, encryption: await safeStorage.isAsyncEncryptionAvailable() }));
317| 
318|   // A new key only on a PC that never had one: if keys.bin exists, even unreadable, it may be the only copy of the key
319|   // that opens every client's messages, so it is never replaced here; only «recuperar» from a backup (audit F3).
320|   handle('setup:create', async () => {
321|     if (keys) throw new Error('Este programa ya tiene llave.');
322|     if (await fileExists('keys.bin')) {
323|       keyFile = 'unreadable';
324|       throw new Error('Ya hay un archivo de llave en esta PC y no se pudo abrir. No se crea otra llave encima: recupérala desde tu copia.');
325|     }
326|     const fresh = createCoachKeys(random);
327|     await writeProtected('keys.bin', fresh);
328|     keys = fresh;
329|     keyFile = 'ok';
330|     settings.backupDone = false;
331|     await writeProtected('settings.bin', settings);
332|     connect();
333|     return publicKeys(fresh);
334|   });
335| 
336|   handle('setup:publicKeys', async () => {
337|     if (!keys) throw new Error('Todavía no hay llave.');
338|     return publicKeys(keys);
339|   });
340| 
341|   handle('setup:backup', async (passphrase: unknown) => {
342|     if (!keys) throw new Error('Todavía no hay llave.');
343|     if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
344|     const backup = backupSecret(JSON.stringify(keys), passphrase, random);
345|     const target = await dialog.showSaveDialog(win!, { title: 'Guardar la copia de la llave', defaultPath: 'central-de-marcos-llave.json' });
346|     if (target.canceled || !target.filePath) return { saved: false };
347|     await fs.writeFile(target.filePath, JSON.stringify(backup, null, 2), { mode: 0o600 });
348|     settings.backupDone = true;
349|     await writeProtected('settings.bin', settings);
350|     return { saved: true };
351|   });
352| 
353|   handle('setup:restore', async (passphrase: unknown) => {
354|     if (keys) throw new Error('Este programa ya tiene llave.');
355|     if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
356|     const picked = await dialog.showOpenDialog(win!, { title: 'Abrir la copia de la llave', properties: ['openFile'], filters: [{ name: 'Copia', extensions: ['json'] }] });
357|     if (picked.canceled || !picked.filePaths[0]) return { restored: false };
358|     let restored: CoachKeys;
359|     try {
360|       const backup = JSON.parse(await fs.readFile(picked.filePaths[0], 'utf8')) as KeyBackup;
361|       restored = parseCoachKeys(JSON.parse(restoreSecret(backup, passphrase)));
362|     } catch {
363|       throw new Error('La frase no es correcta o el archivo no es una copia de la llave.');
364|     }
365|     // An unreadable keys.bin is set aside, never overwritten: it may still open with the Windows user that made it.
366|     if (await fileExists('keys.bin')) await fs.rename(file('keys.bin'), file(`keys.bin.no-se-pudo-abrir-${Date.now()}`));
367|     await writeProtected('keys.bin', restored);
368|     keys = restored;
369|     keyFile = 'ok';
370|     settings.backupDone = true;
371|     await writeProtected('settings.bin', settings);
372|     connect();
373|     return { restored: true };
374|   });
375| 
376|   handle('settings:server', async (url: unknown) => {
377|     if (!isText(url, 200) || !/^https:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(url)) throw new Error('La dirección debe empezar por https://');
378|     settings.server = url.replace(/\/+$/, '');
379|     await writeProtected('settings.bin', settings);
380|     connect();
381|     return settings.server;
382|   });
383| 
384|   handle('clients:name', async (id: unknown, name: unknown) => {
385|     if (!isClientId(id) || typeof name !== 'string' || name.length > 80) throw new Error('Nombre no válido.');
386|     if (name.trim()) settings.names[id] = name.trim();
387|     else delete settings.names[id];
388|     await writeProtected('settings.bin', settings);
389|     return true;
390|   });
391| 
392|   handle('chat:threads', async () => {
393|     const { threads } = await needClient().threads();
394|     const attention = new Map(needsAttention(threads, settings.tags, Date.now()).map((a, i) => [a.client, { ...a, order: i }]));
395|     // First use of each client's key is remembered here; a different one is shown with both safety codes.
396|     const changes = new Map<string, ReturnType<typeof changeForWindow>>();
397|     const fresh: Record<string, string> = {};
398|     for (const t of threads) {
399|       try {
400|         const check = checkClientKey(keyBook, t.client, t.clientKey);
401|         if (check.status === 'new') fresh[t.client] = t.clientKey;
402|         if (check.status === 'changed') changes.set(t.client, changeForWindow(check.change));
403|       } catch {
404|         // A malformed key: nothing can be sealed for it (the send refuses it too).
405|       }
406|     }
407|     if (Object.keys(fresh).length) {
408|       settings.clientKeys = { ...(settings.clientKeys ?? {}), ...fresh };
409|       await writeProtected('settings.bin', settings);
410|     }
411|     const coaches = await clientCoaches();
412|     return threads.map((t) => ({
413|       ...t,
414|       coach: coaches.get(t.client) ?? null,
415|       name: settings.names[t.client] ?? null,
416|       note: settings.notes[t.client] ?? '',
417|       tags: settings.tags[t.client] ?? [],
418|       attention: attention.get(t.client) ?? null,
419|       keyChange: changes.get(t.client) ?? null,
420|     }));
421|   });
422| 
423|   // Marcos checked the new safety code with his client (WhatsApp, in person): the key the server offers NOW is trusted.
424|   handle('clients:acceptKey', async (id: unknown, offeredCode: unknown) => {
425|     if (!isClientId(id) || !isText(offeredCode, 40)) throw new Error('Cliente no válido.');
426|     const { threads } = await needClient().threads();
427|     const thread = threads.find((t) => t.client === id);
428|     if (!thread) throw new Error('No encontramos a este cliente.');
429|     const check = checkClientKey(keyBook, id, thread.clientKey);
430|     if (check.status !== 'changed') return { accepted: true };
431|     // The code Marcos saw must be the key the server offers now: a key swapped meanwhile is not accepted blindly.
432|     if (check.change.offeredCode !== offeredCode) throw new Error('La llave del cliente volvió a cambiar. Revisa el código nuevo antes de aceptarla.');
433|     await keyBook.remember(id, thread.clientKey);
434|     return { accepted: true };
435|   });
436| 
437|   handle('clients:care', async (id: unknown, note: unknown, tags: unknown) => {
438|     if (!isClientId(id)) throw new Error('Cliente no válido.');
439|     const n = cleanNote(note);
440|     const t = cleanTags(tags);
441|     if (n) settings.notes[id] = n;
442|     else delete settings.notes[id];
443|     if (t.length) settings.tags[id] = t;
444|     else delete settings.tags[id];
445|     await writeProtected('settings.bin', settings);
446|     return { note: n, tags: t };
447|   });
448| 
449|   handle('replies:list', async () => settings.replies);
450| 
451|   handle('replies:save', async (list: unknown) => {
452|     settings.replies = cleanReplies(list);
453|     await writeProtected('settings.bin', settings);
454|     return settings.replies;
455|   });
456| 
457|   handle('chat:messages', async (id: unknown, after: unknown, window: unknown) => {
458|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
459|     // The window opens on the newest page ({ latest: true }) or pages back ({ before: seq }); else by `after` cursor.
460|     const w = typeof window === 'object' && window !== null ? (window as { latest?: unknown; before?: unknown }) : {};
461|     const win = w.latest === true ? { latest: true } : Number.isSafeInteger(w.before) && (w.before as number) > 0 ? { before: w.before as number } : undefined;
462|     const res = await needClient().messages(id, Number.isSafeInteger(after) ? (after as number) : 0, win);
463|     const lastClient = [...res.messages].reverse().find((m) => m.sender === 'client' && m.readAt === null);
464|     if (lastClient) await needClient().markRead(id, lastClient.seq);
465|     const { keyChange, ...rest } = res;
466|     return { ...rest, keyChange: keyChange ? changeForWindow(keyChange) : null };
467|   });
468| 
469|   // A progress photo of a check-in (point 60): opened in this process, handed to the window as base64 for an <img>
470|   // (data: URL), never saved to disk. The reference comes from the client's encrypted check-in and is checked again.
471|   handle('chat:checkinPhoto', async (id: unknown, raw: unknown) => {
472|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
473|     const ref = sanitizeCheckInPhotoRef(raw);
474|     if (!ref) throw new Error('Foto no válida.');
475|     const { threads } = await needClient().threads();
476|     const thread = threads.find((t) => t.client === id);
477|     if (!thread) throw new Error('No encontramos la llave de chat de este cliente.');
478|     try {
479|       const bytes = await needClient().checkInPhoto(id, thread.clientKey, ref);
480|       return { base64: Buffer.from(bytes).toString('base64') };
481|     } catch (e) {
482|       if (e instanceof ServerError && e.status === 404) throw new Error('Esta foto ya no está en el servidor (se borran a los 90 días).');
483|       if (e instanceof Error && e.message === 'bad_photo') throw new Error('La foto no coincide con la que envió el cliente: no se muestra.');
484|       throw e;
485|     }
486|   });
487| 
488|   handle('chat:sendText', async (id: unknown, clientKey: unknown, text: unknown) => {
489|     if (!isText(id, 128) || !isText(clientKey, 64) || !isText(text, 4000)) throw new Error('Mensaje no válido.');
490|     return needClient().sendText(id, clientKey, text);
491|   });
492| 
493|   handle('chat:sendAudio', async (id: unknown, clientKey: unknown, type: unknown, seconds: unknown, bytes: unknown) => {
494|     if (!isText(id, 128) || !isText(clientKey, 64) || (type !== 'audio/mp4' && type !== 'audio/webm' && type !== 'audio/ogg')) throw new Error('Audio no válido.');
495|     if (!(bytes instanceof Uint8Array) || typeof seconds !== 'number') throw new Error('Audio no válido.');
496|     return needClient().sendAudio(id, clientKey, { type, seconds, bytes });
497|   });
498| 
499|   // Marcos picks a PDF in the system dialog (the window never sees a path); it is checked, cut up, sealed and sent.
500|   handle('chat:sendPdf', async (id: unknown, clientKey: unknown) => {
501|     if (!isText(id, 128) || !isText(clientKey, 64)) throw new Error('Cliente no válido.');
502|     if (!win) throw new Error('No hay ventana.');
503|     const picked = await dialog.showOpenDialog(win, { title: 'Elige el PDF de la dieta', properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
504|     const chosen = picked.filePaths[0];
505|     if (picked.canceled || !chosen) return { sent: false as const };
506|     const stat = await fs.stat(chosen);
507|     if (stat.size > PDF_MAX_BYTES) throw new Error('El PDF pesa más de 10 MB. Comprímelo y vuelve a intentarlo.');
508|     const bytes = new Uint8Array(await fs.readFile(chosen));
509|     try {
510|       await needClient().sendPdf(id, clientKey, path.basename(chosen), bytes);
511|     } catch (error) {
512|       if (error instanceof Error && error.message === 'not_pdf') throw new Error('Ese archivo no es un PDF.');
513|       if (error instanceof Error && error.message === 'too_big') throw new Error('El PDF pesa más de 10 MB. Comprímelo y vuelve a intentarlo.');
514|       if (error instanceof Error && error.message === 'empty') throw new Error('Ese archivo está vacío.');
515|       throw error;
516|     }
517|     return { sent: true as const };
518|   });
519| 
520|   handle('chat:whatsappText', async () => whatsappReply(WHATSAPP));
521| 
522|   handle('template:load', async () => {
523|     const foods = LOCAL_FOODS.map((f) => ({ id: f.id, name: f.name.es })).sort((a, b) => a.name.localeCompare(b.name, 'es'));
524|     const exercises = EXERCISES.map((e) => ({ id: e.id, name: e.name.es }));
525|     const example = exampleTemplate();
526|     let template = example;
527|     let source: 'published' | 'example' | 'extended' = 'example';
528|     let tipsFromExample = false;
529|     try {
530|       const res = await fetch(`${settings.server}/v1/content/guide-template`);
531|       if (res.ok) {
532|         const served = (await res.json()) as { body: string };
533|         const raw: unknown = JSON.parse(served.body);
534|         // A challenge published when it lasted 21 days: opened with days 22 to 28 from the example, to review and publish.
535|         const legacy = extendLegacyTemplate(raw, template);
536|         template = parseGuideTemplate(legacy ?? raw, templateCatalog());
537|         source = legacy ? 'extended' : 'published';
538|         // Published before the daily tips existed: each empty tip starts from the example's, for Marcos to review.
539|         const filled = fillTipsFromExample(template, example);
540|         template = filled.template;
541|         tipsFromExample = filled.filled > 0;
542|       }
543|     } catch {
544|       // Offline or nothing published: start from the example.
545|     }
546|     return { template, source, foods, exercises, tipsFromExample };
547|   });
548| 
549|   handle('template:publish', async (raw: unknown) => {
550|     let template;
551|     try {
552|       template = parseGuideTemplate(raw, templateCatalog());
553|     } catch (e) {
554|       throw new Error(`Al reto le falta algo (${e instanceof Error ? e.message.replace('bad_template:', '') : 'revisa los días'}).`);
555|     }
556|     return needClient().request<{ ok: boolean; id: string; publishedAt: number }>('/v1/coach-app/template-put', { template });
557|   });
558| 
559|   handle('plans:list', async (id: unknown) => {
560|     if (!isText(id, 128)) throw new Error('Cliente no válido.');
561|     return needClient().plans(id);
562|   });
563| 
564|   handle('plans:send', async (id: unknown, clientKey: unknown, content: unknown, planId: unknown) => {
565|     if (!isText(id, 128) || !isText(clientKey, 64)) throw new Error('Cliente no válido.');
566|     if (planId !== undefined && planId !== null && !isText(planId, 64)) throw new Error('Plan no válido.');
567|     try {
568|       return await needClient().sendPlan(id, clientKey, parsePlanContent(content), (planId as string | null) ?? undefined);
569|     } catch (e) {
570|       if (e instanceof Error && e.message.startsWith('bad_plan')) throw new Error('Al plan le falta algo: revisa el título y que cada día tenga contenido.');
571|       throw e;
572|     }
573|   });
574| 
575|   handle('plans:delete', async (id: unknown, planId: unknown) => {
576|     if (!isText(id, 128) || !isText(planId, 64)) throw new Error('Plan no válido.');
577|     return needClient().deletePlan(id, planId);
578|   });
579| 
580|   /* Planes por hacer (phase C): the purchases, their form, the plan and the two steps out of «in_review». */
581| 
582|   handle('services:list', (includeTest: unknown) =>
583|     plansOnly(async () => {
584|       // Sandbox (test) purchases only when the window asks for them; they come marked «test».
585|       const { services, clientPurchases } = await needClient().services({ includeTest: includeTest === true });
586|       return {
587|         services: services.map((s) => ({ ...s, name: settings.names[s.client] ?? null })),
588|         clientPurchases: (clientPurchases ?? []).map((p) => ({ ...p, name: settings.names[p.client] ?? null })),
589|       };
590|     }),
591|   );
592| 
593|   // The weekly limit on new coach plans (owner, 7 Dec 2026): read it, or change it (an integer 0–500).
594|   handle('services:planLimit', (limit: unknown) =>
595|     plansOnly(async () => {
596|       if (limit !== undefined && limit !== null && !(Number.isInteger(limit) && (limit as number) >= 0 && (limit as number) <= 500)) {
597|         throw new Error('El cupo debe ser un número entero entre 0 y 500.');
598|       }
599|       return needClient().planLimit(typeof limit === 'number' ? limit : undefined);
600|     }),
601|   );
602| 
603|   handle('services:intake', (serviceId: unknown) =>
604|     plansOnly(async () => {
605|       if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
606|       const { clientKey, formOf } = await serviceWithKey(serviceId);
607|       const res = await needClient().intake(serviceId, clientKey, formOf);
608|       if (!res.ok) throw new Error('No se pudo abrir el formulario de este cliente.');
609|       // The language the client filled it in: the plan PDF's default when the server does not know the phone's (point 53).
610|       return { form: res.form, updatedAt: res.updatedAt, locale: intakeLocale(res.form.items, { es: provisionalQuestions('es'), en: provisionalQuestions('en') }) };
611|     }),
612|   );
613| 
614|   // «Entregar plan» (audit point 51): one action. The plan is sealed and uploaded for this purchase (no notice while it
615|   // is being prepared), then the purchase moves to «delivered», which sends the only notice. A retry is safe: the plan
616|   // id is always the same, so a second upload replaces the first, and a plan already delivered is not moved again.
617|   //
618|   // The plan's PDF (audit point 53) is printed here first, before anything leaves the PC (a print that fails leaves
619|   // nothing half-delivered: Marcos may then deliver without it, `withPdf: false`). Its sealed parts go up as that plan's
620|   // file (no message, no notice), and the plan carries the PDF's header, so «Mi plan» offers «Descargar PDF».
621|   handle('services:deliver', (serviceId: unknown, content: unknown, options: unknown) =>
622|     plansOnly(async () => {
623|       if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
624|       let plan;
625|       try {
626|         plan = parsePlanContent(content);
627|       } catch (e) {
628|         throw new Error(planProblem(e));
629|       }
630|       if (plan.v !== 2) throw new Error('Este plan se prepara en «Planes por hacer» con el formato nuevo (v:2).');
631|       const opts = (options && typeof options === 'object' ? options : {}) as { locale?: unknown; withPdf?: unknown };
632|       const { service, clientKey } = await serviceWithKey(serviceId);
633|       if (service.state !== 'in_review') throw new Error('Este plan ya no está por preparar.');
634|       // L2-24: a new plan has at most 12 weeks (16 only for a purchase of the retired 16 weeks), as the editor allows.
635|       const maxWeeks = maxPlanWeeks(service.weeks);
636|       if (plan.weeks !== undefined && plan.weeks > maxWeeks) throw new Error(planProblem(new Error(`bad_plan:weeks_max_${maxWeeks}`)));
637|       const planId = `svcplan_${serviceId}`;
638|       if (opts.withPdf !== false) {
639|         let printed;
640|         try {
641|           printed = await planPdfFor(service, clientKey, plan, opts.locale);
642|         } catch {
643|           throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar el plan sin PDF.');
644|         }
645|         const pdf = await needClient().uploadPlanPdf(service.client, clientKey, planId, printed.name, printed.bytes);
646|         plan = { ...plan, pdf };
647|       }
648|       await needClient().sendPlan(service.client, clientKey, plan, planId, serviceId);
649|       const res = await needClient().setServiceStatus(serviceId, 'delivered');
650|       if (drafts[serviceId]) {
651|         delete drafts[serviceId];
652|         await saveDrafts().catch(() => undefined);
653|       }
654|       return { notified: res.notified, pdf: plan.v === 2 && plan.pdf !== undefined };
655|     }),
656|   );
657| 
658|   // «Ver PDF»: the same PDF the client would get, saved where Marcos chooses and opened, before delivering.
659|   handle('services:previewPdf', (serviceId: unknown, content: unknown, locale: unknown) =>
660|     plansOnly(async () => {
661|       if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
662|       if (!win) throw new Error('No hay ventana.');
663|       let plan;
664|       try {
665|         plan = parsePlanContent(content);
666|       } catch (e) {
667|         throw new Error(planProblem(e));
668|       }
669|       const { service, clientKey } = await serviceWithKey(serviceId);
670|       const printed = await planPdfFor(service, clientKey, plan, locale);
671|       const target = await dialog.showSaveDialog(win, { title: 'Guardar el PDF del plan', defaultPath: printed.name, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
672|       if (target.canceled || !target.filePath) return { saved: false };
673|       await fs.writeFile(target.filePath, printed.bytes);
674|       void shell.openPath(target.filePath);
675|       return { saved: true };
676|     }),
677|   );
678| 
679|   // Who attends a plan (audit point 65): Marcos or Génesis. A label for the client and the filter, not access.
680|   handle('services:setCoach', (serviceId: unknown, coach: unknown) =>
681|     plansOnly(async () => {
682|       if (!isServiceId(serviceId) || !isCoachId(coach)) throw new Error('Coach no válido.');
683|       const res = await needClient().setServiceCoach(serviceId, coach);
684|       coachCache = null;
685|       return res;
686|     }),
687|   );
688| 
689|   // What the Central did on one plan (server's insert-only record): read-only, there is nothing to change or delete.
690|   handle('services:history', (serviceId: unknown) =>
691|     plansOnly(async () => {
692|       if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
693|       return needClient().serviceHistory(serviceId);
694|     }),
695|   );
696| 
697|   handle('settings:coachFilter', async (filter: unknown) => {
698|     if (filter !== undefined) {
699|       if (!isCoachFilter(filter)) throw new Error('Filtro no válido.');
700|       settings.coachFilter = filter;
701|       await writeProtected('settings.bin', settings);
702|     }
703|     return settings.coachFilter ?? 'all';
704|   });
705| 
706|   // «Nueva versión» (point 48): the plan as the client has it now (opened with Marcos's key) and its version number.
707|   handle('services:currentPlan', (serviceId: unknown) =>
708|     plansOnly(async () => {
709|       if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
710|       const { service } = await serviceWithKey(serviceId);
711|       if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan todavía no se entregó.');
712|       const current = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
713|       if (!current) throw new Error('No encontramos el plan entregado para esta compra.');
714|       if (!current.ok || !current.plan) throw new Error('No se pudo abrir el plan entregado con la llave de esta PC.');
715|       return { version: current.version, plan: current.plan };
716|     }),
717|   );
718| 
719|   // «Entregar versión N» (point 48): sealed for the client and uploaded as the next version; the earlier ones stay as
720|   // they were on the server and the client gets «Tu plan se actualizó», without content. The version number comes from
721|   // the draft (fixed when «Nueva versión» was pressed), so a retry after a lost answer never makes a second version.
722|   handle('services:deliverVersion', (serviceId: unknown, content: unknown, options: unknown) =>
723|     plansOnly(async () => {
724|       if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
725|       let plan;
726|       try {
727|         plan = parsePlanContent(content);
728|       } catch (e) {
729|         throw new Error(planProblem(e));
730|       }
731|       if (plan.v !== 2 || !plan.version || plan.version < 2) throw new Error(planProblem(new Error('bad_plan:planVersion')));
732|       if (!plan.changes) throw new Error(planProblem(new Error('bad_plan:changes_missing')));
733|       const { service, clientKey } = await serviceWithKey(serviceId);
734|       if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan ya no admite versiones nuevas.');
735|       // Point 53: each version carries its own PDF, made and uploaded as services:deliver does, before sealing. The draft
736|       // never carries the previous version's PDF (planToDraft), so the reference always matches this version's file.
737|       const opts = (options && typeof options === 'object' ? options : {}) as { locale?: unknown; withPdf?: unknown };
738|       const { pdf: _previous, ...withoutPdf } = plan;
739|       let toSeal: PlanContent = withoutPdf;
740|       // A retry after a lost answer: the server already holds this version. Its PDF id is fixed per plan, so uploading
741|       // again would replace the file the delivered version names; answer from what is stored instead.
742|       const stored = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
743|       if (stored?.ok && stored.plan && toSeal.v === 2 && toSeal.version !== undefined && stored.version > toSeal.version) {
744|         throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
745|       }
746|       if (stored?.ok && stored.plan && stored.version === toSeal.version) {
747|         if (!samePlanApartFromPdf(stored.plan, toSeal)) throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
748|         if (drafts[serviceId]) {
749|           delete drafts[serviceId];
750|           await saveDrafts().catch(() => undefined);
751|         }
752|         return { notified: false, version: plan.version, pdf: stored.plan.v === 2 && stored.plan.pdf !== undefined };
753|       }
754|       if (opts.withPdf !== false) {
755|         let printed;
756|         try {
757|           printed = await planPdfFor(service, clientKey, withoutPdf, opts.locale);
758|         } catch {
759|           throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar la versión sin PDF.');
760|         }
761|         const pdf = await needClient().uploadPlanPdf(service.client, clientKey, `svcplan_${serviceId}`, printed.name, printed.bytes);
762|         toSeal = { ...withoutPdf, pdf };
763|       }
764|       let res;
765|       try {
766|         res = await needClient().sendPlanVersion(service.client, clientKey, serviceId, toSeal);
767|       } catch (e) {
768|         if (e instanceof Error && e.message === 'version_conflict') throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
769|         if (e instanceof ServerError && e.code === 'version_conflict') throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
770|         throw e;
771|       }
772|       if (drafts[serviceId]) {
773|         delete drafts[serviceId];
774|         await saveDrafts().catch(() => undefined);
775|       }
776|       return { notified: res.notified, version: res.version, pdf: toSeal.v === 2 && toSeal.pdf !== undefined };
777|     }),
778|   );
779| 
780|   handle('drafts:load', async () => drafts);
781| 
782|   // Autosave from the window: a draft with nothing typed is removed instead of kept.
783|   handle('drafts:save', async (serviceId: unknown, raw: unknown) => {
784|     if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
785|     const draft = raw === null ? null : cleanDraft(raw);
786|     if (draft && draftHasContent(draft)) {
787|       if (!(serviceId in drafts) && Object.keys(drafts).length >= DRAFT_LIMITS.plans) throw new Error('Hay demasiados borradores guardados.');
788|       drafts[serviceId] = draft;
789|     } else if (drafts[serviceId]) delete drafts[serviceId];
790|     else return { saved: true };
791|     await saveDrafts();
792|     return { saved: true };
793|   });
794| 
795|   handle('services:status', (serviceId: unknown, to: unknown) =>
796|     plansOnly(async () => {
797|       if (!isServiceId(serviceId) || (to !== 'delivered' && to !== 'not_viable')) throw new Error('Plan no válido.');
798|       return needClient().setServiceStatus(serviceId, to);
799|     }),
800|   );
801| }
802| 
803| async function poll(): Promise<void> {
804|   if (!client) return;
805|   try {
806|     const { threads } = await client.threads();
807|     const unread = threads.reduce((s, t) => s + (t.unread ?? 0), 0);
808|     if (lastUnread >= 0 && unread > lastUnread && Notification.isSupported()) {
809|       // No names or text in the system notification: anyone near the screen could read it.
810|       new Notification({ title: 'Central de Marcos', body: 'Tienes un mensaje nuevo de un cliente.' }).show();
811|     }
812|     lastUnread = unread;
813|     await autoRound(assistantHost, threads);
814|     win?.webContents.send('chat:changed');
815|   } catch {
816|     // Offline or chat off: tried again on the next round.
817|   }
818| }
819| 
820| async function createWindow(): Promise<void> {
821|   win = new BrowserWindow({
822|     width: 1200,
823|     height: 800,
824|     title: 'Central de Marcos',
825|     webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, spellcheck: true },
826|   });
827|   win.removeMenu();
828|   // Only our own page; links to WhatsApp open in the browser, nothing else opens.
829|   win.webContents.setWindowOpenHandler(({ url }) => {
830|     if (/^https:\/\/wa\.me\/\d+$/.test(url)) void shell.openExternal(url);
831|     return { action: 'deny' };
832|   });
833|   win.webContents.on('will-navigate', (e) => e.preventDefault());
834|   await win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
835| }
836| 
837| app.whenReady().then(async () => {
838|   // Microphone for voice notes; every other permission (camera, location, notifications from the page…) is refused.
839|   session.defaultSession.setPermissionRequestHandler((_wc, permission, done, details) => {
840|     done(permission === 'media' && (details as { mediaTypes?: string[] }).mediaTypes?.every((t) => t === 'audio') === true);
841|   });
842|   ({ keys, state: keyFile } = await loadKeys());
843|   settings = { ...settings, ...((await readProtected<Settings>('settings.bin')) ?? {}) };
844|   settings.assistant = cleanAssistant(settings.assistant);
845|   const storedDrafts = await readProtected<unknown>('drafts.bin');
846|   // A drafts.bin that exists but does not open (another Windows user, a damaged file) is set aside, never overwritten.
847|   if (storedDrafts === null && (await fileExists('drafts.bin'))) await fs.rename(file('drafts.bin'), file(`drafts.bin.no-se-pudo-abrir-${Date.now()}`)).catch(() => undefined);
848|   drafts = cleanDrafts(storedDrafts);
849|   // The per-client maps are rebuilt with only real client ids as keys (a damaged or hand-edited file cannot add `__proto__` & co).
850|   settings.names = cleanByClient(settings.names, (v) => (typeof v === 'string' && v.length <= 80 ? v : null));
851|   settings.notes = cleanByClient(settings.notes, (v) => cleanNote(v) || null);
852|   settings.tags = cleanByClient(settings.tags, (v) => {
853|     const t = cleanTags(v);
854|     return t.length > 0 ? t : null;
855|   });
856|   if (!isCoachFilter(settings.coachFilter)) delete settings.coachFilter;
857|   settings.clientKeys = cleanByClient(settings.clientKeys, (v) => (typeof v === 'string' && v.length > 0 && v.length <= 128 ? v : null));
858|   connect();
859|   registerIpc();
860|   await createWindow();
861|   setInterval(() => void poll(), POLL_MS);
862|   void poll();
863| });
864| 
865| // The last draft save (fired as the window closes) is let in and finished before quitting, so it is not cut off.
866| app.on('window-all-closed', () => {
867|   setTimeout(() => void draftsWrite.finally(() => app.quit()), 300);
868| });
```

### FILE: coach-app/src/preload.ts (commit 82969997)
```ts
 1| /* Central de Marcos: the only bridge between the window and the main process. A fixed list of channels. */
 2| import { contextBridge, ipcRenderer } from 'electron';
 3| 
 4| const CHANNELS = [
 5|   'setup:status',
 6|   'setup:create',
 7|   'setup:publicKeys',
 8|   'setup:backup',
 9|   'setup:restore',
10|   'settings:server',
11|   'clients:name',
12|   'clients:care',
13|   'clients:acceptKey',
14|   'replies:list',
15|   'replies:save',
16|   'chat:threads',
17|   'chat:messages',
18|   'chat:sendText',
19|   'chat:sendAudio',
20|   'chat:sendPdf',
21|   'chat:checkinPhoto',
22|   'chat:whatsappText',
23|   'plans:list',
24|   'plans:send',
25|   'plans:delete',
26|   'template:load',
27|   'template:publish',
28|   'services:list',
29|   'services:intake',
30|   'services:deliver',
31|   'services:currentPlan',
32|   'services:deliverVersion',
33|   'drafts:load',
34|   'drafts:save',
35|   'services:status',
36|   'services:previewPdf',
37|   'services:setCoach',
38|   'services:history',
39|   'services:planLimit',
40|   'settings:coachFilter',
41|   'assistant:settings',
42|   'assistant:setAuto',
43|   'assistant:setFaq',
44|   'assistant:draft',
45|   'assistant:summary',
46|   'assistant:today',
47|   'assistant:setExcluded',
48|   'assistant:isExcluded',
49| ] as const;
50| 
51| contextBridge.exposeInMainWorld('central', {
52|   invoke: (channel: string, ...args: unknown[]) => {
53|     if (!(CHANNELS as readonly string[]).includes(channel)) return Promise.resolve({ ok: false, error: 'Canal no permitido.' });
54|     return ipcRenderer.invoke(channel, ...args);
55|   },
56|   onChanged: (fn: () => void) => {
57|     ipcRenderer.on('chat:changed', () => fn());
58|   },
59| });
```

### FILE: coach-app/src/renderer/app.ts (commit d3f73ae7)
```ts
   1| /*
   2|  * Central de Marcos, the window (docs/CENTRAL_COACH.md, batch C4). Plain DOM, no remote code. It never sees the
   3|  * keys: it asks the main process through window.central (preload.ts). Everything a client wrote is put on screen
   4|  * with textContent, never as HTML.
   5|  */
   6| import { checkInDisplayText, parseCheckIn, type CheckIn } from '../../../src/lib/checkin';
   7| import { brandWarnings, fillReply } from '../clientCare';
   8| import { assistantPane, assistBar, type Ui } from './assistantUi';
   9| import { answerText, type Answer } from '../../../src/lib/intakeForm';
  10| import { exerciseNameIndex } from '../../../src/lib/ownExercises';
  11| import { lineOf } from '../../../src/lib/serviceCatalog';
  12| import { isPlanTemplateId, PLAN_TEMPLATE_LABELS, PLAN_TEMPLATE_PART_LABELS, planTemplate, templatePart, templatesFor, type PlanTemplatePart } from '../../../src/lib/planTemplates';
  13| import { type PlanContent } from '../../../src/lib/planContent';
  14| import { LEGACY_TEMPLATE_DAYS, TEMPLATE_DAYS } from '../../../src/lib/guideTemplate';
  15| import { TIP_MAX_CHARS } from '../../../src/lib/guideTips';
  16| import { COACH_IDS, COACHES, coachIdOf, filterByCoach, isCoachFilter, type CoachFilter, type CoachId } from '../../../src/lib/coaches';
  17| import { auditLine, byUrgency, CHANGES_MAX, draftHasContent, draftToPlan, emptyDay, emptyDraft, exerciseVideoWarnings, groupServices, maxPlanWeeks, MEAL_NAMES as PLAN_MEALS, planProblem, videoWarningText, refundedNote, planToDraft, productLabel, renewalNote, SERVICE_STATE_NAMES, todoCountdown, versionDraftToPlan, templateToDraft, type AuditEntryView, type DayDraft, type LibraryExercise, type PlanDraft } from '../todoPlans';
  18| 
  19| type Result<T> = { ok: true; data: T } | { ok: false; error: string };
  20| type Central = { invoke<T>(channel: string, ...args: unknown[]): Promise<Result<T>>; onChanged(fn: () => void): void };
  21| declare global {
  22|   interface Window {
  23|     central: Central;
  24|   }
  25| }
  26| 
  27| type Attention = { reason: 'waiting' | 'quiet'; days: number; order: number };
  28| /** A client whose chat key is not the one this PC first saw (audit B1): sending is blocked until Marcos accepts it. */
  29| type KeyChange = { knownCode: string; offeredCode: string };
  30| type Thread = { client: string; clientKey: string; lastAt: number | null; unread: number; name: string | null; note: string; tags: string[]; attention: Attention | null; keyChange: KeyChange | null; coach?: string | null };
  31| type Msg = { seq: number; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; createdAt: number; ok: boolean; text?: string; pdf?: { name: string; size: number }; audio?: { type: string; seconds: number; base64: string } };
  32| 
  33| const root = document.getElementById('app')!;
  34| let threads: Thread[] = [];
  35| let current: Thread | null = null;
  36| let view: 'chat' | 'plans' = 'chat';
  37| let section: 'clients' | 'challenge' | 'replies' | 'todo' | 'assistant' = 'clients';
  38| let search = '';
  39| let replies: string[] = [];
  40| let error = '';
  41| /** «Mis clientes» (audit point 65): everyone, or only one coach's clients; remembered on this PC (settings.bin). */
  42| let coachFilter: CoachFilter = 'all';
  43| 
  44| function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...children: (Node | string | null)[]) {
  45|   const node = document.createElement(tag);
  46|   const { class: cls, ...rest } = props;
  47|   Object.assign(node, rest);
  48|   if (cls) node.className = cls;
  49|   for (const c of children) if (c !== null) node.append(c);
  50|   return node;
  51| }
  52| 
  53| async function call<T>(channel: string, ...args: unknown[]): Promise<T | null> {
  54|   const res = await window.central.invoke<T>(channel, ...args);
  55|   if (!res.ok) {
  56|     error = res.error;
  57|     return null;
  58|   }
  59|   error = '';
  60|   return res.data;
  61| }
  62| 
  63| const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '');
  64| const shortId = (id: string) => `Cliente ${id.slice(-6)}`;
  65| 
  66| /* ---------- first run: key, public keys, backup ---------- */
  67| 
  68| type KeyFile = 'missing' | 'ok' | 'unreadable';
  69| 
  70| async function setup(): Promise<void> {
  71|   const status = await call<{ hasKeys: boolean; keyFile: KeyFile; backupDone: boolean; encryption: boolean }>('setup:status');
  72|   if (!status) {
  73|     root.replaceChildren(el('div', { class: 'card' }, el('h1', { textContent: 'Central de Marcos' }), errorLine()));
  74|     return;
  75|   }
  76|   if (!status.encryption) {
  77|     root.replaceChildren(el('div', { class: 'card' }, el('h1', { textContent: 'No se puede guardar la llave' }), el('p', { textContent: 'Este equipo no ofrece la protección del sistema para guardar la llave. Usa una cuenta de Windows con contraseña.' })));
  78|     return;
  79|   }
  80|   if (!status.hasKeys) return renderWelcome(status.keyFile === 'unreadable');
  81|   if (!status.backupDone) return renderBackup();
  82|   const filter = await call<CoachFilter>('settings:coachFilter');
  83|   if (isCoachFilter(filter)) coachFilter = filter;
  84|   await renderMain();
  85| }
  86| 
  87| /** Who attends a client or a plan, by name (a client without a plan: the default coach). */
  88| const coachName = (v: unknown) => COACHES[coachIdOf(v)].name;
  89| const coachMap = (list: readonly { client: string; coach?: string | null }[]) => new Map(list.map((x) => [x.client, coachIdOf(x.coach)] as [string, CoachId]));
  90| 
  91| /** «Ver clientes de: Todos / Marcos Feliz / Génesis Vargas» (the same filter for the chat list and «Planes por hacer»). */
  92| function coachFilterPicker(): HTMLElement {
  93|   const pick = el('select', { 'aria-label': 'Ver clientes de' } as Partial<HTMLSelectElement>);
  94|   pick.append(el('option', { value: 'all', textContent: 'Todos los clientes' }));
  95|   for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: `Clientes de ${COACHES[id].name}` }));
  96|   pick.value = coachFilter;
  97|   pick.onchange = async () => {
  98|     if (!isCoachFilter(pick.value)) return;
  99|     coachFilter = pick.value;
 100|     await call('settings:coachFilter', coachFilter);
 101|     void renderMain();
 102|   };
 103|   return el('label', { class: 'muted' }, 'Ver ', pick);
 104| }
 105| 
 106| /** Shows a message on the form that is open, without drawing the screen again (which would lose it). */
 107| function say(line: HTMLElement, text: string, tone: 'error' | 'muted'): void {
 108|   line.className = tone;
 109|   line.setAttribute('role', tone === 'error' ? 'alert' : 'status');
 110|   line.textContent = text;
 111| }
 112| 
 113| /**
 114|  * First run, or a PC whose keys.bin cannot be opened. With an unreadable file there is no «Crear»: a new key would make
 115|  * every message sealed for the old one unreadable for good, so only the copy can bring it back (audit F3).
 116|  */
 117| function renderWelcome(unreadable = false): void {
 118|   const create = el('button', { textContent: 'Crear la llave de este programa' });
 119|   const restore = el('button', { textContent: 'Ya tengo una copia de la llave', class: 'ghost' });
 120|   const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia', autocomplete: 'off' });
 121|   const line = errorLine();
 122|   error = '';
 123|   line.textContent = '';
 124|   const busy = (on: boolean) => {
 125|     create.disabled = on;
 126|     restore.disabled = on;
 127|     phrase.disabled = on;
 128|   };
 129|   create.onclick = async () => {
 130|     busy(true);
 131|     say(line, 'Creando la llave…', 'muted');
 132|     const r = await call('setup:create');
 133|     busy(false);
 134|     if (r !== null) return void renderBackup();
 135|     say(line, error || 'No se pudo crear la llave.', 'error');
 136|   };
 137|   restore.onclick = async () => {
 138|     if (!phrase.value) return say(line, 'Escribe la frase de la copia.', 'error');
 139|     busy(true);
 140|     restore.textContent = 'Recuperando…';
 141|     say(line, '', 'muted');
 142|     const r = await call<{ restored: boolean }>('setup:restore', phrase.value);
 143|     busy(false);
 144|     restore.textContent = 'Ya tengo una copia de la llave';
 145|     if (r?.restored) return void renderMain();
 146|     if (r && !r.restored) return say(line, 'No elegiste ningún archivo. La llave no cambió.', 'muted');
 147|     say(line, error || 'No se pudo recuperar la llave.', 'error');
 148|   };
 149|   root.replaceChildren(
 150|     el('div', { class: 'card' },
 151|       el('h1', { textContent: 'Central de Marcos' }),
 152|       unreadable
 153|         ? el('p', { class: 'error', role: 'alert', textContent: 'Esta PC ya tiene un archivo de llave, pero no se pudo abrir (otra cuenta de Windows o un archivo dañado). No se crea otra llave encima: recupérala desde tu copia. El archivo actual se guarda aparte, sin borrarlo.' })
 154|         : el('p', { textContent: 'Este programa guarda la llave que abre los mensajes de tus clientes. Solo existe en esta PC: ni el servidor ni nadie más puede leerlos.' }),
 155|       unreadable ? null : create,
 156|       el('p', { class: 'muted', textContent: unreadable ? 'Abre la copia de la llave:' : 'Si ya la creaste en otra PC, abre su copia:' }),
 157|       phrase,
 158|       restore,
 159|       line,
 160|     ),
 161|   );
 162| }
 163| 
 164| async function renderBackup(): Promise<void> {
 165|   const pub = await call<{ COACH_APP_PUBLIC_KEY: string; COACH_BOX_KEY: string; safetyCode: string }>('setup:publicKeys');
 166|   const a = el('input', { type: 'password', placeholder: 'Frase de al menos 12 caracteres', autocomplete: 'new-password' });
 167|   const b = el('input', { type: 'password', placeholder: 'Repite la frase', autocomplete: 'new-password' });
 168|   const save = el('button', { textContent: 'Guardar la copia de la llave' });
 169|   const line = errorLine();
 170|   save.onclick = async () => {
 171|     if (a.value !== b.value) return say(line, 'Las dos frases no son iguales.', 'error');
 172|     save.disabled = true;
 173|     say(line, '', 'muted');
 174|     const r = await call<{ saved: boolean }>('setup:backup', a.value);
 175|     save.disabled = false;
 176|     if (r?.saved) return void renderMain();
 177|     if (r && !r.saved) return say(line, 'No se guardó la copia: no elegiste dónde.', 'muted');
 178|     say(line, error || 'No se pudo guardar la copia.', 'error');
 179|   };
 180|   root.replaceChildren(
 181|     el('div', { class: 'card' },
 182|       el('h1', { textContent: 'Guarda una copia de la llave' }),
 183|       el('p', { textContent: 'Si pierdes esta PC sin copia, nadie podrá recuperar los mensajes, ni siquiera Claude. Guarda la copia en un USB o en tu nube, y la frase en un lugar distinto.' }),
 184|       a, b, save,
 185|       el('h2', { textContent: 'Para el servidor (no son secretas)' }),
 186|       el('p', { class: 'muted', textContent: 'Pásaselas a Claude para encender el chat:' }),
 187|       el('div', { class: 'code', textContent: `COACH_APP_PUBLIC_KEY = ${pub?.COACH_APP_PUBLIC_KEY ?? ''}` }),
 188|       el('div', { class: 'code', textContent: `COACH_BOX_KEY = ${pub?.COACH_BOX_KEY ?? ''}` }),
 189|       el('p', { class: 'muted', textContent: `Código de seguridad: ${pub?.safetyCode ?? ''}` }),
 190|       line,
 191|     ),
 192|   );
 193| }
 194| 
 195| /* ---------- clients and chat ---------- */
 196| 
 197| async function renderMain(): Promise<void> {
 198|   threads = (await call<Thread[]>('chat:threads')) ?? threads;
 199|   // The selected client follows the fresh list: its key (and a key change) must never come from an old copy.
 200|   if (current) current = threads.find((t) => t.client === current!.client) ?? current;
 201|   const q = search.trim().toLowerCase();
 202|   const mine = filterByCoach(threads, coachMap(threads), coachFilter);
 203|   const shown = q ? mine.filter((t) => (t.name ?? shortId(t.client)).toLowerCase().includes(q) || t.tags.some((g) => g.includes(q))) : mine;
 204|   const urgent = shown.filter((t) => t.attention).sort((a, b) => a.attention!.order - b.attention!.order);
 205| 
 206|   const find = el('input', { type: 'search', value: search, placeholder: 'Buscar por nombre o etiqueta', 'aria-label': 'Buscar cliente' } as Partial<HTMLInputElement>);
 207|   find.oninput = () => {
 208|     search = find.value;
 209|     void renderMain().then(() => {
 210|       const again = document.querySelector<HTMLInputElement>('input[type="search"]');
 211|       again?.focus();
 212|       again?.setSelectionRange(search.length, search.length);
 213|     });
 214|   };
 215|   const side = el('aside', { class: 'side' },
 216|     el('header', {}, el('h1', { textContent: 'Clientes' }), el('span', { class: 'muted', textContent: threads.length ? `${mine.length} con chat${coachFilter === 'all' ? '' : ` de ${threads.length}`}` : 'Todavía nadie te ha escrito.' }), coachFilterPicker(), find, todoButton(), challengeButton(), repliesButton(), assistantButton()),
 217|     urgent.length ? el('h2', { class: 'group', textContent: `Necesitan atención (${urgent.length})` }) : null,
 218|     urgent.length ? clientList(urgent, true) : null,
 219|     el('h2', { class: 'group', textContent: coachFilter === 'all' ? 'Todos' : `De ${COACHES[coachFilter].first}` }),
 220|     clientList(shown, false),
 221|   );
 222|   const right =
 223|     section === 'todo' ? await todoPane()
 224|     : section === 'challenge' ? await challengePane()
 225|     : section === 'replies' ? repliesPane()
 226|     : section === 'assistant' ? await assistantPane(assistantUi)
 227|     : current ? await (view === 'plans' ? plansPane(current) : chatPane(current))
 228|     : el('section', { class: 'empty' }, el('p', { textContent: error || 'Elige un cliente para ver su chat.' }));
 229|   root.replaceChildren(el('div', { class: 'layout' }, side, right));
 230| }
 231| 
 232| function attentionText(a: Attention): string {
 233|   if (a.reason === 'waiting') return a.days === 0 ? 'Te escribió hoy' : `Esperando respuesta · ${a.days} d`;
 234|   return `Sin noticias hace ${a.days} días`;
 235| }
 236| 
 237| function clientList(list: Thread[], withReason: boolean): HTMLElement {
 238|   const ul = el('ul', { role: 'list' });
 239|   for (const t of list) {
 240|     const label = el('span', { class: 'who' }, el('span', { textContent: t.name ?? shortId(t.client) }));
 241|     if (t.keyChange) label.append(el('small', { class: 'error', textContent: 'Su llave cambió: revisa antes de escribirle' }));
 242|     else if (withReason && t.attention) label.append(el('small', { class: t.attention.reason, textContent: attentionText(t.attention) }));
 243|     else if (t.tags.length) label.append(el('small', { class: 'muted', textContent: t.tags.join(' · ') }));
 244|     // With everyone in the list, who attends each one (only clients with a plan have a coach on the server).
 245|     if (coachFilter === 'all' && t.coach) label.append(el('small', { class: 'muted', textContent: `Atiende ${coachName(t.coach)}` }));
 246|     const item = el('li', { tabIndex: 0 }, label, t.unread ? el('span', { class: 'badge', textContent: String(t.unread) }) : null);
 247|     item.setAttribute('aria-current', String(current?.client === t.client));
 248|     item.onclick = item.onkeydown = (e: Event) => {
 249|       if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
 250|       current = t;
 251|       view = 'chat';
 252|       section = 'clients';
 253|       void renderMain();
 254|     };
 255|     ul.append(item);
 256|   }
 257|   return ul;
 258| }
 259| 
 260| async function chatPane(t: Thread): Promise<HTMLElement> {
 261|   // Open on the newest page (a long thread must not show only its oldest 100), then follow by cursor.
 262|   const res = await call<{ messages: Msg[]; more: boolean; clientKey: string; keyChange: KeyChange | null }>('chat:messages', t.client, 0, { latest: true });
 263|   const log = el('div', { class: 'log' });
 264|   const first = res?.messages ?? [];
 265|   let lastSeq = first.at(-1)?.seq ?? 0;
 266|   let oldestSeq = first[0]?.seq ?? 0;
 267|   for (const m of first) log.append(bubble(m));
 268|   const older = el('button', { class: 'ghost', textContent: 'Ver mensajes anteriores' });
 269|   older.onclick = async () => {
 270|     older.disabled = true;
 271|     const page = await call<{ messages: Msg[]; more: boolean }>('chat:messages', t.client, 0, { before: oldestSeq });
 272|     older.disabled = false;
 273|     if (!page) return;
 274|     const keep = log.scrollHeight - log.scrollTop;
 275|     const marker = older.nextSibling;
 276|     for (const m of page.messages) log.insertBefore(bubble(m), marker);
 277|     if (page.messages[0]) oldestSeq = page.messages[0].seq;
 278|     if (!page.more) older.remove();
 279|     log.scrollTop = log.scrollHeight - keep;
 280|   };
 281|   if (res?.more) log.prepend(older);
 282|   const poll = window.setInterval(async () => {
 283|     if (!log.isConnected) return window.clearInterval(poll);
 284|     const next = await call<{ messages: Msg[] }>('chat:messages', t.client, lastSeq);
 285|     if (!next || next.messages.length === 0 || !log.isConnected) return;
 286|     const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
 287|     for (const m of next.messages) if (m.seq > lastSeq) { log.append(bubble(m)); lastSeq = m.seq; }
 288|     if (atBottom) log.scrollTop = log.scrollHeight;
 289|   }, 15_000);
 290| 
 291|   const name = el('input', { value: t.name ?? '', placeholder: 'Nombre para reconocerlo', 'aria-label': 'Nombre del cliente' } as Partial<HTMLInputElement>);
 292|   name.onchange = async () => {
 293|     await call('clients:name', t.client, name.value);
 294|     void renderMain();
 295|   };
 296|   const text = el('textarea', { rows: 3, placeholder: 'Escribe tu respuesta…', maxLength: 4000 });
 297|   const send = el('button', { textContent: 'Enviar' });
 298|   const change = t.keyChange ?? res?.keyChange ?? null;
 299|   if (change) send.disabled = true;
 300|   send.onclick = async () => {
 301|     if (change || !text.value.trim()) return;
 302|     send.disabled = true;
 303|     if ((await call('chat:sendText', t.client, t.clientKey, text.value)) !== null) text.value = '';
 304|     void renderMain();
 305|   };
 306|   const whatsapp = el('button', { class: 'ghost', textContent: 'Sigamos por WhatsApp' });
 307|   whatsapp.onclick = async () => {
 308|     text.value = (await call<string>('chat:whatsappText')) ?? '';
 309|     text.focus();
 310|   };
 311|   const record = recorder(t);
 312|   const quick = await savedReplyPicker(t, text);
 313| 
 314|   setTimeout(() => (log.scrollTop = log.scrollHeight));
 315|   return el('section', { class: 'chat with-notes' },
 316|     el('header', {}, el('h2', { textContent: t.name ?? shortId(t.client) }), t.coach ? el('span', { class: 'muted', textContent: `Atiende: ${coachName(t.coach)}` }) : null, name, plansButton()),
 317|     change ? keyWarning(t, change) : null,
 318|     el('p', { class: 'muted e2e-note', textContent: 'Cifrado de extremo a extremo: solo los coaches (Marcos Feliz y Génesis Vargas) y tu cliente leen estos mensajes y PDF; el servidor guarda texto cifrado.' }),
 319|     el('div', { class: 'split' }, log, notesPanel(t)),
 320|     el('div', { class: 'compose' }, text, send, el('div', { class: 'row' }, quick, record, pdfButton(t), whatsapp, errorLine()), assistBar(assistantUi, t.client, text)),
 321|   );
 322| }
 323| 
 324| /**
 325|  * The client's chat key is not the one this PC first saw: nothing is sent to it (the main process refuses too) and its
 326|  * new messages are not trusted, until Marcos compares the safety code with the client by another way and accepts it.
 327|  */
 328| function keyWarning(t: Thread, change: KeyChange): HTMLElement {
 329|   const accept = el('button', { class: 'ghost', textContent: 'Ya lo comprobé con mi cliente: aceptar la llave nueva' });
 330|   const line = el('p', { class: 'muted', textContent: '' });
 331|   accept.onclick = async () => {
 332|     if (!window.confirm(`¿Tu cliente te confirmó el código ${change.offeredCode}? Acepta solo si lo comprobaste por WhatsApp o en persona.`)) return;
 333|     accept.disabled = true;
 334|     const r = await call<{ accepted: boolean }>('clients:acceptKey', t.client, change.offeredCode);
 335|     accept.disabled = false;
 336|     if (!r) return say(line, error || 'No se pudo aceptar la llave.', 'error');
 337|     t.keyChange = null;
 338|     void renderMain();
 339|   };
 340|   return el('div', { class: 'card key-warning', role: 'alert' },
 341|     el('h3', { textContent: 'La llave de chat de este cliente cambió' }),
 342|     el('p', { textContent: 'No se le envía nada (mensajes, audios, PDF ni planes) y sus mensajes nuevos no se abren hasta que lo compruebes. Puede ser un teléfono nuevo o una app reinstalada, o alguien que se hace pasar por él.' }),
 343|     el('p', { class: 'code', textContent: `Código que conocías: ${change.knownCode}` }),
 344|     el('p', { class: 'code', textContent: `Código nuevo: ${change.offeredCode}` }),
 345|     accept,
 346|     line,
 347|   );
 348| }
 349| 
 350| /** «0.0 MB» for a small PDF read as empty (PC test, 30 Nov): under 1 MB it shows KB. */
 351| function fileSize(bytes: number): string {
 352|   if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
 353|   return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
 354| }
 355| 
 356| function bubble(m: Msg): HTMLElement {
 357|   const box = el('div', { class: `msg ${m.sender}` });
 358|   if (!m.ok) box.append(el('em', { textContent: 'No se pudo leer este mensaje.' }));
 359|   else if (m.text !== undefined) {
 360|     const checkIn = m.sender === 'client' ? parseCheckIn(m.text) : null;
 361|     if (checkIn) box.append(checkInCard(checkIn, current?.client ?? null));
 362|     else box.append(checkInDisplayText(m.text));
 363|   }
 364|   else if (m.audio) {
 365|     const bin = atob(m.audio.base64);
 366|     const bytes = new Uint8Array(bin.length);
 367|     for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
 368|     const player = el('audio', { controls: true, src: URL.createObjectURL(new Blob([bytes], { type: m.audio.type })) });
 369|     box.append(player, ` ${Math.round(m.audio.seconds)} s`);
 370|   }
 371|   else if (m.pdf) box.append(el('span', { textContent: `📄 ${m.pdf.name} · ${fileSize(m.pdf.size)}` }));
 372|   box.append(el('small', { textContent: `${m.sender === 'coach' ? 'Tú' : 'Cliente'} · ${when(m.createdAt)}` }));
 373|   return box;
 374| }
 375| 
 376| /** Private notes and tags: only on this PC, never sent to the client or the server. */
 377| function notesPanel(t: Thread): HTMLElement {
 378|   const note = el('textarea', { rows: 8, value: t.note, placeholder: 'Objetivo, lesiones que te contó, lo que le funciona…', maxLength: 4000 });
 379|   note.setAttribute('aria-label', 'Notas privadas');
 380|   const tags = el('input', { value: t.tags.join(', '), placeholder: 'perder grasa, rodilla, pausa', maxLength: 250 });
 381|   tags.setAttribute('aria-label', 'Etiquetas');
 382|   const status = el('small', { class: 'muted', textContent: 'Solo en esta PC. El cliente no las ve.' });
 383|   const save = async () => {
 384|     const r = await call<{ note: string; tags: string[] }>('clients:care', t.client, note.value, tags.value);
 385|     if (r) {
 386|       t.note = r.note;
 387|       t.tags = r.tags;
 388|       tags.value = r.tags.join(', ');
 389|       status.textContent = 'Guardado. Solo en esta PC.';
 390|     } else status.textContent = error;
 391|   };
 392|   note.onchange = tags.onchange = () => void save();
 393|   return el('aside', { class: 'notes' },
 394|     el('h2', { textContent: 'Notas privadas' }), note,
 395|     el('label', {}, 'Etiquetas (separadas por comas)', tags),
 396|     el('small', { class: 'muted', textContent: 'Con la etiqueta «pausa» deja de salir en «Sin noticias».' }),
 397|     status,
 398|   );
 399| }
 400| 
 401| /** A menu with Marcos's saved replies; picking one puts it in the box to review before sending. */
 402| async function savedReplyPicker(t: Thread, box: HTMLTextAreaElement): Promise<HTMLElement> {
 403|   replies = (await call<string[]>('replies:list')) ?? replies;
 404|   const pick = el('select', {});
 405|   pick.setAttribute('aria-label', 'Respuestas guardadas');
 406|   pick.append(el('option', { value: '', textContent: '💬 Respuestas guardadas…' }));
 407|   replies.forEach((r, i) => pick.append(el('option', { value: String(i), textContent: r.length > 60 ? `${r.slice(0, 60)}…` : r })));
 408|   pick.onchange = () => {
 409|     const r = replies[Number(pick.value)];
 410|     if (r !== undefined) {
 411|       const filled = fillReply(r, t.name);
 412|       box.value = box.value.trim() ? `${box.value.trim()}\n${filled}` : filled;
 413|       box.focus();
 414|     }
 415|     pick.value = '';
 416|   };
 417|   return pick;
 418| }
 419| 
 420| const assistantUi: Ui = {
 421|   el,
 422|   call,
 423|   error: () => error,
 424|   open: (client) => {
 425|     current = threads.find((t) => t.client === client) ?? current;
 426|     view = 'chat';
 427|     section = 'clients';
 428|     void renderMain();
 429|   },
 430| };
 431| 
 432| function assistantButton(): HTMLElement {
 433|   const b = el('button', { class: 'ghost', textContent: '✨ Asistente y hoy' });
 434|   b.onclick = () => {
 435|     section = 'assistant';
 436|     current = null;
 437|     void renderMain();
 438|   };
 439|   return b;
 440| }
 441| 
 442| function repliesButton(): HTMLElement {
 443|   const b = el('button', { class: 'ghost', textContent: '💬 Respuestas guardadas' });
 444|   b.onclick = async () => {
 445|     section = 'replies';
 446|     current = null;
 447|     replies = (await call<string[]>('replies:list')) ?? replies;
 448|     void renderMain();
 449|   };
 450|   return b;
 451| }
 452| 
 453| function repliesPane(): HTMLElement {
 454|   const draft = [...replies];
 455|   const list = el('div', { class: 'log' });
 456|   const draw = () => {
 457|     list.replaceChildren(el('p', { class: 'muted', textContent: 'Escribe {nombre} donde quieras el nombre del cliente. Al elegir una respuesta en el chat, se pone en la caja para que la revises antes de enviarla.' }));
 458|     draft.forEach((r, i) => {
 459|       const area = el('textarea', { rows: 2, value: r, maxLength: 1000 });
 460|       area.oninput = () => (draft[i] = area.value);
 461|       const del = el('button', { class: 'ghost', textContent: 'Borrar' });
 462|       del.onclick = () => {
 463|         draft.splice(i, 1);
 464|         draw();
 465|       };
 466|       list.append(el('div', { class: 'msg wide' }, area, el('div', { class: 'row' }, del)));
 467|     });
 468|   };
 469|   draw();
 470|   const add = el('button', { class: 'ghost', textContent: '+ Respuesta' });
 471|   add.onclick = () => {
 472|     draft.push('');
 473|     draw();
 474|   };
 475|   const save = el('button', { textContent: 'Guardar' });
 476|   save.onclick = async () => {
 477|     const r = await call<string[]>('replies:save', draft);
 478|     if (r) {
 479|       replies = r;
 480|       section = 'clients';
 481|     }
 482|     void renderMain();
 483|   };
 484|   return el('section', { class: 'chat' }, el('header', {}, el('h2', { textContent: 'Respuestas guardadas' })), list, el('div', { class: 'compose' }, el('div', { class: 'row' }, add, save, errorLine())));
 485| }
 486| 
 487| const FEELING = ['', 'Muy difícil', 'Difícil', 'Normal', 'Bien', 'Muy bien'];
 488| 
 489| /** Check-in photos opened in this session (point 60), by photo id: kept in memory only, never on disk. */
 490| const checkInPhotos = new Map<string, { status: 'pending' } | { status: 'ready'; url: string } | { status: 'failed'; why: string }>();
 491| 
 492| /**
 493|  * A weekly check-in from the client, as a card (src/lib/checkin.ts). Every value goes in with textContent. Measurements
 494|  * are shown as the client typed them, without any reading of them; photos open on request («Ver fotos»).
 495|  */
 496| function checkInCard(c: CheckIn, client: string | null): HTMLElement {
 497|   const rows: [string, string][] = [['Cómo se sintió', `${c.feeling} de 5 · ${FEELING[c.feeling]}`]];
 498|   if (c.daysLogged !== undefined) rows.push(['Días anotados', `${c.daysLogged} de los últimos 7`]);
 499|   if (c.weightKg !== undefined) rows.push(['Peso', `${c.weightKg} kg (${Math.round(c.weightKg * 2.20462 * 10) / 10} lb)`]);
 500|   if (c.waistCm !== undefined) rows.push(['Cintura', `${c.waistCm} cm (${Math.round((c.waistCm / 2.54) * 10) / 10} in)`]);
 501|   if (c.hipCm !== undefined) rows.push(['Cadera', `${c.hipCm} cm (${Math.round((c.hipCm / 2.54) * 10) / 10} in)`]);
 502|   if (c.hardest) rows.push(['Lo que más le costó', c.hardest]);
 503|   if (c.proud) rows.push(['Lo que le salió bien', c.proud]);
 504|   if (c.question) rows.push(['Su pregunta', c.question]);
 505|   const table = el('dl', { class: 'checkin' });
 506|   for (const [k, v] of rows) table.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
 507|   const card = el('div', {}, el('strong', { textContent: `📋 Revisión semanal · semana del ${c.week}` }), table);
 508|   if (c.photos?.length && client) card.append(checkInPhotoRow(c, client));
 509|   return card;
 510| }
 511| 
 512| function checkInPhotoRow(c: CheckIn, client: string): HTMLElement {
 513|   const photos = c.photos ?? [];
 514|   const row = el('div', { class: 'row' });
 515|   const opened = photos.map((p) => checkInPhotos.get(p.id));
 516|   if (opened.every((o) => o === undefined)) {
 517|     const show = el('button', { class: 'ghost', textContent: `📷 Ver fotos (${photos.length})` });
 518|     show.onclick = () => {
 519|       for (const p of photos) {
 520|         checkInPhotos.set(p.id, { status: 'pending' });
 521|         void window.central.invoke<{ base64: string }>('chat:checkinPhoto', client, p).then((r) => {
 522|           checkInPhotos.set(p.id, r.ok ? { status: 'ready', url: `data:image/jpeg;base64,${r.data.base64}` } : { status: 'failed', why: r.error });
 523|           void renderMain();
 524|         });
 525|       }
 526|       void renderMain();
 527|     };
 528|     row.append(show);
 529|     return row;
 530|   }
 531|   photos.forEach((p, i) => {
 532|     const o = checkInPhotos.get(p.id);
 533|     if (o?.status === 'ready') row.append(el('img', { src: o.url, alt: `Foto de progreso ${i + 1} de la semana del ${c.week}`, className: 'checkin-photo' }));
 534|     else if (o?.status === 'failed') row.append(el('small', { class: 'error', textContent: `Foto ${i + 1}: ${o.why}` }));
 535|     else row.append(el('small', { class: 'muted', textContent: `Abriendo la foto ${i + 1}…` }));
 536|   });
 537|   return row;
 538| }
 539| 
 540| /** Voice note: up to 2 minutes, in MP4/AAC when the system allows it (iPhone plays it), else WebM. */
 541| function recorder(t: Thread): HTMLElement {
 542|   const button = el('button', { class: 'ghost', textContent: '🎙 Grabar audio' });
 543|   let rec: MediaRecorder | null = null;
 544|   let started = 0;
 545|   let stopTimer = 0;
 546|   button.onclick = async () => {
 547|     if (rec) {
 548|       rec.stop();
 549|       return;
 550|     }
 551|     const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
 552|     if (!stream) {
 553|       error = 'No se pudo usar el micrófono.';
 554|       return void renderMain();
 555|     }
 556|     const type = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : 'audio/webm';
 557|     const chunks: Blob[] = [];
 558|     rec = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 24_000 });
 559|     rec.ondataavailable = (e) => chunks.push(e.data);
 560|     rec.onstop = async () => {
 561|       clearTimeout(stopTimer);
 562|       stream.getTracks().forEach((s) => s.stop());
 563|       const seconds = Math.min(120, (Date.now() - started) / 1000);
 564|       const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
 565|       rec = null;
 566|       if (seconds >= 1) await call('chat:sendAudio', t.client, t.clientKey, type, seconds, bytes);
 567|       void renderMain();
 568|     };
 569|     started = Date.now();
 570|     rec.start();
 571|     stopTimer = window.setTimeout(() => rec?.stop(), 120_000);
 572|     button.textContent = '⏹ Parar y enviar';
 573|   };
 574|   return button;
 575| }
 576| 
 577| /** «Enviar PDF»: Marcos picks the diet in the system dialog; the program checks, seals and sends it in the conversation. */
 578| function pdfButton(t: Thread): HTMLElement {
 579|   const button = el('button', { class: 'ghost', textContent: '📄 Enviar PDF' });
 580|   button.onclick = async () => {
 581|     button.setAttribute('disabled', 'true');
 582|     button.textContent = 'Enviando…';
 583|     await call('chat:sendPdf', t.client, t.clientKey);
 584|     void renderMain();
 585|   };
 586|   return button;
 587| }
 588| 
 589| function errorLine(): HTMLElement {
 590|   return el('p', { class: 'error', role: 'alert', textContent: error });
 591| }
 592| 
 593| window.central.onChanged(() => {
 594|   if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
 595|   void renderMain();
 596| });
 597| void setup();
 598| 
 599| 
 600| /* ---------- plans per client: diets and routines (batch C6) ---------- */
 601| 
 602| type Item = { food: string; amount: string };
 603| type Day = { label: string; meals?: { name: string; items: Item[] }[]; exercises?: { name: string; sets: string; reps: string; rest?: string }[] };
 604| type Plan = { v: 1; kind: 'diet' | 'routine'; title: string; notes?: string; days: Day[] };
 605| /** A stored plan may also be v:2 (meals and exercises together, phase C): shown, not edited here yet. */
 606| type AnyPlan = Plan | { v: 2; kind: 'full'; title: string; notes?: string; weeks?: number; days: Day[] };
 607| type StoredPlan = { id: string; updatedAt: number; ok: boolean; plan?: AnyPlan };
 608| 
 609| const MEALS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];
 610| let editing: { id: string | null; plan: Plan } | null = null;
 611| 
 612| function plansButton(): HTMLElement {
 613|   const b = el('button', { class: 'ghost', textContent: '📋 Planes' });
 614|   b.onclick = () => {
 615|     view = 'plans';
 616|     editing = null;
 617|     void renderMain();
 618|   };
 619|   return b;
 620| }
 621| 
 622| async function plansPane(t: Thread): Promise<HTMLElement> {
 623|   const back = el('button', { class: 'ghost', textContent: '← Volver al chat' });
 624|   back.onclick = () => {
 625|     view = 'chat';
 626|     void renderMain();
 627|   };
 628|   const header = el('header', {}, el('h2', { textContent: `Planes de ${t.name ?? shortId(t.client)}` }), back);
 629|   if (editing) return el('section', { class: 'chat' }, header, editor(t, editing), el('div'));
 630| 
 631|   const stored = (await call<StoredPlan[]>('plans:list', t.client)) ?? [];
 632|   const list = el('div', { class: 'log' });
 633|   if (!stored.length) list.append(el('p', { class: 'muted', textContent: 'Todavía no le has enviado ningún plan.' }));
 634|   for (const p of stored) {
 635|     const row = el('div', { class: 'msg' }, el('strong', { textContent: p.ok ? `${p.plan!.kind === 'diet' ? '🍽 Dieta' : p.plan!.kind === 'routine' ? '🏋 Rutina' : '📋 Plan'}: ${p.plan!.title}` : 'No se pudo leer este plan.' }), el('small', { textContent: `Actualizado ${when(p.updatedAt)}` }));
 636|     if (p.ok) {
 637|       const plan = p.plan!;
 638|       // v:2 plans (phase C) are edited in «Planes por hacer»; editing them here would lose their meals or exercises.
 639|       const edit = el('button', { class: 'ghost', textContent: 'Editar', disabled: plan.v !== 1, title: plan.v !== 1 ? 'Este plan se edita en «Planes por hacer».' : '' });
 640|       edit.onclick = () => {
 641|         if (plan.v !== 1) return;
 642|         editing = { id: p.id, plan };
 643|         void renderMain();
 644|       };
 645|       const remove = el('button', { class: 'ghost', textContent: 'Retirar' });
 646|       remove.onclick = async () => {
 647|         if (!confirm('¿Retirar este plan? El cliente dejará de verlo.')) return;
 648|         await call('plans:delete', t.client, p.id);
 649|         void renderMain();
 650|       };
 651|       row.append(el('div', { class: 'row' }, edit, remove));
 652|     }
 653|     list.append(row);
 654|   }
 655|   const newDiet = el('button', { textContent: 'Nueva dieta' });
 656|   newDiet.onclick = () => {
 657|     editing = { id: null, plan: { v: 1, kind: 'diet', title: '', days: [{ label: 'Lunes', meals: MEALS.map((name) => ({ name, items: [] })) }] } };
 658|     void renderMain();
 659|   };
 660|   const newRoutine = el('button', { textContent: 'Nueva rutina' });
 661|   newRoutine.onclick = () => {
 662|     editing = { id: null, plan: { v: 1, kind: 'routine', title: '', days: [{ label: 'Día 1', exercises: [] }] } };
 663|     void renderMain();
 664|   };
 665|   return el('section', { class: 'chat' }, header, list, el('div', { class: 'compose' }, el('div', { class: 'row' }, newDiet, newRoutine, errorLine())));
 666| }
 667| 
 668| const foodText = (items: Item[]) => items.map((i) => (i.amount ? `${i.food} — ${i.amount}` : i.food)).join('\n');
 669| const exerciseText = (d: Day) => (d.exercises ?? []).map((e) => `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`).join('\n');
 670| 
 671| function parseFoods(text: string): Item[] {
 672|   return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
 673|     const m = /^(.*?)\s*(?:—|–|-|:)\s+(.+)$/.exec(l);
 674|     return m ? { food: m[1]!.trim(), amount: m[2]!.trim() } : { food: l, amount: '' };
 675|   });
 676| }
 677| 
 678| function parseExercises(text: string) {
 679|   return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
 680|     const m = /^(.*?)\s+(\d{1,2})\s*[x×]\s*([\w\-–/ ]+?)(?:\s+(?:descanso|rest)\s+(.+))?$/i.exec(l);
 681|     return m ? { name: m[1]!.trim(), sets: m[2]!, reps: m[3]!.trim(), ...(m[4] ? { rest: m[4].trim() } : {}) } : { name: l, sets: '-', reps: '-' };
 682|   });
 683| }
 684| 
 685| /** The editor: title, notes and each day with plain text, one line per food or exercise. */
 686| function editor(t: Thread, e: { id: string | null; plan: Plan }): HTMLElement {
 687|   const p = e.plan;
 688|   const title = el('input', { value: p.title, placeholder: 'Título, por ejemplo «Semana 1»', maxLength: 80 });
 689|   title.oninput = () => (p.title = title.value);
 690|   const notes = el('textarea', { rows: 2, value: p.notes ?? '', placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
 691|   notes.oninput = () => (p.notes = notes.value || undefined);
 692|   // Not a `.log` (QA encargo 45): a scroll box inside the editor's scroll box was squashed to a sliver; the days take their full height.
 693|   const days = el('div', { class: 'plan-days' });
 694|   p.days.forEach((d, i) => {
 695|     const label = el('input', { value: d.label, maxLength: 120 });
 696|     label.oninput = () => (d.label = label.value);
 697|     const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
 698|     remove.onclick = () => {
 699|       p.days.splice(i, 1);
 700|       void renderMain();
 701|     };
 702|     const box = el('div', { class: 'msg' }, el('div', { class: 'row' }, label, remove));
 703|     if (p.kind === 'diet') {
 704|       for (const meal of d.meals ?? []) {
 705|         const area = el('textarea', { rows: 3, value: foodText(meal.items), placeholder: 'Una línea por alimento: Mangú — 1 taza' });
 706|         area.oninput = () => (meal.items = parseFoods(area.value));
 707|         box.append(el('strong', { textContent: meal.name }), area);
 708|       }
 709|     } else {
 710|       const area = el('textarea', { rows: 6, value: exerciseText(d), placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s' });
 711|       area.oninput = () => (d.exercises = parseExercises(area.value));
 712|       box.append(area);
 713|     }
 714|     days.append(box);
 715|   });
 716|   const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
 717|   addDay.onclick = () => {
 718|     p.days.push(p.kind === 'diet' ? { label: `Día ${p.days.length + 1}`, meals: MEALS.map((name) => ({ name, items: [] })) } : { label: `Día ${p.days.length + 1}`, exercises: [] });
 719|     void renderMain();
 720|   };
 721|   const send = el('button', { textContent: e.id ? 'Guardar cambios y enviar' : 'Enviar al cliente' });
 722|   send.onclick = async () => {
 723|     // Empty meals are left out, so a day can have only lunch and dinner.
 724|     const clean: Plan = { ...p, days: p.days.map((d) => (p.kind === 'diet' ? { ...d, meals: (d.meals ?? []).filter((m) => m.items.length) } : d)) };
 725|     if ((await call('plans:send', t.client, t.clientKey, clean, e.id)) !== null) editing = null;
 726|     void renderMain();
 727|   };
 728|   const cancel = el('button', { class: 'ghost', textContent: 'Cancelar' });
 729|   cancel.onclick = () => {
 730|     editing = null;
 731|     void renderMain();
 732|   };
 733|   return el('div', { class: 'log' }, el('h2', { textContent: p.kind === 'diet' ? 'Dieta' : 'Rutina' }), title, notes, days, el('div', { class: 'row' }, addDay, send, cancel), errorLine());
 734| }
 735| 
 736| 
 737| /* ---------- the 28-day challenge for everyone (batch C7) ---------- */
 738| 
 739| type TItem = { food: string; grams: number };
 740| type TMeal = { meal: 'breakfast' | 'lunch' | 'snack' | 'dinner'; items: TItem[] };
 741| type TRoutine = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };
 742| type TTip = { es: string; en: string };
 743| /** `tip`: Secado's tip of the day; `tipBulk`: Aumento's (Aumento is derived from these days). ES and EN, at most TIP_MAX_CHARS. */
 744| type TDay = { rest: boolean; meals: TMeal[]; routine: TRoutine[]; tip?: TTip; tipBulk?: TTip };
 745| type Template = { v: 1; id: string; title: string; cut: TDay[]; bulk?: TDay[]; messages?: string[] };
 746| const CHALLENGE_SOURCE_LABELS: Record<Catalog['source'], string> = {
 747|   published: 'Versión publicada',
 748|   example: 'Ejemplo (todavía no has publicado)',
 749|   extended: `Tu reto publicado era de ${LEGACY_TEMPLATE_DAYS} días: los días ${LEGACY_TEMPLATE_DAYS + 1} a ${TEMPLATE_DAYS} vienen del ejemplo. Revísalos y vuelve a publicar.`,
 750| };
 751| type Catalog = { template: Template; source: 'published' | 'example' | 'extended'; foods: { id: string; name: string }[]; exercises: { id: string; name: string }[]; tipsFromExample?: boolean };
 752| 
 753| const MEAL_NAMES: Record<TMeal['meal'], string> = { breakfast: 'Desayuno', lunch: 'Almuerzo', snack: 'Merienda', dinner: 'Cena' };
 754| let challenge: Catalog | null = null;
 755| let challengeDay = 1;
 756| 
 757| function challengeButton(): HTMLElement {
 758|   const b = el('button', { class: 'ghost', textContent: `🏆 Reto de ${TEMPLATE_DAYS} días` });
 759|   b.onclick = async () => {
 760|     section = 'challenge';
 761|     current = null;
 762|     challenge = challenge ?? (await call<Catalog>('template:load'));
 763|     void renderMain();
 764|   };
 765|   return b;
 766| }
 767| 
 768| async function challengePane(): Promise<HTMLElement> {
 769|   if (!challenge) return el('section', { class: 'empty' }, el('p', { textContent: error || 'No se pudo cargar el reto.' }));
 770|   const c = challenge;
 771|   const t = c.template;
 772|   // One editable set of days (Secado); Aumento eats more of the same, as in the app. Its own tips stay, on the same day (tipBulk).
 773|   t.bulk?.forEach((b, i) => {
 774|     const d = t.cut[i];
 775|     if (d && !d.tipBulk && b.tip) d.tipBulk = b.tip;
 776|   });
 777|   delete t.bulk;
 778|   const day = t.cut[challengeDay - 1]!;
 779|   const foodName = new Map(c.foods.map((f) => [f.id, f.name]));
 780|   const foodId = new Map(c.foods.map((f) => [f.name, f.id]));
 781|   const list = el('datalist', { id: 'foods' });
 782|   for (const f of c.foods) list.append(el('option', { value: f.name }));
 783| 
 784|   const title = el('input', { value: t.title, maxLength: 80 });
 785|   title.oninput = () => (t.title = title.value);
 786|   const picker = el('div', { class: 'row' });
 787|   for (let d = 1; d <= TEMPLATE_DAYS; d++) {
 788|     const b = el('button', { class: d === challengeDay ? '' : 'ghost', textContent: String(d) });
 789|     b.onclick = () => {
 790|       challengeDay = d;
 791|       void renderMain();
 792|     };
 793|     picker.append(b);
 794|   }
 795|   // Marcos's message for this day: the phone shows it on that day of the challenge (coaching improvement 3).
 796|   const messages = (t.messages ??= Array.from({ length: TEMPLATE_DAYS }, () => ''));
 797|   const message = el('textarea', { rows: 3, value: messages[challengeDay - 1] ?? '', maxLength: 600, placeholder: 'Mensaje para este día (opcional). Ej.: «¡Día 1! Hoy empieza. Anota todo, aunque no sea perfecto.»' });
 798|   message.setAttribute('aria-label', `Mensaje del día ${challengeDay}`);
 799|   const warn = el('p', { class: 'error', role: 'status' });
 800|   const check = () => (warn.textContent = brandWarnings(message.value).join(' '));
 801|   message.oninput = () => {
 802|     messages[challengeDay - 1] = message.value;
 803|     check();
 804|   };
 805|   check();
 806|   // The day's tip (8:00 notification and top of the day on the phone), Secado's and Aumento's, in Spanish and English.
 807|   const tips = el('div', { class: 'msg wide' }, el('strong', { textContent: `💡 Consejo del día (máximo ${TIP_MAX_CHARS} caracteres; llega como notificación a las 8:00)` }));
 808|   if (c.tipsFromExample) tips.append(el('p', { class: 'muted', textContent: 'Tu reto publicado no tenía consejos: vienen del ejemplo. Revísalos antes de publicar.' }));
 809|   for (const [field, goalName] of [['tip', 'Secado'], ['tipBulk', 'Aumento']] as const) {
 810|     for (const [lang, langName] of [['es', 'Español'], ['en', 'English']] as const) {
 811|       const input = el('textarea', { rows: 2, value: day[field]?.[lang] ?? '', maxLength: TIP_MAX_CHARS, placeholder: `${goalName} · ${langName} (opcional)` });
 812|       input.setAttribute('aria-label', `Consejo de ${goalName} en ${langName}, día ${challengeDay}`);
 813|       const count = el('span', { class: 'muted' });
 814|       const tipWarn = el('p', { class: 'error', role: 'status' });
 815|       const refresh = () => {
 816|         count.textContent = `${input.value.trim().length}/${TIP_MAX_CHARS}`;
 817|         tipWarn.textContent = brandWarnings(input.value).join(' ');
 818|       };
 819|       input.oninput = () => {
 820|         const tip = (day[field] ??= { es: '', en: '' });
 821|         tip[lang] = input.value;
 822|         if (!tip.es.trim() && !tip.en.trim()) delete day[field];
 823|         refresh();
 824|       };
 825|       refresh();
 826|       tips.append(el('label', {}, `${goalName} · ${langName} `, count), input, tipWarn);
 827|     }
 828|   }
 829|   const rest = el('input', { type: 'checkbox', checked: day.rest });
 830|   rest.onchange = () => (day.rest = rest.checked);
 831| 
 832|   const meals = el('div', {});
 833|   for (const meal of ['breakfast', 'lunch', 'snack', 'dinner'] as const) {
 834|     let m = day.meals.find((x) => x.meal === meal);
 835|     const box = el('div', { class: 'msg' }, el('strong', { textContent: MEAL_NAMES[meal] }));
 836|     const rows = el('div', {});
 837|     const render = () => {
 838|       rows.replaceChildren();
 839|       (m?.items ?? []).forEach((it, i) => {
 840|         const food = el('input', { value: foodName.get(it.food) ?? it.food, placeholder: 'Alimento' });
 841|         food.setAttribute('list', 'foods');
 842|         food.onchange = () => {
 843|           const id = foodId.get(food.value);
 844|           if (id) it.food = id;
 845|           else food.value = foodName.get(it.food) ?? '';
 846|         };
 847|         const grams = el('input', { type: 'number', value: String(it.grams), min: '1', max: '1000' });
 848|         grams.style.maxWidth = '90px';
 849|         grams.onchange = () => (it.grams = Math.max(1, Math.min(1000, Math.round(Number(grams.value) || 1))));
 850|         const del = el('button', { class: 'ghost', textContent: 'Quitar' });
 851|         del.onclick = () => {
 852|           m!.items.splice(i, 1);
 853|           if (!m!.items.length) day.meals = day.meals.filter((x) => x !== m);
 854|           if (!m!.items.length) m = undefined;
 855|           render();
 856|         };
 857|         rows.append(el('div', { class: 'row' }, food, grams, el('span', { textContent: 'g' }), del));
 858|       });
 859|     };
 860|     render();
 861|     const add = el('button', { class: 'ghost', textContent: '+ Alimento' });
 862|     add.onclick = () => {
 863|       if (!m) {
 864|         m = { meal, items: [] };
 865|         day.meals.push(m);
 866|       }
 867|       m.items.push({ food: c.foods[0]!.id, grams: 100 });
 868|       render();
 869|     };
 870|     box.append(rows, add);
 871|     meals.append(box);
 872|   }
 873| 
 874|   const routine = el('div', { class: 'msg' }, el('strong', { textContent: 'Rutina' }));
 875|   const rrows = el('div', {});
 876|   const renderRoutine = () => {
 877|     rrows.replaceChildren();
 878|     day.routine.forEach((r, i) => {
 879|       const ex = el('select', {});
 880|       for (const e of c.exercises) ex.append(el('option', { value: e.id, textContent: e.name, selected: e.id === r.exercise }));
 881|       ex.onchange = () => (r.exercise = ex.value);
 882|       const sets = el('input', { type: 'number', value: String(r.sets), min: '1', max: '10' });
 883|       sets.style.maxWidth = '70px';
 884|       sets.onchange = () => (r.sets = Math.max(1, Math.min(10, Math.round(Number(sets.value) || 1))));
 885|       const unit = el('select', {});
 886|       for (const [v, label] of [['reps', 'repeticiones'], ['seconds', 'segundos'], ['minutes', 'minutos']] as const) {
 887|         unit.append(el('option', { value: v, textContent: label, selected: r[v] !== undefined }));
 888|       }
 889|       const amount = el('input', { type: 'number', value: String(r.reps ?? r.seconds ?? r.minutes ?? 10), min: '1' });
 890|       amount.style.maxWidth = '80px';
 891|       const apply = () => {
 892|         const n = Math.max(1, Math.round(Number(amount.value) || 1));
 893|         delete r.reps;
 894|         delete r.seconds;
 895|         delete r.minutes;
 896|         r[unit.value as 'reps' | 'seconds' | 'minutes'] = n;
 897|       };
 898|       unit.onchange = amount.onchange = apply;
 899|       const side = el('input', { type: 'checkbox', checked: r.perSide === true, title: 'Cada lado' });
 900|       side.onchange = () => {
 901|         if (side.checked) r.perSide = true;
 902|         else delete r.perSide;
 903|       };
 904|       const del = el('button', { class: 'ghost', textContent: 'Quitar' });
 905|       del.onclick = () => {
 906|         day.routine.splice(i, 1);
 907|         renderRoutine();
 908|       };
 909|       rrows.append(el('div', { class: 'row' }, ex, sets, el('span', { textContent: 'series de' }), amount, unit, el('label', {}, side, ' cada lado'), del));
 910|     });
 911|   };
 912|   renderRoutine();
 913|   const addEx = el('button', { class: 'ghost', textContent: '+ Ejercicio' });
 914|   addEx.onclick = () => {
 915|     day.routine.push({ exercise: c.exercises[0]!.id, sets: 3, reps: 12 });
 916|     renderRoutine();
 917|   };
 918|   routine.append(rrows, addEx);
 919| 
 920|   const publish = el('button', { textContent: 'Publicar el reto' });
 921|   publish.onclick = async () => {
 922|     const tipText = (d: TDay) => [d.tip?.es, d.tip?.en, d.tipBulk?.es, d.tipBulk?.en].filter(Boolean).join(' ');
 923|     const issues = t.cut.map((d, i) => (brandWarnings(`${t.messages?.[i] ?? ''} ${tipText(d)}`).length ? i + 1 : 0)).filter(Boolean);
 924|     const half = t.cut.findIndex((d) => [d.tip, d.tipBulk].some((x) => x && (!x.es.trim() || !x.en.trim())));
 925|     if (half >= 0 && !confirm(`El consejo del día ${half + 1} tiene un idioma vacío: el teléfono mostrará el otro. ¿Publicar igualmente?`)) return;
 926|     if (issues.length && !confirm(`Los mensajes de los días ${issues.join(', ')} (o sus consejos) chocan con las reglas de la marca. ¿Publicar igualmente?`)) return;
 927|     if (!confirm('¿Publicar el reto? Todos los teléfonos lo usarán la próxima vez que abran el reto.')) return;
 928|     const stamp = new Date().toISOString().slice(0, 10);
 929|     const r = await call<{ id: string }>('template:publish', { ...t, id: `marcos-${stamp}-${Date.now() % 100000}` });
 930|     if (r) error = '';
 931|     alert(r ? 'Reto publicado.' : error);
 932|     void renderMain();
 933|   };
 934|   const back = el('button', { class: 'ghost', textContent: '← Clientes' });
 935|   back.onclick = () => {
 936|     section = 'clients';
 937|     void renderMain();
 938|   };
 939|   return el('section', { class: 'chat' },
 940|     el('header', {}, el('h2', { textContent: `Reto de ${TEMPLATE_DAYS} días` }), el('span', { class: 'muted', textContent: CHALLENGE_SOURCE_LABELS[c.source] }), back),
 941|     el('div', { class: 'log' }, list, el('label', {}, 'Título ', title), picker, el('h2', { textContent: `Día ${challengeDay}` }), el('label', {}, rest, ' Día de descanso activo'), el('div', { class: 'msg wide' }, el('strong', { textContent: '💬 Mensaje de Marcos para este día' }), message, warn), tips, meals, routine, el('p', { class: 'muted', textContent: 'Las cantidades son para Secado; Aumento come un 30 % más de lo mismo, como hasta ahora.' })),
 942|     el('div', { class: 'compose' }, el('div', { class: 'row' }, publish, errorLine())),
 943|   );
 944| }
 945| 
 946| 
 947| /* ---------- planes por hacer: personalized plans to prepare (phase C, docs/FASE_C_PLAN_PERSONALIZADO.md) ---------- */
 948| 
 949| type TodoService = { id: string; client: string; product: string; line?: string | null; state: string; weeks: number | null; createdAt: number; startDate: string | null; endDate?: string | null; hasIntake: boolean; intakeAt?: number | null; name: string | null; coach?: string; locale?: 'es' | 'en' | null; test?: boolean; renewalOf?: string | null; concurrent?: boolean; dueFrom?: number | null; reusesForm?: boolean; formTooOld?: boolean };
 950| /** A client's reto or tool/photo purchase, read-only (retos and tools per client, migration 0023). */
 951| type ClientPurchaseRow = { client: string; name: string | null; kind: 'reto' | 'tool'; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };
 952| let todoPurchases: ClientPurchaseRow[] = [];
 953| let planLimit: { limit: number; usedThisWeek: number; history?: AuditEntryView[] } | null = null;
 954| /** The language of each plan's PDF as Marcos picked it in this window (else the client's phone language). */
 955| const pdfLocales = new Map<string, 'es' | 'en'>();
 956| type TodoForm = { form: { items: { pregunta: string; respuesta: Answer | null }[]; confirmedAt: number }; updatedAt: number; locale?: 'es' | 'en' | null };
 957| 
 958| // The whole exercise library (the challenge's and the reviewed one), by its Spanish and English names: a line whose name is in
 959| // it gets the id, so «Anotar series» opens it on the phone. English names too, for the English templates (point 50).
 960| const LIBRARY: LibraryExercise[] = exerciseNameIndex();
 961| let todoServices: TodoService[] = [];
 962| /** «Mostrar compras de prueba»: off by default, so sandbox purchases (Apple's reviewer, TestFlight) never sit in the real queue. */
 963| let todoShowTest = false;
 964| let todoOpen: string | null = null;
 965| /** What the last action of this section said (a plan that does not check, a send that failed…). */
 966| let todoProblem = '';
 967| let todoNotice = '';
 968| /** Kept across redraws (the chat poll redraws every 30 s): the decrypted form, and the drafts Marcos is typing. */
 969| const todoForms = new Map<string, TodoForm | 'pending' | 'failed'>();
 970| const todoDrafts = new Map<string, PlanDraft>();
 971| /** Each plan's history (the server's insert-only record), read when the plan opens and again after any action. */
 972| const todoHistory = new Map<string, AuditEntryView[] | 'pending' | 'failed'>();
 973| /**
 974|  * The drafts are kept on this PC, encrypted (drafts.bin, audit point 49): read once before the first editor opens, then
 975|  * saved shortly after each change. If they could not be read, nothing is saved (an empty editor must never replace a
 976|  * stored draft).
 977|  */
 978| let draftsState: 'unread' | 'ready' | 'failed' = 'unread';
 979| const draftTimers = new Map<string, ReturnType<typeof setTimeout>>();
 980| let draftNote = '';
 981| const DRAFT_SAVE_MS = 600;
 982| 
 983| async function loadDrafts(): Promise<void> {
 984|   if (draftsState !== 'unread') return;
 985|   const res = await window.central.invoke<Record<string, PlanDraft>>('drafts:load');
 986|   if (!res.ok) {
 987|     draftsState = 'failed';
 988|     return;
 989|   }
 990|   for (const [id, d] of Object.entries(res.data)) if (!todoDrafts.has(id)) todoDrafts.set(id, d);
 991|   draftsState = 'ready';
 992| }
 993| 
 994| async function saveDraftNow(id: string): Promise<void> {
 995|   const t = draftTimers.get(id);
 996|   if (t) clearTimeout(t);
 997|   draftTimers.delete(id);
 998|   if (draftsState !== 'ready') return;
 999|   const res = await window.central.invoke('drafts:save', id, todoDrafts.get(id) ?? null);
1000|   draftNote = res.ok ? `Borrador guardado en esta PC (${new Date().toLocaleTimeString('es-DO', { timeStyle: 'short' })}).` : `No se pudo guardar el borrador: ${res.error}`;
1001|   const note = document.getElementById('draft-note');
1002|   if (note) note.textContent = draftNote;
1003| }
1004| 
1005| /** Called on every change in the editor: saved after a short pause in the typing. */
1006| function draftChanged(id: string): void {
1007|   const t = draftTimers.get(id);
1008|   if (t) clearTimeout(t);
1009|   draftTimers.set(id, setTimeout(() => void saveDraftNow(id), DRAFT_SAVE_MS));
1010| }
1011| 
1012| // Closing the window: whatever is still waiting to be saved goes now.
1013| window.addEventListener('beforeunload', () => {
1014|   for (const id of [...draftTimers.keys()]) void saveDraftNow(id);
1015| });
1016| 
1017| function todoButton(): HTMLElement {
1018|   const b = el('button', { class: 'ghost', textContent: '🗂 Planes por hacer' });
1019|   b.onclick = () => {
1020|     section = 'todo';
1021|     current = null;
1022|     todoOpen = null;
1023|     todoNotice = '';
1024|     todoProblem = '';
1025|     void renderMain();
1026|   };
1027|   return b;
1028| }
1029| 
1030| /** Runs one action of this section; on failure its message stays on screen until the next action. */
1031| async function todoAction<T>(channel: string, ...args: unknown[]): Promise<T | null> {
1032|   const r = await call<T>(channel, ...args);
1033|   todoProblem = r === null ? error : '';
1034|   // What the action changed shows in the plan's history: read it again.
1035|   todoHistory.clear();
1036|   return r;
1037| }
1038| 
1039| async function todoPane(): Promise<HTMLElement> {
1040|   await loadDrafts();
1041|   const res = await call<{ services: TodoService[]; clientPurchases?: ClientPurchaseRow[] }>('services:list', todoShowTest);
1042|   if (res) {
1043|     todoServices = res.services;
1044|     todoPurchases = res.clientPurchases ?? [];
1045|   } else todoProblem = error || 'No se pudieron cargar los planes.';
1046|   planLimit = (await call<{ limit: number; usedThisWeek: number }>('services:planLimit')) ?? planLimit;
1047|   const open = todoOpen ? todoServices.find((s) => s.id === todoOpen) : undefined;
1048|   if (open) return servicePane(open);
1049|   todoOpen = null;
1050| 
1051|   const back = el('button', { class: 'ghost', textContent: '← Clientes' });
1052|   back.onclick = () => {
1053|     section = 'clients';
1054|     void renderMain();
1055|   };
1056|   const body = el('div', { class: 'log' }, el('p', { class: 'muted', role: 'status', textContent: todoNotice }));
1057|   if (!todoServices.length && res) body.append(el('p', { class: 'muted', textContent: 'Todavía no hay planes personalizados comprados.' }));
1058|   if (coachFilter !== 'all') body.append(el('p', { class: 'muted', textContent: `Solo los planes que atiende ${COACHES[coachFilter].name}. Para dar soporte con los demás clientes, elige «Todos los clientes».` }));
1059|   if (todoShowTest) body.append(el('p', { class: 'muted', textContent: 'Se ven también las compras de prueba (marcadas «Prueba»): no son clientes reales y no tienen plazo.' }));
1060|   if (draftsState === 'failed') body.append(el('p', { class: 'error', textContent: 'No se pudieron leer los borradores guardados en esta PC. Lo que escribas ahora no se guardará hasta que reinicies la Central.' }));
1061|   const mineTodo = coachFilter === 'all' ? todoServices : todoServices.filter((x) => coachIdOf(x.coach) === coachFilter);
1062|   for (const g of groupServices(mineTodo)) {
1063|     body.append(el('h2', { textContent: `${g.title} (${g.items.length})` }));
1064|     if (!g.items.length) body.append(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
1065|     // «Por preparar»: the closest deadline first (2 business days from the form).
1066|     const items = g.title === 'Por preparar' ? byUrgency(g.items) : g.items;
1067|     for (const s of items) body.append(todoRow(s));
1068|   }
1069|   body.append(...purchasesPerClient(), ...planLimitControl());
1070|   return el('section', { class: 'chat plans-pane' },
1071|     el('header', {}, el('h2', { textContent: 'Planes por hacer' }), el('span', { class: 'muted', textContent: 'Planes que los clientes han comprado.' }), coachFilterPicker(), testToggle(), back),
1072|     body,
1073|     el('div', { class: 'compose' }, el('div', { class: 'row' }, todoError())),
1074|   );
1075| }
1076| 
1077| /** Retos and tool/photo purchases of each client (read-only): who bought what, refunds marked, test purchases only when shown. */
1078| function purchasesPerClient(): HTMLElement[] {
1079|   const mine = coachFilter === 'all' ? todoPurchases : filterByCoach(todoPurchases, coachMap(todoServices), coachFilter);
1080|   const out: HTMLElement[] = [el('h2', { textContent: `Retos y herramientas por cliente (${mine.length})` })];
1081|   if (!mine.length) out.push(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
1082|   for (const p of mine) {
1083|     out.push(
1084|       el('div', { class: 'msg wide' },
1085|         el('strong', { textContent: `${p.test ? '[Prueba] ' : ''}${p.name ?? shortId(p.client)}` }),
1086|         el('small', { class: 'muted', textContent: `${p.kind === 'reto' ? 'Reto' : 'Herramienta'}: ${p.label} · ${when(p.purchasedAt)}${p.refunded ? ' · reembolsado' : ''}${p.state && p.kind === 'reto' ? ` · ${SERVICE_STATE_NAMES[p.state] ?? p.state}` : ''}` }),
1087|       ),
1088|     );
1089|   }
1090|   return out;
1091| }
1092| 
1093| /** The weekly limit on new coach plans (default 10): when it is reached, the app does not let anyone pay for a plan. */
1094| function planLimitControl(): HTMLElement[] {
1095|   if (!planLimit) return [];
1096|   const input = el('input', { type: 'number', min: '0', max: '500', value: String(planLimit.limit), ariaLabel: 'Cupo semanal de planes nuevos' });
1097|   const save = el('button', { textContent: 'Guardar cupo' });
1098|   save.onclick = async () => {
1099|     const n = Number(input.value);
1100|     const r = await todoAction<{ limit: number; usedThisWeek: number; history?: AuditEntryView[] }>('services:planLimit', n);
1101|     if (r) {
1102|       planLimit = r;
1103|       todoNotice = `Cupo semanal: ${r.limit} planes nuevos.`;
1104|     }
1105|     void renderMain();
1106|   };
1107|   return [
1108|     el('h2', { textContent: 'Cupo semanal de planes nuevos' }),
1109|     el('p', { class: 'muted', textContent: `Esta semana: ${planLimit.usedThisWeek} de ${planLimit.limit}. Al llegar al cupo, la app muestra «Cupos de esta semana completos» y nadie puede pagar un plan hasta el lunes. Los retos no tienen cupo.` }),
1110|     el('div', { class: 'row' }, input, save),
1111|     ...(planLimit.history?.length
1112|       ? [el('small', { class: 'muted', textContent: `Cambios: ${planLimit.history.slice(0, 3).map((e) => `${when(e.at)} · ${auditLine(e)}`).join(' · ')}` })]
1113|       : []),
1114|   ];
1115| }
1116| 
1117| /** «Mostrar compras de prueba»: sandbox purchases are left out of the queue unless Marcos asks to see them. */
1118| function testToggle(): HTMLElement {
1119|   const box = el('input', { type: 'checkbox', checked: todoShowTest });
1120|   box.onchange = () => {
1121|     todoShowTest = box.checked;
1122|     void renderMain();
1123|   };
1124|   return el('label', { class: 'muted' }, box, ' Mostrar compras de prueba');
1125| }
1126| 
1127| function todoError(): HTMLElement {
1128|   return el('p', { class: 'error', role: 'alert', textContent: todoProblem });
1129| }
1130| 
1131| /** The countdown line of a plan in «Por preparar», coloured by how close the deadline is: the same line in the list and in the plan. */
1132| function dueLine(s: TodoService): HTMLElement | null {
1133|   const due = todoCountdown(s, Date.now());
1134|   return due ? el('small', { class: due.className, textContent: due.text }) : null;
1135| }
1136| 
1137| function todoRow(s: TodoService): HTMLElement {
1138|   const date = s.startDate ? `empieza ${s.startDate}` : `comprado ${when(s.createdAt)}`;
1139|   const kept = todoDrafts.get(s.id);
1140|   const draft = !kept || s.state === 'refunded' ? '' : s.state === 'in_review' ? ' · borrador guardado' : kept.version !== undefined ? ` · borrador de la versión ${kept.version}` : '';
1141|   const row = el('div', { class: 'msg wide todo-row', tabIndex: 0, role: 'button' },
1142|     el('strong', { textContent: `${s.test ? '[Prueba] ' : ''}${s.name ?? shortId(s.client)}` }),
1143|     el('small', { class: 'muted', textContent: `${productLabel(s.product, s.weeks)}${renewalNote(s)} · ${date}${s.hasIntake || s.formTooOld ? '' : ' · sin formulario'}${draft} · atiende ${COACHES[coachIdOf(s.coach)].first}` }),
1144|     dueLine(s),
1145|     s.state === 'refunded' ? el('small', { class: 'muted', textContent: refundedNote(s.state, kept !== undefined) ?? '' }) : null,
1146|     // Never two plans at once (audit E9): the server refuses to deliver this one while the other is open.
1147|     s.concurrent ? el('small', { class: 'error', textContent: 'Este cliente ya tiene otro plan abierto: un cliente no puede tener dos planes a la vez. No se puede entregar este hasta que el otro termine o se marque como no viable.' }) : null,
1148|   );
1149|   const open = () => {
1150|     // Always opened again: the client may have corrected the form while it was «en revisión».
1151|     todoForms.delete(s.id);
1152|     todoOpen = s.id;
1153|     todoNotice = '';
1154|     todoProblem = '';
1155|     void renderMain();
1156|   };
1157|   row.onclick = row.onkeydown = (e: Event) => {
1158|     if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
1159|     e.preventDefault();
1160|     open();
1161|   };
1162|   return row;
1163| }
1164| 
1165| /** One purchase: its form (read only), the plan editor while Marcos prepares it, and the two steps out. */
1166| function servicePane(s: TodoService): HTMLElement {
1167|   const back = el('button', { class: 'ghost', textContent: '← Planes por hacer' });
1168|   back.onclick = () => {
1169|     todoOpen = null;
1170|     todoNotice = '';
1171|     todoProblem = '';
1172|     void renderMain();
1173|   };
1174|   const header = el('header', {}, el('h2', { textContent: `${productLabel(s.product, s.weeks)} · ${s.name ?? shortId(s.client)}` }), el('span', { class: 'muted', textContent: `${s.test ? 'Prueba (compra de prueba, no es un cliente real) · ' : ''}${SERVICE_STATE_NAMES[s.state] ?? s.state}` }), back);
1175|   const body = el('div', { class: 'log' }, el('p', { class: 'muted', role: 'status', textContent: todoNotice }), coachPicker(s), formCard(s), historyCard(s));
1176|   const buttons: HTMLElement[] = [];
1177|   if (s.state === 'in_review') {
1178|     const due = dueLine(s);
1179|     if (due) body.append(due);
1180|     body.append(planEditor(s), el('p', { class: 'muted', id: 'draft-note', role: 'status', textContent: draftNote }));
1181|     body.append(pdfLanguagePicker(s));
1182|     const currentPlan = (): PlanContent | null => {
1183|       try {
1184|         return draftToPlan(todoDrafts.get(s.id) ?? emptyDraft(s.weeks), LIBRARY, maxPlanWeeks(s.weeks));
1185|       } catch (e) {
1186|         todoProblem = planProblem(e);
1187|         void renderMain();
1188|         return null;
1189|       }
1190|     };
1191|     // «Ver PDF» (audit point 53): the same PDF the client will get, to check it before delivering.
1192|     const preview = el('button', { class: 'ghost', textContent: 'Ver PDF' });
1193|     preview.onclick = async () => {
1194|       const plan = currentPlan();
1195|       if (!plan) return;
1196|       preview.disabled = true;
1197|       await todoAction('services:previewPdf', s.id, plan, pdfLocaleKnown(s));
1198|       preview.disabled = false;
1199|       if (todoProblem) void renderMain();
1200|     };
1201|     // One action (audit point 51): upload the plan for this purchase and deliver it; the client gets one notice.
1202|     // Its PDF (point 53) is made on this PC and goes with it; «Mi plan» offers «Descargar PDF».
1203|     const deliver = el('button', { textContent: 'Entregar plan' });
1204|     deliver.onclick = async () => {
1205|       const plan = currentPlan();
1206|       if (!plan) return;
1207|       if (!confirm('¿Entregar el plan? Se envía cifrado al cliente con su PDF, recibe un solo aviso sin contenido y puede empezar el día 1 desde «Mi plan». Después ya no se edita desde aquí.')) return;
1208|       deliver.disabled = true;
1209|       await saveDraftNow(s.id);
1210|       let r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { locale: pdfLocaleKnown(s) });
1211|       // The PDF could not be made on this PC (nothing was sent): Marcos may deliver the plan without it.
1212|       if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar el plan sin PDF?`)) {
1213|         r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { withPdf: false });
1214|       }
1215|       if (r) {
1216|         todoDrafts.delete(s.id);
1217|         todoOpen = null;
1218|         const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
1219|         todoNotice = r.notified ? `Plan entregado${pdf}. El cliente recibió el aviso.` : `Plan entregado${pdf}. No se pudo avisar a su teléfono; lo verá al abrir la app.`;
1220|       }
1221|       void renderMain();
1222|     };
1223|     const notViable = el('button', { class: 'ghost', textContent: 'No viable' });
1224|     notViable.onclick = async () => {
1225|       if (!confirm('¿Marcar como no viable? El reembolso lo hace la tienda, no este programa. Conviene escribirle antes al cliente por el chat para explicarle el motivo. ¿Continuar?')) return;
1226|       if (await todoAction('services:status', s.id, 'not_viable')) {
1227|         todoOpen = null;
1228|         todoNotice = 'Marcado como no viable.';
1229|       }
1230|       void renderMain();
1231|     };
1232|     buttons.push(deliver, preview, notViable);
1233|   } else if (s.state === 'form_pending') {
1234|     body.append(el('p', { class: 'muted', textContent: 'Todavía no ha enviado el formulario. Cuando lo envíe, aparecerá en «Por preparar».' }));
1235|   } else if (s.state === 'delivered' || s.state === 'active' || s.state === 'paused') {
1236|     versionSection(s, body, buttons);
1237|   } else {
1238|     body.append(el('p', { class: 'muted', textContent: 'Este plan ya no se prepara desde aquí. Para cambios, escríbele por el chat.' }));
1239|   }
1240|   return el('section', { class: 'chat plans-pane' }, header, body, el('div', { class: 'compose' }, el('div', { class: 'row' }, ...buttons, todoError())));
1241| }
1242| 
1243| /** «Lo atiende» (audit point 65): Marcos or Génesis. Changes the name the client reads, not who can read the plan. */
1244| function coachPicker(s: TodoService): HTMLElement {
1245|   const pick = el('select', { 'aria-label': 'Coach que lo atiende' } as Partial<HTMLSelectElement>);
1246|   for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: COACHES[id].name }));
1247|   pick.value = coachIdOf(s.coach);
1248|   pick.onchange = async () => {
1249|     const r = await todoAction<{ coach: CoachId }>('services:setCoach', s.id, pick.value);
1250|     if (r) {
1251|       s.coach = r.coach;
1252|       todoNotice = `Ahora lo atiende ${COACHES[r.coach].name}. El cliente lo verá en la app.`;
1253|     }
1254|     void renderMain();
1255|   };
1256|   return el('label', { class: 'muted' }, 'Lo atiende ', pick);
1257| }
1258| 
1259| /** The language the client filled the form in, once it was opened in this window (null: unknown). */
1260| function formLocaleOf(s: TodoService): 'es' | 'en' | null {
1261|   const f = todoForms.get(s.id);
1262|   return f && typeof f === 'object' ? f.locale ?? null : null;
1263| }
1264| 
1265| /** Marcos's pick; else the phone's language (push registration); else the form's language; null: the main process finds out. */
1266| const pdfLocaleKnown = (s: TodoService): 'es' | 'en' | null => pdfLocales.get(s.id) ?? s.locale ?? formLocaleOf(s);
1267| const pdfLocaleFor = (s: TodoService): 'es' | 'en' => pdfLocaleKnown(s) ?? 'es';
1268| 
1269| /** The PDF's language: the client's phone language when the server knows it, which Marcos can change. */
1270| function pdfLanguagePicker(s: TodoService): HTMLElement {
1271|   const pick = el('select', { 'aria-label': 'Idioma del PDF' } as Partial<HTMLSelectElement>);
1272|   pick.append(el('option', { value: 'es', textContent: 'Español' }), el('option', { value: 'en', textContent: 'English' }));
1273|   pick.value = pdfLocaleFor(s);
1274|   pick.onchange = () => {
1275|     if (pick.value === 'es' || pick.value === 'en') pdfLocales.set(s.id, pick.value);
1276|   };
1277|   const lang = (l: 'es' | 'en') => (l === 'en' ? 'inglés' : 'español');
1278|   const form = formLocaleOf(s);
1279|   const known = s.locale ? `su teléfono está en ${lang(s.locale)}` : form ? `llenó el formulario en ${lang(form)}` : 'no sabemos su idioma';
1280|   return el('label', { class: 'muted' }, 'Idioma del PDF ', pick, ` (${known})`);
1281| }
1282| 
1283| /** The version the client has now, by purchase: read when the pane opens (point 48). */
1284| const todoVersions = new Map<string, number | 'pending' | 'failed'>();
1285| 
1286| /**
1287|  * Point 48, a plan already delivered, active or paused: «Nueva versión» copies the plan as the client has it into a
1288|  * draft of version N+1; Marcos edits it, writes «Qué cambió» and presses «Entregar versión N». The earlier versions
1289|  * stay on the server as they were; the client gets one notice without content.
1290|  */
1291| function versionSection(s: TodoService, body: HTMLElement, buttons: HTMLElement[]): void {
1292|   const draft = todoDrafts.get(s.id);
1293|   const known = todoVersions.get(s.id);
1294|   if (known === undefined) {
1295|     todoVersions.set(s.id, 'pending');
1296|     void call<{ version: number }>('services:currentPlan', s.id).then((r) => {
1297|       todoVersions.set(s.id, r ? r.version : 'failed');
1298|       void renderMain();
1299|     });
1300|   }
1301|   const now = typeof known === 'number' ? `Versión entregada: ${known}.` : known === 'failed' ? 'No se pudo abrir el plan entregado.' : 'Abriendo el plan entregado…';
1302|   body.append(el('p', { class: 'muted', textContent: now }));
1303|   if (!draft || draft.version === undefined) {
1304|     body.append(el('p', { class: 'muted', textContent: 'Para ajustar el plan (cada 28 días, o un cambio menor), crea una versión nueva: el cliente verá la última con tu nota «Qué cambió» y podrá consultar las anteriores.' }));
1305|     const fresh = el('button', { textContent: 'Nueva versión' });
1306|     fresh.onclick = async () => {
1307|       fresh.disabled = true;
1308|       const r = await todoAction<{ version: number; plan: PlanContent }>('services:currentPlan', s.id);
1309|       if (r) {
1310|         todoVersions.set(s.id, r.version);
1311|         todoDrafts.set(s.id, planToDraft(r.plan, r.version + 1));
1312|         await saveDraftNow(s.id);
1313|       }
1314|       void renderMain();
1315|     };
1316|     buttons.push(fresh);
1317|     return;
1318|   }
1319|   body.append(planEditor(s), changesEditor(s, draft), el('p', { class: 'muted', id: 'draft-note', role: 'status', textContent: draftNote }));
1320|   const deliver = el('button', { textContent: `Entregar versión ${draft.version}` });
1321|   deliver.onclick = async () => {
1322|     let plan: PlanContent;
1323|     try {
1324|       plan = versionDraftToPlan(draft, LIBRARY, maxPlanWeeks(s.weeks));
1325|     } catch (e) {
1326|       todoProblem = planProblem(e);
1327|       return void renderMain();
1328|     }
1329|     if (!confirm(`¿Entregar la versión ${draft.version}? Se envía cifrada al cliente con tu nota «Qué cambió» y su PDF. Recibe un solo aviso sin contenido y conserva las versiones anteriores para consultarlas.`)) return;
1330|     deliver.disabled = true;
1331|     await saveDraftNow(s.id);
1332|     let r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { locale: pdfLocaleKnown(s) });
1333|     // Its PDF (point 53) could not be made on this PC (nothing was sent): Marcos may deliver the version without it.
1334|     if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar la versión sin PDF?`)) {
1335|       r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { withPdf: false });
1336|     }
1337|     if (r) {
1338|       todoDrafts.delete(s.id);
1339|       todoVersions.set(s.id, r.version);
1340|       todoOpen = null;
1341|       const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
1342|       todoNotice = r.notified ? `Versión ${r.version} entregada${pdf}. El cliente recibió el aviso.` : `Versión ${r.version} entregada${pdf}. No se pudo avisar a su teléfono; la verá al abrir «Mi plan».`;
1343|     }
1344|     void renderMain();
1345|   };
1346|   const discard = el('button', { class: 'ghost', textContent: 'Descartar borrador' });
1347|   discard.onclick = async () => {
1348|     if (!confirm('¿Descartar este borrador? El plan entregado no cambia.')) return;
1349|     todoDrafts.delete(s.id);
1350|     await window.central.invoke('drafts:save', s.id, null);
1351|     void renderMain();
1352|   };
1353|   buttons.push(deliver, discard);
1354| }
1355| 
1356| /** «Qué cambió»: a short note the client sees above the new version (required to deliver it). */
1357| function changesEditor(s: TodoService, draft: PlanDraft): HTMLElement {
1358|   const area = el('textarea', { rows: 3, value: draft.changes ?? '', placeholder: 'Qué cambió, en una o dos frases: «Cambié la cena del martes y subí a 4 series la sentadilla.»', maxLength: CHANGES_MAX });
1359|   area.setAttribute('aria-label', 'Qué cambió');
1360|   area.oninput = () => {
1361|     draft.changes = area.value;
1362|     draftChanged(s.id);
1363|   };
1364|   return el('label', {}, `Qué cambió (versión ${draft.version}) `, area);
1365| }
1366| 
1367| /** The health form and questionnaire as the client answered them. Decrypted here, once; never sent back. */
1368| function formCard(s: TodoService): HTMLElement {
1369|   if (!s.hasIntake) return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Todavía no hay formulario.' }));
1370|   const cached = todoForms.get(s.id);
1371|   if (cached === undefined) {
1372|     todoForms.set(s.id, 'pending');
1373|     void call<TodoForm>('services:intake', s.id).then((r) => {
1374|       todoForms.set(s.id, r ?? 'failed');
1375|       void renderMain();
1376|     });
1377|   }
1378|   if (cached === undefined || cached === 'pending') return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Abriendo el formulario…' }));
1379|   if (cached === 'failed') return el('div', { class: 'msg wide' }, el('p', { class: 'error', textContent: 'No se pudo abrir el formulario de este cliente.' }));
1380|   const table = el('dl', { class: 'checkin' });
1381|   for (const it of cached.form.items) table.append(el('dt', { textContent: it.pregunta }), el('dd', { textContent: answerText(it.respuesta) }));
1382|   return el('div', { class: 'msg wide todo-form' },
1383|     el('strong', { textContent: '📝 Formulario y cuestionario' }),
1384|     el('small', { class: 'muted', textContent: `Aceptó el aviso de salud el ${when(cached.form.confirmedAt)} · enviado ${when(cached.updatedAt)}` }),
1385|     table,
1386|   );
1387| }
1388| 
1389| /** How many history lines a plan shows: a short history, the newest first. */
1390| const HISTORY_SHOWN = 8;
1391| 
1392| /** What the Central did on this plan (Entregar, No viable, coach, versions), newest first: read-only, short. */
1393| function historyCard(s: TodoService): HTMLElement {
1394|   const cached = todoHistory.get(s.id);
1395|   if (cached === undefined) {
1396|     todoHistory.set(s.id, 'pending');
1397|     void call<{ history: AuditEntryView[] }>('services:history', s.id).then((r) => {
1398|       todoHistory.set(s.id, r ? r.history : 'failed');
1399|       void renderMain();
1400|     });
1401|   }
1402|   const box = el('div', { class: 'msg wide' }, el('strong', { textContent: '🕘 Historial' }));
1403|   if (cached === undefined || cached === 'pending') box.append(el('p', { class: 'muted', textContent: 'Cargando el historial…' }));
1404|   else if (cached === 'failed') box.append(el('p', { class: 'error', textContent: 'No se pudo cargar el historial de este plan.' }));
1405|   else if (!cached.length) box.append(el('p', { class: 'muted', textContent: 'Todavía no hay cambios registrados.' }));
1406|   else {
1407|     const list = el('ul', {});
1408|     for (const e of cached.slice(0, HISTORY_SHOWN)) list.append(el('li', { textContent: `${when(e.at)} · ${auditLine(e)}${e.coach && e.action !== 'coach' ? ` · atiende ${COACHES[coachIdOf(e.coach)].first}` : ''}` }));
1409|     box.append(list);
1410|   }
1411|   return box;
1412| }
1413| 
1414| /** The plan as plain text: title, weeks, notes, and each day with its meals and its routine. */
1415| function planEditor(s: TodoService): HTMLElement {
1416|   let d = todoDrafts.get(s.id);
1417|   if (!d) {
1418|     d = emptyDraft(s.weeks);
1419|     todoDrafts.set(s.id, d);
1420|   }
1421|   const draft = d;
1422|   const changed = () => draftChanged(s.id);
1423|   const title = el('input', { value: draft.title, placeholder: 'Título, por ejemplo «Plan de 4 semanas»', maxLength: 80 });
1424|   title.oninput = () => {
1425|     draft.title = title.value;
1426|     changed();
1427|   };
1428|   // L2-24: new plans are 1, 2 or 3 months (at most 12 weeks); a purchase of the retired 16 weeks keeps 16.
1429|   const weeks = el('input', { type: 'number', value: draft.weeks, min: '1', max: String(maxPlanWeeks(s.weeks)) } as Partial<HTMLInputElement>);
1430|   weeks.setAttribute('aria-label', 'Semanas');
1431|   weeks.oninput = () => {
1432|     draft.weeks = weeks.value;
1433|     changed();
1434|   };
1435|   const notes = el('textarea', { rows: 2, value: draft.notes, placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
1436|   notes.oninput = () => {
1437|     draft.notes = notes.value;
1438|     changed();
1439|   };
1440|   // Point 50: start from one of the example plans (ES or EN) of the purchase's line and length (GPT-053: Solo dieta gets only the
1441|   // diet, Solo rutina only the routine, Glúteos only the Glúteos ones; none when the line has none). It replaces what the
1442|   // editor has, after asking.
1443|   // An older server leaves `line` out: the catalogue gives it from the product.
1444|   const choices = templatesFor(s.line ?? lineOf(s.product), s.weeks);
1445|   const picker = el('select', { disabled: !choices.length }) as HTMLSelectElement;
1446|   picker.setAttribute('aria-label', 'Plantilla');
1447|   picker.append(el('option', { value: '', textContent: choices.length ? 'Elige una plantilla…' : 'No hay plantillas para este tipo de plan' }));
1448|   for (const { id, part } of choices) {
1449|     const label = `${PLAN_TEMPLATE_LABELS[id]}${PLAN_TEMPLATE_PART_LABELS[part]}`;
1450|     picker.append(el('option', { value: `${id}|es|${part}`, textContent: `${label} · español` }));
1451|     picker.append(el('option', { value: `${id}|en|${part}`, textContent: `${label} · inglés` }));
1452|   }
1453|   const useTemplate = el('button', { class: 'ghost', textContent: 'Usar plantilla', disabled: !choices.length });
1454|   useTemplate.onclick = () => {
1455|     const [id, locale, part] = picker.value.split('|');
1456|     if (!isPlanTemplateId(id) || (locale !== 'es' && locale !== 'en')) return;
1457|     const chosen = choices.find((c) => c.id === id && c.part === part);
1458|     if (!chosen) return;
1459|     if (draftHasContent(draft) && !confirm('¿Reemplazar lo que tiene este plan por la plantilla? Lo escrito se pierde.')) return;
1460|     const next = templateToDraft(templatePart(planTemplate(id, locale), chosen.part as PlanTemplatePart));
1461|     Object.assign(draft, next);
1462|     changed();
1463|     void renderMain();
1464|   };
1465|   // QA encargo 45: the editor and its days are not scroll boxes of their own (`.log`) inside the pane's body (a `.log`):
1466|   // nested, they shrank to 40 px. They take their full height and the pane's body is the one place that scrolls.
1467|   // L2-24: the exercise lines that will show no video on the phone, said in words (not only a colour), with similar names.
1468|   const videoBox = el('div', { class: 'msg wide', role: 'status' });
1469|   const refreshVideoWarnings = () => {
1470|     const warnings = exerciseVideoWarnings(draft, LIBRARY);
1471|     videoBox.replaceChildren();
1472|     videoBox.hidden = warnings.length === 0;
1473|     if (!warnings.length) return;
1474|     videoBox.append(el('strong', { textContent: `🎬 ${warnings.length === 1 ? '1 ejercicio sin video' : `${warnings.length} ejercicios sin video`}` }));
1475|     const list = el('ul', {});
1476|     for (const w of warnings) list.append(el('li', { textContent: videoWarningText(w) }));
1477|     videoBox.append(list, el('p', { class: 'muted', textContent: 'El cliente ve el nombre y las fotos que haya, sin video. No impide entregar el plan.' }));
1478|   };
1479|   refreshVideoWarnings();
1480|   const days = el('div', { class: 'plan-days' });
1481|   draft.days.forEach((day, i) => days.append(dayEditor(draft, day, i, () => {
1482|     changed();
1483|     refreshVideoWarnings();
1484|   })));
1485|   const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
1486|   addDay.onclick = () => {
1487|     draft.days.push(emptyDay(draft.days.length + 1));
1488|     changed();
1489|     void renderMain();
1490|   };
1491|   return el('div', { class: 'plan-editor' },
1492|     el('h2', { textContent: 'Plan' }),
1493|     el('div', { class: 'row' }, picker, useTemplate),
1494|     el('p', { class: 'muted', textContent: 'Las plantillas son ejemplos para adultos: adáptalas a tu cliente (porciones, ejercicios y semanas) antes de entregar.' }),
1495|     el('label', {}, 'Título ', title),
1496|     el('label', {}, 'Semanas ', weeks),
1497|     el('label', {}, 'Notas ', notes),
1498|     days,
1499|     videoBox,
1500|     el('div', { class: 'row' }, addDay),
1501|   );
1502| }
1503| 
1504| function dayEditor(draft: PlanDraft, day: DayDraft, i: number, changed: () => void): HTMLElement {
1505|   const label = el('input', { value: day.label, maxLength: 120 });
1506|   label.setAttribute('aria-label', `Nombre del día ${i + 1}`);
1507|   label.oninput = () => {
1508|     day.label = label.value;
1509|     changed();
1510|   };
1511|   const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
1512|   remove.onclick = () => {
1513|     draft.days.splice(i, 1);
1514|     changed();
1515|     void renderMain();
1516|   };
1517|   const box = el('div', { class: 'msg wide' }, el('div', { class: 'row' }, label, remove));
1518|   for (const meal of PLAN_MEALS) {
1519|     const area = el('textarea', { rows: 2, value: day.meals[meal], placeholder: 'Una línea por alimento: Mangú — 1 taza', maxLength: 3000 });
1520|     area.setAttribute('aria-label', `${meal} del día ${i + 1}`);
1521|     area.oninput = () => {
1522|       day.meals[meal] = area.value;
1523|       changed();
1524|     };
1525|     box.append(el('strong', { textContent: meal }), area);
1526|   }
1527|   const routine = el('textarea', { rows: 4, value: day.exercises, placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s', maxLength: 3000 });
1528|   routine.setAttribute('aria-label', `Rutina del día ${i + 1}`);
1529|   routine.oninput = () => {
1530|     day.exercises = routine.value;
1531|     changed();
1532|   };
1533|   box.append(el('strong', { textContent: 'Rutina' }), routine);
1534|   const note = el('textarea', { rows: 2, value: day.note ?? '', placeholder: 'Nota del día (opcional): totales aproximados, indicaciones…', maxLength: 1000 });
1535|   note.setAttribute('aria-label', `Nota del día ${i + 1}`);
1536|   note.oninput = () => {
1537|     day.note = note.value;
1538|     changed();
1539|   };
1540|   box.append(el('strong', { textContent: 'Nota del día' }), note);
1541|   return box;
1542| }
```

### FILE: coach-app/src/renderer/assistantUi.ts (commit 9770723f)
```ts
  1| /*
  2|  * Central de Marcos, the window's part of Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md). Plain DOM like the
  3|  * rest; every text from Claude goes in with textContent. Nothing here sends a message to a client.
  4|  */
  5| type Make = <K extends keyof HTMLElementTagNameMap>(tag: K, props?: Partial<HTMLElementTagNameMap[K]> & { class?: string }, ...children: (Node | string | null)[]) => HTMLElementTagNameMap[K];
  6| export type Ui = {
  7|   el: Make;
  8|   call<T>(channel: string, ...args: unknown[]): Promise<T | null>;
  9|   error(): string;
 10|   open(client: string): void;
 11| };
 12| 
 13| const REASON: Record<string, string> = { crisis: '🚨 Urgente', flagged: '🙋 Para ti', waiting: '💬 Esperando', plan_ending: '📅 Plan por terminar', quiet: '🌙 Sin noticias' };
 14| 
 15| /** «Sugerir respuesta» and «Resumen del cliente», under the message box of a chat. */
 16| export function assistBar(ui: Ui, clientId: string, box: HTMLTextAreaElement): HTMLElement {
 17|   const { el } = ui;
 18|   const out = el('div', { class: 'assist-out' });
 19|   out.setAttribute('role', 'status');
 20|   const suggest = el('button', { class: 'ghost', textContent: '✨ Sugerir respuesta' });
 21|   const summary = el('button', { class: 'ghost', textContent: '🧾 Resumen del cliente' });
 22|   const withNotes = el('input', { type: 'checkbox', checked: false });
 23|   const notesLabel = el('label', { class: 'row' }, withNotes, 'Incluir mis notas privadas de este cliente (solo en esta petición)');
 24|   // «No usar el asistente con este cliente»: allowed by default; when ticked, nothing of this chat goes to the server assistant.
 25|   const exclude = el('input', { type: 'checkbox', checked: false });
 26|   let excluded = false;
 27|   const excludeLabel = el('label', { class: 'row' }, exclude, 'No usar el asistente con este cliente');
 28|   const lock = () => {
 29|     suggest.disabled = summary.disabled = excluded;
 30|     withNotes.disabled = excluded;
 31|   };
 32|   void ui.call<{ excluded: boolean }>('assistant:isExcluded', clientId).then((r) => {
 33|     excluded = r?.excluded === true;
 34|     exclude.checked = excluded;
 35|     lock();
 36|   });
 37|   exclude.onchange = async () => {
 38|     const r = await ui.call<{ excluded: boolean }>('assistant:setExcluded', clientId, exclude.checked);
 39|     excluded = r ? r.excluded : !exclude.checked;
 40|     exclude.checked = excluded;
 41|     lock();
 42|   };
 43|   const busy = (on: boolean, what: string) => {
 44|     suggest.disabled = summary.disabled = on || excluded;
 45|     if (on) out.replaceChildren(el('small', { class: 'muted', textContent: what }));
 46|   };
 47| 
 48|   suggest.onclick = async () => {
 49|     const hint = box.value.trim();
 50|     busy(true, 'Claude está escribiendo un borrador…');
 51|     const r = await ui.call<{ draft: string; warnings: string[] }>('assistant:draft', clientId, hint, withNotes.checked);
 52|     busy(false, '');
 53|     if (!r) return void out.replaceChildren(el('small', { class: 'error', textContent: ui.error() }));
 54|     box.value = r.draft;
 55|     box.focus();
 56|     out.replaceChildren(
 57|       el('small', { class: 'muted', textContent: 'Borrador de Claude en tu caja: edítalo a tu gusto. No se ha enviado nada.' }),
 58|       ...r.warnings.map((w) => el('small', { class: 'error', textContent: w })),
 59|     );
 60|   };
 61| 
 62|   summary.onclick = async () => {
 63|     busy(true, 'Claude está preparando el resumen…');
 64|     const r = await ui.call<{ summary: string; actions: string[] }>('assistant:summary', clientId, withNotes.checked);
 65|     busy(false, '');
 66|     if (!r) return void out.replaceChildren(el('small', { class: 'error', textContent: ui.error() }));
 67|     const actions = el('ol', {});
 68|     for (const a of r.actions) actions.append(el('li', { textContent: a }));
 69|     out.replaceChildren(el('div', { class: 'msg wide' }, el('strong', { textContent: 'Resumen' }), el('p', { textContent: r.summary }), r.actions.length ? el('strong', { textContent: 'Próximos pasos' }) : null, r.actions.length ? actions : null, el('small', { class: 'muted', textContent: 'Lo escribió Claude con lo que hay en este chat: revísalo.' })));
 70|   };
 71|   return el('div', { class: 'assist' }, el('div', { class: 'row' }, suggest, summary), excludeLabel, notesLabel, el('small', { class: 'muted', textContent: 'Al pulsar, los últimos mensajes de este chat se envían a Claude (Anthropic) sin el nombre ni los datos de contacto del cliente. Tus notas privadas NO se envían salvo que marques la casilla.' }), out);
 72| }
 73| 
 74| /** The assistant's page: «Clientes para hoy», the switch of the automatic basic answers and Marcos's own FAQ. */
 75| export async function assistantPane(ui: Ui): Promise<HTMLElement> {
 76|   const { el } = ui;
 77|   const settings = (await ui.call<{ auto: boolean; faq: string }>('assistant:settings')) ?? { auto: false, faq: '' };
 78|   const today = (await ui.call<{ client: string; name: string | null; reason: string; detail: string }[]>('assistant:today')) ?? [];
 79| 
 80|   const list = el('div', { class: 'log' });
 81|   if (!today.length) list.append(el('p', { class: 'muted', textContent: ui.error() || 'Nadie te necesita hoy. 🎉' }));
 82|   for (const i of today) {
 83|     const row = el('div', { class: 'msg wide today', tabIndex: 0 }, el('strong', { textContent: `${REASON[i.reason] ?? ''} · ${i.name ?? `Cliente ${i.client.slice(-6)}`}` }), el('small', { textContent: i.detail }));
 84|     row.onclick = row.onkeydown = (e: Event) => {
 85|       if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
 86|       ui.open(i.client);
 87|     };
 88|     list.append(row);
 89|   }
 90| 
 91|   const status = el('small', { class: 'muted' });
 92|   const auto = el('input', { type: 'checkbox', checked: settings.auto });
 93|   auto.id = 'assistant-auto';
 94|   auto.onchange = async () => {
 95|     const r = await ui.call<{ auto: boolean }>('assistant:setAuto', auto.checked);
 96|     auto.checked = r?.auto ?? !auto.checked;
 97|     status.textContent = r ? (r.auto ? 'Encendidas.' : 'Apagadas.') : ui.error();
 98|   };
 99|   const faq = el('textarea', { rows: 8, value: settings.faq, maxLength: 6000, placeholder: 'Una respuesta por línea, con título. Ejemplo:\nFotos: ...\nHorarios de chequeo: ...\nPagos y planes: ...' });
100|   faq.setAttribute('aria-label', 'Preguntas frecuentes');
101|   const saveFaq = el('button', { textContent: 'Guardar mis respuestas básicas' });
102|   saveFaq.onclick = async () => {
103|     const r = await ui.call<{ faq: string }>('assistant:setFaq', faq.value);
104|     status.textContent = r ? 'Guardado en esta PC.' : ui.error();
105|   };
106| 
107|   return el('section', { class: 'chat' },
108|     el('header', {}, el('h2', { textContent: 'Asistente de Marcos' })),
109|     el('div', { class: 'log' },
110|       el('h2', { textContent: 'Clientes para hoy' }),
111|       list,
112|       el('h2', { textContent: 'Respuestas automáticas básicas' }),
113|       el('label', { class: 'row' }, auto, 'Responder automáticamente solo lo básico (apagado por defecto)'),
114|       el('p', { class: 'muted', textContent: 'Solo preguntas de uso de la app, horarios, cómo enviar fotos y estado de pagos o planes, y únicamente con lo que escribas abajo. Todo lo de salud, dolor, lesiones, medicinas, embarazo, comida o ánimo bajo NO se responde: te queda marcado a ti. Cada respuesta automática dice «Asistente de Marcos». Claude solo ELIGE una de tus respuestas aprobadas: lo que se envía al cliente es tu texto exacto, nunca texto escrito por Claude; si ninguna encaja o hay duda, queda para ti. Mientras esté encendido, el texto de los últimos mensajes (sin nombre ni datos de contacto) se envía a Claude (Anthropic) para clasificarlo. La detección de crisis y de salud es una ayuda, no una garantía: no sustituye que tú leas tu chat, y esto no es un servicio de emergencias.' }),
115|       el('h2', { textContent: 'Mis respuestas básicas' }),
116|       el('p', { class: 'muted', textContent: 'Cada línea «Título: respuesta» (o cada párrafo) es una respuesta aprobada que se envía tal cual, sin cambios. Si lo que pregunta el cliente no está aquí, no se responde.' }),
117|       faq, saveFaq, status,
118|     ),
119|     el('div'),
120|   );
121| }
```

### FILE: coach-app/src/renderer/index.html (commit 9770723f)
```html
 1| <!doctype html>
 2| <html lang="es">
 3|   <head>
 4|     <meta charset="utf-8" />
 5|     <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'none'; base-uri 'none'; form-action 'none'" />
 6|     <title>Central de Marcos</title>
 7|     <link rel="stylesheet" href="style.css" />
 8|   </head>
 9|   <body>
10|     <main id="app" aria-live="polite"></main>
11|     <script src="app.js"></script>
12|   </body>
13| </html>
```

### FILE: coach-app/src/renderer/style.css (commit c473bb3d)
```css
  1| :root { --bg: #fbf7f2; --surface: #ffffff; --line: #e8dfd4; --text: #2b2420; --muted: #6f625a; --brand: #e0612f; --brand-text: #ffffff; --sage: #e8efe6; --danger: #b3261e; }
  2| * { box-sizing: border-box; }
  3| body { margin: 0; font: 15px/1.45 "Segoe UI", system-ui, sans-serif; background: var(--bg); color: var(--text); }
  4| h1 { font-size: 22px; margin: 0 0 8px; }
  5| h2 { font-size: 17px; margin: 0 0 8px; }
  6| button { font: inherit; border: 0; border-radius: 10px; padding: 9px 14px; background: var(--brand); color: var(--brand-text); cursor: pointer; font-weight: 600; }
  7| button.ghost { background: transparent; color: var(--brand); border: 1px solid var(--line); }
  8| button:disabled { opacity: 0.5; cursor: default; }
  9| button:focus-visible, input:focus-visible, textarea:focus-visible, li:focus-visible { outline: 3px solid #2b6cb0; outline-offset: 2px; }
 10| input, textarea { font: inherit; width: 100%; padding: 9px 11px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--text); }
 11| .card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 18px; max-width: 640px; margin: 32px auto; display: grid; gap: 12px; }
 12| .code { font-family: Consolas, monospace; background: var(--sage); padding: 8px 10px; border-radius: 8px; word-break: break-all; user-select: all; }
 13| .error { color: var(--danger); font-weight: 600; }
 14| .muted { color: var(--muted); }
 15| .layout { display: grid; grid-template-columns: 300px 1fr; height: 100vh; }
 16| .side { border-right: 1px solid var(--line); background: var(--surface); overflow: auto; display: flex; flex-direction: column; }
 17| .side header { padding: 14px; border-bottom: 1px solid var(--line); display: grid; gap: 6px; }
 18| .side ul { list-style: none; margin: 0; padding: 0; }
 19| .side li { padding: 12px 14px; border-bottom: 1px solid var(--line); cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
 20| .side li[aria-current="true"] { background: var(--sage); }
 21| .badge { background: var(--brand); color: var(--brand-text); border-radius: 999px; padding: 0 8px; font-size: 13px; font-weight: 700; min-width: 22px; text-align: center; }
 22| .chat { display: grid; grid-template-rows: auto 1fr auto; height: 100vh; }
 23| .chat header { padding: 12px 16px; border-bottom: 1px solid var(--line); display: flex; gap: 10px; align-items: center; }
 24| .chat header input { max-width: 260px; }
 25| .log { overflow: auto; padding: 16px; display: flex; flex-direction: column; gap: 8px; }
 26| .msg { max-width: 70%; padding: 9px 12px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); white-space: pre-wrap; }
 27| .msg.coach { align-self: flex-end; background: #fde7dc; border-color: #f4c7b2; }
 28| .msg small { display: block; color: var(--muted); margin-top: 4px; font-size: 12px; }
 29| .compose { border-top: 1px solid var(--line); padding: 12px; display: grid; grid-template-columns: 1fr auto; gap: 8px; }
 30| .compose .row { display: flex; gap: 8px; grid-column: 1 / -1; }
 31| .empty { display: grid; place-items: center; color: var(--muted); }
 32| .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
 33| input[type="checkbox"] { width: auto; }
 34| .row > input:not([type="number"]):not([type="checkbox"]), .row > select { flex: 1 1 240px; width: auto; }
 35| .row > input[type="number"] { width: 90px; flex: 0 0 auto; }
 36| select { font: inherit; padding: 8px 10px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--text); }
 37| .msg .row { margin-bottom: 6px; }
 38| .side h2.group { font-size: 13px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); margin: 0; padding: 10px 14px 4px; }
 39| .side .who { display: grid; gap: 2px; }
 40| .side .who small { font-size: 12px; }
 41| .side .who small.waiting { color: var(--brand); font-weight: 600; }
 42| .side .who small.quiet { color: var(--muted); }
 43| .chat.with-notes .split { display: grid; grid-template-columns: 1fr 280px; min-height: 0; }
 44| .notes { border-left: 1px solid var(--line); padding: 14px; display: grid; gap: 8px; align-content: start; overflow: auto; background: var(--surface); }
 45| .notes label { display: grid; gap: 4px; font-size: 14px; }
 46| .msg.wide { max-width: 100%; }
 47| .compose .row select { flex: 0 1 260px; }
 48| .checkin { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; margin: 8px 0 0; white-space: normal; }
 49| .checkin dt { color: var(--muted); }
 50| .checkin dd { margin: 0; font-weight: 600; }
 51| /* Planes por hacer (phase C): rows of purchases, the form card and the plan editor. */
 52| .todo-row { cursor: pointer; display: grid; gap: 2px; }
 53| .todo-row:hover { border-color: var(--brand); }
 54| .log > h2 { margin: 8px 0 0; }
 55| .log > label { display: grid; gap: 4px; font-size: 14px; }
 56| .log > label input[type="number"] { width: 120px; }
 57| /* The plan editor inside a pane's body and its list of days (QA encargo 45): never a scroll box of their own, so they are not
 58|    squashed by the flex column they sit in; the pane's body (.log) scrolls. Each day is a card with its fields one under another. */
 59| /* A textarea is a scroll box too: as a direct child of a `.log` column it was squashed to one line (the chat editor's notes). */
 60| .log > textarea { flex-shrink: 0; }
 61| .plan-editor, .plan-days { display: flex; flex-direction: column; flex: 0 0 auto; min-width: 0; overflow: visible; }
 62| .plan-editor { gap: 12px; }
 63| .plan-editor > h2 { margin: 8px 0 0; }
 64| .plan-editor > label { display: grid; gap: 4px; font-size: 14px; }
 65| .plan-editor > label input[type="number"] { width: 120px; }
 66| .plan-days { gap: 12px; min-height: 160px; }
 67| .plan-days > .msg { display: grid; gap: 6px; max-width: 100%; white-space: normal; }
 68| .plan-days > .msg .row { margin-bottom: 0; }
 69| .plan-days > .msg strong { margin-top: 4px; }
 70| 
 71| /* Come Feliz brand surfaces, scoped to Planes por hacer and its service editor. */
 72| .plans-pane { --bg: #F7F5F1; --surface: #FFFFFF; --line: #DCE3DD; --text: #182B25; --muted: #52645C; --brand: #B74426; --sage: #E7F0E9; color: var(--text); background: var(--bg); font-size: 16px; min-width: 0; }
 73| .plans-pane header { flex-wrap: wrap; align-content: start; padding: 16px 24px; border-top: 4px solid #183E33; background: var(--surface); }
 74| .plans-pane header h2 { margin: 0; font-size: 20px; overflow-wrap: anywhere; }
 75| .plans-pane header button { margin-inline-start: auto; }
 76| .plans-pane .log { gap: 12px; padding: 20px 24px; min-width: 0; align-items: stretch; }
 77| .plans-pane .log > h2, .plans-pane .plan-editor > h2 { font-size: 18px; color: #183E33; }
 78| .plans-pane .todo-row { align-self: stretch; min-height: 64px; padding: 12px 16px; border-inline-start: 4px solid #2E6A4F; }
 79| .plans-pane .todo-row:hover { background: var(--sage); border-inline-start-color: #B74426; }
 80| .plans-pane .todo-row:focus-visible { outline: 3px solid #183E33; outline-offset: 2px; }
 81| .plans-pane .todo-form { border-inline-start: 4px solid #2E6A4F; padding: 16px; overflow-wrap: anywhere; }
 82| .plans-pane .todo-form .checkin { grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 10px; }
 83| .plans-pane .todo-form dd { min-width: 0; }
 84| .plans-pane .msg small, .plans-pane label { font-size: 16px; }
 85| .plans-pane button { min-height: 44px; }
 86| .plans-pane .compose { background: var(--surface); }
 87| .plans-pane .compose p:empty, .plans-pane .log > p:empty { display: none; }
 88| @media (max-width: 640px) {
 89|   .plans-pane header, .plans-pane .log { padding-inline: 12px; }
 90|   .plans-pane .todo-form .checkin { grid-template-columns: minmax(0, 1fr); }
 91|   .plans-pane .todo-form dd { margin-bottom: 6px; }
 92| }.assist { grid-column: 1 / -1; display: grid; gap: 6px; }
 93| .assist-out { display: grid; gap: 4px; }
 94| .msg.today { cursor: pointer; }
 95| .msg ol { margin: 4px 0; padding-left: 20px; }
 96| 
 97| /* Encryption notice inside each chat: it sat flush against the left edge (PC, 30 Nov). */
 98| .e2e-note { margin: 0 0 8px; padding: 0 16px; font-size: 13px; }
 99| .key-warning { border: 2px solid var(--danger); margin: 8px 0; }
100| /* Delivery countdown in «Planes por hacer» (2 business days from the form): green, amber within 24 h, red when late.
101|    Two classes each, so in the list (a .msg row) they win over the muted colour of `.msg small` (QA encargo 42). */
102| .due { font-weight: 600; }
103| .due.due-ok { color: #2E6A4F; }
104| .due.due-soon { color: #8A5A00; }
105| .due.due-late { color: var(--danger); }
106| .checkin-photo { max-width: 220px; max-height: 300px; border-radius: 8px; object-fit: contain; }
```

### FILE: coach-app/src/todoPlans.ts (commit d3f73ae7)
```ts
  1| /*
  2|  * «Planes por hacer» (docs/FASE_C_PLAN_PERSONALIZADO.md, Central): the pure helpers behind the window and the main
  3|  * process. The window keeps a draft as plain text (what Marcos typed); draftToPlan turns it into a PlanContent v:2,
  4|  * checked by parsePlanContent, and planProblem says in Spanish what is wrong. Nothing here touches the network.
  5|  */
  6| import { parseExerciseLine, parseFoodLines, parsePlanContent, PLAN_LIMITS, type DietItem, type DietMeal, type PlanContent, type RoutineExercise } from '../../src/lib/planContent';
  7| import { entryByAppId, serviceLabel } from '../../src/lib/serviceCatalog';
  8| import { deliveryCountdown, type DeliveryLevel } from '../../src/lib/planDelivery';
  9| import { EXERCISE_IDS_VIDEO_HELD, EXERCISE_IDS_WITH_VIDEO } from '../../src/lib/exerciseVideoIndex';
 10| 
 11| export const MEAL_NAMES = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'] as const;
 12| export type MealName = (typeof MEAL_NAMES)[number];
 13| 
 14| /** `note`: the day's note (a template's daily totals, point 50); optional, so drafts saved before it still load. */
 15| export type DayDraft = { label: string; meals: Record<MealName, string>; exercises: string; note?: string };
 16| /**
 17|  * `version` and `changes` only in the draft of a new version of a delivered plan (point 48): the version it will be
 18|  * (fixed when «Nueva versión» is pressed, so a retry never makes two) and the note «Qué cambió».
 19|  */
 20| export type PlanDraft = { title: string; notes: string; weeks: string; days: DayDraft[]; version?: number; changes?: string };
 21| 
 22| export type LibraryExercise = { id: string; name: string };
 23| 
 24| export const SERVICE_STATE_NAMES: Record<string, string> = {
 25|   form_pending: 'Esperando el formulario',
 26|   in_review: 'Por preparar',
 27|   delivered: 'Entregado',
 28|   active: 'Activo',
 29|   paused: 'En pausa',
 30|   not_viable: 'No viable',
 31|   refunded: 'Reembolsado',
 32| };
 33| 
 34| /**
 35|  * The sections of the list, in order. A state not listed here (deleted, unknown) is not shown. A refunded plan (the store
 36|  * refunded the purchase; the server marks it with the RevenueCat webhook) has its own section, so it never just vanishes.
 37|  */
 38| export const TODO_GROUPS = [
 39|   { title: 'Por preparar', states: ['in_review'] },
 40|   { title: 'Esperando formulario', states: ['form_pending'] },
 41|   { title: 'Entregados', states: ['delivered', 'active', 'paused'] },
 42|   { title: 'No viables', states: ['not_viable'] },
 43|   { title: 'Reembolsados', states: ['refunded'] },
 44| ] as const;
 45| 
 46| /** One row of the Central's audit (server migration 0024), as the server sends it. */
 47| export type AuditEntryView = { action: string; from: string | null; to: string | null; coach: string | null; source?: string; at: number };
 48| 
 49| const COACH_FIRST: Readonly<Record<string, string>> = { marcos: 'Marcos', genesis: 'Génesis' };
 50| const stateName = (s: string | null) => (s ? (SERVICE_STATE_NAMES[s] ?? s) : '—');
 51| const coachName = (c: string | null) => (c ? (COACH_FIRST[c] ?? c) : '—');
 52| 
 53| /**
 54|  * One line of a plan's history in the Central: «Entregado (antes: Por preparar)», «Reembolsado (antes: Activo) · lo hizo la
 55|  * tienda (reembolso)», «Atiende Génesis (antes: Marcos)»,
 56|  * «Versión 3 entregada (antes: 2)», «Cupo semanal: 12 (antes: 10 por defecto)». The coach is a label (one shared key).
 57|  */
 58| export function auditLine(e: AuditEntryView, defaultLimit = 10): string {
 59|   switch (e.action) {
 60|     case 'state':
 61|       // Not every state change is the Central's: a store refund, or the server asking a renewal for its form again.
 62|       return `${stateName(e.to)} (antes: ${stateName(e.from)})${e.source === 'store' ? ' · lo hizo la tienda (reembolso)' : e.source === 'server' ? ' · automático: falta el formulario' : ''}`;
 63|     case 'coach':
 64|       return `Atiende ${coachName(e.to)} (antes: ${coachName(e.from)})`;
 65|     case 'plan_version':
 66|       return `Versión ${e.to ?? '?'} entregada (antes: ${e.from ?? '?'})`;
 67|     case 'plan_limit':
 68|       return `Cupo semanal: ${e.to ?? '?'} (antes: ${e.from ?? `${defaultLimit} por defecto`})`;
 69|     default:
 70|       return e.action;
 71|   }
 72| }
 73| 
 74| /** The note on a refunded plan's row: whether Marcos still had a draft for it (nothing to finish any more). */
 75| export function refundedNote(state: string, hasDraft: boolean): string | null {
 76|   if (state !== 'refunded') return null;
 77|   return hasDraft
 78|     ? 'Reembolsado: la tienda devolvió el pago. Tenías un borrador sin entregar; ya no hace falta terminarlo.'
 79|     : 'Reembolsado: la tienda devolvió el pago. No hay nada que preparar ni entregar.';
 80| }
 81| 
 82| export function groupServices<T extends { state: string }>(list: readonly T[]): { title: string; items: T[] }[] {
 83|   return TODO_GROUPS.map((g) => ({ title: g.title, items: list.filter((s) => (g.states as readonly string[]).includes(s.state)) }));
 84| }
 85| 
 86| /**
 87|  * The plan type and its length, from the one catalogue (src/lib/serviceCatalog.ts): «Plan Glúteos · 2 meses (8 semanas)»,
 88|  * «Solo dieta · 1 mes (4 semanas)», «Reto Secado · 28 días». A product the catalogue does not know falls back to the weeks.
 89|  */
 90| export function productLabel(product: string, weeks: number | null): string {
 91|   if (entryByAppId(product)) return serviceLabel(product);
 92|   const glutes = product.startsWith('gluteos_') ? 'Glúteos · ' : '';
 93|   if (weeks && weeks > 0) return glutes + (weeks === 1 ? '1 semana' : `${weeks} semanas`);
 94|   const m = /^(plan|gluteos)_(\d+)$/.exec(product);
 95|   return m ? `${glutes}${m[2]} semanas` : 'Plan personalizado';
 96| }
 97| 
 98| export function emptyDay(n: number): DayDraft {
 99|   return { label: `Día ${n}`, meals: { Desayuno: '', Almuerzo: '', Merienda: '', Cena: '' }, exercises: '' };
100| }
101| 
102| export function emptyDraft(weeks: number | null): PlanDraft {
103|   return { title: '', notes: '', weeks: weeks && weeks > 0 ? String(weeks) : '', days: [emptyDay(1)] };
104| }
105| 
106| /** Accents, case and extra spaces do not matter when matching an exercise name to the library. */
107| const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
108| 
109| /**
110|  * Weeks of a new plan (decision of 8 Dec 2026, L2-24): plans are 1, 2 or 3 months, so at most 12. A plan bought earlier as
111|  * 16 weeks (the retired plan_16 / gluteos_16) keeps 16, and every plan already delivered still opens (parsePlanContent,
112|  * shared with the phone, still accepts 16).
113|  */
114| export const NEW_PLAN_MAX_WEEKS = 12;
115| export const LEGACY_PLAN_MAX_WEEKS = 16;
116| 
117| /** The most weeks the editor allows for a purchase of `serviceWeeks` (the product's length). */
118| export function maxPlanWeeks(serviceWeeks: number | null | undefined): number {
119|   return serviceWeeks && serviceWeeks > NEW_PLAN_MAX_WEEKS ? LEGACY_PLAN_MAX_WEEKS : NEW_PLAN_MAX_WEEKS;
120| }
121| 
122| /**
123|  * The draft as a plan v:2. A line of exercise whose name is in the library gets its id (so «Anotar series» opens it).
124|  * Empty meals are left out. Throws `bad_plan:<field>` (parsePlanContent) when something is missing or too long, and
125|  * `bad_plan:weeks_max_<n>` when the weeks pass `maxWeeks` (12 for a new plan, maxPlanWeeks).
126|  */
127| export function draftToPlan(draft: PlanDraft, library: readonly LibraryExercise[], maxWeeks: number = NEW_PLAN_MAX_WEEKS): PlanContent {
128|   const byName = new Map(library.map((e) => [fold(e.name), e.id]));
129|   const days = draft.days.map((d) => {
130|     const meals: DietMeal[] = MEAL_NAMES.filter((m) => d.meals[m].trim()).map((m) => ({ name: m, items: parseFoodLines(d.meals[m]) }));
131|     const exercises: RoutineExercise[] = d.exercises
132|       .split(/\r?\n/)
133|       .map((line) => parseExerciseLine(line))
134|       .filter((x): x is RoutineExercise => x !== null)
135|       .map((ex) => {
136|         const id = byName.get(fold(ex.name));
137|         return id ? { ...ex, exercise: id } : ex;
138|       });
139|     const note = (d.note ?? '').trim();
140|     return { label: d.label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}), ...(note ? { note } : {}) };
141|   });
142|   const weeks = draft.weeks.trim() === '' ? undefined : Number(draft.weeks);
143|   if (weeks !== undefined && Number.isInteger(weeks) && weeks > maxWeeks && weeks <= LEGACY_PLAN_MAX_WEEKS) throw new Error(`bad_plan:weeks_max_${maxWeeks}`);
144|   const notes = draft.notes.trim();
145|   return parsePlanContent({ v: 2, kind: 'full', title: draft.title, ...(notes ? { notes } : {}), ...(weeks !== undefined ? { weeks } : {}), days });
146| }
147| 
148| /* ---------- new versions of a delivered plan (point 48) ---------- */
149| 
150| /** The longest change note: the same limit as the app (PLAN_LIMITS.changes). */
151| export const CHANGES_MAX = PLAN_LIMITS.changes;
152| 
153| const foodLine = (it: DietItem) => (it.amount ? `${it.food} — ${it.amount}` : it.food);
154| const exerciseLine = (e: RoutineExercise) =>
155|   e.sets === '-' && e.reps === '-' ? e.name : `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`;
156| 
157| /**
158|  * The plan as delivered, back into the editor's plain text, as the draft of version `version`. For a plan made in the
159|  * editor, draftToPlan(planToDraft(p)) gives p again. A meal with a name the editor does not have goes under «Cena»
160|  * with its name in front, so nothing Marcos wrote is lost.
161|  */
162| // The draft never carries the delivered plan's PDF reference: each version gets its own PDF when it is delivered (point 53).
163| export function planToDraft(plan: PlanContent, version: number): PlanDraft {
164|   const days: DayDraft[] = plan.days.slice(0, DRAFT_LIMITS.days).map((d, i) => {
165|     const day = emptyDay(i + 1);
166|     day.label = d.label;
167|     for (const meal of d.meals ?? []) {
168|       const known = (MEAL_NAMES as readonly string[]).includes(meal.name) ? (meal.name as MealName) : null;
169|       const lines = meal.items.map((it) => (known ? foodLine(it) : `${meal.name}: ${foodLine(it)}`));
170|       const slot: MealName = known ?? 'Cena';
171|       day.meals[slot] = [day.meals[slot], ...lines].filter(Boolean).join('\n').slice(0, DRAFT_LIMITS.text);
172|     }
173|     day.exercises = (d.exercises ?? []).map(exerciseLine).join('\n').slice(0, DRAFT_LIMITS.text);
174|     if (d.note) day.note = d.note.slice(0, DRAFT_LIMITS.text);
175|     return day;
176|   });
177|   return {
178|     title: plan.title.slice(0, DRAFT_LIMITS.title),
179|     notes: (plan.notes ?? '').slice(0, DRAFT_LIMITS.text),
180|     weeks: plan.v === 2 && plan.weeks ? String(plan.weeks) : '',
181|     days: days.length ? days : [emptyDay(1)],
182|     version,
183|     changes: '',
184|   };
185| }
186| 
187| /* ---------- templates (point 50) ---------- */
188| 
189| /** The meal names of an English template, in the editor's slots. */
190| const MEAL_SLOT: Readonly<Record<string, MealName>> = { Breakfast: 'Desayuno', Lunch: 'Almuerzo', Snack: 'Merienda', Dinner: 'Cena' };
191| 
192| /**
193|  * A template (src/lib/planTemplates.ts) as a new draft for one purchase: the editor's text, with the day notes (the daily
194|  * totals) kept. English meal names go to their slots; an exercise's own note («Repite por cada lado») has no line of its own
195|  * in the editor, so it is added to the day's note. draftToPlan gives back the same days, foods, amounts and exercises.
196|  */
197| export function templateToDraft(plan: PlanContent): PlanDraft {
198|   const days = plan.days.map((d) => {
199|     const exNotes = (d.exercises ?? []).filter((e) => e.note).map((e) => `${e.name}: ${e.note}`);
200|     const note = [d.note, ...exNotes].filter(Boolean).join('\n');
201|     return {
202|       ...d,
203|       ...(d.meals ? { meals: d.meals.map((m) => ({ ...m, name: MEAL_SLOT[m.name] ?? m.name })) } : {}),
204|       ...(note ? { note } : {}),
205|     };
206|   });
207|   const { version: _version, changes: _changes, ...draft } = planToDraft({ ...plan, days } as PlanContent, 0);
208|   return draft;
209| }
210| 
211| /** The draft of a new version as the plan to deliver: the plan of draftToPlan with its version and change note. */
212| export function versionDraftToPlan(draft: PlanDraft, library: readonly LibraryExercise[], maxWeeks: number = NEW_PLAN_MAX_WEEKS): PlanContent {
213|   const version = draft.version;
214|   if (!Number.isInteger(version) || (version as number) < 2 || (version as number) > PLAN_LIMITS.versions) throw new Error('bad_plan:planVersion');
215|   const changes = (draft.changes ?? '').trim();
216|   if (!changes) throw new Error('bad_plan:changes_missing');
217|   const plan = draftToPlan(draft, library, maxWeeks);
218|   return parsePlanContent({ ...plan, version, changes });
219| }
220| 
221| /** What is wrong with a plan, in Spanish for Marcos. Anything not recognized gets a general line. */
222| export function planProblem(e: unknown): string {
223|   const why = e instanceof Error ? e.message : '';
224|   if (!why.startsWith('bad_plan:')) return 'No se pudo preparar el plan. Revisa los textos.';
225|   const field = why.slice('bad_plan:'.length);
226|   if (field === 'title') return 'Ponle un título al plan.';
227|   if (field === 'weeks') return `Las semanas deben ser un número entero entre 1 y ${NEW_PLAN_MAX_WEEKS} (hasta ${LEGACY_PLAN_MAX_WEEKS} solo en los planes antiguos de ${LEGACY_PLAN_MAX_WEEKS} semanas), o déjalo vacío.`;
228|   const maxWeeks = /^weeks_max_(\d+)$/.exec(field);
229|   if (maxWeeks) return `Las semanas deben ser un número entero entre 1 y ${maxWeeks[1]}, o déjalo vacío: los planes nuevos son de 1, 2 o 3 meses.`;
230|   if (field === 'notes') return 'Las notas son demasiado largas (máximo 3000 caracteres).';
231|   if (field === 'days') return 'Añade al menos un día con comidas o ejercicios.';
232|   if (field === 'changes_missing') return 'Escribe en «Qué cambió» una nota corta para el cliente.';
233|   if (field === 'changes') return `La nota «Qué cambió» es demasiado larga (máximo ${PLAN_LIMITS.changes} caracteres).`;
234|   if (field === 'planVersion') return 'El número de versión no es válido. Descarta el borrador y pulsa «Nueva versión» otra vez.';
235|   const day = /^day(\d+)/.exec(field);
236|   const n = day ? Number(day[1]) + 1 : 0;
237|   if (field.endsWith('.empty')) return `Al día ${n} no le pusiste comidas ni ejercicios.`;
238|   if (field.endsWith('.label')) return `Ponle nombre al día ${n}.`;
239|   if (day) return `Revisa el día ${n}: hay una línea vacía o demasiado larga.`;
240|   return 'Revisa el plan: hay algún texto vacío o demasiado largo.';
241| }
242| 
243| /* ---------- drafts kept on this PC (audit point 49) ---------- */
244| 
245| /** What drafts.bin may hold: at most this many plans, days per plan and characters per field (as the editor allows). */
246| export const DRAFT_LIMITS = { plans: 200, days: 31, text: 3000, title: 80, label: 120, weeks: 4 } as const;
247| 
248| const SERVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
249| const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
250| 
251| /** One draft as stored or sent by the window, cut to the editor's limits; null if it is not a draft at all. */
252| export function cleanDraft(raw: unknown): PlanDraft | null {
253|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
254|   const d = raw as Record<string, unknown>;
255|   if (!Array.isArray(d.days)) return null;
256|   const days: DayDraft[] = d.days.slice(0, DRAFT_LIMITS.days).map((x, i) => {
257|     const day = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
258|     const meals = (day.meals && typeof day.meals === 'object' ? day.meals : {}) as Record<string, unknown>;
259|     return {
260|       label: text(day.label, DRAFT_LIMITS.label) || `Día ${i + 1}`,
261|       meals: Object.fromEntries(MEAL_NAMES.map((m) => [m, text(meals[m], DRAFT_LIMITS.text)])) as Record<MealName, string>,
262|       exercises: text(day.exercises, DRAFT_LIMITS.text),
263|       ...(typeof day.note === 'string' && day.note ? { note: text(day.note, DRAFT_LIMITS.text) } : {}),
264|     };
265|   });
266|   const out: PlanDraft = { title: text(d.title, DRAFT_LIMITS.title), notes: text(d.notes, DRAFT_LIMITS.text), weeks: text(d.weeks, DRAFT_LIMITS.weeks), days: days.length ? days : [emptyDay(1)] };
267|   // The draft of a new version (point 48) keeps its number and its note.
268|   if (Number.isInteger(d.version) && (d.version as number) >= 2 && (d.version as number) <= PLAN_LIMITS.versions) {
269|     out.version = d.version as number;
270|     out.changes = text(d.changes, PLAN_LIMITS.changes);
271|   }
272|   return out;
273| }
274| 
275| /** The drafts of drafts.bin, by purchase id: anything malformed is left out, never thrown. */
276| export function cleanDrafts(raw: unknown): Record<string, PlanDraft> {
277|   const out: Record<string, PlanDraft> = {};
278|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
279|   for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
280|     if (Object.keys(out).length >= DRAFT_LIMITS.plans) break;
281|     const draft = SERVICE_ID.test(id) ? cleanDraft(value) : null;
282|     if (draft) out[id] = draft;
283|   }
284|   return out;
285| }
286| 
287| /** Whether a draft has anything typed in it (an untouched empty draft is not worth keeping). */
288| export function draftHasContent(d: PlanDraft): boolean {
289|   // The draft of a new version is a copy of the plan as delivered: worth keeping as it is.
290|   if (d.version !== undefined) return true;
291|   return [d.title, d.notes, d.weeks, ...d.days.flatMap((x) => [...MEAL_NAMES.map((m) => x.meals[m]), x.exercises, x.note ?? ''])].some((v) => v.trim() !== '');
292| }
293| 
294| /* ---------- delivery countdown: 2 business days from the form (audit points 55/56) ---------- */
295| 
296| /**
297|  * `className` is the one class list the window puts on the line, in the list of «Planes por hacer» and inside the
298|  * plan alike. Its colour rules (style.css) use two classes so the list row's `.msg small { color: muted }` cannot
299|  * override them (QA encargo 42: the list showed the countdown without colour).
300|  */
301| export type TodoCountdown = { text: string; level: DeliveryLevel; deadlineMs: number; className: string };
302| 
303| const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
304| 
305| /**
306|  * When a plan's 2 business days started: `dueFrom` from the server (the form's arrival, or the payment of a renewal that
307|  * reuses the earlier form), else the form's arrival (an older server); null while there is no form to work from.
308|  */
309| export function dueStart(s: { intakeAt?: number | null; dueFrom?: number | null }): number | null {
310|   if (typeof s.dueFrom === 'number') return s.dueFrom;
311|   return typeof s.intakeAt === 'number' ? s.intakeAt : null;
312| }
313| 
314| /** «Entregar a más tardar el mar 15/12 · faltan 30 h» for a plan in «Por preparar» (a renewal too); null without a form. */
315| export function todoCountdown(s: { state: string; intakeAt?: number | null; dueFrom?: number | null; test?: boolean }, now: number): TodoCountdown | null {
316|   const from = dueStart(s);
317|   // A test purchase is never due nor late: it is not a real job.
318|   if (s.test || s.state !== 'in_review' || from === null) return null;
319|   const c = deliveryCountdown(from, now);
320|   const [, m, d] = c.date.split('-');
321|   const day = DAY_NAMES[new Date(`${c.date}T12:00:00Z`).getUTCDay()];
322|   const left = c.level === 'late' ? `atrasado ${-c.hoursLeft} h` : c.hoursLeft < 1 ? 'vence en menos de 1 h' : `faltan ${c.hoursLeft} h`;
323|   return { text: `Entregar a más tardar el ${day} ${d}/${m} (18:00) · ${left}`, level: c.level, deadlineMs: c.deadlineMs, className: `due due-${c.level}` };
324| }
325| 
326| /** «Por preparar» with the most urgent first (oldest deadline); the other groups keep the server's order. */
327| export function byUrgency<T extends { state: string; intakeAt?: number | null; dueFrom?: number | null; createdAt: number }>(list: readonly T[]): T[] {
328|   const due = (s: T) => dueStart(s) ?? s.createdAt;
329|   return [...list].sort((a, b) => due(a) - due(b));
330| }
331| 
332| /* ---------- the plan PDF's language (audit point 53) ---------- */
333| 
334| /**
335|  * The language the client filled the form in, from the exact question texts the form carries (src/lib/intakeForm.ts):
336|  * the language whose questionnaire matches more of them, or null when neither does (another questionnaire) or it is a tie.
337|  * Used when the server does not know the phone's language (no push registration).
338|  */
339| export function intakeLocale(items: readonly { pregunta: string }[], catalogs: Readonly<Record<'es' | 'en', readonly { pregunta: string }[]>>): 'es' | 'en' | null {
340|   const hits = (lang: 'es' | 'en') => {
341|     const known = new Set(catalogs[lang].map((q) => q.pregunta.trim()));
342|     return items.filter((it) => known.has(it.pregunta.trim())).length;
343|   };
344|   const es = hits('es');
345|   const en = hits('en');
346|   return es === en ? null : es > en ? 'es' : 'en';
347| }
348| 
349| /**
350|  * The purchases whose health form a service may use: itself, then the plans it renews (same client), from the services
351|  * list. A renewal reuses the earlier form (migration 0023); the chain is cut at a loop or another client's service.
352|  */
353| export function renewalChain(services: readonly { id: string; client: string; renewalOf?: string | null }[], serviceId: string): string[] {
354|   const byId = new Map(services.map((s) => [s.id, s]));
355|   const start = byId.get(serviceId);
356|   const out = [serviceId];
357|   let next = start?.renewalOf ?? null;
358|   while (next && !out.includes(next) && out.length < 24) {
359|     const prev = byId.get(next);
360|     if (!prev || prev.client !== start?.client) break;
361|     out.push(next);
362|     next = prev.renewalOf ?? null;
363|   }
364|   return out;
365| }
366| 
367| /* ---------- exercises without video (decision of 8 Dec 2026, L2-24) ---------- */
368| 
369| /** Why a plan line will show no video on the client's phone. */
370| export type VideoWarningReason = 'unknown' | 'no_video' | 'held';
371| export type VideoWarning = { day: number; dayLabel: string; name: string; reason: VideoWarningReason; suggestions: string[] };
372| 
373| /** What the app shows (src/lib/exerciseVideoIndex.ts, pinned to the app's video registries by a test). */
374| export const VIDEO_INDEX: { withVideo: ReadonlySet<string>; held: ReadonlySet<string> } = {
375|   withVideo: new Set(EXERCISE_IDS_WITH_VIDEO),
376|   held: new Set(EXERCISE_IDS_VIDEO_HELD),
377| };
378| 
379| const words = (s: string) => fold(s).replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter((w) => w.length > 1);
380| 
381| /** Edit distance, for the typos («Sentadila»): small strings only (exercise names). */
382| function distance(a: string, b: string): number {
383|   const row = Array.from({ length: b.length + 1 }, (_, j) => j);
384|   for (let i = 1; i <= a.length; i++) {
385|     let prev = row[0]!;
386|     row[0] = i;
387|     for (let j = 1; j <= b.length; j++) {
388|       const cur = row[j]!;
389|       row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
390|       prev = cur;
391|     }
392|   }
393|   return row[b.length]!;
394| }
395| 
396| /** How alike two names are, 0 to 1: shared words (a word with one typo counts) and the whole name's edit distance. */
397| export function nameSimilarity(a: string, b: string): number {
398|   const wa = words(a);
399|   const wb = words(b);
400|   if (!wa.length || !wb.length) return 0;
401|   const near = (x: string, y: string) => x === y || (x.length > 3 && y.length > 3 && distance(x, y) <= 1) || (x.length > 4 && (y.startsWith(x) || x.startsWith(y)));
402|   const shared = wa.filter((x) => wb.some((y) => near(x, y))).length;
403|   const byWords = (2 * shared) / (wa.length + wb.length);
404|   const fa = fold(a);
405|   const fb = fold(b);
406|   const byChars = 1 - distance(fa, fb) / Math.max(fa.length, fb.length);
407|   return Math.max(byWords, byChars);
408| }
409| 
410| /** Up to `max` library names like `name`, those with a video first, best match first; never `name` itself. */
411| export function similarNames(name: string, library: readonly LibraryExercise[], index = VIDEO_INDEX, max = 3): string[] {
412|   const seen = new Set<string>([fold(name)]);
413|   return library
414|     .map((e) => ({ e, score: nameSimilarity(name, e.name) + (index.withVideo.has(e.id) ? 0.05 : 0) }))
415|     .filter((x) => x.score >= 0.5)
416|     .sort((x, y) => y.score - x.score || x.e.name.localeCompare(y.e.name, 'es'))
417|     .filter((x) => {
418|       const key = fold(x.e.name);
419|       if (seen.has(key)) return false;
420|       seen.add(key);
421|       return true;
422|     })
423|     .slice(0, max)
424|     .map((x) => x.e.name);
425| }
426| 
427| /**
428|  * Every exercise line of the draft that will show no video on the phone: a name the library does not know (the client
429|  * sees just the text; often a typo), a known exercise without video, or one whose video is held back under review. With
430|  * similar library names, those with a video first. Pure: the editor draws them as text (not only a colour).
431|  */
432| export function exerciseVideoWarnings(draft: PlanDraft, library: readonly LibraryExercise[], index = VIDEO_INDEX): VideoWarning[] {
433|   const byName = new Map(library.map((e) => [fold(e.name), e.id]));
434|   const withVideo = library.filter((e) => index.withVideo.has(e.id));
435|   const out: VideoWarning[] = [];
436|   draft.days.forEach((d, i) => {
437|     for (const line of d.exercises.split(/\r?\n/)) {
438|       const ex = parseExerciseLine(line);
439|       if (!ex) continue;
440|       const id = byName.get(fold(ex.name));
441|       if (id && index.withVideo.has(id)) continue;
442|       const reason: VideoWarningReason = !id ? 'unknown' : index.held.has(id) ? 'held' : 'no_video';
443|       out.push({ day: i + 1, dayLabel: d.label, name: ex.name, reason, suggestions: similarNames(ex.name, reason === 'unknown' ? library : withVideo, index) });
444|     }
445|   });
446|   return out;
447| }
448| 
449| /** One warning as the editor writes it, in Spanish for Marcos. */
450| export function videoWarningText(w: VideoWarning): string {
451|   const where = `Día ${w.day}${w.dayLabel.trim() ? ` (${w.dayLabel.trim()})` : ''} · «${w.name}»`;
452|   const why =
453|     w.reason === 'unknown'
454|       ? 'sin video: revisa el nombre (no está en la biblioteca de la app)'
455|       : w.reason === 'held'
456|         ? 'sin video: su video está en revisión y la app no lo muestra'
457|         : 'sin video: este ejercicio no tiene video en la app';
458|   const hint = w.suggestions.length ? ` ¿Quisiste decir ${w.suggestions.map((n) => `«${n}»`).join(', ')}?` : '';
459|   return `${where}: ${why}.${hint}`;
460| }
461| 
462| /** «formulario de hace más de 6 meses: se pidió uno nuevo» (owner, DM-03): the Central's note on such a renewal. */
463| export const FORM_TOO_OLD_NOTE = 'formulario de hace más de 6 meses: se pidió uno nuevo';
464| 
465| /**
466|  * The words after a plan's name in «Mis clientes» about its renewal and its form: « · renovación (usa el formulario
467|  * anterior)» while it reuses the earlier form, « · renovación · formulario de hace más de 6 meses: se pidió uno nuevo»
468|  * when that form was too old (DM-03), « · renovación» otherwise; nothing for a plan that renews none.
469|  */
470| export function renewalNote(s: { renewalOf?: string | null; reusesForm?: boolean; hasIntake: boolean; intakeAt?: number | null; formTooOld?: boolean }): string {
471|   if (!s.renewalOf) return '';
472|   if (s.formTooOld) return ` · renovación · ${FORM_TOO_OLD_NOTE}`;
473|   return (s.reusesForm ?? (s.hasIntake && s.intakeAt == null)) ? ' · renovación (usa el formulario anterior)' : ' · renovación';
474| }
```

### FILE: coach-app/tsconfig.json (commit 9770723f)
```json
 1| {
 2|   "compilerOptions": {
 3|     "target": "ES2022",
 4|     "module": "ESNext",
 5|     "moduleResolution": "Bundler",
 6|     "lib": ["ES2022", "DOM"],
 7|     "strict": true,
 8|     "skipLibCheck": true,
 9|     "noEmit": true,
10|     "types": ["node"]
11|   },
12|   "include": ["src/**/*.ts"]
13| }
```

## Pruebas existentes (solo nombres, sin contenido)
- (ninguna)

