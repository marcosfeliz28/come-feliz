# Come Feliz — paquete 09-central: Central del coach (Electron)

Candidato: `wt/cand15` (fe10a6bb). Parte 1 de 1 de esta área.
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

### FILE: coach-app/src/core.ts (commit 47f19869)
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
125| export type CoachService = {
126|   id: string;
127|   client: string;
128|   product: string;
129|   state: string;
130|   weeks: number | null;
131|   createdAt: number;
132|   startDate: string | null;
133|   /** Last day of a started plan, with its paused days (an older server leaves it out). */
134|   endDate?: string | null;
135|   hasIntake: boolean;
136|   /** When the server first received the form (the 2 business days count from it); null without a form. */
137|   intakeAt?: number | null;
138|   /** Who attends it (audit point 65); an older server leaves it out (= the default coach). */
139|   coach?: string;
140|   /** The client's phone language as its push registration said, or null (the plan PDF's language, audit point 53). */
141|   locale?: 'es' | 'en' | null;
142|   /** A sandbox purchase (Apple's reviewer, TestFlight, a Google test account): «Prueba», never a real job (only listed when asked). */
143|   test?: boolean;
144|   /** The plan type from the catalogue (plan, gluteos, solo-rutina, solo-dieta) and its label (an older server leaves them out). */
145|   line?: string | null;
146|   label?: string;
147|   /** The service this one renews (same line, the earlier form is reused). */
148|   renewalOf?: string | null;
149|   /**
150|    * When the 2-business-day countdown started: the form's arrival, or the payment of a renewal that reuses the earlier
151|    * form; null while a form is still needed (an older server leaves it out: intakeAt is used then).
152|    */
153|   dueFrom?: number | null;
154|   /** A renewal working from the earlier plan's form (it has none of its own). */
155|   reusesForm?: boolean;
156|   /** The client has another plan open at the same time (not a renewal): the server refuses to deliver this one. */
157|   concurrent?: boolean;
158| };
159| 
160| /** A reto or a tool/photo purchase of a client, read-only (migration 0023). */
161| export type ClientPurchase = { client: string; kind: 'reto' | 'tool'; product: string; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };
162| 
163| export class ServerError extends Error {
164|   constructor(
165|     readonly status: number,
166|     readonly code: string,
167|     message: string,
168|   ) {
169|     super(message);
170|   }
171| }
172| 
173| export class CoachClient {
174|   private lastTs = 0;
175| 
176|   constructor(
177|     private readonly server: string,
178|     private readonly keys: CoachKeys,
179|     private readonly random: Random,
180|     private readonly fetchImpl: typeof fetch = fetch,
181|     private readonly now: () => number = Date.now,
182|     /** The client keys this PC trusts. Without it (tests of the wire format) the server's key is used as given. */
183|     private readonly keyBook?: ClientKeyBook,
184|   ) {}
185| 
186|   /**
187|    * The key to seal for this client: the one remembered (the first use remembers it). A different key from the server
188|    * throws ClientKeyChanged and nothing is sealed or sent.
189|    */
190|   async trustClientKey(client: string, offered: string): Promise<string> {
191|     if (!this.keyBook) return offered;
192|     const check = checkClientKey(this.keyBook, client, offered);
193|     if (check.status === 'changed') throw new ClientKeyChanged(client, check.change);
194|     if (check.status === 'new') await this.keyBook.remember(client, offered);
195|     return offered;
196|   }
197| 
198|   /** Timestamps only go up, even for two requests in the same millisecond: the server refuses repeats. */
199|   private nextTimestamp(): number {
200|     this.lastTs = Math.max(this.now(), this.lastTs + 1);
201|     return this.lastTs;
202|   }
203| 
204|   async request<T>(path: string, body: unknown): Promise<T> {
205|     const raw = new TextEncoder().encode(JSON.stringify(body ?? {}));
206|     const ts = this.nextTimestamp();
207|     const signature = ed25519.sign(new TextEncoder().encode(signedText(path, ts, raw)), bytes(this.keys.signingSecret));
208|     const res = await this.fetchImpl(`${this.server.replace(/\/+$/, '')}${path}`, {
209|       method: 'POST',
210|       headers: { 'Content-Type': 'application/json', 'X-Coach-Timestamp': String(ts), 'X-Coach-Signature': toBase64Url(signature) },
211|       body: raw,
212|     });
213|     const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
214|     if (!res.ok) throw new ServerError(res.status, String(data.error ?? 'server'), String(data.message ?? 'Error del servidor'));
215|     return data as T;
216|   }
217| 
218|   threads(): Promise<{ threads: Thread[] }> {
219|     return this.request('/v1/coach-app/threads', {});
220|   }
221| 
222|   /** `after`: by cursor (new messages). `{ latest: true }`: the newest page. `{ before: seq }`: the page before that message. */
223|   async messages(client: string, after = 0, window?: { latest?: boolean; before?: number }): Promise<{ messages: OpenedMessage[]; more: boolean; clientKey: string; keyChange?: ClientKeyChange }> {
224|     const body: Record<string, unknown> = window?.latest === true ? { client, latest: true } : window?.before !== undefined ? { client, before: window.before } : { client, after };
225|     const res = await this.request<{ messages: WireMessage[]; more: boolean; clientKey: string }>('/v1/coach-app/messages', body);
226|     let openWith = res.clientKey;
227|     let keyChange: ClientKeyChange | undefined;
228|     if (this.keyBook) {
229|       const check = checkClientKey(this.keyBook, client, res.clientKey);
230|       if (check.status === 'new') await this.keyBook.remember(client, res.clientKey);
231|       if (check.status === 'changed') {
232|         // Only the remembered key proves who wrote: boxes from the new one show as «no se pudo leer» until it is accepted.
233|         openWith = check.change.known;
234|         keyChange = check.change;
235|       }
236|     }
237|     return { ...res, messages: res.messages.map((m) => this.openMessage(m, openWith)), ...(keyChange ? { keyChange } : {}) };
238|   }
239| 
240|   /**
241|    * One progress photo of a client's check-in (point 60): its parts fetched, opened only with the client key this PC
242|    * trusts (the remembered one if the server offers another), joined and checked against the reference that came in
243|    * the encrypted check-in (size, SHA-256, JPEG). Kept in memory only; never written to disk.
244|    */
245|   async checkInPhoto(client: string, offeredKey: string, ref: CheckInPhotoRef): Promise<Uint8Array> {
246|     let openWith = offeredKey;
247|     if (this.keyBook) {
248|       const check = checkClientKey(this.keyBook, client, offeredKey);
249|       if (check.status === 'changed') openWith = check.change.known;
250|     }
251|     return fetchCheckInPhoto((id, idx) => this.request<{ box: SealedBox; total: number }>('/v1/coach-app/photo-part', { client, id, idx }), this.keys.box, openWith, ref);
252|   }
253| 
254|   /** Opens a message: the client's must come from the client's key; the coach's own from his key. */
255|   openMessage(m: WireMessage, clientKey: string): OpenedMessage {
256|     const { box, ...rest } = m;
257|     try {
258|       const plain = open(box, this.keys.box, m.sender === 'client' ? clientKey : this.keys.box.publicKey);
259|       if (m.kind === 'text') return { ...rest, ok: true, text: decodeText(plain) };
260|       if (m.kind === 'pdf') return { ...rest, ok: true, pdf: decodePdfHeader(plain) };
261|       const a = decodeAudio(plain);
262|       return { ...rest, ok: true, audio: { type: a.type, seconds: a.seconds, base64: toBase64(a.bytes) } };
263|     } catch {
264|       return { ...rest, ok: false };
265|     }
266|   }
267| 
268|   private newId(): string {
269|     return toBase64Url(this.random(18));
270|   }
271| 
272|   async sendText(client: string, clientKey: string, text: string) {
273|     const to = await this.trustClientKey(client, clientKey);
274|     const box = seal(encodeText(text), this.keys.box, [to, this.keys.box.publicKey], this.random);
275|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: this.newId(), kind: 'text', box });
276|   }
277| 
278|   async sendAudio(client: string, clientKey: string, audio: { type: AudioType; seconds: number; bytes: Uint8Array }) {
279|     const to = await this.trustClientKey(client, clientKey);
280|     const box = seal(encodeAudio(audio), this.keys.box, [to, this.keys.box.publicKey], this.random);
281|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: this.newId(), kind: 'audio', box });
282|   }
283| 
284|   /**
285|    * Sends a PDF (a diet): checked here first (it starts with %PDF, at most 10 MB; the server only sees ciphertext), cut
286|    * into parts, each sealed for the client and for Marcos and uploaded; then the message with the sealed header goes
287|    * last, so the client never sees a file with missing parts. Throws 'not_pdf', 'empty' or 'too_big' before sending.
288|    */
289|   async sendPdf(client: string, clientKey: string, name: string, bytes: Uint8Array, onPart?: (done: number, total: number) => void) {
290|     const header = pdfHeaderFor(name, bytes);
291|     const id = this.newId();
292|     const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
293|     await this.uploadParts(client, id, to, bytes, undefined, onPart);
294|     const box = seal(encodePdfHeader(header), this.keys.box, to, this.random);
295|     return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id, kind: 'pdf', box });
296|   }
297| 
298|   /** Each part of a file sealed for the client and for Marcos, and uploaded (with `planId`: as that plan's PDF). */
299|   private async uploadParts(client: string, id: string, to: string[], bytes: Uint8Array, planId?: string, onPart?: (done: number, total: number) => void) {
300|     const parts = splitPdf(bytes);
301|     for (let idx = 0; idx < parts.length; idx++) {
302|       await this.request('/v1/coach-app/file-part', { client, id, idx, total: parts.length, box: seal(parts[idx]!, this.keys.box, to, this.random), ...(planId ? { planId } : {}) });
303|       onPart?.(idx + 1, parts.length);
304|     }
305|   }
306| 
307|   /**
308|    * Uploads the PDF of a plan (audit point 53) before the plan itself: no chat message and no notice. Returns the
309|    * reference that goes inside the plan (src/lib/planContent.ts, PlanPdfRef), so the phone can fetch it from «Mi plan»
310|    * and check it. The id is fixed per plan: a retried delivery replaces the same file.
311|    */
312|   async uploadPlanPdf(client: string, clientKey: string, planId: string, name: string, bytes: Uint8Array): Promise<PlanPdfRef> {
313|     const header = pdfHeaderFor(name, bytes);
314|     const id = planPdfId(planId);
315|     const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
316|     await this.uploadParts(client, id, to, bytes, planId);
317|     return { id, ...header };
318|   }
319| 
320|   markRead(client: string, upTo: number) {
321|     return this.request<{ ok: boolean }>('/v1/coach-app/read', { client, upTo });
322|   }
323| 
324|   /**
325|    * Sends (or replaces, with the same id) a diet, a routine or a full plan (v:2, kind 'full') for one client. Checked
326|    * before it leaves the PC. With `serviceId`, the plan is linked to that purchase (the server then allows «Entregar»).
327|    */
328|   async sendPlan(client: string, clientKey: string, content: PlanContent, id?: string, serviceId?: string) {
329|     const plan = parsePlanContent(content);
330|     const to = await this.trustClientKey(client, clientKey);
331|     const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
332|     return this.request<{ ok: boolean; notified: boolean }>('/v1/coach-app/plan-put', {
333|       client,
334|       id: id ?? this.newId(),
335|       kind: plan.kind,
336|       box,
337|       ...(serviceId ? { serviceId } : {}),
338|     });
339|   }
340| 
341|   /**
342|    * «Entregar versión N» (point 48): a new version of the plan delivered for a purchase (delivered, active or paused).
343|    * The plan must say which version it is and carry the change note; the server keeps the earlier versions as they
344|    * were and notifies the client without content. Retrying the same version is safe (nothing new, no second notice).
345|    */
346|   async sendPlanVersion(client: string, clientKey: string, serviceId: string, content: PlanContent) {
347|     const plan = parsePlanContent(content);
348|     if (plan.v !== 2 || !plan.version || plan.version < 2 || !plan.changes) throw new Error('bad_plan:planVersion');
349|     const to = await this.trustClientKey(client, clientKey);
350|     const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
351|     const res = await this.request<{ ok: boolean; version: number; notified: boolean; replay?: boolean }>('/v1/coach-app/plan-version', { client, serviceId, version: plan.version, box });
352|     if (!res.replay) return { ok: res.ok, version: res.version, notified: res.notified };
353|     // The server already had this version number: delivered only if what it holds is exactly this plan (a retry after
354|     // a lost answer). Otherwise another delivery got there first and this draft must stay.
355|     const stored = (await this.plans(client)).find((p) => p.id === `svcplan_${serviceId}`);
356|     if (!stored?.plan || stored.version !== plan.version || !samePlanApartFromPdf(stored.plan, plan)) throw new Error('version_conflict');
357|     return { ok: true, version: res.version, notified: false };
358|   }
359| 
360|   /**
361|    * The plan purchases to work on (never their content). Sandbox (test) purchases only with `includeTest`: the real
362|    * queue never shows them by default.
363|    */
364|   services(options: { includeTest?: boolean } = {}): Promise<{ services: CoachService[]; clientPurchases?: ClientPurchase[] }> {
365|     return this.request('/v1/coach-app/services', options.includeTest ? { includeTest: true } : {});
366|   }
367| 
368|   /** The weekly limit on new coach plans (default 10): read it, or change it with `limit` (0–500). */
369|   planLimit(limit?: number): Promise<{ limit: number; usedThisWeek: number; resetsAt: number }> {
370|     return this.request('/v1/coach-app/plan-limit', limit === undefined ? {} : { limit });
371|   }
372| 
373|   /**
374|    * The health form of a purchase, opened with the client's key (the sender). `ok: false` when it does not open, or
375|    * when it belongs to another purchase: the server cannot read it, and neither should the window. A renewal has no form
376|    * of its own: it reuses the form of the plan it renews, so `formOf` lists the purchases whose form is accepted (this one
377|    * first, then the plans it renews, as the services list says: never chosen by the server).
378|    */
379|   async intake(serviceId: string, clientKey: string, formOf: readonly string[] = [serviceId]): Promise<{ ok: true; form: IntakePayload; updatedAt: number } | { ok: false }> {
380|     const res = await this.request<{ box: SealedBox; updatedAt: number }>('/v1/coach-app/intake', { serviceId });
381|     try {
382|       const form = parseIntake(JSON.parse(new TextDecoder().decode(open(res.box, this.keys.box, clientKey))));
383|       return formOf.includes(form.serviceId) ? { ok: true, form, updatedAt: res.updatedAt } : { ok: false };
384|     } catch {
385|       return { ok: false };
386|     }
387|   }
388| 
389|   /** «Entregar» (delivered) or «No viable» (not_viable). The server checks the step and that the plan was sent. */
390|   /** Who attends a plan (audit point 65): a label for the client and the Central's filter, not access. */
391|   setServiceCoach(serviceId: string, coach: CoachId) {
392|     return this.request<{ ok: boolean; coach: CoachId }>('/v1/coach-app/service-coach', { serviceId, coach });
393|   }
394| 
395|   setServiceStatus(serviceId: string, to: 'delivered' | 'not_viable') {
396|     return this.request<{ ok: boolean; state: string; notified: boolean }>('/v1/coach-app/service-status', { serviceId, to });
397|   }
398| 
399|   /** The client's plans, opened with Marcos's key; `version` is 1 for a plan never revised (point 48). */
400|   async plans(client: string): Promise<{ id: string; updatedAt: number; version: number; ok: boolean; plan?: PlanContent }[]> {
401|     const res = await this.request<{ plans: { id: string; box: SealedBox; updatedAt: number; version?: number }[] }>('/v1/coach-app/plan-list', { client });
402|     return res.plans.map((p) => {
403|       const version = typeof p.version === 'number' && p.version >= 1 ? p.version : 1;
404|       try {
405|         return { id: p.id, updatedAt: p.updatedAt, version, ok: true, plan: parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, this.keys.box, this.keys.box.publicKey)))) };
406|       } catch {
407|         return { id: p.id, updatedAt: p.updatedAt, version, ok: false };
408|       }
409|     });
410|   }
411| 
412|   deletePlan(client: string, id: string) {
413|     return this.request<{ ok: boolean }>('/v1/coach-app/plan-delete', { client, id });
414|   }
415| }
416| 
417| function toBase64(b: Uint8Array): string {
418|   let s = '';
419|   for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
420|   return btoa(s);
421| }
```

### FILE: coach-app/src/main.ts (commit f27acaab)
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
 24| import { cleanDraft, cleanDrafts, draftHasContent, DRAFT_LIMITS, intakeLocale, planProblem, renewalChain, type PlanDraft } from './todoPlans';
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
634|       const planId = `svcplan_${serviceId}`;
635|       if (opts.withPdf !== false) {
636|         let printed;
637|         try {
638|           printed = await planPdfFor(service, clientKey, plan, opts.locale);
639|         } catch {
640|           throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar el plan sin PDF.');
641|         }
642|         const pdf = await needClient().uploadPlanPdf(service.client, clientKey, planId, printed.name, printed.bytes);
643|         plan = { ...plan, pdf };
644|       }
645|       await needClient().sendPlan(service.client, clientKey, plan, planId, serviceId);
646|       const res = await needClient().setServiceStatus(serviceId, 'delivered');
647|       if (drafts[serviceId]) {
648|         delete drafts[serviceId];
649|         await saveDrafts().catch(() => undefined);
650|       }
651|       return { notified: res.notified, pdf: plan.v === 2 && plan.pdf !== undefined };
652|     }),
653|   );
654| 
655|   // «Ver PDF»: the same PDF the client would get, saved where Marcos chooses and opened, before delivering.
656|   handle('services:previewPdf', (serviceId: unknown, content: unknown, locale: unknown) =>
657|     plansOnly(async () => {
658|       if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
659|       if (!win) throw new Error('No hay ventana.');
660|       let plan;
661|       try {
662|         plan = parsePlanContent(content);
663|       } catch (e) {
664|         throw new Error(planProblem(e));
665|       }
666|       const { service, clientKey } = await serviceWithKey(serviceId);
667|       const printed = await planPdfFor(service, clientKey, plan, locale);
668|       const target = await dialog.showSaveDialog(win, { title: 'Guardar el PDF del plan', defaultPath: printed.name, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
669|       if (target.canceled || !target.filePath) return { saved: false };
670|       await fs.writeFile(target.filePath, printed.bytes);
671|       void shell.openPath(target.filePath);
672|       return { saved: true };
673|     }),
674|   );
675| 
676|   // Who attends a plan (audit point 65): Marcos or Génesis. A label for the client and the filter, not access.
677|   handle('services:setCoach', (serviceId: unknown, coach: unknown) =>
678|     plansOnly(async () => {
679|       if (!isServiceId(serviceId) || !isCoachId(coach)) throw new Error('Coach no válido.');
680|       const res = await needClient().setServiceCoach(serviceId, coach);
681|       coachCache = null;
682|       return res;
683|     }),
684|   );
685| 
686|   handle('settings:coachFilter', async (filter: unknown) => {
687|     if (filter !== undefined) {
688|       if (!isCoachFilter(filter)) throw new Error('Filtro no válido.');
689|       settings.coachFilter = filter;
690|       await writeProtected('settings.bin', settings);
691|     }
692|     return settings.coachFilter ?? 'all';
693|   });
694| 
695|   // «Nueva versión» (point 48): the plan as the client has it now (opened with Marcos's key) and its version number.
696|   handle('services:currentPlan', (serviceId: unknown) =>
697|     plansOnly(async () => {
698|       if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
699|       const { service } = await serviceWithKey(serviceId);
700|       if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan todavía no se entregó.');
701|       const current = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
702|       if (!current) throw new Error('No encontramos el plan entregado para esta compra.');
703|       if (!current.ok || !current.plan) throw new Error('No se pudo abrir el plan entregado con la llave de esta PC.');
704|       return { version: current.version, plan: current.plan };
705|     }),
706|   );
707| 
708|   // «Entregar versión N» (point 48): sealed for the client and uploaded as the next version; the earlier ones stay as
709|   // they were on the server and the client gets «Tu plan se actualizó», without content. The version number comes from
710|   // the draft (fixed when «Nueva versión» was pressed), so a retry after a lost answer never makes a second version.
711|   handle('services:deliverVersion', (serviceId: unknown, content: unknown, options: unknown) =>
712|     plansOnly(async () => {
713|       if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
714|       let plan;
715|       try {
716|         plan = parsePlanContent(content);
717|       } catch (e) {
718|         throw new Error(planProblem(e));
719|       }
720|       if (plan.v !== 2 || !plan.version || plan.version < 2) throw new Error(planProblem(new Error('bad_plan:planVersion')));
721|       if (!plan.changes) throw new Error(planProblem(new Error('bad_plan:changes_missing')));
722|       const { service, clientKey } = await serviceWithKey(serviceId);
723|       if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan ya no admite versiones nuevas.');
724|       // Point 53: each version carries its own PDF, made and uploaded as services:deliver does, before sealing. The draft
725|       // never carries the previous version's PDF (planToDraft), so the reference always matches this version's file.
726|       const opts = (options && typeof options === 'object' ? options : {}) as { locale?: unknown; withPdf?: unknown };
727|       const { pdf: _previous, ...withoutPdf } = plan;
728|       let toSeal: PlanContent = withoutPdf;
729|       // A retry after a lost answer: the server already holds this version. Its PDF id is fixed per plan, so uploading
730|       // again would replace the file the delivered version names; answer from what is stored instead.
731|       const stored = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
732|       if (stored?.ok && stored.plan && toSeal.v === 2 && toSeal.version !== undefined && stored.version > toSeal.version) {
733|         throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
734|       }
735|       if (stored?.ok && stored.plan && stored.version === toSeal.version) {
736|         if (!samePlanApartFromPdf(stored.plan, toSeal)) throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
737|         if (drafts[serviceId]) {
738|           delete drafts[serviceId];
739|           await saveDrafts().catch(() => undefined);
740|         }
741|         return { notified: false, version: plan.version, pdf: stored.plan.v === 2 && stored.plan.pdf !== undefined };
742|       }
743|       if (opts.withPdf !== false) {
744|         let printed;
745|         try {
746|           printed = await planPdfFor(service, clientKey, withoutPdf, opts.locale);
747|         } catch {
748|           throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar la versión sin PDF.');
749|         }
750|         const pdf = await needClient().uploadPlanPdf(service.client, clientKey, `svcplan_${serviceId}`, printed.name, printed.bytes);
751|         toSeal = { ...withoutPdf, pdf };
752|       }
753|       let res;
754|       try {
755|         res = await needClient().sendPlanVersion(service.client, clientKey, serviceId, toSeal);
756|       } catch (e) {
757|         if (e instanceof Error && e.message === 'version_conflict') throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
758|         if (e instanceof ServerError && e.code === 'version_conflict') throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
759|         throw e;
760|       }
761|       if (drafts[serviceId]) {
762|         delete drafts[serviceId];
763|         await saveDrafts().catch(() => undefined);
764|       }
765|       return { notified: res.notified, version: res.version, pdf: toSeal.v === 2 && toSeal.pdf !== undefined };
766|     }),
767|   );
768| 
769|   handle('drafts:load', async () => drafts);
770| 
771|   // Autosave from the window: a draft with nothing typed is removed instead of kept.
772|   handle('drafts:save', async (serviceId: unknown, raw: unknown) => {
773|     if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
774|     const draft = raw === null ? null : cleanDraft(raw);
775|     if (draft && draftHasContent(draft)) {
776|       if (!(serviceId in drafts) && Object.keys(drafts).length >= DRAFT_LIMITS.plans) throw new Error('Hay demasiados borradores guardados.');
777|       drafts[serviceId] = draft;
778|     } else if (drafts[serviceId]) delete drafts[serviceId];
779|     else return { saved: true };
780|     await saveDrafts();
781|     return { saved: true };
782|   });
783| 
784|   handle('services:status', (serviceId: unknown, to: unknown) =>
785|     plansOnly(async () => {
786|       if (!isServiceId(serviceId) || (to !== 'delivered' && to !== 'not_viable')) throw new Error('Plan no válido.');
787|       return needClient().setServiceStatus(serviceId, to);
788|     }),
789|   );
790| }
791| 
792| async function poll(): Promise<void> {
793|   if (!client) return;
794|   try {
795|     const { threads } = await client.threads();
796|     const unread = threads.reduce((s, t) => s + (t.unread ?? 0), 0);
797|     if (lastUnread >= 0 && unread > lastUnread && Notification.isSupported()) {
798|       // No names or text in the system notification: anyone near the screen could read it.
799|       new Notification({ title: 'Central de Marcos', body: 'Tienes un mensaje nuevo de un cliente.' }).show();
800|     }
801|     lastUnread = unread;
802|     await autoRound(assistantHost, threads);
803|     win?.webContents.send('chat:changed');
804|   } catch {
805|     // Offline or chat off: tried again on the next round.
806|   }
807| }
808| 
809| async function createWindow(): Promise<void> {
810|   win = new BrowserWindow({
811|     width: 1200,
812|     height: 800,
813|     title: 'Central de Marcos',
814|     webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, spellcheck: true },
815|   });
816|   win.removeMenu();
817|   // Only our own page; links to WhatsApp open in the browser, nothing else opens.
818|   win.webContents.setWindowOpenHandler(({ url }) => {
819|     if (/^https:\/\/wa\.me\/\d+$/.test(url)) void shell.openExternal(url);
820|     return { action: 'deny' };
821|   });
822|   win.webContents.on('will-navigate', (e) => e.preventDefault());
823|   await win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
824| }
825| 
826| app.whenReady().then(async () => {
827|   // Microphone for voice notes; every other permission (camera, location, notifications from the page…) is refused.
828|   session.defaultSession.setPermissionRequestHandler((_wc, permission, done, details) => {
829|     done(permission === 'media' && (details as { mediaTypes?: string[] }).mediaTypes?.every((t) => t === 'audio') === true);
830|   });
831|   ({ keys, state: keyFile } = await loadKeys());
832|   settings = { ...settings, ...((await readProtected<Settings>('settings.bin')) ?? {}) };
833|   settings.assistant = cleanAssistant(settings.assistant);
834|   const storedDrafts = await readProtected<unknown>('drafts.bin');
835|   // A drafts.bin that exists but does not open (another Windows user, a damaged file) is set aside, never overwritten.
836|   if (storedDrafts === null && (await fileExists('drafts.bin'))) await fs.rename(file('drafts.bin'), file(`drafts.bin.no-se-pudo-abrir-${Date.now()}`)).catch(() => undefined);
837|   drafts = cleanDrafts(storedDrafts);
838|   // The per-client maps are rebuilt with only real client ids as keys (a damaged or hand-edited file cannot add `__proto__` & co).
839|   settings.names = cleanByClient(settings.names, (v) => (typeof v === 'string' && v.length <= 80 ? v : null));
840|   settings.notes = cleanByClient(settings.notes, (v) => cleanNote(v) || null);
841|   settings.tags = cleanByClient(settings.tags, (v) => {
842|     const t = cleanTags(v);
843|     return t.length > 0 ? t : null;
844|   });
845|   if (!isCoachFilter(settings.coachFilter)) delete settings.coachFilter;
846|   settings.clientKeys = cleanByClient(settings.clientKeys, (v) => (typeof v === 'string' && v.length > 0 && v.length <= 128 ? v : null));
847|   connect();
848|   registerIpc();
849|   await createWindow();
850|   setInterval(() => void poll(), POLL_MS);
851|   void poll();
852| });
853| 
854| // The last draft save (fired as the window closes) is let in and finished before quitting, so it is not cut off.
855| app.on('window-all-closed', () => {
856|   setTimeout(() => void draftsWrite.finally(() => app.quit()), 300);
857| });
```

### FILE: coach-app/src/preload.ts (commit 5c8df55a)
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
38|   'services:planLimit',
39|   'settings:coachFilter',
40|   'assistant:settings',
41|   'assistant:setAuto',
42|   'assistant:setFaq',
43|   'assistant:draft',
44|   'assistant:summary',
45|   'assistant:today',
46|   'assistant:setExcluded',
47|   'assistant:isExcluded',
48| ] as const;
49| 
50| contextBridge.exposeInMainWorld('central', {
51|   invoke: (channel: string, ...args: unknown[]) => {
52|     if (!(CHANNELS as readonly string[]).includes(channel)) return Promise.resolve({ ok: false, error: 'Canal no permitido.' });
53|     return ipcRenderer.invoke(channel, ...args);
54|   },
55|   onChanged: (fn: () => void) => {
56|     ipcRenderer.on('chat:changed', () => fn());
57|   },
58| });
```

### FILE: coach-app/src/renderer/app.ts (commit 47f19869)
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
  11| import { isPlanTemplateId, PLAN_TEMPLATE_LABELS, planTemplate, templatesForWeeks } from '../../../src/lib/planTemplates';
  12| import { type PlanContent } from '../../../src/lib/planContent';
  13| import { LEGACY_TEMPLATE_DAYS, TEMPLATE_DAYS } from '../../../src/lib/guideTemplate';
  14| import { TIP_MAX_CHARS } from '../../../src/lib/guideTips';
  15| import { COACH_IDS, COACHES, coachIdOf, filterByCoach, isCoachFilter, type CoachFilter, type CoachId } from '../../../src/lib/coaches';
  16| import { byUrgency, CHANGES_MAX, draftHasContent, draftToPlan, emptyDay, emptyDraft, groupServices, MEAL_NAMES as PLAN_MEALS, planProblem, planToDraft, productLabel, SERVICE_STATE_NAMES, todoCountdown, versionDraftToPlan, templateToDraft, type DayDraft, type LibraryExercise, type PlanDraft } from '../todoPlans';
  17| 
  18| type Result<T> = { ok: true; data: T } | { ok: false; error: string };
  19| type Central = { invoke<T>(channel: string, ...args: unknown[]): Promise<Result<T>>; onChanged(fn: () => void): void };
  20| declare global {
  21|   interface Window {
  22|     central: Central;
  23|   }
  24| }
  25| 
  26| type Attention = { reason: 'waiting' | 'quiet'; days: number; order: number };
  27| /** A client whose chat key is not the one this PC first saw (audit B1): sending is blocked until Marcos accepts it. */
  28| type KeyChange = { knownCode: string; offeredCode: string };
  29| type Thread = { client: string; clientKey: string; lastAt: number | null; unread: number; name: string | null; note: string; tags: string[]; attention: Attention | null; keyChange: KeyChange | null; coach?: string | null };
  30| type Msg = { seq: number; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; createdAt: number; ok: boolean; text?: string; pdf?: { name: string; size: number }; audio?: { type: string; seconds: number; base64: string } };
  31| 
  32| const root = document.getElementById('app')!;
  33| let threads: Thread[] = [];
  34| let current: Thread | null = null;
  35| let view: 'chat' | 'plans' = 'chat';
  36| let section: 'clients' | 'challenge' | 'replies' | 'todo' | 'assistant' = 'clients';
  37| let search = '';
  38| let replies: string[] = [];
  39| let error = '';
  40| /** «Mis clientes» (audit point 65): everyone, or only one coach's clients; remembered on this PC (settings.bin). */
  41| let coachFilter: CoachFilter = 'all';
  42| 
  43| function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...children: (Node | string | null)[]) {
  44|   const node = document.createElement(tag);
  45|   const { class: cls, ...rest } = props;
  46|   Object.assign(node, rest);
  47|   if (cls) node.className = cls;
  48|   for (const c of children) if (c !== null) node.append(c);
  49|   return node;
  50| }
  51| 
  52| async function call<T>(channel: string, ...args: unknown[]): Promise<T | null> {
  53|   const res = await window.central.invoke<T>(channel, ...args);
  54|   if (!res.ok) {
  55|     error = res.error;
  56|     return null;
  57|   }
  58|   error = '';
  59|   return res.data;
  60| }
  61| 
  62| const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '');
  63| const shortId = (id: string) => `Cliente ${id.slice(-6)}`;
  64| 
  65| /* ---------- first run: key, public keys, backup ---------- */
  66| 
  67| type KeyFile = 'missing' | 'ok' | 'unreadable';
  68| 
  69| async function setup(): Promise<void> {
  70|   const status = await call<{ hasKeys: boolean; keyFile: KeyFile; backupDone: boolean; encryption: boolean }>('setup:status');
  71|   if (!status) {
  72|     root.replaceChildren(el('div', { class: 'card' }, el('h1', { textContent: 'Central de Marcos' }), errorLine()));
  73|     return;
  74|   }
  75|   if (!status.encryption) {
  76|     root.replaceChildren(el('div', { class: 'card' }, el('h1', { textContent: 'No se puede guardar la llave' }), el('p', { textContent: 'Este equipo no ofrece la protección del sistema para guardar la llave. Usa una cuenta de Windows con contraseña.' })));
  77|     return;
  78|   }
  79|   if (!status.hasKeys) return renderWelcome(status.keyFile === 'unreadable');
  80|   if (!status.backupDone) return renderBackup();
  81|   const filter = await call<CoachFilter>('settings:coachFilter');
  82|   if (isCoachFilter(filter)) coachFilter = filter;
  83|   await renderMain();
  84| }
  85| 
  86| /** Who attends a client or a plan, by name (a client without a plan: the default coach). */
  87| const coachName = (v: unknown) => COACHES[coachIdOf(v)].name;
  88| const coachMap = (list: readonly { client: string; coach?: string | null }[]) => new Map(list.map((x) => [x.client, coachIdOf(x.coach)] as [string, CoachId]));
  89| 
  90| /** «Ver clientes de: Todos / Marcos Feliz / Génesis Vargas» (the same filter for the chat list and «Planes por hacer»). */
  91| function coachFilterPicker(): HTMLElement {
  92|   const pick = el('select', { 'aria-label': 'Ver clientes de' } as Partial<HTMLSelectElement>);
  93|   pick.append(el('option', { value: 'all', textContent: 'Todos los clientes' }));
  94|   for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: `Clientes de ${COACHES[id].name}` }));
  95|   pick.value = coachFilter;
  96|   pick.onchange = async () => {
  97|     if (!isCoachFilter(pick.value)) return;
  98|     coachFilter = pick.value;
  99|     await call('settings:coachFilter', coachFilter);
 100|     void renderMain();
 101|   };
 102|   return el('label', { class: 'muted' }, 'Ver ', pick);
 103| }
 104| 
 105| /** Shows a message on the form that is open, without drawing the screen again (which would lose it). */
 106| function say(line: HTMLElement, text: string, tone: 'error' | 'muted'): void {
 107|   line.className = tone;
 108|   line.setAttribute('role', tone === 'error' ? 'alert' : 'status');
 109|   line.textContent = text;
 110| }
 111| 
 112| /**
 113|  * First run, or a PC whose keys.bin cannot be opened. With an unreadable file there is no «Crear»: a new key would make
 114|  * every message sealed for the old one unreadable for good, so only the copy can bring it back (audit F3).
 115|  */
 116| function renderWelcome(unreadable = false): void {
 117|   const create = el('button', { textContent: 'Crear la llave de este programa' });
 118|   const restore = el('button', { textContent: 'Ya tengo una copia de la llave', class: 'ghost' });
 119|   const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia', autocomplete: 'off' });
 120|   const line = errorLine();
 121|   error = '';
 122|   line.textContent = '';
 123|   const busy = (on: boolean) => {
 124|     create.disabled = on;
 125|     restore.disabled = on;
 126|     phrase.disabled = on;
 127|   };
 128|   create.onclick = async () => {
 129|     busy(true);
 130|     say(line, 'Creando la llave…', 'muted');
 131|     const r = await call('setup:create');
 132|     busy(false);
 133|     if (r !== null) return void renderBackup();
 134|     say(line, error || 'No se pudo crear la llave.', 'error');
 135|   };
 136|   restore.onclick = async () => {
 137|     if (!phrase.value) return say(line, 'Escribe la frase de la copia.', 'error');
 138|     busy(true);
 139|     restore.textContent = 'Recuperando…';
 140|     say(line, '', 'muted');
 141|     const r = await call<{ restored: boolean }>('setup:restore', phrase.value);
 142|     busy(false);
 143|     restore.textContent = 'Ya tengo una copia de la llave';
 144|     if (r?.restored) return void renderMain();
 145|     if (r && !r.restored) return say(line, 'No elegiste ningún archivo. La llave no cambió.', 'muted');
 146|     say(line, error || 'No se pudo recuperar la llave.', 'error');
 147|   };
 148|   root.replaceChildren(
 149|     el('div', { class: 'card' },
 150|       el('h1', { textContent: 'Central de Marcos' }),
 151|       unreadable
 152|         ? el('p', { class: 'error', role: 'alert', textContent: 'Esta PC ya tiene un archivo de llave, pero no se pudo abrir (otra cuenta de Windows o un archivo dañado). No se crea otra llave encima: recupérala desde tu copia. El archivo actual se guarda aparte, sin borrarlo.' })
 153|         : el('p', { textContent: 'Este programa guarda la llave que abre los mensajes de tus clientes. Solo existe en esta PC: ni el servidor ni nadie más puede leerlos.' }),
 154|       unreadable ? null : create,
 155|       el('p', { class: 'muted', textContent: unreadable ? 'Abre la copia de la llave:' : 'Si ya la creaste en otra PC, abre su copia:' }),
 156|       phrase,
 157|       restore,
 158|       line,
 159|     ),
 160|   );
 161| }
 162| 
 163| async function renderBackup(): Promise<void> {
 164|   const pub = await call<{ COACH_APP_PUBLIC_KEY: string; COACH_BOX_KEY: string; safetyCode: string }>('setup:publicKeys');
 165|   const a = el('input', { type: 'password', placeholder: 'Frase de al menos 12 caracteres', autocomplete: 'new-password' });
 166|   const b = el('input', { type: 'password', placeholder: 'Repite la frase', autocomplete: 'new-password' });
 167|   const save = el('button', { textContent: 'Guardar la copia de la llave' });
 168|   const line = errorLine();
 169|   save.onclick = async () => {
 170|     if (a.value !== b.value) return say(line, 'Las dos frases no son iguales.', 'error');
 171|     save.disabled = true;
 172|     say(line, '', 'muted');
 173|     const r = await call<{ saved: boolean }>('setup:backup', a.value);
 174|     save.disabled = false;
 175|     if (r?.saved) return void renderMain();
 176|     if (r && !r.saved) return say(line, 'No se guardó la copia: no elegiste dónde.', 'muted');
 177|     say(line, error || 'No se pudo guardar la copia.', 'error');
 178|   };
 179|   root.replaceChildren(
 180|     el('div', { class: 'card' },
 181|       el('h1', { textContent: 'Guarda una copia de la llave' }),
 182|       el('p', { textContent: 'Si pierdes esta PC sin copia, nadie podrá recuperar los mensajes, ni siquiera Claude. Guarda la copia en un USB o en tu nube, y la frase en un lugar distinto.' }),
 183|       a, b, save,
 184|       el('h2', { textContent: 'Para el servidor (no son secretas)' }),
 185|       el('p', { class: 'muted', textContent: 'Pásaselas a Claude para encender el chat:' }),
 186|       el('div', { class: 'code', textContent: `COACH_APP_PUBLIC_KEY = ${pub?.COACH_APP_PUBLIC_KEY ?? ''}` }),
 187|       el('div', { class: 'code', textContent: `COACH_BOX_KEY = ${pub?.COACH_BOX_KEY ?? ''}` }),
 188|       el('p', { class: 'muted', textContent: `Código de seguridad: ${pub?.safetyCode ?? ''}` }),
 189|       line,
 190|     ),
 191|   );
 192| }
 193| 
 194| /* ---------- clients and chat ---------- */
 195| 
 196| async function renderMain(): Promise<void> {
 197|   threads = (await call<Thread[]>('chat:threads')) ?? threads;
 198|   // The selected client follows the fresh list: its key (and a key change) must never come from an old copy.
 199|   if (current) current = threads.find((t) => t.client === current!.client) ?? current;
 200|   const q = search.trim().toLowerCase();
 201|   const mine = filterByCoach(threads, coachMap(threads), coachFilter);
 202|   const shown = q ? mine.filter((t) => (t.name ?? shortId(t.client)).toLowerCase().includes(q) || t.tags.some((g) => g.includes(q))) : mine;
 203|   const urgent = shown.filter((t) => t.attention).sort((a, b) => a.attention!.order - b.attention!.order);
 204| 
 205|   const find = el('input', { type: 'search', value: search, placeholder: 'Buscar por nombre o etiqueta', 'aria-label': 'Buscar cliente' } as Partial<HTMLInputElement>);
 206|   find.oninput = () => {
 207|     search = find.value;
 208|     void renderMain().then(() => {
 209|       const again = document.querySelector<HTMLInputElement>('input[type="search"]');
 210|       again?.focus();
 211|       again?.setSelectionRange(search.length, search.length);
 212|     });
 213|   };
 214|   const side = el('aside', { class: 'side' },
 215|     el('header', {}, el('h1', { textContent: 'Clientes' }), el('span', { class: 'muted', textContent: threads.length ? `${mine.length} con chat${coachFilter === 'all' ? '' : ` de ${threads.length}`}` : 'Todavía nadie te ha escrito.' }), coachFilterPicker(), find, todoButton(), challengeButton(), repliesButton(), assistantButton()),
 216|     urgent.length ? el('h2', { class: 'group', textContent: `Necesitan atención (${urgent.length})` }) : null,
 217|     urgent.length ? clientList(urgent, true) : null,
 218|     el('h2', { class: 'group', textContent: coachFilter === 'all' ? 'Todos' : `De ${COACHES[coachFilter].first}` }),
 219|     clientList(shown, false),
 220|   );
 221|   const right =
 222|     section === 'todo' ? await todoPane()
 223|     : section === 'challenge' ? await challengePane()
 224|     : section === 'replies' ? repliesPane()
 225|     : section === 'assistant' ? await assistantPane(assistantUi)
 226|     : current ? await (view === 'plans' ? plansPane(current) : chatPane(current))
 227|     : el('section', { class: 'empty' }, el('p', { textContent: error || 'Elige un cliente para ver su chat.' }));
 228|   root.replaceChildren(el('div', { class: 'layout' }, side, right));
 229| }
 230| 
 231| function attentionText(a: Attention): string {
 232|   if (a.reason === 'waiting') return a.days === 0 ? 'Te escribió hoy' : `Esperando respuesta · ${a.days} d`;
 233|   return `Sin noticias hace ${a.days} días`;
 234| }
 235| 
 236| function clientList(list: Thread[], withReason: boolean): HTMLElement {
 237|   const ul = el('ul', { role: 'list' });
 238|   for (const t of list) {
 239|     const label = el('span', { class: 'who' }, el('span', { textContent: t.name ?? shortId(t.client) }));
 240|     if (t.keyChange) label.append(el('small', { class: 'error', textContent: 'Su llave cambió: revisa antes de escribirle' }));
 241|     else if (withReason && t.attention) label.append(el('small', { class: t.attention.reason, textContent: attentionText(t.attention) }));
 242|     else if (t.tags.length) label.append(el('small', { class: 'muted', textContent: t.tags.join(' · ') }));
 243|     // With everyone in the list, who attends each one (only clients with a plan have a coach on the server).
 244|     if (coachFilter === 'all' && t.coach) label.append(el('small', { class: 'muted', textContent: `Atiende ${coachName(t.coach)}` }));
 245|     const item = el('li', { tabIndex: 0 }, label, t.unread ? el('span', { class: 'badge', textContent: String(t.unread) }) : null);
 246|     item.setAttribute('aria-current', String(current?.client === t.client));
 247|     item.onclick = item.onkeydown = (e: Event) => {
 248|       if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
 249|       current = t;
 250|       view = 'chat';
 251|       section = 'clients';
 252|       void renderMain();
 253|     };
 254|     ul.append(item);
 255|   }
 256|   return ul;
 257| }
 258| 
 259| async function chatPane(t: Thread): Promise<HTMLElement> {
 260|   // Open on the newest page (a long thread must not show only its oldest 100), then follow by cursor.
 261|   const res = await call<{ messages: Msg[]; more: boolean; clientKey: string; keyChange: KeyChange | null }>('chat:messages', t.client, 0, { latest: true });
 262|   const log = el('div', { class: 'log' });
 263|   const first = res?.messages ?? [];
 264|   let lastSeq = first.at(-1)?.seq ?? 0;
 265|   let oldestSeq = first[0]?.seq ?? 0;
 266|   for (const m of first) log.append(bubble(m));
 267|   const older = el('button', { class: 'ghost', textContent: 'Ver mensajes anteriores' });
 268|   older.onclick = async () => {
 269|     older.disabled = true;
 270|     const page = await call<{ messages: Msg[]; more: boolean }>('chat:messages', t.client, 0, { before: oldestSeq });
 271|     older.disabled = false;
 272|     if (!page) return;
 273|     const keep = log.scrollHeight - log.scrollTop;
 274|     const marker = older.nextSibling;
 275|     for (const m of page.messages) log.insertBefore(bubble(m), marker);
 276|     if (page.messages[0]) oldestSeq = page.messages[0].seq;
 277|     if (!page.more) older.remove();
 278|     log.scrollTop = log.scrollHeight - keep;
 279|   };
 280|   if (res?.more) log.prepend(older);
 281|   const poll = window.setInterval(async () => {
 282|     if (!log.isConnected) return window.clearInterval(poll);
 283|     const next = await call<{ messages: Msg[] }>('chat:messages', t.client, lastSeq);
 284|     if (!next || next.messages.length === 0 || !log.isConnected) return;
 285|     const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
 286|     for (const m of next.messages) if (m.seq > lastSeq) { log.append(bubble(m)); lastSeq = m.seq; }
 287|     if (atBottom) log.scrollTop = log.scrollHeight;
 288|   }, 15_000);
 289| 
 290|   const name = el('input', { value: t.name ?? '', placeholder: 'Nombre para reconocerlo', 'aria-label': 'Nombre del cliente' } as Partial<HTMLInputElement>);
 291|   name.onchange = async () => {
 292|     await call('clients:name', t.client, name.value);
 293|     void renderMain();
 294|   };
 295|   const text = el('textarea', { rows: 3, placeholder: 'Escribe tu respuesta…', maxLength: 4000 });
 296|   const send = el('button', { textContent: 'Enviar' });
 297|   const change = t.keyChange ?? res?.keyChange ?? null;
 298|   if (change) send.disabled = true;
 299|   send.onclick = async () => {
 300|     if (change || !text.value.trim()) return;
 301|     send.disabled = true;
 302|     if ((await call('chat:sendText', t.client, t.clientKey, text.value)) !== null) text.value = '';
 303|     void renderMain();
 304|   };
 305|   const whatsapp = el('button', { class: 'ghost', textContent: 'Sigamos por WhatsApp' });
 306|   whatsapp.onclick = async () => {
 307|     text.value = (await call<string>('chat:whatsappText')) ?? '';
 308|     text.focus();
 309|   };
 310|   const record = recorder(t);
 311|   const quick = await savedReplyPicker(t, text);
 312| 
 313|   setTimeout(() => (log.scrollTop = log.scrollHeight));
 314|   return el('section', { class: 'chat with-notes' },
 315|     el('header', {}, el('h2', { textContent: t.name ?? shortId(t.client) }), t.coach ? el('span', { class: 'muted', textContent: `Atiende: ${coachName(t.coach)}` }) : null, name, plansButton()),
 316|     change ? keyWarning(t, change) : null,
 317|     el('p', { class: 'muted e2e-note', textContent: 'Cifrado de extremo a extremo: solo tú y tu cliente leen estos mensajes y PDF; el servidor guarda texto cifrado.' }),
 318|     el('div', { class: 'split' }, log, notesPanel(t)),
 319|     el('div', { class: 'compose' }, text, send, el('div', { class: 'row' }, quick, record, pdfButton(t), whatsapp, errorLine()), assistBar(assistantUi, t.client, text)),
 320|   );
 321| }
 322| 
 323| /**
 324|  * The client's chat key is not the one this PC first saw: nothing is sent to it (the main process refuses too) and its
 325|  * new messages are not trusted, until Marcos compares the safety code with the client by another way and accepts it.
 326|  */
 327| function keyWarning(t: Thread, change: KeyChange): HTMLElement {
 328|   const accept = el('button', { class: 'ghost', textContent: 'Ya lo comprobé con mi cliente: aceptar la llave nueva' });
 329|   const line = el('p', { class: 'muted', textContent: '' });
 330|   accept.onclick = async () => {
 331|     if (!window.confirm(`¿Tu cliente te confirmó el código ${change.offeredCode}? Acepta solo si lo comprobaste por WhatsApp o en persona.`)) return;
 332|     accept.disabled = true;
 333|     const r = await call<{ accepted: boolean }>('clients:acceptKey', t.client, change.offeredCode);
 334|     accept.disabled = false;
 335|     if (!r) return say(line, error || 'No se pudo aceptar la llave.', 'error');
 336|     t.keyChange = null;
 337|     void renderMain();
 338|   };
 339|   return el('div', { class: 'card key-warning', role: 'alert' },
 340|     el('h3', { textContent: 'La llave de chat de este cliente cambió' }),
 341|     el('p', { textContent: 'No se le envía nada (mensajes, audios, PDF ni planes) y sus mensajes nuevos no se abren hasta que lo compruebes. Puede ser un teléfono nuevo o una app reinstalada, o alguien que se hace pasar por él.' }),
 342|     el('p', { class: 'code', textContent: `Código que conocías: ${change.knownCode}` }),
 343|     el('p', { class: 'code', textContent: `Código nuevo: ${change.offeredCode}` }),
 344|     accept,
 345|     line,
 346|   );
 347| }
 348| 
 349| /** «0.0 MB» for a small PDF read as empty (PC test, 30 Nov): under 1 MB it shows KB. */
 350| function fileSize(bytes: number): string {
 351|   if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
 352|   return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
 353| }
 354| 
 355| function bubble(m: Msg): HTMLElement {
 356|   const box = el('div', { class: `msg ${m.sender}` });
 357|   if (!m.ok) box.append(el('em', { textContent: 'No se pudo leer este mensaje.' }));
 358|   else if (m.text !== undefined) {
 359|     const checkIn = m.sender === 'client' ? parseCheckIn(m.text) : null;
 360|     if (checkIn) box.append(checkInCard(checkIn, current?.client ?? null));
 361|     else box.append(checkInDisplayText(m.text));
 362|   }
 363|   else if (m.audio) {
 364|     const bin = atob(m.audio.base64);
 365|     const bytes = new Uint8Array(bin.length);
 366|     for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
 367|     const player = el('audio', { controls: true, src: URL.createObjectURL(new Blob([bytes], { type: m.audio.type })) });
 368|     box.append(player, ` ${Math.round(m.audio.seconds)} s`);
 369|   }
 370|   else if (m.pdf) box.append(el('span', { textContent: `📄 ${m.pdf.name} · ${fileSize(m.pdf.size)}` }));
 371|   box.append(el('small', { textContent: `${m.sender === 'coach' ? 'Tú' : 'Cliente'} · ${when(m.createdAt)}` }));
 372|   return box;
 373| }
 374| 
 375| /** Private notes and tags: only on this PC, never sent to the client or the server. */
 376| function notesPanel(t: Thread): HTMLElement {
 377|   const note = el('textarea', { rows: 8, value: t.note, placeholder: 'Objetivo, lesiones que te contó, lo que le funciona…', maxLength: 4000 });
 378|   note.setAttribute('aria-label', 'Notas privadas');
 379|   const tags = el('input', { value: t.tags.join(', '), placeholder: 'perder grasa, rodilla, pausa', maxLength: 250 });
 380|   tags.setAttribute('aria-label', 'Etiquetas');
 381|   const status = el('small', { class: 'muted', textContent: 'Solo en esta PC. El cliente no las ve.' });
 382|   const save = async () => {
 383|     const r = await call<{ note: string; tags: string[] }>('clients:care', t.client, note.value, tags.value);
 384|     if (r) {
 385|       t.note = r.note;
 386|       t.tags = r.tags;
 387|       tags.value = r.tags.join(', ');
 388|       status.textContent = 'Guardado. Solo en esta PC.';
 389|     } else status.textContent = error;
 390|   };
 391|   note.onchange = tags.onchange = () => void save();
 392|   return el('aside', { class: 'notes' },
 393|     el('h2', { textContent: 'Notas privadas' }), note,
 394|     el('label', {}, 'Etiquetas (separadas por comas)', tags),
 395|     el('small', { class: 'muted', textContent: 'Con la etiqueta «pausa» deja de salir en «Sin noticias».' }),
 396|     status,
 397|   );
 398| }
 399| 
 400| /** A menu with Marcos's saved replies; picking one puts it in the box to review before sending. */
 401| async function savedReplyPicker(t: Thread, box: HTMLTextAreaElement): Promise<HTMLElement> {
 402|   replies = (await call<string[]>('replies:list')) ?? replies;
 403|   const pick = el('select', {});
 404|   pick.setAttribute('aria-label', 'Respuestas guardadas');
 405|   pick.append(el('option', { value: '', textContent: '💬 Respuestas guardadas…' }));
 406|   replies.forEach((r, i) => pick.append(el('option', { value: String(i), textContent: r.length > 60 ? `${r.slice(0, 60)}…` : r })));
 407|   pick.onchange = () => {
 408|     const r = replies[Number(pick.value)];
 409|     if (r !== undefined) {
 410|       const filled = fillReply(r, t.name);
 411|       box.value = box.value.trim() ? `${box.value.trim()}\n${filled}` : filled;
 412|       box.focus();
 413|     }
 414|     pick.value = '';
 415|   };
 416|   return pick;
 417| }
 418| 
 419| const assistantUi: Ui = {
 420|   el,
 421|   call,
 422|   error: () => error,
 423|   open: (client) => {
 424|     current = threads.find((t) => t.client === client) ?? current;
 425|     view = 'chat';
 426|     section = 'clients';
 427|     void renderMain();
 428|   },
 429| };
 430| 
 431| function assistantButton(): HTMLElement {
 432|   const b = el('button', { class: 'ghost', textContent: '✨ Asistente y hoy' });
 433|   b.onclick = () => {
 434|     section = 'assistant';
 435|     current = null;
 436|     void renderMain();
 437|   };
 438|   return b;
 439| }
 440| 
 441| function repliesButton(): HTMLElement {
 442|   const b = el('button', { class: 'ghost', textContent: '💬 Respuestas guardadas' });
 443|   b.onclick = async () => {
 444|     section = 'replies';
 445|     current = null;
 446|     replies = (await call<string[]>('replies:list')) ?? replies;
 447|     void renderMain();
 448|   };
 449|   return b;
 450| }
 451| 
 452| function repliesPane(): HTMLElement {
 453|   const draft = [...replies];
 454|   const list = el('div', { class: 'log' });
 455|   const draw = () => {
 456|     list.replaceChildren(el('p', { class: 'muted', textContent: 'Escribe {nombre} donde quieras el nombre del cliente. Al elegir una respuesta en el chat, se pone en la caja para que la revises antes de enviarla.' }));
 457|     draft.forEach((r, i) => {
 458|       const area = el('textarea', { rows: 2, value: r, maxLength: 1000 });
 459|       area.oninput = () => (draft[i] = area.value);
 460|       const del = el('button', { class: 'ghost', textContent: 'Borrar' });
 461|       del.onclick = () => {
 462|         draft.splice(i, 1);
 463|         draw();
 464|       };
 465|       list.append(el('div', { class: 'msg wide' }, area, el('div', { class: 'row' }, del)));
 466|     });
 467|   };
 468|   draw();
 469|   const add = el('button', { class: 'ghost', textContent: '+ Respuesta' });
 470|   add.onclick = () => {
 471|     draft.push('');
 472|     draw();
 473|   };
 474|   const save = el('button', { textContent: 'Guardar' });
 475|   save.onclick = async () => {
 476|     const r = await call<string[]>('replies:save', draft);
 477|     if (r) {
 478|       replies = r;
 479|       section = 'clients';
 480|     }
 481|     void renderMain();
 482|   };
 483|   return el('section', { class: 'chat' }, el('header', {}, el('h2', { textContent: 'Respuestas guardadas' })), list, el('div', { class: 'compose' }, el('div', { class: 'row' }, add, save, errorLine())));
 484| }
 485| 
 486| const FEELING = ['', 'Muy difícil', 'Difícil', 'Normal', 'Bien', 'Muy bien'];
 487| 
 488| /** Check-in photos opened in this session (point 60), by photo id: kept in memory only, never on disk. */
 489| const checkInPhotos = new Map<string, { status: 'pending' } | { status: 'ready'; url: string } | { status: 'failed'; why: string }>();
 490| 
 491| /**
 492|  * A weekly check-in from the client, as a card (src/lib/checkin.ts). Every value goes in with textContent. Measurements
 493|  * are shown as the client typed them, without any reading of them; photos open on request («Ver fotos»).
 494|  */
 495| function checkInCard(c: CheckIn, client: string | null): HTMLElement {
 496|   const rows: [string, string][] = [['Cómo se sintió', `${c.feeling} de 5 · ${FEELING[c.feeling]}`]];
 497|   if (c.daysLogged !== undefined) rows.push(['Días anotados', `${c.daysLogged} de los últimos 7`]);
 498|   if (c.weightKg !== undefined) rows.push(['Peso', `${c.weightKg} kg (${Math.round(c.weightKg * 2.20462 * 10) / 10} lb)`]);
 499|   if (c.waistCm !== undefined) rows.push(['Cintura', `${c.waistCm} cm (${Math.round((c.waistCm / 2.54) * 10) / 10} in)`]);
 500|   if (c.hipCm !== undefined) rows.push(['Cadera', `${c.hipCm} cm (${Math.round((c.hipCm / 2.54) * 10) / 10} in)`]);
 501|   if (c.hardest) rows.push(['Lo que más le costó', c.hardest]);
 502|   if (c.proud) rows.push(['Lo que le salió bien', c.proud]);
 503|   if (c.question) rows.push(['Su pregunta', c.question]);
 504|   const table = el('dl', { class: 'checkin' });
 505|   for (const [k, v] of rows) table.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
 506|   const card = el('div', {}, el('strong', { textContent: `📋 Revisión semanal · semana del ${c.week}` }), table);
 507|   if (c.photos?.length && client) card.append(checkInPhotoRow(c, client));
 508|   return card;
 509| }
 510| 
 511| function checkInPhotoRow(c: CheckIn, client: string): HTMLElement {
 512|   const photos = c.photos ?? [];
 513|   const row = el('div', { class: 'row' });
 514|   const opened = photos.map((p) => checkInPhotos.get(p.id));
 515|   if (opened.every((o) => o === undefined)) {
 516|     const show = el('button', { class: 'ghost', textContent: `📷 Ver fotos (${photos.length})` });
 517|     show.onclick = () => {
 518|       for (const p of photos) {
 519|         checkInPhotos.set(p.id, { status: 'pending' });
 520|         void window.central.invoke<{ base64: string }>('chat:checkinPhoto', client, p).then((r) => {
 521|           checkInPhotos.set(p.id, r.ok ? { status: 'ready', url: `data:image/jpeg;base64,${r.data.base64}` } : { status: 'failed', why: r.error });
 522|           void renderMain();
 523|         });
 524|       }
 525|       void renderMain();
 526|     };
 527|     row.append(show);
 528|     return row;
 529|   }
 530|   photos.forEach((p, i) => {
 531|     const o = checkInPhotos.get(p.id);
 532|     if (o?.status === 'ready') row.append(el('img', { src: o.url, alt: `Foto de progreso ${i + 1} de la semana del ${c.week}`, className: 'checkin-photo' }));
 533|     else if (o?.status === 'failed') row.append(el('small', { class: 'error', textContent: `Foto ${i + 1}: ${o.why}` }));
 534|     else row.append(el('small', { class: 'muted', textContent: `Abriendo la foto ${i + 1}…` }));
 535|   });
 536|   return row;
 537| }
 538| 
 539| /** Voice note: up to 2 minutes, in MP4/AAC when the system allows it (iPhone plays it), else WebM. */
 540| function recorder(t: Thread): HTMLElement {
 541|   const button = el('button', { class: 'ghost', textContent: '🎙 Grabar audio' });
 542|   let rec: MediaRecorder | null = null;
 543|   let started = 0;
 544|   let stopTimer = 0;
 545|   button.onclick = async () => {
 546|     if (rec) {
 547|       rec.stop();
 548|       return;
 549|     }
 550|     const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
 551|     if (!stream) {
 552|       error = 'No se pudo usar el micrófono.';
 553|       return void renderMain();
 554|     }
 555|     const type = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : 'audio/webm';
 556|     const chunks: Blob[] = [];
 557|     rec = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 24_000 });
 558|     rec.ondataavailable = (e) => chunks.push(e.data);
 559|     rec.onstop = async () => {
 560|       clearTimeout(stopTimer);
 561|       stream.getTracks().forEach((s) => s.stop());
 562|       const seconds = Math.min(120, (Date.now() - started) / 1000);
 563|       const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
 564|       rec = null;
 565|       if (seconds >= 1) await call('chat:sendAudio', t.client, t.clientKey, type, seconds, bytes);
 566|       void renderMain();
 567|     };
 568|     started = Date.now();
 569|     rec.start();
 570|     stopTimer = window.setTimeout(() => rec?.stop(), 120_000);
 571|     button.textContent = '⏹ Parar y enviar';
 572|   };
 573|   return button;
 574| }
 575| 
 576| /** «Enviar PDF»: Marcos picks the diet in the system dialog; the program checks, seals and sends it in the conversation. */
 577| function pdfButton(t: Thread): HTMLElement {
 578|   const button = el('button', { class: 'ghost', textContent: '📄 Enviar PDF' });
 579|   button.onclick = async () => {
 580|     button.setAttribute('disabled', 'true');
 581|     button.textContent = 'Enviando…';
 582|     await call('chat:sendPdf', t.client, t.clientKey);
 583|     void renderMain();
 584|   };
 585|   return button;
 586| }
 587| 
 588| function errorLine(): HTMLElement {
 589|   return el('p', { class: 'error', role: 'alert', textContent: error });
 590| }
 591| 
 592| window.central.onChanged(() => {
 593|   if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
 594|   void renderMain();
 595| });
 596| void setup();
 597| 
 598| 
 599| /* ---------- plans per client: diets and routines (batch C6) ---------- */
 600| 
 601| type Item = { food: string; amount: string };
 602| type Day = { label: string; meals?: { name: string; items: Item[] }[]; exercises?: { name: string; sets: string; reps: string; rest?: string }[] };
 603| type Plan = { v: 1; kind: 'diet' | 'routine'; title: string; notes?: string; days: Day[] };
 604| /** A stored plan may also be v:2 (meals and exercises together, phase C): shown, not edited here yet. */
 605| type AnyPlan = Plan | { v: 2; kind: 'full'; title: string; notes?: string; weeks?: number; days: Day[] };
 606| type StoredPlan = { id: string; updatedAt: number; ok: boolean; plan?: AnyPlan };
 607| 
 608| const MEALS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];
 609| let editing: { id: string | null; plan: Plan } | null = null;
 610| 
 611| function plansButton(): HTMLElement {
 612|   const b = el('button', { class: 'ghost', textContent: '📋 Planes' });
 613|   b.onclick = () => {
 614|     view = 'plans';
 615|     editing = null;
 616|     void renderMain();
 617|   };
 618|   return b;
 619| }
 620| 
 621| async function plansPane(t: Thread): Promise<HTMLElement> {
 622|   const back = el('button', { class: 'ghost', textContent: '← Volver al chat' });
 623|   back.onclick = () => {
 624|     view = 'chat';
 625|     void renderMain();
 626|   };
 627|   const header = el('header', {}, el('h2', { textContent: `Planes de ${t.name ?? shortId(t.client)}` }), back);
 628|   if (editing) return el('section', { class: 'chat' }, header, editor(t, editing), el('div'));
 629| 
 630|   const stored = (await call<StoredPlan[]>('plans:list', t.client)) ?? [];
 631|   const list = el('div', { class: 'log' });
 632|   if (!stored.length) list.append(el('p', { class: 'muted', textContent: 'Todavía no le has enviado ningún plan.' }));
 633|   for (const p of stored) {
 634|     const row = el('div', { class: 'msg' }, el('strong', { textContent: p.ok ? `${p.plan!.kind === 'diet' ? '🍽 Dieta' : p.plan!.kind === 'routine' ? '🏋 Rutina' : '📋 Plan'}: ${p.plan!.title}` : 'No se pudo leer este plan.' }), el('small', { textContent: `Actualizado ${when(p.updatedAt)}` }));
 635|     if (p.ok) {
 636|       const plan = p.plan!;
 637|       // v:2 plans (phase C) are edited in «Planes por hacer»; editing them here would lose their meals or exercises.
 638|       const edit = el('button', { class: 'ghost', textContent: 'Editar', disabled: plan.v !== 1, title: plan.v !== 1 ? 'Este plan se edita en «Planes por hacer».' : '' });
 639|       edit.onclick = () => {
 640|         if (plan.v !== 1) return;
 641|         editing = { id: p.id, plan };
 642|         void renderMain();
 643|       };
 644|       const remove = el('button', { class: 'ghost', textContent: 'Retirar' });
 645|       remove.onclick = async () => {
 646|         if (!confirm('¿Retirar este plan? El cliente dejará de verlo.')) return;
 647|         await call('plans:delete', t.client, p.id);
 648|         void renderMain();
 649|       };
 650|       row.append(el('div', { class: 'row' }, edit, remove));
 651|     }
 652|     list.append(row);
 653|   }
 654|   const newDiet = el('button', { textContent: 'Nueva dieta' });
 655|   newDiet.onclick = () => {
 656|     editing = { id: null, plan: { v: 1, kind: 'diet', title: '', days: [{ label: 'Lunes', meals: MEALS.map((name) => ({ name, items: [] })) }] } };
 657|     void renderMain();
 658|   };
 659|   const newRoutine = el('button', { textContent: 'Nueva rutina' });
 660|   newRoutine.onclick = () => {
 661|     editing = { id: null, plan: { v: 1, kind: 'routine', title: '', days: [{ label: 'Día 1', exercises: [] }] } };
 662|     void renderMain();
 663|   };
 664|   return el('section', { class: 'chat' }, header, list, el('div', { class: 'compose' }, el('div', { class: 'row' }, newDiet, newRoutine, errorLine())));
 665| }
 666| 
 667| const foodText = (items: Item[]) => items.map((i) => (i.amount ? `${i.food} — ${i.amount}` : i.food)).join('\n');
 668| const exerciseText = (d: Day) => (d.exercises ?? []).map((e) => `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`).join('\n');
 669| 
 670| function parseFoods(text: string): Item[] {
 671|   return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
 672|     const m = /^(.*?)\s*(?:—|–|-|:)\s+(.+)$/.exec(l);
 673|     return m ? { food: m[1]!.trim(), amount: m[2]!.trim() } : { food: l, amount: '' };
 674|   });
 675| }
 676| 
 677| function parseExercises(text: string) {
 678|   return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
 679|     const m = /^(.*?)\s+(\d{1,2})\s*[x×]\s*([\w\-–/ ]+?)(?:\s+(?:descanso|rest)\s+(.+))?$/i.exec(l);
 680|     return m ? { name: m[1]!.trim(), sets: m[2]!, reps: m[3]!.trim(), ...(m[4] ? { rest: m[4].trim() } : {}) } : { name: l, sets: '-', reps: '-' };
 681|   });
 682| }
 683| 
 684| /** The editor: title, notes and each day with plain text, one line per food or exercise. */
 685| function editor(t: Thread, e: { id: string | null; plan: Plan }): HTMLElement {
 686|   const p = e.plan;
 687|   const title = el('input', { value: p.title, placeholder: 'Título, por ejemplo «Semana 1»', maxLength: 80 });
 688|   title.oninput = () => (p.title = title.value);
 689|   const notes = el('textarea', { rows: 2, value: p.notes ?? '', placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
 690|   notes.oninput = () => (p.notes = notes.value || undefined);
 691|   // Not a `.log` (QA encargo 45): a scroll box inside the editor's scroll box was squashed to a sliver; the days take their full height.
 692|   const days = el('div', { class: 'plan-days' });
 693|   p.days.forEach((d, i) => {
 694|     const label = el('input', { value: d.label, maxLength: 120 });
 695|     label.oninput = () => (d.label = label.value);
 696|     const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
 697|     remove.onclick = () => {
 698|       p.days.splice(i, 1);
 699|       void renderMain();
 700|     };
 701|     const box = el('div', { class: 'msg' }, el('div', { class: 'row' }, label, remove));
 702|     if (p.kind === 'diet') {
 703|       for (const meal of d.meals ?? []) {
 704|         const area = el('textarea', { rows: 3, value: foodText(meal.items), placeholder: 'Una línea por alimento: Mangú — 1 taza' });
 705|         area.oninput = () => (meal.items = parseFoods(area.value));
 706|         box.append(el('strong', { textContent: meal.name }), area);
 707|       }
 708|     } else {
 709|       const area = el('textarea', { rows: 6, value: exerciseText(d), placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s' });
 710|       area.oninput = () => (d.exercises = parseExercises(area.value));
 711|       box.append(area);
 712|     }
 713|     days.append(box);
 714|   });
 715|   const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
 716|   addDay.onclick = () => {
 717|     p.days.push(p.kind === 'diet' ? { label: `Día ${p.days.length + 1}`, meals: MEALS.map((name) => ({ name, items: [] })) } : { label: `Día ${p.days.length + 1}`, exercises: [] });
 718|     void renderMain();
 719|   };
 720|   const send = el('button', { textContent: e.id ? 'Guardar cambios y enviar' : 'Enviar al cliente' });
 721|   send.onclick = async () => {
 722|     // Empty meals are left out, so a day can have only lunch and dinner.
 723|     const clean: Plan = { ...p, days: p.days.map((d) => (p.kind === 'diet' ? { ...d, meals: (d.meals ?? []).filter((m) => m.items.length) } : d)) };
 724|     if ((await call('plans:send', t.client, t.clientKey, clean, e.id)) !== null) editing = null;
 725|     void renderMain();
 726|   };
 727|   const cancel = el('button', { class: 'ghost', textContent: 'Cancelar' });
 728|   cancel.onclick = () => {
 729|     editing = null;
 730|     void renderMain();
 731|   };
 732|   return el('div', { class: 'log' }, el('h2', { textContent: p.kind === 'diet' ? 'Dieta' : 'Rutina' }), title, notes, days, el('div', { class: 'row' }, addDay, send, cancel), errorLine());
 733| }
 734| 
 735| 
 736| /* ---------- the 28-day challenge for everyone (batch C7) ---------- */
 737| 
 738| type TItem = { food: string; grams: number };
 739| type TMeal = { meal: 'breakfast' | 'lunch' | 'snack' | 'dinner'; items: TItem[] };
 740| type TRoutine = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };
 741| type TTip = { es: string; en: string };
 742| /** `tip`: Secado's tip of the day; `tipBulk`: Aumento's (Aumento is derived from these days). ES and EN, at most TIP_MAX_CHARS. */
 743| type TDay = { rest: boolean; meals: TMeal[]; routine: TRoutine[]; tip?: TTip; tipBulk?: TTip };
 744| type Template = { v: 1; id: string; title: string; cut: TDay[]; bulk?: TDay[]; messages?: string[] };
 745| const CHALLENGE_SOURCE_LABELS: Record<Catalog['source'], string> = {
 746|   published: 'Versión publicada',
 747|   example: 'Ejemplo (todavía no has publicado)',
 748|   extended: `Tu reto publicado era de ${LEGACY_TEMPLATE_DAYS} días: los días ${LEGACY_TEMPLATE_DAYS + 1} a ${TEMPLATE_DAYS} vienen del ejemplo. Revísalos y vuelve a publicar.`,
 749| };
 750| type Catalog = { template: Template; source: 'published' | 'example' | 'extended'; foods: { id: string; name: string }[]; exercises: { id: string; name: string }[]; tipsFromExample?: boolean };
 751| 
 752| const MEAL_NAMES: Record<TMeal['meal'], string> = { breakfast: 'Desayuno', lunch: 'Almuerzo', snack: 'Merienda', dinner: 'Cena' };
 753| let challenge: Catalog | null = null;
 754| let challengeDay = 1;
 755| 
 756| function challengeButton(): HTMLElement {
 757|   const b = el('button', { class: 'ghost', textContent: `🏆 Reto de ${TEMPLATE_DAYS} días` });
 758|   b.onclick = async () => {
 759|     section = 'challenge';
 760|     current = null;
 761|     challenge = challenge ?? (await call<Catalog>('template:load'));
 762|     void renderMain();
 763|   };
 764|   return b;
 765| }
 766| 
 767| async function challengePane(): Promise<HTMLElement> {
 768|   if (!challenge) return el('section', { class: 'empty' }, el('p', { textContent: error || 'No se pudo cargar el reto.' }));
 769|   const c = challenge;
 770|   const t = c.template;
 771|   // One editable set of days (Secado); Aumento eats more of the same, as in the app. Its own tips stay, on the same day (tipBulk).
 772|   t.bulk?.forEach((b, i) => {
 773|     const d = t.cut[i];
 774|     if (d && !d.tipBulk && b.tip) d.tipBulk = b.tip;
 775|   });
 776|   delete t.bulk;
 777|   const day = t.cut[challengeDay - 1]!;
 778|   const foodName = new Map(c.foods.map((f) => [f.id, f.name]));
 779|   const foodId = new Map(c.foods.map((f) => [f.name, f.id]));
 780|   const list = el('datalist', { id: 'foods' });
 781|   for (const f of c.foods) list.append(el('option', { value: f.name }));
 782| 
 783|   const title = el('input', { value: t.title, maxLength: 80 });
 784|   title.oninput = () => (t.title = title.value);
 785|   const picker = el('div', { class: 'row' });
 786|   for (let d = 1; d <= TEMPLATE_DAYS; d++) {
 787|     const b = el('button', { class: d === challengeDay ? '' : 'ghost', textContent: String(d) });
 788|     b.onclick = () => {
 789|       challengeDay = d;
 790|       void renderMain();
 791|     };
 792|     picker.append(b);
 793|   }
 794|   // Marcos's message for this day: the phone shows it on that day of the challenge (coaching improvement 3).
 795|   const messages = (t.messages ??= Array.from({ length: TEMPLATE_DAYS }, () => ''));
 796|   const message = el('textarea', { rows: 3, value: messages[challengeDay - 1] ?? '', maxLength: 600, placeholder: 'Mensaje para este día (opcional). Ej.: «¡Día 1! Hoy empieza. Anota todo, aunque no sea perfecto.»' });
 797|   message.setAttribute('aria-label', `Mensaje del día ${challengeDay}`);
 798|   const warn = el('p', { class: 'error', role: 'status' });
 799|   const check = () => (warn.textContent = brandWarnings(message.value).join(' '));
 800|   message.oninput = () => {
 801|     messages[challengeDay - 1] = message.value;
 802|     check();
 803|   };
 804|   check();
 805|   // The day's tip (8:00 notification and top of the day on the phone), Secado's and Aumento's, in Spanish and English.
 806|   const tips = el('div', { class: 'msg wide' }, el('strong', { textContent: `💡 Consejo del día (máximo ${TIP_MAX_CHARS} caracteres; llega como notificación a las 8:00)` }));
 807|   if (c.tipsFromExample) tips.append(el('p', { class: 'muted', textContent: 'Tu reto publicado no tenía consejos: vienen del ejemplo. Revísalos antes de publicar.' }));
 808|   for (const [field, goalName] of [['tip', 'Secado'], ['tipBulk', 'Aumento']] as const) {
 809|     for (const [lang, langName] of [['es', 'Español'], ['en', 'English']] as const) {
 810|       const input = el('textarea', { rows: 2, value: day[field]?.[lang] ?? '', maxLength: TIP_MAX_CHARS, placeholder: `${goalName} · ${langName} (opcional)` });
 811|       input.setAttribute('aria-label', `Consejo de ${goalName} en ${langName}, día ${challengeDay}`);
 812|       const count = el('span', { class: 'muted' });
 813|       const tipWarn = el('p', { class: 'error', role: 'status' });
 814|       const refresh = () => {
 815|         count.textContent = `${input.value.trim().length}/${TIP_MAX_CHARS}`;
 816|         tipWarn.textContent = brandWarnings(input.value).join(' ');
 817|       };
 818|       input.oninput = () => {
 819|         const tip = (day[field] ??= { es: '', en: '' });
 820|         tip[lang] = input.value;
 821|         if (!tip.es.trim() && !tip.en.trim()) delete day[field];
 822|         refresh();
 823|       };
 824|       refresh();
 825|       tips.append(el('label', {}, `${goalName} · ${langName} `, count), input, tipWarn);
 826|     }
 827|   }
 828|   const rest = el('input', { type: 'checkbox', checked: day.rest });
 829|   rest.onchange = () => (day.rest = rest.checked);
 830| 
 831|   const meals = el('div', {});
 832|   for (const meal of ['breakfast', 'lunch', 'snack', 'dinner'] as const) {
 833|     let m = day.meals.find((x) => x.meal === meal);
 834|     const box = el('div', { class: 'msg' }, el('strong', { textContent: MEAL_NAMES[meal] }));
 835|     const rows = el('div', {});
 836|     const render = () => {
 837|       rows.replaceChildren();
 838|       (m?.items ?? []).forEach((it, i) => {
 839|         const food = el('input', { value: foodName.get(it.food) ?? it.food, placeholder: 'Alimento' });
 840|         food.setAttribute('list', 'foods');
 841|         food.onchange = () => {
 842|           const id = foodId.get(food.value);
 843|           if (id) it.food = id;
 844|           else food.value = foodName.get(it.food) ?? '';
 845|         };
 846|         const grams = el('input', { type: 'number', value: String(it.grams), min: '1', max: '1000' });
 847|         grams.style.maxWidth = '90px';
 848|         grams.onchange = () => (it.grams = Math.max(1, Math.min(1000, Math.round(Number(grams.value) || 1))));
 849|         const del = el('button', { class: 'ghost', textContent: 'Quitar' });
 850|         del.onclick = () => {
 851|           m!.items.splice(i, 1);
 852|           if (!m!.items.length) day.meals = day.meals.filter((x) => x !== m);
 853|           if (!m!.items.length) m = undefined;
 854|           render();
 855|         };
 856|         rows.append(el('div', { class: 'row' }, food, grams, el('span', { textContent: 'g' }), del));
 857|       });
 858|     };
 859|     render();
 860|     const add = el('button', { class: 'ghost', textContent: '+ Alimento' });
 861|     add.onclick = () => {
 862|       if (!m) {
 863|         m = { meal, items: [] };
 864|         day.meals.push(m);
 865|       }
 866|       m.items.push({ food: c.foods[0]!.id, grams: 100 });
 867|       render();
 868|     };
 869|     box.append(rows, add);
 870|     meals.append(box);
 871|   }
 872| 
 873|   const routine = el('div', { class: 'msg' }, el('strong', { textContent: 'Rutina' }));
 874|   const rrows = el('div', {});
 875|   const renderRoutine = () => {
 876|     rrows.replaceChildren();
 877|     day.routine.forEach((r, i) => {
 878|       const ex = el('select', {});
 879|       for (const e of c.exercises) ex.append(el('option', { value: e.id, textContent: e.name, selected: e.id === r.exercise }));
 880|       ex.onchange = () => (r.exercise = ex.value);
 881|       const sets = el('input', { type: 'number', value: String(r.sets), min: '1', max: '10' });
 882|       sets.style.maxWidth = '70px';
 883|       sets.onchange = () => (r.sets = Math.max(1, Math.min(10, Math.round(Number(sets.value) || 1))));
 884|       const unit = el('select', {});
 885|       for (const [v, label] of [['reps', 'repeticiones'], ['seconds', 'segundos'], ['minutes', 'minutos']] as const) {
 886|         unit.append(el('option', { value: v, textContent: label, selected: r[v] !== undefined }));
 887|       }
 888|       const amount = el('input', { type: 'number', value: String(r.reps ?? r.seconds ?? r.minutes ?? 10), min: '1' });
 889|       amount.style.maxWidth = '80px';
 890|       const apply = () => {
 891|         const n = Math.max(1, Math.round(Number(amount.value) || 1));
 892|         delete r.reps;
 893|         delete r.seconds;
 894|         delete r.minutes;
 895|         r[unit.value as 'reps' | 'seconds' | 'minutes'] = n;
 896|       };
 897|       unit.onchange = amount.onchange = apply;
 898|       const side = el('input', { type: 'checkbox', checked: r.perSide === true, title: 'Cada lado' });
 899|       side.onchange = () => {
 900|         if (side.checked) r.perSide = true;
 901|         else delete r.perSide;
 902|       };
 903|       const del = el('button', { class: 'ghost', textContent: 'Quitar' });
 904|       del.onclick = () => {
 905|         day.routine.splice(i, 1);
 906|         renderRoutine();
 907|       };
 908|       rrows.append(el('div', { class: 'row' }, ex, sets, el('span', { textContent: 'series de' }), amount, unit, el('label', {}, side, ' cada lado'), del));
 909|     });
 910|   };
 911|   renderRoutine();
 912|   const addEx = el('button', { class: 'ghost', textContent: '+ Ejercicio' });
 913|   addEx.onclick = () => {
 914|     day.routine.push({ exercise: c.exercises[0]!.id, sets: 3, reps: 12 });
 915|     renderRoutine();
 916|   };
 917|   routine.append(rrows, addEx);
 918| 
 919|   const publish = el('button', { textContent: 'Publicar el reto' });
 920|   publish.onclick = async () => {
 921|     const tipText = (d: TDay) => [d.tip?.es, d.tip?.en, d.tipBulk?.es, d.tipBulk?.en].filter(Boolean).join(' ');
 922|     const issues = t.cut.map((d, i) => (brandWarnings(`${t.messages?.[i] ?? ''} ${tipText(d)}`).length ? i + 1 : 0)).filter(Boolean);
 923|     const half = t.cut.findIndex((d) => [d.tip, d.tipBulk].some((x) => x && (!x.es.trim() || !x.en.trim())));
 924|     if (half >= 0 && !confirm(`El consejo del día ${half + 1} tiene un idioma vacío: el teléfono mostrará el otro. ¿Publicar igualmente?`)) return;
 925|     if (issues.length && !confirm(`Los mensajes de los días ${issues.join(', ')} (o sus consejos) chocan con las reglas de la marca. ¿Publicar igualmente?`)) return;
 926|     if (!confirm('¿Publicar el reto? Todos los teléfonos lo usarán la próxima vez que abran el reto.')) return;
 927|     const stamp = new Date().toISOString().slice(0, 10);
 928|     const r = await call<{ id: string }>('template:publish', { ...t, id: `marcos-${stamp}-${Date.now() % 100000}` });
 929|     if (r) error = '';
 930|     alert(r ? 'Reto publicado.' : error);
 931|     void renderMain();
 932|   };
 933|   const back = el('button', { class: 'ghost', textContent: '← Clientes' });
 934|   back.onclick = () => {
 935|     section = 'clients';
 936|     void renderMain();
 937|   };
 938|   return el('section', { class: 'chat' },
 939|     el('header', {}, el('h2', { textContent: `Reto de ${TEMPLATE_DAYS} días` }), el('span', { class: 'muted', textContent: CHALLENGE_SOURCE_LABELS[c.source] }), back),
 940|     el('div', { class: 'log' }, list, el('label', {}, 'Título ', title), picker, el('h2', { textContent: `Día ${challengeDay}` }), el('label', {}, rest, ' Día de descanso activo'), el('div', { class: 'msg wide' }, el('strong', { textContent: '💬 Mensaje de Marcos para este día' }), message, warn), tips, meals, routine, el('p', { class: 'muted', textContent: 'Las cantidades son para Secado; Aumento come un 30 % más de lo mismo, como hasta ahora.' })),
 941|     el('div', { class: 'compose' }, el('div', { class: 'row' }, publish, errorLine())),
 942|   );
 943| }
 944| 
 945| 
 946| /* ---------- planes por hacer: personalized plans to prepare (phase C, docs/FASE_C_PLAN_PERSONALIZADO.md) ---------- */
 947| 
 948| type TodoService = { id: string; client: string; product: string; state: string; weeks: number | null; createdAt: number; startDate: string | null; endDate?: string | null; hasIntake: boolean; intakeAt?: number | null; name: string | null; coach?: string; locale?: 'es' | 'en' | null; test?: boolean; renewalOf?: string | null; concurrent?: boolean; dueFrom?: number | null; reusesForm?: boolean };
 949| /** A client's reto or tool/photo purchase, read-only (retos and tools per client, migration 0023). */
 950| type ClientPurchaseRow = { client: string; name: string | null; kind: 'reto' | 'tool'; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };
 951| let todoPurchases: ClientPurchaseRow[] = [];
 952| let planLimit: { limit: number; usedThisWeek: number } | null = null;
 953| /** The language of each plan's PDF as Marcos picked it in this window (else the client's phone language). */
 954| const pdfLocales = new Map<string, 'es' | 'en'>();
 955| type TodoForm = { form: { items: { pregunta: string; respuesta: Answer | null }[]; confirmedAt: number }; updatedAt: number; locale?: 'es' | 'en' | null };
 956| 
 957| // The whole exercise library (the challenge's and the reviewed one), by its Spanish and English names: a line whose name is in
 958| // it gets the id, so «Anotar series» opens it on the phone. English names too, for the English templates (point 50).
 959| const LIBRARY: LibraryExercise[] = exerciseNameIndex();
 960| let todoServices: TodoService[] = [];
 961| /** «Mostrar compras de prueba»: off by default, so sandbox purchases (Apple's reviewer, TestFlight) never sit in the real queue. */
 962| let todoShowTest = false;
 963| let todoOpen: string | null = null;
 964| /** What the last action of this section said (a plan that does not check, a send that failed…). */
 965| let todoProblem = '';
 966| let todoNotice = '';
 967| /** Kept across redraws (the chat poll redraws every 30 s): the decrypted form, and the drafts Marcos is typing. */
 968| const todoForms = new Map<string, TodoForm | 'pending' | 'failed'>();
 969| const todoDrafts = new Map<string, PlanDraft>();
 970| /**
 971|  * The drafts are kept on this PC, encrypted (drafts.bin, audit point 49): read once before the first editor opens, then
 972|  * saved shortly after each change. If they could not be read, nothing is saved (an empty editor must never replace a
 973|  * stored draft).
 974|  */
 975| let draftsState: 'unread' | 'ready' | 'failed' = 'unread';
 976| const draftTimers = new Map<string, ReturnType<typeof setTimeout>>();
 977| let draftNote = '';
 978| const DRAFT_SAVE_MS = 600;
 979| 
 980| async function loadDrafts(): Promise<void> {
 981|   if (draftsState !== 'unread') return;
 982|   const res = await window.central.invoke<Record<string, PlanDraft>>('drafts:load');
 983|   if (!res.ok) {
 984|     draftsState = 'failed';
 985|     return;
 986|   }
 987|   for (const [id, d] of Object.entries(res.data)) if (!todoDrafts.has(id)) todoDrafts.set(id, d);
 988|   draftsState = 'ready';
 989| }
 990| 
 991| async function saveDraftNow(id: string): Promise<void> {
 992|   const t = draftTimers.get(id);
 993|   if (t) clearTimeout(t);
 994|   draftTimers.delete(id);
 995|   if (draftsState !== 'ready') return;
 996|   const res = await window.central.invoke('drafts:save', id, todoDrafts.get(id) ?? null);
 997|   draftNote = res.ok ? `Borrador guardado en esta PC (${new Date().toLocaleTimeString('es-DO', { timeStyle: 'short' })}).` : `No se pudo guardar el borrador: ${res.error}`;
 998|   const note = document.getElementById('draft-note');
 999|   if (note) note.textContent = draftNote;
1000| }
1001| 
1002| /** Called on every change in the editor: saved after a short pause in the typing. */
1003| function draftChanged(id: string): void {
1004|   const t = draftTimers.get(id);
1005|   if (t) clearTimeout(t);
1006|   draftTimers.set(id, setTimeout(() => void saveDraftNow(id), DRAFT_SAVE_MS));
1007| }
1008| 
1009| // Closing the window: whatever is still waiting to be saved goes now.
1010| window.addEventListener('beforeunload', () => {
1011|   for (const id of [...draftTimers.keys()]) void saveDraftNow(id);
1012| });
1013| 
1014| function todoButton(): HTMLElement {
1015|   const b = el('button', { class: 'ghost', textContent: '🗂 Planes por hacer' });
1016|   b.onclick = () => {
1017|     section = 'todo';
1018|     current = null;
1019|     todoOpen = null;
1020|     todoNotice = '';
1021|     todoProblem = '';
1022|     void renderMain();
1023|   };
1024|   return b;
1025| }
1026| 
1027| /** Runs one action of this section; on failure its message stays on screen until the next action. */
1028| async function todoAction<T>(channel: string, ...args: unknown[]): Promise<T | null> {
1029|   const r = await call<T>(channel, ...args);
1030|   todoProblem = r === null ? error : '';
1031|   return r;
1032| }
1033| 
1034| async function todoPane(): Promise<HTMLElement> {
1035|   await loadDrafts();
1036|   const res = await call<{ services: TodoService[]; clientPurchases?: ClientPurchaseRow[] }>('services:list', todoShowTest);
1037|   if (res) {
1038|     todoServices = res.services;
1039|     todoPurchases = res.clientPurchases ?? [];
1040|   } else todoProblem = error || 'No se pudieron cargar los planes.';
1041|   planLimit = (await call<{ limit: number; usedThisWeek: number }>('services:planLimit')) ?? planLimit;
1042|   const open = todoOpen ? todoServices.find((s) => s.id === todoOpen) : undefined;
1043|   if (open) return servicePane(open);
1044|   todoOpen = null;
1045| 
1046|   const back = el('button', { class: 'ghost', textContent: '← Clientes' });
1047|   back.onclick = () => {
1048|     section = 'clients';
1049|     void renderMain();
1050|   };
1051|   const body = el('div', { class: 'log' }, el('p', { class: 'muted', role: 'status', textContent: todoNotice }));
1052|   if (!todoServices.length && res) body.append(el('p', { class: 'muted', textContent: 'Todavía no hay planes personalizados comprados.' }));
1053|   if (coachFilter !== 'all') body.append(el('p', { class: 'muted', textContent: `Solo los planes que atiende ${COACHES[coachFilter].name}.` }));
1054|   if (todoShowTest) body.append(el('p', { class: 'muted', textContent: 'Se ven también las compras de prueba (marcadas «Prueba»): no son clientes reales y no tienen plazo.' }));
1055|   if (draftsState === 'failed') body.append(el('p', { class: 'error', textContent: 'No se pudieron leer los borradores guardados en esta PC. Lo que escribas ahora no se guardará hasta que reinicies la Central.' }));
1056|   const mineTodo = coachFilter === 'all' ? todoServices : todoServices.filter((x) => coachIdOf(x.coach) === coachFilter);
1057|   for (const g of groupServices(mineTodo)) {
1058|     body.append(el('h2', { textContent: `${g.title} (${g.items.length})` }));
1059|     if (!g.items.length) body.append(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
1060|     // «Por preparar»: the closest deadline first (2 business days from the form).
1061|     const items = g.title === 'Por preparar' ? byUrgency(g.items) : g.items;
1062|     for (const s of items) body.append(todoRow(s));
1063|   }
1064|   body.append(...purchasesPerClient(), ...planLimitControl());
1065|   return el('section', { class: 'chat plans-pane' },
1066|     el('header', {}, el('h2', { textContent: 'Planes por hacer' }), el('span', { class: 'muted', textContent: 'Planes que los clientes han comprado.' }), coachFilterPicker(), testToggle(), back),
1067|     body,
1068|     el('div', { class: 'compose' }, el('div', { class: 'row' }, todoError())),
1069|   );
1070| }
1071| 
1072| /** Retos and tool/photo purchases of each client (read-only): who bought what, refunds marked, test purchases only when shown. */
1073| function purchasesPerClient(): HTMLElement[] {
1074|   const mine = coachFilter === 'all' ? todoPurchases : filterByCoach(todoPurchases, coachMap(todoServices), coachFilter);
1075|   const out: HTMLElement[] = [el('h2', { textContent: `Retos y herramientas por cliente (${mine.length})` })];
1076|   if (!mine.length) out.push(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
1077|   for (const p of mine) {
1078|     out.push(
1079|       el('div', { class: 'msg wide' },
1080|         el('strong', { textContent: `${p.test ? '[Prueba] ' : ''}${p.name ?? shortId(p.client)}` }),
1081|         el('small', { class: 'muted', textContent: `${p.kind === 'reto' ? 'Reto' : 'Herramienta'}: ${p.label} · ${when(p.purchasedAt)}${p.refunded ? ' · reembolsado' : ''}${p.state && p.kind === 'reto' ? ` · ${SERVICE_STATE_NAMES[p.state] ?? p.state}` : ''}` }),
1082|       ),
1083|     );
1084|   }
1085|   return out;
1086| }
1087| 
1088| /** The weekly limit on new coach plans (default 10): when it is reached, the app does not let anyone pay for a plan. */
1089| function planLimitControl(): HTMLElement[] {
1090|   if (!planLimit) return [];
1091|   const input = el('input', { type: 'number', min: '0', max: '500', value: String(planLimit.limit), ariaLabel: 'Cupo semanal de planes nuevos' });
1092|   const save = el('button', { textContent: 'Guardar cupo' });
1093|   save.onclick = async () => {
1094|     const n = Number(input.value);
1095|     const r = await todoAction<{ limit: number; usedThisWeek: number }>('services:planLimit', n);
1096|     if (r) {
1097|       planLimit = r;
1098|       todoNotice = `Cupo semanal: ${r.limit} planes nuevos.`;
1099|     }
1100|     void renderMain();
1101|   };
1102|   return [
1103|     el('h2', { textContent: 'Cupo semanal de planes nuevos' }),
1104|     el('p', { class: 'muted', textContent: `Esta semana: ${planLimit.usedThisWeek} de ${planLimit.limit}. Al llegar al cupo, la app muestra «Cupos de esta semana completos» y nadie puede pagar un plan hasta el lunes. Los retos no tienen cupo.` }),
1105|     el('div', { class: 'row' }, input, save),
1106|   ];
1107| }
1108| 
1109| /** «Mostrar compras de prueba»: sandbox purchases are left out of the queue unless Marcos asks to see them. */
1110| function testToggle(): HTMLElement {
1111|   const box = el('input', { type: 'checkbox', checked: todoShowTest });
1112|   box.onchange = () => {
1113|     todoShowTest = box.checked;
1114|     void renderMain();
1115|   };
1116|   return el('label', { class: 'muted' }, box, ' Mostrar compras de prueba');
1117| }
1118| 
1119| function todoError(): HTMLElement {
1120|   return el('p', { class: 'error', role: 'alert', textContent: todoProblem });
1121| }
1122| 
1123| /** The countdown line of a plan in «Por preparar», coloured by how close the deadline is: the same line in the list and in the plan. */
1124| function dueLine(s: TodoService): HTMLElement | null {
1125|   const due = todoCountdown(s, Date.now());
1126|   return due ? el('small', { class: due.className, textContent: due.text }) : null;
1127| }
1128| 
1129| function todoRow(s: TodoService): HTMLElement {
1130|   const date = s.startDate ? `empieza ${s.startDate}` : `comprado ${when(s.createdAt)}`;
1131|   const kept = todoDrafts.get(s.id);
1132|   const draft = !kept ? '' : s.state === 'in_review' ? ' · borrador guardado' : kept.version !== undefined ? ` · borrador de la versión ${kept.version}` : '';
1133|   const row = el('div', { class: 'msg wide todo-row', tabIndex: 0, role: 'button' },
1134|     el('strong', { textContent: `${s.test ? '[Prueba] ' : ''}${s.name ?? shortId(s.client)}` }),
1135|     el('small', { class: 'muted', textContent: `${productLabel(s.product, s.weeks)}${s.renewalOf ? ((s.reusesForm ?? (s.hasIntake && s.intakeAt == null)) ? ' · renovación (usa el formulario anterior)' : ' · renovación') : ''} · ${date}${s.hasIntake ? '' : ' · sin formulario'}${draft} · atiende ${COACHES[coachIdOf(s.coach)].first}` }),
1136|     dueLine(s),
1137|     // Never two plans at once (audit E9): the server refuses to deliver this one while the other is open.
1138|     s.concurrent ? el('small', { class: 'error', textContent: 'Este cliente ya tiene otro plan abierto: un cliente no puede tener dos planes a la vez. No se puede entregar este hasta que el otro termine o se marque como no viable.' }) : null,
1139|   );
1140|   const open = () => {
1141|     // Always opened again: the client may have corrected the form while it was «en revisión».
1142|     todoForms.delete(s.id);
1143|     todoOpen = s.id;
1144|     todoNotice = '';
1145|     todoProblem = '';
1146|     void renderMain();
1147|   };
1148|   row.onclick = row.onkeydown = (e: Event) => {
1149|     if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
1150|     e.preventDefault();
1151|     open();
1152|   };
1153|   return row;
1154| }
1155| 
1156| /** One purchase: its form (read only), the plan editor while Marcos prepares it, and the two steps out. */
1157| function servicePane(s: TodoService): HTMLElement {
1158|   const back = el('button', { class: 'ghost', textContent: '← Planes por hacer' });
1159|   back.onclick = () => {
1160|     todoOpen = null;
1161|     todoNotice = '';
1162|     todoProblem = '';
1163|     void renderMain();
1164|   };
1165|   const header = el('header', {}, el('h2', { textContent: `${productLabel(s.product, s.weeks)} · ${s.name ?? shortId(s.client)}` }), el('span', { class: 'muted', textContent: `${s.test ? 'Prueba (compra de prueba, no es un cliente real) · ' : ''}${SERVICE_STATE_NAMES[s.state] ?? s.state}` }), back);
1166|   const body = el('div', { class: 'log' }, el('p', { class: 'muted', role: 'status', textContent: todoNotice }), coachPicker(s), formCard(s));
1167|   const buttons: HTMLElement[] = [];
1168|   if (s.state === 'in_review') {
1169|     const due = dueLine(s);
1170|     if (due) body.append(due);
1171|     body.append(planEditor(s), el('p', { class: 'muted', id: 'draft-note', role: 'status', textContent: draftNote }));
1172|     body.append(pdfLanguagePicker(s));
1173|     const currentPlan = (): PlanContent | null => {
1174|       try {
1175|         return draftToPlan(todoDrafts.get(s.id) ?? emptyDraft(s.weeks), LIBRARY);
1176|       } catch (e) {
1177|         todoProblem = planProblem(e);
1178|         void renderMain();
1179|         return null;
1180|       }
1181|     };
1182|     // «Ver PDF» (audit point 53): the same PDF the client will get, to check it before delivering.
1183|     const preview = el('button', { class: 'ghost', textContent: 'Ver PDF' });
1184|     preview.onclick = async () => {
1185|       const plan = currentPlan();
1186|       if (!plan) return;
1187|       preview.disabled = true;
1188|       await todoAction('services:previewPdf', s.id, plan, pdfLocaleKnown(s));
1189|       preview.disabled = false;
1190|       if (todoProblem) void renderMain();
1191|     };
1192|     // One action (audit point 51): upload the plan for this purchase and deliver it; the client gets one notice.
1193|     // Its PDF (point 53) is made on this PC and goes with it; «Mi plan» offers «Descargar PDF».
1194|     const deliver = el('button', { textContent: 'Entregar plan' });
1195|     deliver.onclick = async () => {
1196|       const plan = currentPlan();
1197|       if (!plan) return;
1198|       if (!confirm('¿Entregar el plan? Se envía cifrado al cliente con su PDF, recibe un solo aviso sin contenido y puede empezar el día 1 desde «Mi plan». Después ya no se edita desde aquí.')) return;
1199|       deliver.disabled = true;
1200|       await saveDraftNow(s.id);
1201|       let r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { locale: pdfLocaleKnown(s) });
1202|       // The PDF could not be made on this PC (nothing was sent): Marcos may deliver the plan without it.
1203|       if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar el plan sin PDF?`)) {
1204|         r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { withPdf: false });
1205|       }
1206|       if (r) {
1207|         todoDrafts.delete(s.id);
1208|         todoOpen = null;
1209|         const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
1210|         todoNotice = r.notified ? `Plan entregado${pdf}. El cliente recibió el aviso.` : `Plan entregado${pdf}. No se pudo avisar a su teléfono; lo verá al abrir la app.`;
1211|       }
1212|       void renderMain();
1213|     };
1214|     const notViable = el('button', { class: 'ghost', textContent: 'No viable' });
1215|     notViable.onclick = async () => {
1216|       if (!confirm('¿Marcar como no viable? El reembolso lo hace la tienda, no este programa. Conviene escribirle antes al cliente por el chat para explicarle el motivo. ¿Continuar?')) return;
1217|       if (await todoAction('services:status', s.id, 'not_viable')) {
1218|         todoOpen = null;
1219|         todoNotice = 'Marcado como no viable.';
1220|       }
1221|       void renderMain();
1222|     };
1223|     buttons.push(deliver, preview, notViable);
1224|   } else if (s.state === 'form_pending') {
1225|     body.append(el('p', { class: 'muted', textContent: 'Todavía no ha enviado el formulario. Cuando lo envíe, aparecerá en «Por preparar».' }));
1226|   } else if (s.state === 'delivered' || s.state === 'active' || s.state === 'paused') {
1227|     versionSection(s, body, buttons);
1228|   } else {
1229|     body.append(el('p', { class: 'muted', textContent: 'Este plan ya no se prepara desde aquí. Para cambios, escríbele por el chat.' }));
1230|   }
1231|   return el('section', { class: 'chat plans-pane' }, header, body, el('div', { class: 'compose' }, el('div', { class: 'row' }, ...buttons, todoError())));
1232| }
1233| 
1234| /** «Lo atiende» (audit point 65): Marcos or Génesis. Changes the name the client reads, not who can read the plan. */
1235| function coachPicker(s: TodoService): HTMLElement {
1236|   const pick = el('select', { 'aria-label': 'Coach que lo atiende' } as Partial<HTMLSelectElement>);
1237|   for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: COACHES[id].name }));
1238|   pick.value = coachIdOf(s.coach);
1239|   pick.onchange = async () => {
1240|     const r = await todoAction<{ coach: CoachId }>('services:setCoach', s.id, pick.value);
1241|     if (r) {
1242|       s.coach = r.coach;
1243|       todoNotice = `Ahora lo atiende ${COACHES[r.coach].name}. El cliente lo verá en la app.`;
1244|     }
1245|     void renderMain();
1246|   };
1247|   return el('label', { class: 'muted' }, 'Lo atiende ', pick);
1248| }
1249| 
1250| /** The language the client filled the form in, once it was opened in this window (null: unknown). */
1251| function formLocaleOf(s: TodoService): 'es' | 'en' | null {
1252|   const f = todoForms.get(s.id);
1253|   return f && typeof f === 'object' ? f.locale ?? null : null;
1254| }
1255| 
1256| /** Marcos's pick; else the phone's language (push registration); else the form's language; null: the main process finds out. */
1257| const pdfLocaleKnown = (s: TodoService): 'es' | 'en' | null => pdfLocales.get(s.id) ?? s.locale ?? formLocaleOf(s);
1258| const pdfLocaleFor = (s: TodoService): 'es' | 'en' => pdfLocaleKnown(s) ?? 'es';
1259| 
1260| /** The PDF's language: the client's phone language when the server knows it, which Marcos can change. */
1261| function pdfLanguagePicker(s: TodoService): HTMLElement {
1262|   const pick = el('select', { 'aria-label': 'Idioma del PDF' } as Partial<HTMLSelectElement>);
1263|   pick.append(el('option', { value: 'es', textContent: 'Español' }), el('option', { value: 'en', textContent: 'English' }));
1264|   pick.value = pdfLocaleFor(s);
1265|   pick.onchange = () => {
1266|     if (pick.value === 'es' || pick.value === 'en') pdfLocales.set(s.id, pick.value);
1267|   };
1268|   const lang = (l: 'es' | 'en') => (l === 'en' ? 'inglés' : 'español');
1269|   const form = formLocaleOf(s);
1270|   const known = s.locale ? `su teléfono está en ${lang(s.locale)}` : form ? `llenó el formulario en ${lang(form)}` : 'no sabemos su idioma';
1271|   return el('label', { class: 'muted' }, 'Idioma del PDF ', pick, ` (${known})`);
1272| }
1273| 
1274| /** The version the client has now, by purchase: read when the pane opens (point 48). */
1275| const todoVersions = new Map<string, number | 'pending' | 'failed'>();
1276| 
1277| /**
1278|  * Point 48, a plan already delivered, active or paused: «Nueva versión» copies the plan as the client has it into a
1279|  * draft of version N+1; Marcos edits it, writes «Qué cambió» and presses «Entregar versión N». The earlier versions
1280|  * stay on the server as they were; the client gets one notice without content.
1281|  */
1282| function versionSection(s: TodoService, body: HTMLElement, buttons: HTMLElement[]): void {
1283|   const draft = todoDrafts.get(s.id);
1284|   const known = todoVersions.get(s.id);
1285|   if (known === undefined) {
1286|     todoVersions.set(s.id, 'pending');
1287|     void call<{ version: number }>('services:currentPlan', s.id).then((r) => {
1288|       todoVersions.set(s.id, r ? r.version : 'failed');
1289|       void renderMain();
1290|     });
1291|   }
1292|   const now = typeof known === 'number' ? `Versión entregada: ${known}.` : known === 'failed' ? 'No se pudo abrir el plan entregado.' : 'Abriendo el plan entregado…';
1293|   body.append(el('p', { class: 'muted', textContent: now }));
1294|   if (!draft || draft.version === undefined) {
1295|     body.append(el('p', { class: 'muted', textContent: 'Para ajustar el plan (cada 28 días, o un cambio menor), crea una versión nueva: el cliente verá la última con tu nota «Qué cambió» y podrá consultar las anteriores.' }));
1296|     const fresh = el('button', { textContent: 'Nueva versión' });
1297|     fresh.onclick = async () => {
1298|       fresh.disabled = true;
1299|       const r = await todoAction<{ version: number; plan: PlanContent }>('services:currentPlan', s.id);
1300|       if (r) {
1301|         todoVersions.set(s.id, r.version);
1302|         todoDrafts.set(s.id, planToDraft(r.plan, r.version + 1));
1303|         await saveDraftNow(s.id);
1304|       }
1305|       void renderMain();
1306|     };
1307|     buttons.push(fresh);
1308|     return;
1309|   }
1310|   body.append(planEditor(s), changesEditor(s, draft), el('p', { class: 'muted', id: 'draft-note', role: 'status', textContent: draftNote }));
1311|   const deliver = el('button', { textContent: `Entregar versión ${draft.version}` });
1312|   deliver.onclick = async () => {
1313|     let plan: PlanContent;
1314|     try {
1315|       plan = versionDraftToPlan(draft, LIBRARY);
1316|     } catch (e) {
1317|       todoProblem = planProblem(e);
1318|       return void renderMain();
1319|     }
1320|     if (!confirm(`¿Entregar la versión ${draft.version}? Se envía cifrada al cliente con tu nota «Qué cambió» y su PDF. Recibe un solo aviso sin contenido y conserva las versiones anteriores para consultarlas.`)) return;
1321|     deliver.disabled = true;
1322|     await saveDraftNow(s.id);
1323|     let r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { locale: pdfLocaleKnown(s) });
1324|     // Its PDF (point 53) could not be made on this PC (nothing was sent): Marcos may deliver the version without it.
1325|     if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar la versión sin PDF?`)) {
1326|       r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { withPdf: false });
1327|     }
1328|     if (r) {
1329|       todoDrafts.delete(s.id);
1330|       todoVersions.set(s.id, r.version);
1331|       todoOpen = null;
1332|       const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
1333|       todoNotice = r.notified ? `Versión ${r.version} entregada${pdf}. El cliente recibió el aviso.` : `Versión ${r.version} entregada${pdf}. No se pudo avisar a su teléfono; la verá al abrir «Mi plan».`;
1334|     }
1335|     void renderMain();
1336|   };
1337|   const discard = el('button', { class: 'ghost', textContent: 'Descartar borrador' });
1338|   discard.onclick = async () => {
1339|     if (!confirm('¿Descartar este borrador? El plan entregado no cambia.')) return;
1340|     todoDrafts.delete(s.id);
1341|     await window.central.invoke('drafts:save', s.id, null);
1342|     void renderMain();
1343|   };
1344|   buttons.push(deliver, discard);
1345| }
1346| 
1347| /** «Qué cambió»: a short note the client sees above the new version (required to deliver it). */
1348| function changesEditor(s: TodoService, draft: PlanDraft): HTMLElement {
1349|   const area = el('textarea', { rows: 3, value: draft.changes ?? '', placeholder: 'Qué cambió, en una o dos frases: «Cambié la cena del martes y subí a 4 series la sentadilla.»', maxLength: CHANGES_MAX });
1350|   area.setAttribute('aria-label', 'Qué cambió');
1351|   area.oninput = () => {
1352|     draft.changes = area.value;
1353|     draftChanged(s.id);
1354|   };
1355|   return el('label', {}, `Qué cambió (versión ${draft.version}) `, area);
1356| }
1357| 
1358| /** The health form and questionnaire as the client answered them. Decrypted here, once; never sent back. */
1359| function formCard(s: TodoService): HTMLElement {
1360|   if (!s.hasIntake) return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Todavía no hay formulario.' }));
1361|   const cached = todoForms.get(s.id);
1362|   if (cached === undefined) {
1363|     todoForms.set(s.id, 'pending');
1364|     void call<TodoForm>('services:intake', s.id).then((r) => {
1365|       todoForms.set(s.id, r ?? 'failed');
1366|       void renderMain();
1367|     });
1368|   }
1369|   if (cached === undefined || cached === 'pending') return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Abriendo el formulario…' }));
1370|   if (cached === 'failed') return el('div', { class: 'msg wide' }, el('p', { class: 'error', textContent: 'No se pudo abrir el formulario de este cliente.' }));
1371|   const table = el('dl', { class: 'checkin' });
1372|   for (const it of cached.form.items) table.append(el('dt', { textContent: it.pregunta }), el('dd', { textContent: answerText(it.respuesta) }));
1373|   return el('div', { class: 'msg wide todo-form' },
1374|     el('strong', { textContent: '📝 Formulario y cuestionario' }),
1375|     el('small', { class: 'muted', textContent: `Aceptó el aviso de salud el ${when(cached.form.confirmedAt)} · enviado ${when(cached.updatedAt)}` }),
1376|     table,
1377|   );
1378| }
1379| 
1380| /** The plan as plain text: title, weeks, notes, and each day with its meals and its routine. */
1381| function planEditor(s: TodoService): HTMLElement {
1382|   let d = todoDrafts.get(s.id);
1383|   if (!d) {
1384|     d = emptyDraft(s.weeks);
1385|     todoDrafts.set(s.id, d);
1386|   }
1387|   const draft = d;
1388|   const changed = () => draftChanged(s.id);
1389|   const title = el('input', { value: draft.title, placeholder: 'Título, por ejemplo «Plan de 4 semanas»', maxLength: 80 });
1390|   title.oninput = () => {
1391|     draft.title = title.value;
1392|     changed();
1393|   };
1394|   const weeks = el('input', { type: 'number', value: draft.weeks, min: '1', max: '16' } as Partial<HTMLInputElement>);
1395|   weeks.setAttribute('aria-label', 'Semanas');
1396|   weeks.oninput = () => {
1397|     draft.weeks = weeks.value;
1398|     changed();
1399|   };
1400|   const notes = el('textarea', { rows: 2, value: draft.notes, placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
1401|   notes.oninput = () => {
1402|     draft.notes = notes.value;
1403|     changed();
1404|   };
1405|   // Point 50: start from one of the example plans (ES or EN) of the purchase's length. It replaces what the editor has, after asking.
1406|   const picker = el('select', {}) as HTMLSelectElement;
1407|   picker.setAttribute('aria-label', 'Plantilla');
1408|   picker.append(el('option', { value: '', textContent: 'Elige una plantilla…' }));
1409|   for (const id of templatesForWeeks(s.weeks)) {
1410|     picker.append(el('option', { value: `${id}|es`, textContent: `${PLAN_TEMPLATE_LABELS[id]} · español` }));
1411|     picker.append(el('option', { value: `${id}|en`, textContent: `${PLAN_TEMPLATE_LABELS[id]} · inglés` }));
1412|   }
1413|   const useTemplate = el('button', { class: 'ghost', textContent: 'Usar plantilla' });
1414|   useTemplate.onclick = () => {
1415|     const [id, locale] = picker.value.split('|');
1416|     if (!isPlanTemplateId(id) || (locale !== 'es' && locale !== 'en')) return;
1417|     if (draftHasContent(draft) && !confirm('¿Reemplazar lo que tiene este plan por la plantilla? Lo escrito se pierde.')) return;
1418|     const next = templateToDraft(planTemplate(id, locale));
1419|     Object.assign(draft, next);
1420|     changed();
1421|     void renderMain();
1422|   };
1423|   // QA encargo 45: the editor and its days are not scroll boxes of their own (`.log`) inside the pane's body (a `.log`):
1424|   // nested, they shrank to 40 px. They take their full height and the pane's body is the one place that scrolls.
1425|   const days = el('div', { class: 'plan-days' });
1426|   draft.days.forEach((day, i) => days.append(dayEditor(draft, day, i, changed)));
1427|   const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
1428|   addDay.onclick = () => {
1429|     draft.days.push(emptyDay(draft.days.length + 1));
1430|     changed();
1431|     void renderMain();
1432|   };
1433|   return el('div', { class: 'plan-editor' },
1434|     el('h2', { textContent: 'Plan' }),
1435|     el('div', { class: 'row' }, picker, useTemplate),
1436|     el('p', { class: 'muted', textContent: 'Las plantillas son ejemplos para adultos: adáptalas a tu cliente (porciones, ejercicios y semanas) antes de entregar.' }),
1437|     el('label', {}, 'Título ', title),
1438|     el('label', {}, 'Semanas ', weeks),
1439|     el('label', {}, 'Notas ', notes),
1440|     days,
1441|     el('div', { class: 'row' }, addDay),
1442|   );
1443| }
1444| 
1445| function dayEditor(draft: PlanDraft, day: DayDraft, i: number, changed: () => void): HTMLElement {
1446|   const label = el('input', { value: day.label, maxLength: 120 });
1447|   label.setAttribute('aria-label', `Nombre del día ${i + 1}`);
1448|   label.oninput = () => {
1449|     day.label = label.value;
1450|     changed();
1451|   };
1452|   const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
1453|   remove.onclick = () => {
1454|     draft.days.splice(i, 1);
1455|     changed();
1456|     void renderMain();
1457|   };
1458|   const box = el('div', { class: 'msg wide' }, el('div', { class: 'row' }, label, remove));
1459|   for (const meal of PLAN_MEALS) {
1460|     const area = el('textarea', { rows: 2, value: day.meals[meal], placeholder: 'Una línea por alimento: Mangú — 1 taza', maxLength: 3000 });
1461|     area.setAttribute('aria-label', `${meal} del día ${i + 1}`);
1462|     area.oninput = () => {
1463|       day.meals[meal] = area.value;
1464|       changed();
1465|     };
1466|     box.append(el('strong', { textContent: meal }), area);
1467|   }
1468|   const routine = el('textarea', { rows: 4, value: day.exercises, placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s', maxLength: 3000 });
1469|   routine.setAttribute('aria-label', `Rutina del día ${i + 1}`);
1470|   routine.oninput = () => {
1471|     day.exercises = routine.value;
1472|     changed();
1473|   };
1474|   box.append(el('strong', { textContent: 'Rutina' }), routine);
1475|   const note = el('textarea', { rows: 2, value: day.note ?? '', placeholder: 'Nota del día (opcional): totales aproximados, indicaciones…', maxLength: 1000 });
1476|   note.setAttribute('aria-label', `Nota del día ${i + 1}`);
1477|   note.oninput = () => {
1478|     day.note = note.value;
1479|     changed();
1480|   };
1481|   box.append(el('strong', { textContent: 'Nota del día' }), note);
1482|   return box;
1483| }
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

### FILE: coach-app/src/todoPlans.ts (commit 47f19869)
```ts
  1| /*
  2|  * «Planes por hacer» (docs/FASE_C_PLAN_PERSONALIZADO.md, Central): the pure helpers behind the window and the main
  3|  * process. The window keeps a draft as plain text (what Marcos typed); draftToPlan turns it into a PlanContent v:2,
  4|  * checked by parsePlanContent, and planProblem says in Spanish what is wrong. Nothing here touches the network.
  5|  */
  6| import { parseExerciseLine, parseFoodLines, parsePlanContent, PLAN_LIMITS, type DietItem, type DietMeal, type PlanContent, type RoutineExercise } from '../../src/lib/planContent';
  7| import { entryByAppId, serviceLabel } from '../../src/lib/serviceCatalog';
  8| import { deliveryCountdown, type DeliveryLevel } from '../../src/lib/planDelivery';
  9| 
 10| export const MEAL_NAMES = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'] as const;
 11| export type MealName = (typeof MEAL_NAMES)[number];
 12| 
 13| /** `note`: the day's note (a template's daily totals, point 50); optional, so drafts saved before it still load. */
 14| export type DayDraft = { label: string; meals: Record<MealName, string>; exercises: string; note?: string };
 15| /**
 16|  * `version` and `changes` only in the draft of a new version of a delivered plan (point 48): the version it will be
 17|  * (fixed when «Nueva versión» is pressed, so a retry never makes two) and the note «Qué cambió».
 18|  */
 19| export type PlanDraft = { title: string; notes: string; weeks: string; days: DayDraft[]; version?: number; changes?: string };
 20| 
 21| export type LibraryExercise = { id: string; name: string };
 22| 
 23| export const SERVICE_STATE_NAMES: Record<string, string> = {
 24|   form_pending: 'Esperando el formulario',
 25|   in_review: 'Por preparar',
 26|   delivered: 'Entregado',
 27|   active: 'Activo',
 28|   paused: 'En pausa',
 29|   not_viable: 'No viable',
 30| };
 31| 
 32| /** The sections of the list, in order. A state not listed here (deleted, unknown) is not shown. */
 33| export const TODO_GROUPS = [
 34|   { title: 'Por preparar', states: ['in_review'] },
 35|   { title: 'Esperando formulario', states: ['form_pending'] },
 36|   { title: 'Entregados', states: ['delivered', 'active', 'paused'] },
 37|   { title: 'No viables', states: ['not_viable'] },
 38| ] as const;
 39| 
 40| export function groupServices<T extends { state: string }>(list: readonly T[]): { title: string; items: T[] }[] {
 41|   return TODO_GROUPS.map((g) => ({ title: g.title, items: list.filter((s) => (g.states as readonly string[]).includes(s.state)) }));
 42| }
 43| 
 44| /**
 45|  * The plan type and its length, from the one catalogue (src/lib/serviceCatalog.ts): «Plan Glúteos · 2 meses (8 semanas)»,
 46|  * «Solo dieta · 1 mes (4 semanas)», «Reto Secado · 28 días». A product the catalogue does not know falls back to the weeks.
 47|  */
 48| export function productLabel(product: string, weeks: number | null): string {
 49|   if (entryByAppId(product)) return serviceLabel(product);
 50|   const glutes = product.startsWith('gluteos_') ? 'Glúteos · ' : '';
 51|   if (weeks && weeks > 0) return glutes + (weeks === 1 ? '1 semana' : `${weeks} semanas`);
 52|   const m = /^(plan|gluteos)_(\d+)$/.exec(product);
 53|   return m ? `${glutes}${m[2]} semanas` : 'Plan personalizado';
 54| }
 55| 
 56| export function emptyDay(n: number): DayDraft {
 57|   return { label: `Día ${n}`, meals: { Desayuno: '', Almuerzo: '', Merienda: '', Cena: '' }, exercises: '' };
 58| }
 59| 
 60| export function emptyDraft(weeks: number | null): PlanDraft {
 61|   return { title: '', notes: '', weeks: weeks && weeks > 0 ? String(weeks) : '', days: [emptyDay(1)] };
 62| }
 63| 
 64| /** Accents, case and extra spaces do not matter when matching an exercise name to the library. */
 65| const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
 66| 
 67| /**
 68|  * The draft as a plan v:2. A line of exercise whose name is in the library gets its id (so «Anotar series» opens it).
 69|  * Empty meals are left out. Throws `bad_plan:<field>` (parsePlanContent) when something is missing or too long.
 70|  */
 71| export function draftToPlan(draft: PlanDraft, library: readonly LibraryExercise[]): PlanContent {
 72|   const byName = new Map(library.map((e) => [fold(e.name), e.id]));
 73|   const days = draft.days.map((d) => {
 74|     const meals: DietMeal[] = MEAL_NAMES.filter((m) => d.meals[m].trim()).map((m) => ({ name: m, items: parseFoodLines(d.meals[m]) }));
 75|     const exercises: RoutineExercise[] = d.exercises
 76|       .split(/\r?\n/)
 77|       .map((line) => parseExerciseLine(line))
 78|       .filter((x): x is RoutineExercise => x !== null)
 79|       .map((ex) => {
 80|         const id = byName.get(fold(ex.name));
 81|         return id ? { ...ex, exercise: id } : ex;
 82|       });
 83|     const note = (d.note ?? '').trim();
 84|     return { label: d.label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}), ...(note ? { note } : {}) };
 85|   });
 86|   const weeks = draft.weeks.trim() === '' ? undefined : Number(draft.weeks);
 87|   const notes = draft.notes.trim();
 88|   return parsePlanContent({ v: 2, kind: 'full', title: draft.title, ...(notes ? { notes } : {}), ...(weeks !== undefined ? { weeks } : {}), days });
 89| }
 90| 
 91| /* ---------- new versions of a delivered plan (point 48) ---------- */
 92| 
 93| /** The longest change note: the same limit as the app (PLAN_LIMITS.changes). */
 94| export const CHANGES_MAX = PLAN_LIMITS.changes;
 95| 
 96| const foodLine = (it: DietItem) => (it.amount ? `${it.food} — ${it.amount}` : it.food);
 97| const exerciseLine = (e: RoutineExercise) =>
 98|   e.sets === '-' && e.reps === '-' ? e.name : `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`;
 99| 
100| /**
101|  * The plan as delivered, back into the editor's plain text, as the draft of version `version`. For a plan made in the
102|  * editor, draftToPlan(planToDraft(p)) gives p again. A meal with a name the editor does not have goes under «Cena»
103|  * with its name in front, so nothing Marcos wrote is lost.
104|  */
105| // The draft never carries the delivered plan's PDF reference: each version gets its own PDF when it is delivered (point 53).
106| export function planToDraft(plan: PlanContent, version: number): PlanDraft {
107|   const days: DayDraft[] = plan.days.slice(0, DRAFT_LIMITS.days).map((d, i) => {
108|     const day = emptyDay(i + 1);
109|     day.label = d.label;
110|     for (const meal of d.meals ?? []) {
111|       const known = (MEAL_NAMES as readonly string[]).includes(meal.name) ? (meal.name as MealName) : null;
112|       const lines = meal.items.map((it) => (known ? foodLine(it) : `${meal.name}: ${foodLine(it)}`));
113|       const slot: MealName = known ?? 'Cena';
114|       day.meals[slot] = [day.meals[slot], ...lines].filter(Boolean).join('\n').slice(0, DRAFT_LIMITS.text);
115|     }
116|     day.exercises = (d.exercises ?? []).map(exerciseLine).join('\n').slice(0, DRAFT_LIMITS.text);
117|     if (d.note) day.note = d.note.slice(0, DRAFT_LIMITS.text);
118|     return day;
119|   });
120|   return {
121|     title: plan.title.slice(0, DRAFT_LIMITS.title),
122|     notes: (plan.notes ?? '').slice(0, DRAFT_LIMITS.text),
123|     weeks: plan.v === 2 && plan.weeks ? String(plan.weeks) : '',
124|     days: days.length ? days : [emptyDay(1)],
125|     version,
126|     changes: '',
127|   };
128| }
129| 
130| /* ---------- templates (point 50) ---------- */
131| 
132| /** The meal names of an English template, in the editor's slots. */
133| const MEAL_SLOT: Readonly<Record<string, MealName>> = { Breakfast: 'Desayuno', Lunch: 'Almuerzo', Snack: 'Merienda', Dinner: 'Cena' };
134| 
135| /**
136|  * A template (src/lib/planTemplates.ts) as a new draft for one purchase: the editor's text, with the day notes (the daily
137|  * totals) kept. English meal names go to their slots; an exercise's own note («Repite por cada lado») has no line of its own
138|  * in the editor, so it is added to the day's note. draftToPlan gives back the same days, foods, amounts and exercises.
139|  */
140| export function templateToDraft(plan: PlanContent): PlanDraft {
141|   const days = plan.days.map((d) => {
142|     const exNotes = (d.exercises ?? []).filter((e) => e.note).map((e) => `${e.name}: ${e.note}`);
143|     const note = [d.note, ...exNotes].filter(Boolean).join('\n');
144|     return {
145|       ...d,
146|       ...(d.meals ? { meals: d.meals.map((m) => ({ ...m, name: MEAL_SLOT[m.name] ?? m.name })) } : {}),
147|       ...(note ? { note } : {}),
148|     };
149|   });
150|   const { version: _version, changes: _changes, ...draft } = planToDraft({ ...plan, days } as PlanContent, 0);
151|   return draft;
152| }
153| 
154| /** The draft of a new version as the plan to deliver: the plan of draftToPlan with its version and change note. */
155| export function versionDraftToPlan(draft: PlanDraft, library: readonly LibraryExercise[]): PlanContent {
156|   const version = draft.version;
157|   if (!Number.isInteger(version) || (version as number) < 2 || (version as number) > PLAN_LIMITS.versions) throw new Error('bad_plan:planVersion');
158|   const changes = (draft.changes ?? '').trim();
159|   if (!changes) throw new Error('bad_plan:changes_missing');
160|   const plan = draftToPlan(draft, library);
161|   return parsePlanContent({ ...plan, version, changes });
162| }
163| 
164| /** What is wrong with a plan, in Spanish for Marcos. Anything not recognized gets a general line. */
165| export function planProblem(e: unknown): string {
166|   const why = e instanceof Error ? e.message : '';
167|   if (!why.startsWith('bad_plan:')) return 'No se pudo preparar el plan. Revisa los textos.';
168|   const field = why.slice('bad_plan:'.length);
169|   if (field === 'title') return 'Ponle un título al plan.';
170|   if (field === 'weeks') return 'Las semanas deben ser un número entero entre 1 y 16, o déjalo vacío.';
171|   if (field === 'notes') return 'Las notas son demasiado largas (máximo 3000 caracteres).';
172|   if (field === 'days') return 'Añade al menos un día con comidas o ejercicios.';
173|   if (field === 'changes_missing') return 'Escribe en «Qué cambió» una nota corta para el cliente.';
174|   if (field === 'changes') return `La nota «Qué cambió» es demasiado larga (máximo ${PLAN_LIMITS.changes} caracteres).`;
175|   if (field === 'planVersion') return 'El número de versión no es válido. Descarta el borrador y pulsa «Nueva versión» otra vez.';
176|   const day = /^day(\d+)/.exec(field);
177|   const n = day ? Number(day[1]) + 1 : 0;
178|   if (field.endsWith('.empty')) return `Al día ${n} no le pusiste comidas ni ejercicios.`;
179|   if (field.endsWith('.label')) return `Ponle nombre al día ${n}.`;
180|   if (day) return `Revisa el día ${n}: hay una línea vacía o demasiado larga.`;
181|   return 'Revisa el plan: hay algún texto vacío o demasiado largo.';
182| }
183| 
184| /* ---------- drafts kept on this PC (audit point 49) ---------- */
185| 
186| /** What drafts.bin may hold: at most this many plans, days per plan and characters per field (as the editor allows). */
187| export const DRAFT_LIMITS = { plans: 200, days: 31, text: 3000, title: 80, label: 120, weeks: 4 } as const;
188| 
189| const SERVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
190| const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
191| 
192| /** One draft as stored or sent by the window, cut to the editor's limits; null if it is not a draft at all. */
193| export function cleanDraft(raw: unknown): PlanDraft | null {
194|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
195|   const d = raw as Record<string, unknown>;
196|   if (!Array.isArray(d.days)) return null;
197|   const days: DayDraft[] = d.days.slice(0, DRAFT_LIMITS.days).map((x, i) => {
198|     const day = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
199|     const meals = (day.meals && typeof day.meals === 'object' ? day.meals : {}) as Record<string, unknown>;
200|     return {
201|       label: text(day.label, DRAFT_LIMITS.label) || `Día ${i + 1}`,
202|       meals: Object.fromEntries(MEAL_NAMES.map((m) => [m, text(meals[m], DRAFT_LIMITS.text)])) as Record<MealName, string>,
203|       exercises: text(day.exercises, DRAFT_LIMITS.text),
204|       ...(typeof day.note === 'string' && day.note ? { note: text(day.note, DRAFT_LIMITS.text) } : {}),
205|     };
206|   });
207|   const out: PlanDraft = { title: text(d.title, DRAFT_LIMITS.title), notes: text(d.notes, DRAFT_LIMITS.text), weeks: text(d.weeks, DRAFT_LIMITS.weeks), days: days.length ? days : [emptyDay(1)] };
208|   // The draft of a new version (point 48) keeps its number and its note.
209|   if (Number.isInteger(d.version) && (d.version as number) >= 2 && (d.version as number) <= PLAN_LIMITS.versions) {
210|     out.version = d.version as number;
211|     out.changes = text(d.changes, PLAN_LIMITS.changes);
212|   }
213|   return out;
214| }
215| 
216| /** The drafts of drafts.bin, by purchase id: anything malformed is left out, never thrown. */
217| export function cleanDrafts(raw: unknown): Record<string, PlanDraft> {
218|   const out: Record<string, PlanDraft> = {};
219|   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
220|   for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
221|     if (Object.keys(out).length >= DRAFT_LIMITS.plans) break;
222|     const draft = SERVICE_ID.test(id) ? cleanDraft(value) : null;
223|     if (draft) out[id] = draft;
224|   }
225|   return out;
226| }
227| 
228| /** Whether a draft has anything typed in it (an untouched empty draft is not worth keeping). */
229| export function draftHasContent(d: PlanDraft): boolean {
230|   // The draft of a new version is a copy of the plan as delivered: worth keeping as it is.
231|   if (d.version !== undefined) return true;
232|   return [d.title, d.notes, d.weeks, ...d.days.flatMap((x) => [...MEAL_NAMES.map((m) => x.meals[m]), x.exercises, x.note ?? ''])].some((v) => v.trim() !== '');
233| }
234| 
235| /* ---------- delivery countdown: 2 business days from the form (audit points 55/56) ---------- */
236| 
237| /**
238|  * `className` is the one class list the window puts on the line, in the list of «Planes por hacer» and inside the
239|  * plan alike. Its colour rules (style.css) use two classes so the list row's `.msg small { color: muted }` cannot
240|  * override them (QA encargo 42: the list showed the countdown without colour).
241|  */
242| export type TodoCountdown = { text: string; level: DeliveryLevel; deadlineMs: number; className: string };
243| 
244| const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
245| 
246| /**
247|  * When a plan's 2 business days started: `dueFrom` from the server (the form's arrival, or the payment of a renewal that
248|  * reuses the earlier form), else the form's arrival (an older server); null while there is no form to work from.
249|  */
250| export function dueStart(s: { intakeAt?: number | null; dueFrom?: number | null }): number | null {
251|   if (typeof s.dueFrom === 'number') return s.dueFrom;
252|   return typeof s.intakeAt === 'number' ? s.intakeAt : null;
253| }
254| 
255| /** «Entregar a más tardar el mar 15/12 · faltan 30 h» for a plan in «Por preparar» (a renewal too); null without a form. */
256| export function todoCountdown(s: { state: string; intakeAt?: number | null; dueFrom?: number | null; test?: boolean }, now: number): TodoCountdown | null {
257|   const from = dueStart(s);
258|   // A test purchase is never due nor late: it is not a real job.
259|   if (s.test || s.state !== 'in_review' || from === null) return null;
260|   const c = deliveryCountdown(from, now);
261|   const [, m, d] = c.date.split('-');
262|   const day = DAY_NAMES[new Date(`${c.date}T12:00:00Z`).getUTCDay()];
263|   const left = c.level === 'late' ? `atrasado ${-c.hoursLeft} h` : c.hoursLeft < 1 ? 'vence en menos de 1 h' : `faltan ${c.hoursLeft} h`;
264|   return { text: `Entregar a más tardar el ${day} ${d}/${m} (18:00) · ${left}`, level: c.level, deadlineMs: c.deadlineMs, className: `due due-${c.level}` };
265| }
266| 
267| /** «Por preparar» with the most urgent first (oldest deadline); the other groups keep the server's order. */
268| export function byUrgency<T extends { state: string; intakeAt?: number | null; dueFrom?: number | null; createdAt: number }>(list: readonly T[]): T[] {
269|   const due = (s: T) => dueStart(s) ?? s.createdAt;
270|   return [...list].sort((a, b) => due(a) - due(b));
271| }
272| 
273| /* ---------- the plan PDF's language (audit point 53) ---------- */
274| 
275| /**
276|  * The language the client filled the form in, from the exact question texts the form carries (src/lib/intakeForm.ts):
277|  * the language whose questionnaire matches more of them, or null when neither does (another questionnaire) or it is a tie.
278|  * Used when the server does not know the phone's language (no push registration).
279|  */
280| export function intakeLocale(items: readonly { pregunta: string }[], catalogs: Readonly<Record<'es' | 'en', readonly { pregunta: string }[]>>): 'es' | 'en' | null {
281|   const hits = (lang: 'es' | 'en') => {
282|     const known = new Set(catalogs[lang].map((q) => q.pregunta.trim()));
283|     return items.filter((it) => known.has(it.pregunta.trim())).length;
284|   };
285|   const es = hits('es');
286|   const en = hits('en');
287|   return es === en ? null : es > en ? 'es' : 'en';
288| }
289| 
290| /**
291|  * The purchases whose health form a service may use: itself, then the plans it renews (same client), from the services
292|  * list. A renewal reuses the earlier form (migration 0023); the chain is cut at a loop or another client's service.
293|  */
294| export function renewalChain(services: readonly { id: string; client: string; renewalOf?: string | null }[], serviceId: string): string[] {
295|   const byId = new Map(services.map((s) => [s.id, s]));
296|   const start = byId.get(serviceId);
297|   const out = [serviceId];
298|   let next = start?.renewalOf ?? null;
299|   while (next && !out.includes(next) && out.length < 24) {
300|     const prev = byId.get(next);
301|     if (!prev || prev.client !== start?.client) break;
302|     out.push(next);
303|     next = prev.renewalOf ?? null;
304|   }
305|   return out;
306| }
307| 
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

