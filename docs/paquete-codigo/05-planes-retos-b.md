# Come Feliz — paquete 05-planes-retos-b: Planes, retos, guía, formulario, mi plan y check-in

Candidato: `wt/cand15` (fe10a6bb). Parte 2 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/lib/planSync.ts
- src/lib/planSyncRunner.ts
- src/lib/planTemplates.ts
- src/lib/plans.ts
- src/lib/plansPreviewContent.ts
- src/lib/progressPhotos.ts
- src/lib/retoTipSource.ts
- src/lib/retoTipTaps.ts
- src/lib/retoTips.ts
- src/lib/serviceCatalog.ts

---

### FILE: src/lib/planSync.ts (commit 47f19869)
```ts
  1| import { ed25519 } from '@noble/curves/ed25519';
  2| 
  3| import { fromBase64Url } from './base64';
  4| import { isProductId, type ProductId } from './plans';
  5| import { isServiceState, type ServiceState } from './planService';
  6| import { maybeCoachId, type CoachId } from './coaches';
  7| 
  8| /*
  9|  * «Retos y planes», phase B, on the phone (docs/FASE_B.md): what the server sends, the check of its
 10|  * signature, the clock rule and whether a service may be used. Pure functions; the database side is in
 11|  * src/db/planRepo.ts and the network side in planSyncRunner.ts.
 12|  */
 13| 
 14| export type ServerMark = { target: string; done: boolean };
 15| 
 16| export type ServerService = {
 17|   id: string;
 18|   product: ProductId;
 19|   kind: 'guide' | 'plan';
 20|   state: ServiceState;
 21|   round: number;
 22|   template: string | null;
 23|   startDate: string | null;
 24|   endDate: string | null;
 25|   pausesUsed: number;
 26|   pausedAt: number | null;
 27|   epoch: number;
 28|   validUntil: number;
 29|   serverTime: number;
 30|   signature: string;
 31|   marks: ServerMark[];
 32|   /**
 33|    * Who attends a plan (audit point 65): a display label sent outside the signed text (server/src/routes/plans.ts), so
 34|    * it never decides access; an older server leaves it out.
 35|    */
 36|   coach?: CoachId;
 37|   /**
 38|    * Display only, outside the signed text too: when the plan's 2-business-day delivery countdown started (its own form's
 39|    * arrival, or the payment of a renewal that reuses the earlier form), null while a form is still needed; older servers
 40|    * leave it out.
 41|    */
 42|   dueFrom?: number | null;
 43|   /** Display only: this plan renews an earlier one of the same line (so a form asked again says why). */
 44|   renewal?: boolean;
 45| };
 46| 
 47| const DATE = /^\d{4}-\d{2}-\d{2}$/;
 48| const ID = /^[A-Za-z0-9_-]{8,64}$/;
 49| const TARGET = /^(?:meal:\d{1,3}:(?:breakfast|lunch|snack|dinner)|set:\d{1,3}:\d{1,2}:\d{1,2}|day:\d{1,3})$/;
 50| 
 51| const int = (v: unknown, min = 0): v is number => Number.isInteger(v) && (v as number) >= min;
 52| const dateOrNull = (v: unknown): v is string | null => v === null || (typeof v === 'string' && DATE.test(v));
 53| 
 54| /** A service as the server sent it, or null if any field is not what the app expects. */
 55| export function parseServerService(raw: unknown): ServerService | null {
 56|   if (!raw || typeof raw !== 'object') return null;
 57|   const s = raw as Record<string, unknown>;
 58|   if (typeof s.id !== 'string' || !ID.test(s.id) || !isProductId(s.product) || !isServiceState(s.state)) return null;
 59|   if (s.kind !== 'guide' && s.kind !== 'plan') return null;
 60|   if (!int(s.round, 1) || !int(s.pausesUsed) || !int(s.epoch) || !int(s.validUntil) || !int(s.serverTime)) return null;
 61|   if (!dateOrNull(s.startDate) || !dateOrNull(s.endDate)) return null;
 62|   if (s.template !== null && typeof s.template !== 'string') return null;
 63|   if (s.pausedAt !== null && !int(s.pausedAt)) return null;
 64|   if (typeof s.signature !== 'string' || !Array.isArray(s.marks)) return null;
 65|   const marks: ServerMark[] = [];
 66|   for (const m of s.marks) {
 67|     if (!m || typeof m !== 'object') return null;
 68|     const { target, done } = m as Record<string, unknown>;
 69|     if (typeof target !== 'string' || !TARGET.test(target) || typeof done !== 'boolean') return null;
 70|     marks.push({ target, done });
 71|   }
 72|   return {
 73|     id: s.id,
 74|     product: s.product,
 75|     kind: s.kind,
 76|     state: s.state,
 77|     round: s.round as number,
 78|     template: (s.template as string | null) ?? null,
 79|     startDate: s.startDate as string | null,
 80|     endDate: s.endDate as string | null,
 81|     pausesUsed: s.pausesUsed as number,
 82|     pausedAt: (s.pausedAt as number | null) ?? null,
 83|     epoch: s.epoch as number,
 84|     validUntil: s.validUntil as number,
 85|     serverTime: s.serverTime as number,
 86|     signature: s.signature,
 87|     marks,
 88|     ...(maybeCoachId(s.coach) ? { coach: maybeCoachId(s.coach)! } : {}),
 89|     ...(s.dueFrom === null || int(s.dueFrom, 1) ? { dueFrom: s.dueFrom as number | null } : {}),
 90|     ...(typeof s.renewal === 'boolean' ? { renewal: s.renewal } : {}),
 91|   };
 92| }
 93| 
 94| /** The exact text the server signs (server/src/lib/plans.ts, signedText). */
 95| export function serviceSignedText(appUserId: string, s: Pick<ServerService, 'id' | 'product' | 'state' | 'startDate' | 'endDate' | 'validUntil' | 'epoch' | 'serverTime'>): string {
 96|   return [
 97|     'come-feliz/plan-service/v1',
 98|     appUserId,
 99|     s.id,
100|     s.product,
101|     s.state,
102|     s.startDate ?? '',
103|     s.endDate ?? '',
104|     String(s.validUntil),
105|     String(s.epoch),
106|     String(s.serverTime),
107|   ].join('\n');
108| }
109| 
110| export { fromBase64Url };
111| 
112| /**
113|  * Whether the server signed this service for this account. A missing or wrong public key, signature or
114|  * account is «not signed»: such a service is never stored.
115|  */
116| export function verifyServiceSignature(appUserId: string, s: ServerService, publicKey: string): boolean {
117|   const key = fromBase64Url(publicKey);
118|   const signature = fromBase64Url(s.signature);
119|   if (!key || key.length !== 32 || !signature || signature.length !== 64) return false;
120|   try {
121|     return ed25519.verify(signature, new TextEncoder().encode(serviceSignedText(appUserId, s)), key);
122|   } catch {
123|     return false;
124|   }
125| }
126| 
127| /** The phone's clock does not rule: if it is behind the last time signed by the server, that one is used. */
128| export function effectiveNow(deviceNow: number, lastServerTime: number | null): number {
129|   return lastServerTime !== null && lastServerTime > deviceNow ? lastServerTime : deviceNow;
130| }
131| 
132| /** States in which the service can be shown and used (server: ACCESS_STATES). */
133| export const ACCESS_STATES: readonly ServiceState[] = ['assigned', 'delivered', 'active', 'paused'];
134| 
135| /** Whether the service may be used now: a state with access and within its signed «valid until». */
136| export function hasAccess(s: { state: ServiceState; validUntil: number | null }, now: number): boolean {
137|   return ACCESS_STATES.includes(s.state) && s.validUntil !== null && now <= s.validUntil;
138| }
139| 
140| export type EventRejection = 'bad_event' | 'not_found' | 'stale_epoch' | 'not_markable' | 'bad_day' | 'id_in_use';
141| 
142| /** At most this many events per request (server: MAX_EVENTS_PER_REQUEST). */
143| export const EVENTS_PER_REQUEST = 200;
144| 
145| export function chunks<T>(list: readonly T[], size = EVENTS_PER_REQUEST): T[][] {
146|   const out: T[][] = [];
147|   for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
148|   return out;
149| }
```

### FILE: src/lib/planSyncRunner.ts (commit 47f19869)
```ts
  1| import { FEATURES, PLANS_PUBLIC_KEY } from '../config';
  2| import { confirmEvents, dropEvents, pendingSyncEvents, saveServerService, saveServerServices } from '../db/planRepo';
  3| import { ApiError, plansEvents, plansSync, type PlanEventPayload, type PlansEventsResult, type PlansSyncResult } from './api';
  4| import { getLinkedAccount } from './accountState';
  5| import { kvDelete, kvSet } from '../db/repo';
  6| import { planDeliveryDate, planDueKey } from './planDelivery';
  7| import { chunks, parseServerService, verifyServiceSignature, type ServerService } from './planSync';
  8| import type { PlanEvent } from '../db/planRepo';
  9| 
 10| /*
 11|  * «Retos y planes», phase B: one sync with the server (docs/FASE_B.md, section «Sincronización»). First the
 12|  * queue of marks goes out (confirmed events leave it, refused ones are dropped), then the account's
 13|  * services come back, each checked against the server's signature before anything is stored. A service
 14|  * that fails the check stops the whole save: nothing local is removed because of an answer we cannot trust.
 15|  * One sync at a time.
 16|  */
 17| 
 18| export type PlanSyncStatus = 'off' | 'no_account' | 'ok' | 'offline' | 'error' | 'bad_signature';
 19| export type PlanSyncOutcome = { status: PlanSyncStatus; purchasesChecked?: boolean; at: number };
 20| 
 21| export type PlanSyncDeps = {
 22|   enabled: boolean;
 23|   publicKey: string;
 24|   now: () => number;
 25|   account: () => Promise<string | null>;
 26|   pending: (account: string) => Promise<PlanEvent[]>;
 27|   sendEvents: (events: PlanEventPayload[]) => Promise<PlansEventsResult>;
 28|   confirm: (ids: string[], at: number) => Promise<void>;
 29|   drop: (ids: readonly string[]) => Promise<void>;
 30|   fetchServices: () => Promise<PlansSyncResult>;
 31|   save: (account: string, services: readonly ServerService[], now: number) => Promise<void>;
 32|   /** Remembers each plan's display labels (who attends it, audit point 65; renewal; due date); a failure never fails the sync. */
 33|   saveCoaches?: (services: readonly ServerService[]) => Promise<void>;
 34| };
 35| 
 36| /** The kv key that holds who attends one plan (like planDueKey: one small value per purchase). */
 37| export function planCoachKey(serviceId: string): string {
 38|   return `planCoach:${serviceId}`;
 39| }
 40| 
 41| /** The kv key that says a plan renews an earlier one (display only: a form asked again says why). */
 42| export function planRenewalKey(serviceId: string): string {
 43|   return `planRenewal:${serviceId}`;
 44| }
 45| 
 46| /**
 47|  * The display labels of each plan, from the last sync: who attends it, whether it renews an earlier plan, and the date it
 48|  * arrives at the latest (2 business days from `dueFrom`: its form, or the payment of a renewal that reuses the earlier form).
 49|  */
 50| export async function saveServiceLabels(services: readonly ServerService[]): Promise<void> {
 51|   for (const s of services) {
 52|     if (s.coach) await kvSet(planCoachKey(s.id), s.coach);
 53|     if (s.renewal === true) await kvSet(planRenewalKey(s.id), true);
 54|     if (s.state === 'in_review' && typeof s.dueFrom === 'number') await kvSet(planDueKey(s.id), planDeliveryDate(s.dueFrom));
 55|     // A renewal asked for its form again has no date until the new form arrives (a date from the old form would be wrong).
 56|     if (s.state === 'form_pending' && s.dueFrom === null) await kvDelete(planDueKey(s.id));
 57|   }
 58| }
 59| 
 60| const defaults: PlanSyncDeps = {
 61|   enabled: FEATURES.plansStore,
 62|   publicKey: PLANS_PUBLIC_KEY,
 63|   now: Date.now,
 64|   account: async () => (await getLinkedAccount())?.appUserId ?? null,
 65|   pending: pendingSyncEvents,
 66|   sendEvents: plansEvents,
 67|   confirm: confirmEvents,
 68|   drop: dropEvents,
 69|   fetchServices: plansSync,
 70|   save: saveServerServices,
 71|   saveCoaches: saveServiceLabels,
 72| };
 73| 
 74| /** Each service checked: parsed and signed by the server for this account; null if any one is not. */
 75| export function verifiedServices(account: string, raw: readonly unknown[], publicKey: string): ServerService[] | null {
 76|   const out: ServerService[] = [];
 77|   for (const item of raw) {
 78|     const s = parseServerService(item);
 79|     if (!s || !verifyServiceSignature(account, s, publicKey)) return null;
 80|     out.push(s);
 81|   }
 82|   return out;
 83| }
 84| 
 85| export async function runPlanSync(deps: PlanSyncDeps): Promise<PlanSyncOutcome> {
 86|   const at = deps.now();
 87|   if (!deps.enabled || !deps.publicKey) return { status: 'off', at };
 88|   try {
 89|     const account = await deps.account();
 90|     if (!account) return { status: 'no_account', at };
 91|     for (const group of chunks(await deps.pending(account))) {
 92|       const res = await deps.sendEvents(group.map((e) => ({ id: e.id, serviceId: e.serviceId, target: e.target, done: e.done, epoch: e.epoch, at: e.createdAt })));
 93|       await deps.confirm(res.accepted, deps.now());
 94|       await deps.drop(res.rejected.map((r) => r.id));
 95|     }
 96|     const answer = await deps.fetchServices();
 97|     // An answer without a list cannot be trusted: storing «no services» would delete the bought ones from the phone.
 98|     if (!Array.isArray(answer.services)) return { status: 'error', at };
 99|     const services = verifiedServices(account, answer.services, deps.publicKey);
100|     if (!services) return { status: 'bad_signature', at };
101|     // The account may have changed while we waited: never store one account's services under another.
102|     if ((await deps.account()) !== account) return { status: 'no_account', at };
103|     await deps.save(account, services, deps.now());
104|     await deps.saveCoaches?.(services).catch(() => undefined);
105|     return { status: 'ok', purchasesChecked: answer.purchasesChecked === true, at };
106|   } catch (error) {
107|     return { status: error instanceof ApiError && (error.code === 'network' || error.status === 0) ? 'offline' : 'error', at };
108|   }
109| }
110| 
111| let running: Promise<PlanSyncOutcome> | null = null;
112| 
113| /** Syncs now, or joins the sync already running. Never throws. */
114| export function syncPlans(deps: PlanSyncDeps = defaults): Promise<PlanSyncOutcome> {
115|   if (!running) {
116|     running = runPlanSync(deps).finally(() => {
117|       running = null;
118|     });
119|   }
120|   return running;
121| }
122| 
123| /** Stores one service the server just answered with (activate, pause, resume), if its signature checks out. */
124| export async function storeServiceAnswer(raw: unknown, deps: Pick<PlanSyncDeps, 'account' | 'publicKey' | 'now'> = defaults): Promise<ServerService | null> {
125|   const account = await deps.account();
126|   if (!account) return null;
127|   const services = verifiedServices(account, [raw], deps.publicKey);
128|   if (!services) return null;
129|   await saveServerService(account, services[0], deps.now());
130|   return services[0];
131| }
```

### FILE: src/lib/planTemplates.ts (commit 948e12ec)
```ts
 1| /*
 2|  * Point 50 (Dot's revision 2, checked 7 Dec 2026): six example plans, in Spanish and English, that Marcos can start a client's
 3|  * plan from in the Central («Planes por hacer» → «Empezar desde una plantilla»). Each file is a PlanContent v:2 exactly as the
 4|  * Central delivers it; Marcos adapts it to the client before delivering. They are examples for adults, never a prescription:
 5|  * the notes say so, and the day notes carry the approximate catalog totals (kcal, protein, carbs, fat).
 6|  *
 7|  * Read on demand (require inside the function), so no phone screen carries the 0.6 MB of JSON: only the Central and the tests
 8|  * import this module.
 9|  */
10| import { parsePlanContent, type PlanContent } from './planContent';
11| 
12| export const PLAN_TEMPLATE_IDS = ['base-4', 'secado', 'gluteos-casa', 'continuidad-8', 'aumento', 'gluteos-gimnasio'] as const;
13| export type PlanTemplateId = (typeof PLAN_TEMPLATE_IDS)[number];
14| export type PlanTemplateLocale = 'es' | 'en';
15| 
16| /** Each template's length; the Central offers only those of the purchase's length (a test checks it against the files). */
17| export const PLAN_TEMPLATE_WEEKS: Readonly<Record<PlanTemplateId, 4 | 8>> = {
18|   'base-4': 4,
19|   secado: 4,
20|   'gluteos-casa': 4,
21|   'continuidad-8': 8,
22|   aumento: 8,
23|   'gluteos-gimnasio': 8,
24| };
25| 
26| /** The templates for a purchase of `weeks` weeks: those of the same length, or all when the length is not 4 or 8. */
27| export function templatesForWeeks(weeks: number | null | undefined): PlanTemplateId[] {
28|   const same = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
29|   return same.length ? same : [...PLAN_TEMPLATE_IDS];
30| }
31| 
32| /** What the Central's list shows for each one (Spanish, as the Central is). */
33| export const PLAN_TEMPLATE_LABELS: Readonly<Record<PlanTemplateId, string>> = {
34|   'base-4': 'Base · 4 semanas (principiante)',
35|   secado: 'Secado · 4 semanas (principiante)',
36|   'gluteos-casa': 'Glúteos en casa · 4 semanas (principiante, con mancuerna)',
37|   'continuidad-8': 'Continuidad · 8 semanas',
38|   aumento: 'Aumento · 8 semanas',
39|   'gluteos-gimnasio': 'Glúteos en gimnasio · 8 semanas',
40| };
41| 
42| function raw(id: PlanTemplateId, locale: PlanTemplateLocale): unknown {
43|   switch (`${id}.${locale}`) {
44|     case 'base-4.es': return require('../data/planTemplates/base-4.es.json');
45|     case 'base-4.en': return require('../data/planTemplates/base-4.en.json');
46|     case 'secado.es': return require('../data/planTemplates/secado.es.json');
47|     case 'secado.en': return require('../data/planTemplates/secado.en.json');
48|     case 'gluteos-casa.es': return require('../data/planTemplates/gluteos-casa.es.json');
49|     case 'gluteos-casa.en': return require('../data/planTemplates/gluteos-casa.en.json');
50|     case 'continuidad-8.es': return require('../data/planTemplates/continuidad-8.es.json');
51|     case 'continuidad-8.en': return require('../data/planTemplates/continuidad-8.en.json');
52|     case 'aumento.es': return require('../data/planTemplates/aumento.es.json');
53|     case 'aumento.en': return require('../data/planTemplates/aumento.en.json');
54|     case 'gluteos-gimnasio.es': return require('../data/planTemplates/gluteos-gimnasio.es.json');
55|     case 'gluteos-gimnasio.en': return require('../data/planTemplates/gluteos-gimnasio.en.json');
56|     default: throw new Error(`unknown_template:${id}.${locale}`);
57|   }
58| }
59| 
60| export function isPlanTemplateId(v: unknown): v is PlanTemplateId {
61|   return typeof v === 'string' && (PLAN_TEMPLATE_IDS as readonly string[]).includes(v);
62| }
63| 
64| /** The template as a checked plan (the same parser the app and the Central use). */
65| export function planTemplate(id: PlanTemplateId, locale: PlanTemplateLocale): PlanContent {
66|   return parsePlanContent(raw(id, locale));
67| }
```

### FILE: src/lib/plans.ts (commit 0e0426e4)
```ts
  1| import { entryByAppId, lineOf, SERVICE_ENTRIES, storedKind, type ServiceLine, type StoredServiceKind } from './serviceCatalog';
  2| import type { Profile } from './types';
  3| 
  4| /*
  5|  * «Retos y planes» (proposal v2, 3 October 2026; phase A): the products and the health requirements
  6|  * answered BEFORE paying (audit E01). Pure functions; the screens are src/app/plan-*.tsx. The
  7|  * questions are examples until the nutritionist approves the final ones (audit V08, V09).
  8|  */
  9| 
 10| export type GuideGoal = 'cut' | 'bulk';
 11| /** Plan lengths: 1, 2 and 3 months of 4 weeks (owner, 7 Dec 2026: the 16-week plans are removed). */
 12| export const PLAN_WEEKS = [4, 8, 12] as const;
 13| export type PlanWeeks = (typeof PLAN_WEEKS)[number];
 14| 
 15| /**
 16|  * Reference prices in US dollars, used ONLY by the QA/preview builds (src/lib/plansPreviewContent.ts); store builds show the
 17|  * store's own price, never these. Owner, 7 Dec 2026: retos 30; Plan completo 150 / 285 / 330 for 1 / 2 / 3 months; Glúteos
 18|  * 15 % less, rounded to 128 / 242 / 280; Solo rutina and Solo dieta 70; Macros Avanzada 19.99; Versión completa 29.99;
 19|  * Rutina Avanzada 14.99 (not published yet); the 30-photo pack 4.99.
 20|  */
 21| export const REFERENCE_PRICES_USD: {
 22|   guide: number;
 23|   plan: Record<PlanWeeks, number>;
 24|   glutes: Record<PlanWeeks, number>;
 25|   soloRutina: number;
 26|   soloDieta: number;
 27|   tools: { macrosAvanzada: number; rutinaAvanzada: number; completa: number };
 28|   photoPack: number;
 29| } = {
 30|   guide: 30,
 31|   plan: { 4: 150, 8: 285, 12: 330 },
 32|   glutes: { 4: 128, 8: 242, 12: 280 },
 33|   soloRutina: 70,
 34|   soloDieta: 70,
 35|   tools: { macrosAvanzada: 19.99, rutinaAvanzada: 14.99, completa: 29.99 },
 36|   photoPack: 4.99,
 37| };
 38| 
 39| /**
 40|  * Every coach-service id the app understands (src/lib/serviceCatalog.ts is the source; a test keeps both equal): the 10
 41|  * SKUs plus the retired 16-week ids, kept so a service a tester already has is still shown (nothing local is dropped).
 42|  */
 43| export const PRODUCT_IDS = [
 44|   'guide_cut',
 45|   'guide_bulk',
 46|   'plan_4',
 47|   'plan_8',
 48|   'plan_12',
 49|   'gluteos_4',
 50|   'gluteos_8',
 51|   'gluteos_12',
 52|   'rutina_4',
 53|   'dieta_4',
 54|   'plan_16',
 55|   'gluteos_16',
 56| ] as const;
 57| export type ProductId = (typeof PRODUCT_IDS)[number];
 58| export type ProductKind = StoredServiceKind;
 59| 
 60| /** The ids that may be bought (not retired). */
 61| export const PURCHASABLE_PRODUCT_IDS: readonly ProductId[] = PRODUCT_IDS.filter((id) => !entryByAppId(id)?.retired);
 62| 
 63| export function isProductId(value: unknown): value is ProductId {
 64|   return typeof value === 'string' && (PRODUCT_IDS as readonly string[]).includes(value);
 65| }
 66| 
 67| /** «guide» for a reto, «plan» for every plan line (solo rutina and solo dieta too), as the server stores it. */
 68| export function productKind(id: ProductId): ProductKind {
 69|   const entry = entryByAppId(id);
 70|   return entry ? storedKind(entry) : id.startsWith('guide_') ? 'guide' : 'plan';
 71| }
 72| 
 73| /** The line of a product (reto, plan, gluteos, solo-rutina, solo-dieta): renewals re-buy the same line. */
 74| export function productLine(id: ProductId): ServiceLine {
 75|   return lineOf(id) ?? (id.startsWith('guide_') ? 'reto' : 'plan');
 76| }
 77| 
 78| /** Store product id of a coach service (comefeliz_*). */
 79| export function storeProductOf(id: ProductId): string {
 80|   const entry = entryByAppId(id);
 81|   if (!entry) throw new Error('unknown_product');
 82|   return entry.storeId;
 83| }
 84| 
 85| export function guideProduct(goal: GuideGoal): ProductId {
 86|   return goal === 'cut' ? 'guide_cut' : 'guide_bulk';
 87| }
 88| 
 89| export function planProduct(weeks: PlanWeeks): ProductId {
 90|   return `plan_${weeks}` as ProductId;
 91| }
 92| 
 93| export function glutesProduct(weeks: PlanWeeks): ProductId {
 94|   return `gluteos_${weeks}` as ProductId;
 95| }
 96| 
 97| /** The lines «Retos y planes» sells (owner, 7 Dec 2026; audit §7.10-13), in the order the hub lists them. */
 98| export const SERVICE_LINES: readonly ServiceLine[] = ['reto', 'plan', 'gluteos', 'solo-rutina', 'solo-dieta'];
 99| 
100| export function isServiceLine(value: unknown): value is ServiceLine {
101|   return typeof value === 'string' && (SERVICE_LINES as readonly string[]).includes(value);
102| }
103| 
104| /**
105|  * The products of a line that are published and may be bought, from the one catalogue (shortest first): a reto has two
106|  * (Secado, Aumento), Plan completo and Glúteos 1, 2 and 3 months, Solo rutina and Solo dieta one month each.
107|  */
108| export function lineProducts(line: ServiceLine): { id: ProductId; weeks: number }[] {
109|   return SERVICE_ENTRIES.filter((e) => e.line === line && e.published && !e.retired && isProductId(e.appId))
110|     .map((e) => ({ id: e.appId as ProductId, weeks: e.weeks ?? 0 }))
111|     .sort((a, b) => a.weeks - b.weeks);
112| }
113| 
114| /** The reference price (USD) of a product for the QA preview only (REFERENCE_PRICES_USD); never shown in a store build. */
115| export function referencePriceUsd(id: ProductId): number | null {
116|   const entry = entryByAppId(id);
117|   if (!entry || entry.retired) return null;
118|   const weeks = entry.weeks as PlanWeeks;
119|   switch (entry.line) {
120|     case 'reto':
121|       return REFERENCE_PRICES_USD.guide;
122|     case 'plan':
123|       return REFERENCE_PRICES_USD.plan[weeks] ?? null;
124|     case 'gluteos':
125|       return REFERENCE_PRICES_USD.glutes[weeks] ?? null;
126|     case 'solo-rutina':
127|       return REFERENCE_PRICES_USD.soloRutina;
128|     case 'solo-dieta':
129|       return REFERENCE_PRICES_USD.soloDieta;
130|     default:
131|       return null;
132|   }
133| }
134| 
135| /** Plan states in which a plan is still open: paid and not finished, refunded, not viable or deleted. */
136| const OPEN_PLAN_STATES: readonly string[] = ['paid', 'form_pending', 'in_review', 'delivered', 'active', 'paused'];
137| /** Open, but not started yet: re-buying the same line now would only queue a second form. */
138| const NOT_STARTED_PLAN_STATES: readonly string[] = ['paid', 'form_pending', 'in_review', 'delivered'];
139| 
140| /**
141|  * Whether buying `product` now would give the client two plans at once (owner, 7 Dec 2026; audit E9), checked BEFORE paying
142|  * (the server cannot refuse a purchase that is already paid; the Central refuses to deliver a second one):
143|  *   - «other_line»: another plan line is still open (a Plan completo running and a Glúteos bought);
144|  *   - «not_started»: a plan of the same line is paid but not started yet;
145|  *   - null: nothing open, or the same line running (that is a renewal: same line, the form is not asked again).
146|  * Retos never conflict.
147|  */
148| export function planConflict(product: ProductId, services: readonly { product: ProductId; state: string }[]): 'other_line' | 'not_started' | null {
149|   if (productKind(product) !== 'plan') return null;
150|   const open = services.filter((s) => productKind(s.product) === 'plan' && OPEN_PLAN_STATES.includes(s.state));
151|   if (open.some((s) => productLine(s.product) !== productLine(product))) return 'other_line';
152|   if (open.some((s) => NOT_STARTED_PLAN_STATES.includes(s.state))) return 'not_started';
153|   return null;
154| }
155| 
156| /** What a «yes» does: «exclude» = not this product; «review» = a health professional first. */
157| export type QuestionEffect = 'exclude' | 'review';
158| export type EligibilityQuestion = { id: string; effect: QuestionEffect; onlyFemale?: boolean };
159| 
160| /** Version of the questions, kept with each result (proposal v2, section 6). */
161| export const ELIGIBILITY_VERSION = 'ejemplo-2026-10-03';
162| 
163| /**
164|  * Example questions. Medications are asked one by one (audit V09). Owner's rule (4 October 2026):
165|  * nothing in the app may depend on someone else, such as a doctor's approval, so every «yes» excludes;
166|  * «review» stays possible in the code but no question uses it.
167|  */
168| export const ELIGIBILITY_QUESTIONS: EligibilityQuestion[] = [
169|   { id: 'pregnancy', effect: 'exclude', onlyFemale: true },
170|   { id: 'eatingDisorder', effect: 'exclude' },
171|   { id: 'kidney', effect: 'exclude' },
172|   { id: 'glucoseMeds', effect: 'exclude' },
173|   { id: 'heart', effect: 'exclude' },
174| ];
175| 
176| /** The questions for this person: pregnancy is not asked to men. */
177| export function questionsFor(profile: Pick<Profile, 'sex'> | null): EligibilityQuestion[] {
178|   return ELIGIBILITY_QUESTIONS.filter((q) => !q.onlyFemale || profile?.sex !== 'male');
179| }
180| 
181| export type Eligibility = 'incomplete' | 'eligible' | 'not_eligible' | 'needs_review';
182| export type Answers = Record<string, boolean | undefined>;
183| 
184| /**
185|  * The result of the requirements. Only «eligible» can go on to buy; «needs_review» never opens another
186|  * way to buy, not even through the coach, without a written professional protocol (audit V09).
187|  */
188| export function evaluateEligibility(questions: EligibilityQuestion[], answers: Answers, consent: boolean): Eligibility {
189|   if (!consent || questions.some((q) => typeof answers[q.id] !== 'boolean')) return 'incomplete';
190|   if (questions.some((q) => q.effect === 'exclude' && answers[q.id])) return 'not_eligible';
191|   if (questions.some((q) => q.effect === 'review' && answers[q.id])) return 'needs_review';
192|   return 'eligible';
193| }
194| 
195| export type StartTab = 'today' | 'plans';
196| 
197| export function sanitizeStartTab(value: unknown): StartTab {
198|   return value === 'plans' ? 'plans' : 'today';
199| }
200| 
201| let startHandled = false;
202| 
203| /**
204|  * Where the app opens (the two paths of the first screen, changeable in Settings): «Retos y planes»
205|  * is opened once per launch, the first time «Hoy» shows. Never without the preview flag.
206|  */
207| export function takeStartRedirect(startTab: StartTab, enabled: boolean): boolean {
208|   if (startHandled) return false;
209|   startHandled = true;
210|   return enabled && startTab === 'plans';
211| }
212| 
213| /** For tests only. */
214| export function resetStartRedirect(): void {
215|   startHandled = false;
216| }
```

### FILE: src/lib/plansPreviewContent.ts (commit 0e0426e4)
```ts
 1| import { referencePriceUsd, type ProductId } from './plans';
 2| 
 3| /*
 4|  * Texts that only the preview builds may show (development, the internal «preview» profile and the QA app): «Aún no se
 5|  * ofrece en la app» and the reference price in USD of a product that cannot be bought yet. Store builds must not carry
 6|  * them (Apple 2.1(a), 2.3.1(a); audit of 7 Dec 2026, E6 and T4): src/config.ts loads this module behind a condition the
 7|  * build folds to false, so Metro leaves it out of the store bundle, and `npm run verify:store` fails if PREVIEW_MARKERS
 8|  * appear there.
 9|  */
10| 
11| /** Strings `npm run verify:store` looks for in the store bundle: none may be there. */
12| export const PREVIEW_MARKERS = ['Aún no se ofrece en la app.', 'Not offered in the app yet.', 'come-feliz:reference-price-usd'] as const;
13| 
14| /** «Aún no se ofrece en la app.» after a row that cannot be opened yet. */
15| export function notOfferedText(en: boolean): string {
16|   return en ? PREVIEW_MARKERS[1] : PREVIEW_MARKERS[0];
17| }
18| 
19| /** The expected price of a product as the preview shows it (never a real store price): «150 USD»; null for an unknown one. */
20| export function referencePrice(product: ProductId): { amount: number; text: string; a11y: string; source: string } | null {
21|   const amount = referencePriceUsd(product);
22|   if (amount === null) return null;
23|   const text = `${amount} USD`;
24|   // `source` (PREVIEW_MARKERS[2]) is never shown: it only lets verify:store see whether this function reached a bundle.
25|   return { amount, text, a11y: text, source: PREVIEW_MARKERS[2] };
26| }
```

### FILE: src/lib/progressPhotos.ts (commit 9770723f)
```ts
 1| import { deleteProgressPhotoRow, insertProgressPhoto, listProgressPhotoRows } from '../db/repo';
 2| import { createPhotoStore, type PhotoSource } from './photoStore';
 3| 
 4| /** Progress photos (improvement 5, Avanzado): private, only on this phone (src/lib/photoStore.ts). */
 5| export type ProgressPhoto = { id: number; date: string; uri: string };
 6| 
 7| const store = createPhotoStore({
 8|   dirName: 'progreso',
 9|   listRows: listProgressPhotoRows,
10|   deleteRow: deleteProgressPhotoRow,
11| });
12| 
13| /** Saves a copy of the picked photo (resized, without metadata) for `date`. */
14| export async function addProgressPhoto(source: PhotoSource, date: string): Promise<void> {
15|   await store.add(source, date, (file) => insertProgressPhoto(date, file));
16| }
17| 
18| /** The photos, oldest first; the list repairs itself (rows without files, files without rows). */
19| export async function listProgressPhotos(): Promise<ProgressPhoto[]> {
20|   return (await store.list()).map((p) => ({ id: p.id, date: p.date, uri: p.uri }));
21| }
22| 
23| export function deleteProgressPhoto(photo: ProgressPhoto): Promise<void> {
24|   return store.remove(photo);
25| }
```

### FILE: src/lib/retoTipSource.ts (commit a3d8680c)
```ts
 1| import { FEATURES } from '../config';
 2| import { getBoughtGuide, getExampleService, lastServerTime, type PlanService } from '../db/planRepo';
 3| import { getLinkedAccount } from './accountState';
 4| import { guideDay } from './guideExample';
 5| import { loadStoredTemplate } from './guideTemplateRuntime';
 6| import { tipText } from './guideTips';
 7| import { effectiveNow, hasAccess } from './planSync';
 8| import { productKind } from './plans';
 9| import type { QuietHours } from './reminderPlan';
10| import { retoTipNotices, type RetoTipNotice } from './retoTips';
11| import type { Locale } from './types';
12| 
13| /*
14|  * The phone side of «Mensajes diarios del reto» (retoTips.ts): which challenge is running, the same one the challenge screen
15|  * shows (src/app/guide.tsx: the bought one, else the example), and its tips in the reminders' language. Read by notifications.ts
16|  * each time the reminders are planned; nothing here touches the network.
17|  */
18| 
19| /** The challenge that is running: started (active, with its day 1) and, when bought, still within its signed «valid until». */
20| async function runningChallenge(): Promise<PlanService | null> {
21|   if (!FEATURES.plansPreview) return null;
22|   const account = FEATURES.plansStore ? ((await getLinkedAccount())?.appUserId ?? null) : null;
23|   const bought = account ? await getBoughtGuide(account) : null;
24|   const s = bought ?? (await getExampleService());
25|   if (!s || productKind(s.product) !== 'guide' || s.state !== 'active' || !s.startDate) return null;
26|   if (bought && !hasAccess(bought, effectiveNow(Date.now(), await lastServerTime()))) return null;
27|   return s;
28| }
29| 
30| /** The next daily notices of the running challenge, or none (no challenge running, it is over, or its days have no tips). */
31| export async function retoTipPlan(now: Date, quiet: QuietHours | undefined, locale: Locale): Promise<RetoTipNotice[]> {
32|   const challenge = await runningChallenge();
33|   if (!challenge?.startDate) return [];
34|   // The challenge Marcos published (checked and stored), before reading its tips: never the example's over his days.
35|   await loadStoredTemplate();
36|   const goal = challenge.product === 'guide_bulk' ? 'bulk' : 'cut';
37|   return retoTipNotices({ startDate: challenge.startDate, now, quiet, tipFor: (day) => tipText(guideDay(goal, day).tip, locale) });
38| }
```

### FILE: src/lib/retoTipTaps.ts (commit a3d8680c)
```ts
 1| import * as Notifications from 'expo-notifications';
 2| import { router } from 'expo-router';
 3| import { Platform } from 'react-native';
 4| 
 5| import { kvGet, kvSet } from '../db/repo';
 6| import { retoTipRoute } from './retoTips';
 7| 
 8| /*
 9|  * A tap on «Día N de tu reto» (retoTips.ts) opens the challenge on that day. Local notifications only, so it works without a
10|  * push token, in store builds and in the QA app with QA_LOCAL_NOTIFICATIONS=1; not tied to the chat's switch (chatPush.ts).
11|  */
12| 
13| /** A tap older than this is not opened again at startup (the person has moved on since). */
14| const RECENT_TAP_MS = 24 * 60 * 60 * 1000;
15| /** The last tap already opened at startup, so a later start does not open it again. */
16| const HANDLED_KV = 'retoTipTapHandled';
17| 
18| const dataOf = (response: Notifications.NotificationResponse) => response.notification.request.content.data;
19| 
20| /** Listens to taps while the app runs. Returns the cleanup. */
21| export function listenRetoTipTaps(): () => void {
22|   if (Platform.OS === 'web') return () => {};
23|   const sub = Notifications.addNotificationResponseReceivedListener((response) => {
24|     const route = retoTipRoute(dataOf(response));
25|     if (!route) return;
26|     void kvSet(HANDLED_KV, response.notification.request.identifier).catch(() => undefined);
27|     router.navigate(route);
28|   });
29|   return () => sub.remove();
30| }
31| 
32| /** At startup, opens the challenge day of the notice the app was opened from (the app was closed). Never throws. */
33| export async function openLastRetoTipTap(now = Date.now()): Promise<void> {
34|   if (Platform.OS === 'web') return;
35|   try {
36|     const last = await Notifications.getLastNotificationResponseAsync();
37|     if (!last) return;
38|     const route = retoTipRoute(dataOf(last));
39|     if (!route) return;
40|     const sentAt = last.notification.date;
41|     if (typeof sentAt !== 'number' || !Number.isFinite(sentAt) || now - sentAt > RECENT_TAP_MS || sentAt > now + 60_000) return;
42|     const id = last.notification.request.identifier;
43|     if ((await kvGet<string>(HANDLED_KV).catch(() => null)) === id) return;
44|     await kvSet(HANDLED_KV, id).catch(() => undefined);
45|     router.navigate(route);
46|   } catch {
47|     // The phone can't tell how the app was opened: it stays on its first screen.
48|   }
49| }
```

### FILE: src/lib/retoTips.ts (commit a3d8680c)
```ts
 1| import { addDays, toDateKey } from './dates';
 2| import { dayForDate, GUIDE_DAYS, isGuideDay } from './guideExample';
 3| import { inQuietHours, type QuietHours } from './reminderPlan';
 4| import type { Locale } from './types';
 5| 
 6| /*
 7|  * «Mensajes diarios del reto» (owner request, 8 Dec 2026): while a 28-day challenge is running, one LOCAL notification per
 8|  * day at 8:00, titled «Día N de tu reto», with that day's tip (guideTips.ts, or the published challenge's) as its text. Store
 9|  * builds have no push token, so nothing comes from the server: notifications.ts schedules a rolling window of the next
10|  * RETO_TIP_DAYS days each time the reminders are planned (every start and every return to the front), and a challenge
11|  * that ends or is removed leaves nothing in the plan, so its notices are cancelled with the rest. Pure: the phone side,
12|  * which reads the challenge, is retoTipSource.ts.
13|  */
14| 
15| /** Hour of the daily notice (local time). */
16| export const RETO_TIP_HOUR = 8;
17| /**
18|  * Days ahead scheduled each time. iOS keeps only the 64 soonest notifications; notifications.ts keeps the plan to the 64
19|  * soonest, and these are among the soonest, so the far meal reminders (days 8 to 10) are the ones left for the next planning.
20|  */
21| export const RETO_TIP_DAYS = 7;
22| /** What a notice carries in content.data, so a tap opens the challenge on that day. */
23| export const RETO_TIP_TYPE = 'reto';
24| 
25| export type RetoTipNotice = { day: number; at: Date; body: string };
26| 
27| const atLocal = (date: string, minutes: number) => {
28|   const [y = NaN, m = NaN, d = NaN] = date.split('-').map(Number);
29|   return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60, 0, 0);
30| };
31| 
32| /** 8:00, or the end of the rest time when 8:00 falls inside it (the person asked for silence then). */
33| export function retoTipMinutes(quiet: QuietHours | undefined): number {
34|   const minutes = RETO_TIP_HOUR * 60;
35|   return quiet && inQuietHours(minutes, quiet) ? quiet.end : minutes;
36| }
37| 
38| /**
39|  * The notices of the next RETO_TIP_DAYS days of a challenge that started on `startDate` (its day 1), soonest first: only days
40|  * 1 to GUIDE_DAYS, only moments still ahead of `now`, and only days that have a tip (`tipFor` returns '' for a day without
41|  * one, as in a challenge published before tips existed: that day sends nothing).
42|  */
43| export function retoTipNotices(input: {
44|   startDate: string;
45|   now: Date;
46|   quiet?: QuietHours;
47|   tipFor: (day: number) => string;
48|   days?: number;
49| }): RetoTipNotice[] {
50|   const { startDate, now, quiet, tipFor } = input;
51|   const minutes = retoTipMinutes(quiet);
52|   const today = toDateKey(now);
53|   const out: RetoTipNotice[] = [];
54|   for (let i = 0; i < (input.days ?? RETO_TIP_DAYS); i++) {
55|     const date = addDays(today, i);
56|     const day = dayForDate(startDate, date);
57|     if (day < 1 || day > GUIDE_DAYS) continue;
58|     const at = atLocal(date, minutes);
59|     if (at <= now) continue;
60|     const body = tipFor(day).trim();
61|     if (body) out.push({ day, at, body });
62|   }
63|   return out;
64| }
65| 
66| /** Where a tap on a notice goes: the challenge on that day; null for any other notification. */
67| export function retoTipRoute(data: unknown): { pathname: '/guide'; params: { day: string } } | null {
68|   if (!data || typeof data !== 'object') return null;
69|   const d = data as Record<string, unknown>;
70|   if (d.type !== RETO_TIP_TYPE || typeof d.day !== 'number' || !isGuideDay(d.day)) return null;
71|   return { pathname: '/guide', params: { day: String(d.day) } };
72| }
73| 
74| /** The day a route parameter names (the tap's «?day=N»), or null when it is not a challenge day. */
75| export function retoDayParam(raw: unknown): number | null {
76|   const value = Array.isArray(raw) ? raw[0] : raw;
77|   if (typeof value !== 'string' || !/^\d{1,2}$/.test(value)) return null;
78|   const day = Number(value);
79|   return isGuideDay(day) ? day : null;
80| }
81| 
82| /* ---------- the source notifications.ts reads (set at start by startup.ts with retoTipSource.ts) ---------- */
83| 
84| /** `locale`: the language of the reminders' texts (ReminderTexts.locale), the one the tips are sent in. */
85| export type RetoTipSource = (now: Date, quiet: QuietHours | undefined, locale: Locale) => Promise<RetoTipNotice[]>;
86| 
87| let source: RetoTipSource | null = null;
88| 
89| export function setRetoTipSource(next: RetoTipSource | null): void {
90|   source = next;
91| }
92| 
93| export function retoTipSource(): RetoTipSource | null {
94|   return source;
95| }
```

### FILE: src/lib/serviceCatalog.ts (commit d1d63109)
```ts
  1| /**
  2|  * The one services catalogue (owner's decisions of 7 Dec 2026; docs/AUDITORIA-INDEPENDIENTE-AREAS-Y-COBRO.md §5.2 and §7),
  3|  * shared by the app (src/), the server (server/src/lib/plans.ts, credits.ts) and the Central (coach-app/). It has NO imports
  4|  * and no prices: it must compile under the three tsconfigs (the server's has noUncheckedIndexedAccess and
  5|  * verbatimModuleSyntax). The reference prices for the QA preview stay in src/lib/plans.ts (REFERENCE_PRICES_USD).
  6|  *
  7|  * Store product id (immutable once created in App Store Connect / Google Play) → what it is:
  8|  *
  9|  * | Store product id               | App id     | Kind         | Line        | Weeks | Grants                                   | Published |
 10|  * |--------------------------------|------------|--------------|-------------|-------|------------------------------------------|-----------|
 11|  * | comefeliz_macros_avanzada      | –          | tool         | –           | –     | macros_avanzada + 10 AI photos           | yes       |
 12|  * | comefeliz_rutina_avanzada      | –          | tool         | –           | –     | rutina_avanzada                          | no        |
 13|  * | comefeliz_completa             | –          | tool         | –           | –     | macros_avanzada + rutina_avanzada + 10   | no (with Rutina Avanzada) |
 14|  * | comefeliz_fotos_30             | –          | photos       | –           | –     | 30 AI photos, never expire               | yes       |
 15|  * | comefeliz_reto_secado          | guide_cut  | reto         | reto        | 4     | no ads while the reto lasts              | yes       |
 16|  * | comefeliz_reto_aumento         | guide_bulk | reto         | reto        | 4     | no ads while the reto lasts              | yes       |
 17|  * | comefeliz_plan_4 / _8 / _12    | plan_N     | plan         | plan        | N     | Versión completa + no ads while it lasts | yes       |
 18|  * | comefeliz_plan_gluteos_4/8/12  | gluteos_N  | plan         | gluteos     | N     | Versión completa + no ads while it lasts | yes       |
 19|  * | comefeliz_rutina_4             | rutina_4   | solo-rutina  | solo-rutina | 4     | Versión completa + no ads while it lasts | yes       |
 20|  * | comefeliz_dieta_4              | dieta_4    | solo-dieta   | solo-dieta  | 4     | Versión completa + no ads while it lasts | yes       |
 21|  *
 22|  * The 10 plan SKUs are PLAN_SKUS below (2 retos, 3 plans, 3 glúteos, solo rutina, solo dieta). 1 month = 4 weeks = 28 days.
 23|  * The app id (guide_cut, plan_4…) is the id the server stores in plan_services.product and signs; it keeps the repo's
 24|  * existing convention. «Published» = shown and offered in the app; an unpublished product exists in code (so a first store
 25|  * version already knows it, audit E11) but is never requested from the store nor shown.
 26|  *
 27|  * Retired (never created in the stores; only QA/test data can have them): comefeliz_basic, comefeliz_plus, comefeliz_coach,
 28|  * comefeliz_coach_1m (old tier ladder), the 16-week plans comefeliz_plan_16 / comefeliz_plan_gluteos_16 and the 100-photo
 29|  * pack comefeliz_fotos_100 (replaced by the 30-photo pack, owner 7 Dec 2026). They are kept here, marked `retired`, ONLY so
 30|  * existing rows and purchases keep mapping safely: the old tiers keep no ads and their photo credits; a 100-photo pack keeps
 31|  * its 100 credits; a 16-week service already stored keeps working until it ends. Never offered, never in PLAN_SKUS.
 32|  *
 33|  * Plans with a coach do NOT include AI photos (owner, 7 Dec 2026): only Macros Avanzada / the Versión completa include 10.
 34|  */
 35| 
 36| /** RevenueCat entitlement ids (the only two; «no ads» is computed, never an entitlement of its own: audit §5.1). */
 37| export const ENTITLEMENTS = { macrosAvanzada: 'macros_avanzada', rutinaAvanzada: 'rutina_avanzada' } as const;
 38| export type EntitlementId = (typeof ENTITLEMENTS)[keyof typeof ENTITLEMENTS];
 39| export const ENTITLEMENT_IDS: readonly EntitlementId[] = [ENTITLEMENTS.macrosAvanzada, ENTITLEMENTS.rutinaAvanzada];
 40| 
 41| /** What a product is. A glute plan is kind «plan» with line «gluteos». */
 42| export type CatalogKind = 'tool' | 'reto' | 'plan' | 'solo-rutina' | 'solo-dieta' | 'photos' | 'legacy-tier';
 43| /** The family of a coach service, for the Central and for renewals (re-buying the same line). */
 44| export type ServiceLine = 'reto' | 'plan' | 'gluteos' | 'solo-rutina' | 'solo-dieta';
 45| 
 46| /** What the server stores in plan_services.kind (its CHECK only allows these two; migration 0013). */
 47| export type StoredServiceKind = 'guide' | 'plan';
 48| 
 49| export interface CatalogEntry {
 50|   readonly storeId: string;
 51|   readonly kind: CatalogKind;
 52|   /** Coach services only: the id stored and signed by the server (plan_services.product). */
 53|   readonly appId?: string;
 54|   readonly line?: ServiceLine;
 55|   readonly weeks?: number;
 56|   /** Store entitlements this product grants for good (tools). */
 57|   readonly entitlements?: readonly EntitlementId[];
 58|   /** AI photo credits that come with the product (never expire). */
 59|   readonly photos?: number;
 60|   /** Coach services: while the service lasts, Versión completa (both Avanzadas) and no ads. */
 61|   readonly grantsFullWhileActive?: boolean;
 62|   /** Coach services: no ads while the service lasts. */
 63|   readonly noAdsWhileActive?: boolean;
 64|   /** Shown and offered in the app. */
 65|   readonly published: boolean;
 66|   /** Never created in the stores; kept only so old rows map safely. */
 67|   readonly retired?: boolean;
 68| }
 69| 
 70| /** AI photos included with Macros Avanzada (and so with the Versión completa): owner, 7 Dec 2026. */
 71| export const MACROS_INCLUDED_PHOTOS = 10;
 72| /** AI photos in one pack (owner, 7 Dec 2026: 30). */
 73| export const PHOTO_PACK_SIZE = 30;
 74| /** AI photos of the retired 100-photo pack (QA/test purchases keep them). */
 75| export const LEGACY_PHOTO_PACK_SIZE = 100;
 76| export const WEEK_DAYS = 7;
 77| 
 78| const plan = (storeId: string, appId: string, kind: CatalogKind, line: ServiceLine, weeks: number, published: boolean, retired = false): CatalogEntry => ({
 79|   storeId,
 80|   appId,
 81|   kind,
 82|   line,
 83|   weeks,
 84|   grantsFullWhileActive: true,
 85|   noAdsWhileActive: true,
 86|   published,
 87|   ...(retired ? { retired: true } : {}),
 88| });
 89| 
 90| const reto = (storeId: string, appId: string): CatalogEntry => ({ storeId, appId, kind: 'reto', line: 'reto', weeks: 4, noAdsWhileActive: true, published: true });
 91| 
 92| export const CATALOG: readonly CatalogEntry[] = [
 93|   // Tools (non-consumable, one payment).
 94|   { storeId: 'comefeliz_macros_avanzada', kind: 'tool', entitlements: [ENTITLEMENTS.macrosAvanzada], photos: MACROS_INCLUDED_PHOTOS, published: true },
 95|   // Unpublished until Marcos's programmes exist (owner): Rutina stays free and uncapped meanwhile.
 96|   { storeId: 'comefeliz_rutina_avanzada', kind: 'tool', entitlements: [ENTITLEMENTS.rutinaAvanzada], published: false },
 97|   { storeId: 'comefeliz_completa', kind: 'tool', entitlements: [ENTITLEMENTS.macrosAvanzada, ENTITLEMENTS.rutinaAvanzada], photos: MACROS_INCLUDED_PHOTOS, published: false },
 98|   // AI photos (consumable).
 99|   { storeId: 'comefeliz_fotos_30', kind: 'photos', photos: PHOTO_PACK_SIZE, published: true },
100|   // Retos, 28 days.
101|   reto('comefeliz_reto_secado', 'guide_cut'),
102|   reto('comefeliz_reto_aumento', 'guide_bulk'),
103|   // Plans with a coach: 1, 2 and 3 months.
104|   plan('comefeliz_plan_4', 'plan_4', 'plan', 'plan', 4, true),
105|   plan('comefeliz_plan_8', 'plan_8', 'plan', 'plan', 8, true),
106|   plan('comefeliz_plan_12', 'plan_12', 'plan', 'plan', 12, true),
107|   plan('comefeliz_plan_gluteos_4', 'gluteos_4', 'plan', 'gluteos', 4, true),
108|   plan('comefeliz_plan_gluteos_8', 'gluteos_8', 'plan', 'gluteos', 8, true),
109|   plan('comefeliz_plan_gluteos_12', 'gluteos_12', 'plan', 'gluteos', 12, true),
110|   // 1 month each (owner, 7 Dec 2026: published like the other plans).
111|   plan('comefeliz_rutina_4', 'rutina_4', 'solo-rutina', 'solo-rutina', 4, true),
112|   plan('comefeliz_dieta_4', 'dieta_4', 'solo-dieta', 'solo-dieta', 4, true),
113|   // Retired: never created, never offered.
114|   plan('comefeliz_plan_16', 'plan_16', 'plan', 'plan', 16, false, true),
115|   plan('comefeliz_plan_gluteos_16', 'gluteos_16', 'plan', 'gluteos', 16, false, true),
116|   { storeId: 'comefeliz_fotos_100', kind: 'photos', photos: LEGACY_PHOTO_PACK_SIZE, published: false, retired: true },
117|   { storeId: 'comefeliz_basic', kind: 'legacy-tier', published: false, retired: true },
118|   { storeId: 'comefeliz_plus', kind: 'legacy-tier', published: false, retired: true },
119|   { storeId: 'comefeliz_coach', kind: 'legacy-tier', published: false, retired: true },
120|   { storeId: 'comefeliz_coach_1m', kind: 'legacy-tier', published: false, retired: true },
121| ];
122| 
123| const SERVICE_KINDS: readonly CatalogKind[] = ['reto', 'plan', 'solo-rutina', 'solo-dieta'];
124| 
125| /** Coach services (retos and plans), retired ones included. */
126| export const SERVICE_ENTRIES: readonly CatalogEntry[] = CATALOG.filter((e) => SERVICE_KINDS.includes(e.kind));
127| 
128| /** The exactly 10 coach-service SKUs (owner, 7 Dec 2026), in order. */
129| export const PLAN_SKUS: readonly string[] = SERVICE_ENTRIES.filter((e) => !e.retired).map((e) => e.storeId);
130| 
131| /** Tool products (non-consumable). */
132| export const TOOL_ENTRIES: readonly CatalogEntry[] = CATALOG.filter((e) => e.kind === 'tool');
133| 
134| /** Every product that may ever be created in a store (the 10 plan SKUs, 3 tools and the photo pack). */
135| export const STORE_SKUS: readonly string[] = CATALOG.filter((e) => !e.retired).map((e) => e.storeId);
136| 
137| export function entryByStoreId(storeId: string): CatalogEntry | null {
138|   return CATALOG.find((e) => e.storeId === storeId) ?? null;
139| }
140| 
141| export function entryByAppId(appId: string): CatalogEntry | null {
142|   return SERVICE_ENTRIES.find((e) => e.appId === appId) ?? null;
143| }
144| 
145| /** What the server stores in plan_services.kind: a reto is «guide»; every plan line (solo dieta/rutina too) is «plan». */
146| export function storedKind(entry: CatalogEntry): StoredServiceKind {
147|   return entry.kind === 'reto' ? 'guide' : 'plan';
148| }
149| 
150| /** Length in days of a coach service (weeks × 7). */
151| export function serviceDays(entry: CatalogEntry): number {
152|   return (entry.weeks ?? 0) * WEEK_DAYS;
153| }
154| 
155| /** The line of a stored product id (guide_cut → reto, gluteos_8 → gluteos…), or null for an unknown one. */
156| export function lineOf(appId: string): ServiceLine | null {
157|   return entryByAppId(appId)?.line ?? null;
158| }
159| 
160| /** The Central's name of each line (Spanish: the Central is only in Spanish). */
161| export const LINE_LABELS: Readonly<Record<ServiceLine, string>> = {
162|   reto: 'Reto',
163|   plan: 'Plan completo',
164|   gluteos: 'Plan Glúteos',
165|   'solo-rutina': 'Solo rutina',
166|   'solo-dieta': 'Solo dieta',
167| };
168| 
169| /** «Plan Glúteos · 2 meses (8 semanas)» for a product id; the id itself if unknown. */
170| export function serviceLabel(appId: string): string {
171|   const e = entryByAppId(appId);
172|   if (!e?.line) return appId;
173|   const months = (e.weeks ?? 0) / 4;
174|   const length = e.line === 'reto' ? `${serviceDays(e)} días` : `${months === 1 ? '1 mes' : `${months} meses`} (${e.weeks} semanas)`;
175|   const name = e.appId === 'guide_cut' ? 'Reto Secado' : e.appId === 'guide_bulk' ? 'Reto Aumento' : LINE_LABELS[e.line];
176|   return `${name} · ${length}${e.retired ? ' · retirado' : ''}`;
177| }
178| 
179| /** The Central's name of a tool or photo purchase. */
180| export function toolLabel(storeId: string): string {
181|   switch (storeId) {
182|     case 'comefeliz_macros_avanzada':
183|       return 'Macros Avanzada';
184|     case 'comefeliz_rutina_avanzada':
185|       return 'Rutina Avanzada';
186|     case 'comefeliz_completa':
187|       return 'Versión completa';
188|     case 'comefeliz_fotos_30':
189|       return 'Fotos con IA (30)';
190|     case 'comefeliz_fotos_100':
191|       return 'Fotos con IA (100, retirado)';
192|     case 'comefeliz_basic':
193|       return 'Básico (retirado)';
194|     case 'comefeliz_plus':
195|       return 'Plus (retirado)';
196|     case 'comefeliz_coach':
197|       return 'Coach (retirado)';
198|     case 'comefeliz_coach_1m':
199|       return 'Coach mensual (retirado)';
200|     default:
201|       return storeId;
202|   }
203| }
```

## Pruebas existentes (solo nombres, sin contenido)
- server/test/plans.test.ts
- src/__tests__/screens/intake.test.tsx
- src/components/__tests__/PlanRunCard.test.tsx
- src/lib/__tests__/accessContract.test.ts
- src/lib/__tests__/checkin.test.ts
- src/lib/__tests__/checkinPhotos.test.ts
- src/lib/__tests__/guideExample.test.ts
- src/lib/__tests__/guideProgress.test.ts
- src/lib/__tests__/guideTemplate.test.ts
- src/lib/__tests__/intakeDraft.test.ts
- src/lib/__tests__/intakeDraftSecure.test.ts
- src/lib/__tests__/intakeForm.test.ts
- src/lib/__tests__/intakeQuestions.test.ts
- src/lib/__tests__/intakeSend.test.ts
- src/lib/__tests__/photoCompress.test.ts
- src/lib/__tests__/planContent.test.ts
- src/lib/__tests__/planDelivery.test.ts
- src/lib/__tests__/planPdf.test.ts
- src/lib/__tests__/planPush.test.ts
- src/lib/__tests__/planRoutines.test.ts
- src/lib/__tests__/planRun.test.ts
- src/lib/__tests__/planService.test.ts
- src/lib/__tests__/planSync.test.ts
- src/lib/__tests__/planSyncRunner.test.ts
- src/lib/__tests__/planTemplates.test.ts
- src/lib/__tests__/plans.test.ts
- src/lib/__tests__/progressPhotos.test.ts
- src/lib/__tests__/retoTipSource.test.ts
- src/lib/__tests__/retoTips.test.ts
- src/lib/__tests__/serviceCatalog.test.ts

