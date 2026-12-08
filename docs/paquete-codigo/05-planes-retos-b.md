# Come Feliz — paquete 05-planes-retos-b: Planes, retos, guía, formulario, mi plan y check-in

Candidato: `wt/cand18` (65185ba7). Parte 2 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/lib/planRenewal.ts
- src/lib/planRoutineImport.ts
- src/lib/planRoutines.ts
- src/lib/planRun.ts
- src/lib/planService.ts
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

### FILE: src/lib/planRenewal.ts (commit d700d41c)
```ts
 1| import { daysBetween } from './dates';
 2| import { lineProducts, planConflict, productKind, productLine, type ProductId } from './plans';
 3| import type { ServiceLine } from './serviceCatalog';
 4| 
 5| /*
 6|  * «Renovar 1 mes» on the plan card (decision of 8 Dec 2026, L2-21). Renewing is buying the same line again: the server
 7|  * links the new purchase to the plan it renews (`renewal_of`, migration 0023, server/src/lib/planStore.ts) and reuses its
 8|  * form. This only decides whether the card offers the button and which product it opens: the 1-month product of the same
 9|  * line, from the one catalogue (Solo rutina and Solo dieta have only that one). No new SKU, no countdown, no automatic
10|  * renewal; retos never get the button. Pure: the screen is src/app/my-plan.tsx.
11|  */
12| 
13| /** The button shows from this many days before the plan's last day… */
14| export const RENEW_BEFORE_DAYS = 7;
15| /** …until this many days after it. */
16| export const RENEW_AFTER_DAYS = 30;
17| 
18| export type RenewableService = { id: string; product: ProductId; state: string; endDate: string | null };
19| 
20| /** The 1-month product (4 weeks) of a plan line, published and not retired; null for a reto or a line without one. */
21| export function oneMonthProduct(line: ServiceLine): ProductId | null {
22|   if (line === 'reto') return null;
23|   const options = lineProducts(line);
24|   return (options.find((o) => o.weeks === 4) ?? null)?.id ?? null;
25| }
26| 
27| /** Whether `today` is inside the renewal window of a plan that ends (or ended) on `endDate`. */
28| export function inRenewalWindow(endDate: string, today: string): boolean {
29|   const left = daysBetween(today, endDate);
30|   return left <= RENEW_BEFORE_DAYS && -left <= RENEW_AFTER_DAYS;
31| }
32| 
33| /**
34|  * Which plan cards offer «Renovar 1 mes», and the product each one opens (service id → product). A plan qualifies when it is
35|  * running or finished with a known last day inside the window, its line has a 1-month product this build can sell
36|  * (`canSell`: src/lib/plansSelling.ts) and buying it now would not give two plans at once (planConflict: another line still
37|  * open, or a renewal of this line already bought and not started). Per line, only the plan that ends last gets it.
38|  */
39| export function renewalOffers(services: readonly RenewableService[], today: string, canSell: (product: ProductId) => boolean): Map<string, ProductId> {
40|   const newest = new Map<ServiceLine, RenewableService>();
41|   for (const s of services) {
42|     if (productKind(s.product) !== 'plan' || (s.state !== 'active' && s.state !== 'finished') || !s.endDate) continue;
43|     const line = productLine(s.product);
44|     const prev = newest.get(line);
45|     if (!prev || (prev.endDate ?? '') < s.endDate) newest.set(line, s);
46|   }
47|   const offers = new Map<string, ProductId>();
48|   for (const [line, s] of newest) {
49|     const product = oneMonthProduct(line);
50|     if (!product || !s.endDate || !inRenewalWindow(s.endDate, today) || !canSell(product)) continue;
51|     if (planConflict(product, services) !== null) continue;
52|     offers.set(s.id, product);
53|   }
54|   return offers;
55| }
```

### FILE: src/lib/planRoutineImport.ts (commit 60ef4721)
```ts
 1| import { kvGet } from '../db/repo';
 2| import type { PlanContent } from './planContent';
 3| import { addPlanRoutines, planRoutineImportKey, planToRoutineDrafts } from './planRoutines';
 4| import { capturePersonalRoutinePermit, mutatePersonalRoutines, type PersonalRoutineOwnerSource } from './personalRoutineStore';
 5| import { newRoutineId } from './routineStore';
 6| 
 7| /*
 8|  * «Agregar a Mis rutinas» (audit point 52): the plan's days go into the active owner's «Mis rutinas» as editable
 9|  * copies, in one transaction with the record of which plan version was added (so a second tap adds nothing). The
10|  * owner checks are personalRoutineStore's: an account change while it runs refuses and writes nothing.
11|  */
12| 
13| export type PlanImportOutcome =
14|   | { status: 'added'; added: number; noRoom: number; skipped: number }
15|   | { status: 'already' }
16|   | { status: 'full'; noRoom: number; skipped: number }
17|   | { status: 'none'; skipped: number };
18| 
19| type ImportRecord = { updatedAt: number; at: number };
20| 
21| const UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';
22| 
23| function recordOf(raw: unknown): ImportRecord | null {
24|   if (!raw || typeof raw !== 'object') return null;
25|   const r = raw as Partial<ImportRecord>;
26|   return typeof r.updatedAt === 'number' && typeof r.at === 'number' ? { updatedAt: r.updatedAt, at: r.at } : null;
27| }
28| 
29| /** Whether this version of the plan (its updatedAt) is already in the owner's «Mis rutinas». */
30| export async function planVersionImported(ownerAppUserId: string, planId: string, updatedAt: number): Promise<boolean> {
31|   return recordOf(await kvGet<unknown>(planRoutineImportKey(ownerAppUserId, planId)))?.updatedAt === updatedAt;
32| }
33| 
34| export async function importPlanRoutines(
35|   ownerSource: PersonalRoutineOwnerSource,
36|   planId: string,
37|   updatedAt: number,
38|   plan: PlanContent,
39|   { newId = newRoutineId, now = Date.now() }: { newId?: () => string; now?: number } = {},
40| ): Promise<PlanImportOutcome> {
41|   const { drafts, skipped } = planToRoutineDrafts(plan);
42|   if (drafts.length === 0) return { status: 'none', skipped };
43|   const permit = await capturePersonalRoutinePermit(ownerSource);
44|   const key = planRoutineImportKey(permit.ownerAppUserId, planId);
45|   return mutatePersonalRoutines<PlanImportOutcome>(ownerSource, permit, async (current, tx) => {
46|     const row = await tx.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key);
47|     let stored: ImportRecord | null = null;
48|     try {
49|       stored = row ? recordOf(JSON.parse(row.value)) : null;
50|     } catch {
51|       stored = null;
52|     }
53|     if (stored?.updatedAt === updatedAt) return { next: null, result: { status: 'already' } };
54|     const result = addPlanRoutines(current, drafts, newId, now);
55|     if (result.added === 0) return { next: null, result: { status: 'full', noRoom: result.noRoom, skipped } };
56|     await tx.runAsync(UPSERT, key, JSON.stringify({ updatedAt, at: now } satisfies ImportRecord));
57|     return { next: result.next, result: { status: 'added', added: result.added, noRoom: result.noRoom, skipped } };
58|   });
59| }
```

### FILE: src/lib/planRoutines.ts (commit 8c4aaf75)
```ts
 1| import type { PlanContent, RoutineExercise } from './planContent';
 2| import { canonicalOwnId } from './ownExercises';
 3| import { ROUTINE_LIMITS, draftProblem, type Routine, type RoutineDraft, type RoutineItem } from './routines';
 4| 
 5| /*
 6|  * «Agregar a Mis rutinas» in «Mi plan» (audit point 52): each day of the plan with exercises from the app's library
 7|  * becomes an editable routine of the person's own («Mis rutinas»). The plan itself is never changed: it stays in
 8|  * «Mi plan» as Marcos sent it. A routine of «Mis rutinas» has no field for where it came from (the store refuses
 9|  * one: personalRoutineStore.ts), so the origin is in its name and in a separate record of what was added
10|  * (planRoutineImportKey). Exercises Marcos wrote as free text (no library id) cannot be a routine item: they are
11|  * counted and stay only in «Mi plan». The routine editor allows each exercise once per routine (routine-edit.tsx), so a
12|  * repeat on the same day keeps its first line and the rest are counted too. Pure.
13|  */
14| 
15| /** The kv row remembering which version of a plan was added to «Mis rutinas» for this owner (its updatedAt). */
16| export function planRoutineImportKey(ownerAppUserId: string, planId: string): string {
17|   return `planRoutineImport:v1:${ownerAppUserId}:${planId}`;
18| }
19| 
20| const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
21| const SECONDS = /^\s*(\d{1,4})\s*(?:s|seg|segs|segundos?|sec|secs|seconds?|")\s*$/i;
22| const MINUTES = /^\s*(\d{1,3})\s*(?:min|mins|minutos?|minutes?|')\s*$/i;
23| 
24| /** «4» → 4 sets (1–10); anything without a number → 3, the app's usual default. */
25| export function setsFrom(text: string): number {
26|   const m = /\d{1,3}/.exec(text);
27|   return m ? clamp(Number(m[0]), ROUTINE_LIMITS.sets.min, ROUTINE_LIMITS.sets.max) : 3;
28| }
29| 
30| /** «12» or «10-12» → reps (the first number); «30 s» or «1 min» → seconds; «-» or «al fallo» → neither. */
31| export function repsFrom(text: string): Pick<RoutineItem, 'reps' | 'seconds'> {
32|   const sec = SECONDS.exec(text);
33|   if (sec) return { seconds: clamp(Number(sec[1]), ROUTINE_LIMITS.seconds.min, ROUTINE_LIMITS.seconds.max) };
34|   const min = MINUTES.exec(text);
35|   if (min) return { seconds: clamp(Number(min[1]) * 60, ROUTINE_LIMITS.seconds.min, ROUTINE_LIMITS.seconds.max) };
36|   const m = /\d{1,4}/.exec(text);
37|   return m ? { reps: clamp(Number(m[0]), ROUTINE_LIMITS.reps.min, ROUTINE_LIMITS.reps.max) } : {};
38| }
39| 
40| function itemFrom(e: RoutineExercise): RoutineItem | null {
41|   if (!e.exercise) return null;
42|   return { exercise: e.exercise, sets: setsFrom(e.sets), ...repsFrom(e.reps) };
43| }
44| 
45| /**
46|  * «Plan de 4 semanas · Día 1», cut to the routine name limit. A later version of the plan (point 48) says which one,
47|  * «Plan de 4 semanas · v2 · Día 1», so its routines don't look like copies of the first ones.
48|  */
49| export function routineName(planTitle: string, dayLabel: string, version?: number): string {
50|   const tag = version && version > 1 ? ` · v${version}` : '';
51|   const full = `${planTitle.trim()}${tag} · ${dayLabel.trim()}`;
52|   return full.length <= ROUTINE_LIMITS.nameChars ? full : `${full.slice(0, ROUTINE_LIMITS.nameChars - 1).trimEnd()}…`;
53| }
54| 
55| /** The plan's days as routine drafts, and how many exercises stay only in «Mi plan» (no library id, repeated, or past 20). */
56| export function planToRoutineDrafts(plan: PlanContent): { drafts: RoutineDraft[]; skipped: number } {
57|   const drafts: RoutineDraft[] = [];
58|   let skipped = 0;
59|   for (const day of plan.days) {
60|     const items: RoutineItem[] = [];
61|     const seen = new Set<string>();
62|     for (const e of day.exercises ?? []) {
63|       const item = itemFrom(e);
64|       const key = item ? canonicalOwnId(item.exercise) : '';
65|       if (!item || seen.has(key) || items.length >= ROUTINE_LIMITS.items) skipped++;
66|       else {
67|         seen.add(key);
68|         items.push(item);
69|       }
70|     }
71|     if (items.length === 0) continue;
72|     const draft = { name: routineName(plan.title, day.label, plan.v === 2 ? plan.version : undefined), items };
73|     if (draftProblem(draft) === null) drafts.push(draft);
74|     else skipped += items.length;
75|   }
76|   return { drafts, skipped };
77| }
78| 
79| export type PlanImportResult = { next: Routine[]; added: number; noRoom: number };
80| 
81| /**
82|  * Adds the drafts to the person's routines as new routines (never replacing one), as many as fit under the limit of
83|  * 30; `noRoom` counts the days left out. `newId` gives each routine its id.
84|  */
85| export function addPlanRoutines(current: readonly Routine[], drafts: readonly RoutineDraft[], newId: () => string, now: number): PlanImportResult {
86|   const room = Math.max(0, ROUTINE_LIMITS.routines - current.length);
87|   const fit = drafts.slice(0, room);
88|   const next = [...current, ...fit.map((d) => ({ id: newId(), name: d.name, items: d.items.map((i) => ({ ...i })), createdAt: now, updatedAt: now }))];
89|   return { next, added: fit.length, noRoom: drafts.length - fit.length };
90| }
```

### FILE: src/lib/planRun.ts (commit d700d41c)
```ts
 1| import { addDays, daysBetween } from './dates';
 2| import { drDateKey } from './planDelivery';
 3| import type { ProductId } from './plans';
 4| import type { ServiceState } from './planService';
 5| import { PAUSE_MAX_DAYS, PAUSES_PER_PLAN } from './refunds';
 6| import { entryByAppId, storedKind } from './serviceCatalog';
 7| 
 8| /*
 9|  * «Mi plan» once the plan is delivered (audit point 47): what the card says and which button it offers. The
10|  * server decides every change (server/src/lib/planStore.ts: activate only from «delivered», pause once while
11|  * active, a pause ends by itself after 14 days); this only reads the service the server signed. The phone has
12|  * no `pause_days`: the signed last day already includes them (end = day 1 + length − 1 + paused days).
13|  */
14| 
15| export type PlanRunService = {
16|   product: ProductId;
17|   state: ServiceState;
18|   startDate: string | null;
19|   endDate: string | null;
20|   pausedAt: number | null;
21|   pausesUsed: number;
22| };
23| 
24| export type PlanRunView =
25|   | { kind: 'start' }
26|   | { kind: 'upcoming'; startDate: string; weeks: number; endDate: string | null }
27|   | { kind: 'running'; week: number; weeks: number; day: number; days: number; endDate: string; daysLeft: number; nearEnd: boolean; canPause: boolean }
28|   | { kind: 'paused'; week: number; weeks: number; pausedOn: string; resumesBy: string }
29|   | { kind: 'finished'; endDate: string | null };
30| 
31| /** Days before the end at which the card says «tu plan termina el …». */
32| export const NEAR_END_DAYS = 7;
33| 
34| const DAY_MS = 24 * 3600 * 1000;
35| 
36| /**
37|  * Length of a plan product in weeks (plan_8 → 8, rutina_4 → 4), from the one catalogue; 0 for anything else (a reto). Solo
38|  * rutina and Solo dieta have a card too (L2-21: they renew with their one SKU).
39|  */
40| export function planWeeks(product: string): number {
41|   const entry = entryByAppId(product);
42|   if (entry) return storedKind(entry) === 'plan' && entry.weeks ? entry.weeks : 0;
43|   const m = /^(?:plan|gluteos)_(\d+)$/.exec(product);
44|   return m ? Number(m[1]) : 0;
45| }
46| 
47| /** The plan's day number on `dateKey`, counting out the days it was paused (1 = day 1). */
48| function dayOn(s: PlanRunService, dateKey: string, days: number): number {
49|   if (!s.startDate) return 0;
50|   const paused = s.endDate ? Math.max(0, daysBetween(s.startDate, s.endDate) + 1 - days) : 0;
51|   return daysBetween(s.startDate, dateKey) + 1 - paused;
52| }
53| 
54| const weekOf = (day: number, weeks: number) => Math.min(weeks, Math.max(1, Math.ceil(day / 7)));
55| 
56| /** What «Mi plan» shows for a bought plan on `today` (the phone's date key); null for a state with nothing to run. */
57| export function planRunView(s: PlanRunService, today: string): PlanRunView | null {
58|   const weeks = planWeeks(s.product);
59|   if (weeks === 0) return null;
60|   const days = weeks * 7;
61|   if (s.state === 'delivered') return { kind: 'start' };
62|   if (s.state === 'finished') return { kind: 'finished', endDate: s.endDate };
63|   if (s.state === 'paused' && s.startDate && s.pausedAt !== null) {
64|     const pausedOn = drDateKey(s.pausedAt);
65|     // The server ends a pause once it has lasted PAUSE_MAX_DAYS started days (pauseDaysUsed rounds up): that is just past
66|     // 13 full days after it began (server/src/lib/planStore.ts, applyTime).
67|     return { kind: 'paused', week: weekOf(dayOn(s, pausedOn, days), weeks), weeks, pausedOn, resumesBy: drDateKey(s.pausedAt + (PAUSE_MAX_DAYS - 1) * DAY_MS + 1) };
68|   }
69|   if (s.state === 'active' && s.startDate) {
70|     if (today < s.startDate) return { kind: 'upcoming', startDate: s.startDate, weeks, endDate: s.endDate };
71|     const endDate = s.endDate ?? addDays(s.startDate, days - 1);
72|     // Past the last day but not synced yet: the server will say «finished» on the next sync.
73|     if (today > endDate) return { kind: 'finished', endDate };
74|     const day = Math.min(days, Math.max(1, dayOn(s, today, days)));
75|     const daysLeft = daysBetween(today, endDate);
76|     return {
77|       kind: 'running',
78|       week: weekOf(day, weeks),
79|       weeks,
80|       day,
81|       days,
82|       endDate,
83|       daysLeft,
84|       nearEnd: daysLeft <= NEAR_END_DAYS,
85|       canPause: s.pausesUsed < PAUSES_PER_PLAN,
86|     };
87|   }
88|   return null;
89| }
90| 
91| /** Day 1 offered to the client: today or tomorrow (the server accepts only those, in Dominican time). */
92| export function startDateFor(today: string, tomorrow: boolean): string {
93|   return tomorrow ? addDays(today, 1) : today;
94| }
```

### FILE: src/lib/planService.ts (commit 47f19869)
```ts
  1| import type { ProductKind } from './plans';
  2| 
  3| /*
  4|  * The states of a purchased service (a round of the guide or a plan), proposal v2, section 5. Pure
  5|  * functions; the phone's copy lives in src/db/planRepo.ts. In phase B the server decides every change
  6|  * except the two the phone makes; in phase A there is no server, so only the EXAMPLE service may take
  7|  * the server's steps on the phone (and it never reaches a paid state for real).
  8|  */
  9| 
 10| export const SERVICE_STATES = [
 11|   'requirements',
 12|   'not_eligible',
 13|   'eligible',
 14|   'payment_pending',
 15|   'cancelled',
 16|   'paid',
 17|   'form_pending',
 18|   'in_review',
 19|   'not_viable',
 20|   'assigned',
 21|   'delivered',
 22|   'active',
 23|   'paused',
 24|   'finished',
 25|   'refunded',
 26|   'deleted',
 27| ] as const;
 28| export type ServiceState = (typeof SERVICE_STATES)[number];
 29| 
 30| export type Actor = 'phone' | 'server';
 31| 
 32| type Step = { to: ServiceState; by: Actor; kind?: ProductKind };
 33| 
 34| /**
 35|  * Allowed changes (proposal v2, section 5). «cancelled» is the end of «payment pending» when the store
 36|  * cancels: the table names it but has no row for it, so it is added here as a final state. A refund can
 37|  * come from any state after paying, as the refund policy says (src/lib/refunds.ts, 5 October 2026): in
 38|  * full for any reason in the first 14 days; after that, in full while nothing is sent or the challenge is
 39|  * not started, in part once something is.
 40|  */
 41| const STEPS: Record<ServiceState, Step[]> = {
 42|   requirements: [
 43|     { to: 'eligible', by: 'phone' },
 44|     { to: 'not_eligible', by: 'phone' },
 45|   ],
 46|   not_eligible: [],
 47|   eligible: [{ to: 'payment_pending', by: 'phone' }],
 48|   payment_pending: [
 49|     { to: 'paid', by: 'server' },
 50|     { to: 'cancelled', by: 'server' },
 51|   ],
 52|   cancelled: [],
 53|   paid: [
 54|     { to: 'form_pending', by: 'server', kind: 'plan' },
 55|     { to: 'assigned', by: 'server', kind: 'guide' },
 56|     { to: 'refunded', by: 'server' },
 57|   ],
 58|   form_pending: [
 59|     { to: 'in_review', by: 'server' },
 60|     { to: 'refunded', by: 'server' },
 61|   ],
 62|   in_review: [
 63|     { to: 'delivered', by: 'server' },
 64|     // A renewal whose reused form was deleted asks for the form again (server: reaskMissingRenewalForms).
 65|     { to: 'form_pending', by: 'server', kind: 'plan' },
 66|     { to: 'not_viable', by: 'server' },
 67|     { to: 'refunded', by: 'server' },
 68|   ],
 69|   not_viable: [{ to: 'refunded', by: 'server' }],
 70|   assigned: [
 71|     { to: 'active', by: 'server' },
 72|     { to: 'refunded', by: 'server' },
 73|   ],
 74|   delivered: [
 75|     { to: 'active', by: 'server' },
 76|     { to: 'refunded', by: 'server' },
 77|   ],
 78|   active: [
 79|     { to: 'paused', by: 'server' },
 80|     { to: 'finished', by: 'server' },
 81|     { to: 'refunded', by: 'server' },
 82|   ],
 83|   paused: [
 84|     { to: 'active', by: 'server' },
 85|     { to: 'finished', by: 'server' },
 86|     { to: 'refunded', by: 'server' },
 87|   ],
 88|   finished: [],
 89|   refunded: [],
 90|   deleted: [],
 91| };
 92| 
 93| export function isServiceState(value: unknown): value is ServiceState {
 94|   return typeof value === 'string' && (SERVICE_STATES as readonly string[]).includes(value);
 95| }
 96| 
 97| /** Whether `actor` may move a service of this kind from `from` to `to`. Any state can go to «deleted». */
 98| export function canTransition(from: ServiceState, to: ServiceState, actor: Actor, kind: ProductKind): boolean {
 99|   if (to === 'deleted') return from !== 'deleted';
100|   return STEPS[from].some((s) => s.to === to && s.by === actor && (!s.kind || s.kind === kind));
101| }
102| 
103| /** Who may act: the phone, or the server; for the example only, the phone stands in for the server. */
104| export function mayAct(actor: Actor, example: boolean): Actor[] {
105|   return actor === 'phone' && example ? ['phone', 'server'] : [actor];
106| }
107| 
108| /** The next state, or an error naming the forbidden change. */
109| export function transition(from: ServiceState, to: ServiceState, actor: Actor, kind: ProductKind, example = false): ServiceState {
110|   if (mayAct(actor, example).some((a) => canTransition(from, to, a, kind))) return to;
111|   throw new Error(`service_transition:${from}->${to}`);
112| }
```

### FILE: src/lib/planSync.ts (commit 08d9ead4)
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
 45|   /** Display only (DM-03): a renewal whose last form was more than 6 months old, so a new form is asked. */
 46|   formTooOld?: boolean;
 47| };
 48| 
 49| const DATE = /^\d{4}-\d{2}-\d{2}$/;
 50| const ID = /^[A-Za-z0-9_-]{8,64}$/;
 51| const TARGET = /^(?:meal:\d{1,3}:(?:breakfast|lunch|snack|dinner)|set:\d{1,3}:\d{1,2}:\d{1,2}|day:\d{1,3})$/;
 52| 
 53| const int = (v: unknown, min = 0): v is number => Number.isInteger(v) && (v as number) >= min;
 54| const dateOrNull = (v: unknown): v is string | null => v === null || (typeof v === 'string' && DATE.test(v));
 55| 
 56| /** A service as the server sent it, or null if any field is not what the app expects. */
 57| export function parseServerService(raw: unknown): ServerService | null {
 58|   if (!raw || typeof raw !== 'object') return null;
 59|   const s = raw as Record<string, unknown>;
 60|   if (typeof s.id !== 'string' || !ID.test(s.id) || !isProductId(s.product) || !isServiceState(s.state)) return null;
 61|   if (s.kind !== 'guide' && s.kind !== 'plan') return null;
 62|   if (!int(s.round, 1) || !int(s.pausesUsed) || !int(s.epoch) || !int(s.validUntil) || !int(s.serverTime)) return null;
 63|   if (!dateOrNull(s.startDate) || !dateOrNull(s.endDate)) return null;
 64|   if (s.template !== null && typeof s.template !== 'string') return null;
 65|   if (s.pausedAt !== null && !int(s.pausedAt)) return null;
 66|   if (typeof s.signature !== 'string' || !Array.isArray(s.marks)) return null;
 67|   const marks: ServerMark[] = [];
 68|   for (const m of s.marks) {
 69|     if (!m || typeof m !== 'object') return null;
 70|     const { target, done } = m as Record<string, unknown>;
 71|     if (typeof target !== 'string' || !TARGET.test(target) || typeof done !== 'boolean') return null;
 72|     marks.push({ target, done });
 73|   }
 74|   return {
 75|     id: s.id,
 76|     product: s.product,
 77|     kind: s.kind,
 78|     state: s.state,
 79|     round: s.round as number,
 80|     template: (s.template as string | null) ?? null,
 81|     startDate: s.startDate as string | null,
 82|     endDate: s.endDate as string | null,
 83|     pausesUsed: s.pausesUsed as number,
 84|     pausedAt: (s.pausedAt as number | null) ?? null,
 85|     epoch: s.epoch as number,
 86|     validUntil: s.validUntil as number,
 87|     serverTime: s.serverTime as number,
 88|     signature: s.signature,
 89|     marks,
 90|     ...(maybeCoachId(s.coach) ? { coach: maybeCoachId(s.coach)! } : {}),
 91|     ...(s.dueFrom === null || int(s.dueFrom, 1) ? { dueFrom: s.dueFrom as number | null } : {}),
 92|     ...(typeof s.renewal === 'boolean' ? { renewal: s.renewal } : {}),
 93|     ...(typeof s.formTooOld === 'boolean' ? { formTooOld: s.formTooOld } : {}),
 94|   };
 95| }
 96| 
 97| /** The exact text the server signs (server/src/lib/plans.ts, signedText). */
 98| export function serviceSignedText(appUserId: string, s: Pick<ServerService, 'id' | 'product' | 'state' | 'startDate' | 'endDate' | 'validUntil' | 'epoch' | 'serverTime'>): string {
 99|   return [
100|     'come-feliz/plan-service/v1',
101|     appUserId,
102|     s.id,
103|     s.product,
104|     s.state,
105|     s.startDate ?? '',
106|     s.endDate ?? '',
107|     String(s.validUntil),
108|     String(s.epoch),
109|     String(s.serverTime),
110|   ].join('\n');
111| }
112| 
113| export { fromBase64Url };
114| 
115| /**
116|  * Whether the server signed this service for this account. A missing or wrong public key, signature or
117|  * account is «not signed»: such a service is never stored.
118|  */
119| export function verifyServiceSignature(appUserId: string, s: ServerService, publicKey: string): boolean {
120|   const key = fromBase64Url(publicKey);
121|   const signature = fromBase64Url(s.signature);
122|   if (!key || key.length !== 32 || !signature || signature.length !== 64) return false;
123|   try {
124|     return ed25519.verify(signature, new TextEncoder().encode(serviceSignedText(appUserId, s)), key);
125|   } catch {
126|     return false;
127|   }
128| }
129| 
130| /** The phone's clock does not rule: if it is behind the last time signed by the server, that one is used. */
131| export function effectiveNow(deviceNow: number, lastServerTime: number | null): number {
132|   return lastServerTime !== null && lastServerTime > deviceNow ? lastServerTime : deviceNow;
133| }
134| 
135| /** States in which the service can be shown and used (server: ACCESS_STATES). */
136| export const ACCESS_STATES: readonly ServiceState[] = ['assigned', 'delivered', 'active', 'paused'];
137| 
138| /** Whether the service may be used now: a state with access and within its signed «valid until». */
139| export function hasAccess(s: { state: ServiceState; validUntil: number | null }, now: number): boolean {
140|   return ACCESS_STATES.includes(s.state) && s.validUntil !== null && now <= s.validUntil;
141| }
142| 
143| export type EventRejection = 'bad_event' | 'not_found' | 'stale_epoch' | 'not_markable' | 'bad_day' | 'id_in_use';
144| 
145| /** At most this many events per request (server: MAX_EVENTS_PER_REQUEST). */
146| export const EVENTS_PER_REQUEST = 200;
147| 
148| export function chunks<T>(list: readonly T[], size = EVENTS_PER_REQUEST): T[][] {
149|   const out: T[][] = [];
150|   for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
151|   return out;
152| }
```

### FILE: src/lib/planSyncRunner.ts (commit 08d9ead4)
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
 46| /** The kv key that says a renewal asked for a new form because the last one is more than 6 months old (DM-03). */
 47| export function planFormTooOldKey(serviceId: string): string {
 48|   return `planFormTooOld:${serviceId}`;
 49| }
 50| 
 51| /**
 52|  * The display labels of each plan, from the last sync: who attends it, whether it renews an earlier plan, and the date it
 53|  * arrives at the latest (2 business days from `dueFrom`: its form, or the payment of a renewal that reuses the earlier form).
 54|  */
 55| export async function saveServiceLabels(services: readonly ServerService[]): Promise<void> {
 56|   for (const s of services) {
 57|     if (s.coach) await kvSet(planCoachKey(s.id), s.coach);
 58|     if (s.renewal === true) await kvSet(planRenewalKey(s.id), true);
 59|     if (s.formTooOld === true) await kvSet(planFormTooOldKey(s.id), true);
 60|     else if (s.formTooOld === false) await kvDelete(planFormTooOldKey(s.id));
 61|     if (s.state === 'in_review' && typeof s.dueFrom === 'number') await kvSet(planDueKey(s.id), planDeliveryDate(s.dueFrom));
 62|     // A renewal asked for its form again has no date until the new form arrives (a date from the old form would be wrong).
 63|     if (s.state === 'form_pending' && s.dueFrom === null) await kvDelete(planDueKey(s.id));
 64|   }
 65| }
 66| 
 67| const defaults: PlanSyncDeps = {
 68|   enabled: FEATURES.plansStore,
 69|   publicKey: PLANS_PUBLIC_KEY,
 70|   now: Date.now,
 71|   account: async () => (await getLinkedAccount())?.appUserId ?? null,
 72|   pending: pendingSyncEvents,
 73|   sendEvents: plansEvents,
 74|   confirm: confirmEvents,
 75|   drop: dropEvents,
 76|   fetchServices: plansSync,
 77|   save: saveServerServices,
 78|   saveCoaches: saveServiceLabels,
 79| };
 80| 
 81| /** Each service checked: parsed and signed by the server for this account; null if any one is not. */
 82| export function verifiedServices(account: string, raw: readonly unknown[], publicKey: string): ServerService[] | null {
 83|   const out: ServerService[] = [];
 84|   for (const item of raw) {
 85|     const s = parseServerService(item);
 86|     if (!s || !verifyServiceSignature(account, s, publicKey)) return null;
 87|     out.push(s);
 88|   }
 89|   return out;
 90| }
 91| 
 92| export async function runPlanSync(deps: PlanSyncDeps): Promise<PlanSyncOutcome> {
 93|   const at = deps.now();
 94|   if (!deps.enabled || !deps.publicKey) return { status: 'off', at };
 95|   try {
 96|     const account = await deps.account();
 97|     if (!account) return { status: 'no_account', at };
 98|     for (const group of chunks(await deps.pending(account))) {
 99|       const res = await deps.sendEvents(group.map((e) => ({ id: e.id, serviceId: e.serviceId, target: e.target, done: e.done, epoch: e.epoch, at: e.createdAt })));
100|       await deps.confirm(res.accepted, deps.now());
101|       await deps.drop(res.rejected.map((r) => r.id));
102|     }
103|     const answer = await deps.fetchServices();
104|     // An answer without a list cannot be trusted: storing «no services» would delete the bought ones from the phone.
105|     if (!Array.isArray(answer.services)) return { status: 'error', at };
106|     const services = verifiedServices(account, answer.services, deps.publicKey);
107|     if (!services) return { status: 'bad_signature', at };
108|     // The account may have changed while we waited: never store one account's services under another.
109|     if ((await deps.account()) !== account) return { status: 'no_account', at };
110|     await deps.save(account, services, deps.now());
111|     await deps.saveCoaches?.(services).catch(() => undefined);
112|     return { status: 'ok', purchasesChecked: answer.purchasesChecked === true, at };
113|   } catch (error) {
114|     return { status: error instanceof ApiError && (error.code === 'network' || error.status === 0) ? 'offline' : 'error', at };
115|   }
116| }
117| 
118| let running: Promise<PlanSyncOutcome> | null = null;
119| 
120| /** Syncs now, or joins the sync already running. Never throws. */
121| export function syncPlans(deps: PlanSyncDeps = defaults): Promise<PlanSyncOutcome> {
122|   if (!running) {
123|     running = runPlanSync(deps).finally(() => {
124|       running = null;
125|     });
126|   }
127|   return running;
128| }
129| 
130| /** Stores one service the server just answered with (activate, pause, resume), if its signature checks out. */
131| export async function storeServiceAnswer(raw: unknown, deps: Pick<PlanSyncDeps, 'account' | 'publicKey' | 'now'> = defaults): Promise<ServerService | null> {
132|   const account = await deps.account();
133|   if (!account) return null;
134|   const services = verifiedServices(account, [raw], deps.publicKey);
135|   if (!services) return null;
136|   await saveServerService(account, services[0], deps.now());
137|   return services[0];
138| }
```

### FILE: src/lib/planTemplates.ts (commit b528acda)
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
 11| import type { ServiceLine } from './serviceCatalog';
 12| 
 13| export const PLAN_TEMPLATE_IDS = ['base-4', 'secado', 'gluteos-casa', 'continuidad-8', 'aumento', 'gluteos-gimnasio'] as const;
 14| export type PlanTemplateId = (typeof PLAN_TEMPLATE_IDS)[number];
 15| export type PlanTemplateLocale = 'es' | 'en';
 16| 
 17| /** Each template's length; the Central offers only those of the purchase's length (a test checks it against the files). */
 18| export const PLAN_TEMPLATE_WEEKS: Readonly<Record<PlanTemplateId, 4 | 8>> = {
 19|   'base-4': 4,
 20|   secado: 4,
 21|   'gluteos-casa': 4,
 22|   'continuidad-8': 8,
 23|   aumento: 8,
 24|   'gluteos-gimnasio': 8,
 25| };
 26| 
 27| /**
 28|  * The templates for a purchase of `weeks` weeks: those of the same length, or all when the length is not 4 or 8. Ignores the
 29|  * line: the Central uses templatesFor, which also filters by line.
 30|  */
 31| export function templatesForWeeks(weeks: number | null | undefined): PlanTemplateId[] {
 32|   const same = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
 33|   return same.length ? same : [...PLAN_TEMPLATE_IDS];
 34| }
 35| 
 36| /**
 37|  * The catalogue line each template belongs to (src/lib/serviceCatalog.ts): the Glúteos templates are for Plan Glúteos only,
 38|  * the others for Plan completo. Every template has both a diet and a routine, so Solo dieta and Solo rutina get the matching
 39|  * part of a Plan completo template (templatePart), never a whole one.
 40|  */
 41| export const PLAN_TEMPLATE_LINES: Readonly<Record<PlanTemplateId, 'plan' | 'gluteos'>> = {
 42|   'base-4': 'plan',
 43|   secado: 'plan',
 44|   'gluteos-casa': 'gluteos',
 45|   'continuidad-8': 'plan',
 46|   aumento: 'plan',
 47|   'gluteos-gimnasio': 'gluteos',
 48| };
 49| 
 50| /** Which part of a template a purchase uses: all of it, or only its meals (Solo dieta) or only its routine (Solo rutina). */
 51| export type PlanTemplatePart = 'full' | 'diet' | 'routine';
 52| export type PlanTemplateChoice = { id: PlanTemplateId; part: PlanTemplatePart };
 53| 
 54| /**
 55|  * The templates the Central offers for a purchase of line `line` and `weeks` weeks (GPT-053): Plan completo gets the Plan
 56|  * completo templates, Plan Glúteos the Glúteos ones, Solo dieta the diet part and Solo rutina the routine part of the Plan
 57|  * completo ones; of the same length, or every one of the line when none has that length. A reto, an unknown line or no line
 58|  * gets none: better no template than a wrong one.
 59|  */
 60| export function templatesFor(line: ServiceLine | string | null | undefined, weeks: number | null | undefined): PlanTemplateChoice[] {
 61|   const source: 'plan' | 'gluteos' | null = line === 'plan' || line === 'solo-dieta' || line === 'solo-rutina' ? 'plan' : line === 'gluteos' ? 'gluteos' : null;
 62|   if (!source) return [];
 63|   const part: PlanTemplatePart = line === 'solo-dieta' ? 'diet' : line === 'solo-rutina' ? 'routine' : 'full';
 64|   const ofLine = PLAN_TEMPLATE_IDS.filter((id) => PLAN_TEMPLATE_LINES[id] === source);
 65|   const same = ofLine.filter((id) => PLAN_TEMPLATE_WEEKS[id] === weeks);
 66|   return (same.length ? same : ofLine).map((id) => ({ id, part }));
 67| }
 68| 
 69| /** The daily totals sentence of a template's day note (ES «Totales diarios aproximados: …», EN «Estimated daily totals: …»). */
 70| const TOTALS = /(?:Totales diarios aproximados|Estimated daily totals):[^\n]*?(?:Grasa|Fat) [\d.,]+ g\./;
 71| 
 72| /**
 73|  * Only one part of a template: «diet» keeps the meals and the daily totals; «routine» keeps the exercises and the day's
 74|  * training note, without the meals or their totals (a rest day keeps its note). «full» is the template as it is.
 75|  */
 76| export function templatePart(plan: PlanContent, part: PlanTemplatePart): PlanContent {
 77|   if (part === 'full') return plan;
 78|   const days = plan.days.map((d) => {
 79|     const totals = d.note?.match(TOTALS)?.[0] ?? '';
 80|     if (part === 'diet') return { label: d.label, ...(d.meals?.length ? { meals: d.meals } : {}), ...(totals ? { note: totals } : {}) };
 81|     const rest = (d.note ?? '').replace(TOTALS, '').replace(/\s+\n|\n\s+/g, '\n').trim();
 82|     return { label: d.label, ...(d.exercises?.length ? { exercises: d.exercises } : {}), ...(rest ? { note: rest } : {}) };
 83|   });
 84|   return parsePlanContent({ ...plan, notes: undefined, ...partNotes(plan.notes, part), days });
 85| }
 86| 
 87| /** Paragraphs of a template's notes that only concern the meals (portion weights). */
 88| const DIET_NOTE = /^(Pesos de porción|Weights are edible portions)/;
 89| /** Paragraphs that only concern the training: the equipment and the week-by-week progression. */
 90| const ROUTINE_NOTE = /^(Equipo:|Equipment:|Semanas? \d|Weeks? \d)/;
 91| 
 92| /**
 93|  * The plan notes for one part: «diet» drops the training aim (the first paragraph), the equipment and the weekly training
 94|  * steps; «routine» drops the portion weights. The adult-example notice and the order of the weeks stay in both.
 95|  */
 96| function partNotes(notes: string | undefined, part: 'diet' | 'routine'): { notes?: string } {
 97|   if (!notes) return {};
 98|   const kept = notes
 99|     .split(/\n\s*\n/)
100|     .filter((para, i) => (part === 'diet' ? i > 0 && !ROUTINE_NOTE.test(para.trim()) : !DIET_NOTE.test(para.trim())))
101|     .join('\n\n')
102|     .trim();
103|   return kept ? { notes: kept } : {};
104| }
105| 
106| /** What the Central's list shows for each part. */
107| export const PLAN_TEMPLATE_PART_LABELS: Readonly<Record<PlanTemplatePart, string>> = { full: '', diet: ' · solo la dieta', routine: ' · solo la rutina' };
108| 
109| /** What the Central's list shows for each one (Spanish, as the Central is). */
110| export const PLAN_TEMPLATE_LABELS: Readonly<Record<PlanTemplateId, string>> = {
111|   'base-4': 'Base · 4 semanas (principiante)',
112|   secado: 'Secado · 4 semanas (principiante)',
113|   'gluteos-casa': 'Glúteos en casa · 4 semanas (principiante, con mancuerna)',
114|   'continuidad-8': 'Continuidad · 8 semanas',
115|   aumento: 'Aumento · 8 semanas',
116|   'gluteos-gimnasio': 'Glúteos en gimnasio · 8 semanas',
117| };
118| 
119| function raw(id: PlanTemplateId, locale: PlanTemplateLocale): unknown {
120|   switch (`${id}.${locale}`) {
121|     case 'base-4.es': return require('../data/planTemplates/base-4.es.json');
122|     case 'base-4.en': return require('../data/planTemplates/base-4.en.json');
123|     case 'secado.es': return require('../data/planTemplates/secado.es.json');
124|     case 'secado.en': return require('../data/planTemplates/secado.en.json');
125|     case 'gluteos-casa.es': return require('../data/planTemplates/gluteos-casa.es.json');
126|     case 'gluteos-casa.en': return require('../data/planTemplates/gluteos-casa.en.json');
127|     case 'continuidad-8.es': return require('../data/planTemplates/continuidad-8.es.json');
128|     case 'continuidad-8.en': return require('../data/planTemplates/continuidad-8.en.json');
129|     case 'aumento.es': return require('../data/planTemplates/aumento.es.json');
130|     case 'aumento.en': return require('../data/planTemplates/aumento.en.json');
131|     case 'gluteos-gimnasio.es': return require('../data/planTemplates/gluteos-gimnasio.es.json');
132|     case 'gluteos-gimnasio.en': return require('../data/planTemplates/gluteos-gimnasio.en.json');
133|     default: throw new Error(`unknown_template:${id}.${locale}`);
134|   }
135| }
136| 
137| export function isPlanTemplateId(v: unknown): v is PlanTemplateId {
138|   return typeof v === 'string' && (PLAN_TEMPLATE_IDS as readonly string[]).includes(v);
139| }
140| 
141| /** The template as a checked plan (the same parser the app and the Central use). */
142| export function planTemplate(id: PlanTemplateId, locale: PlanTemplateLocale): PlanContent {
143|   return parsePlanContent(raw(id, locale));
144| }
```

### FILE: src/lib/plans.ts (commit 08d9ead4)
```ts
  1| import { entryByAppId, lineOf, SERVICE_ENTRIES, storedKind, type ServiceLine, type StoredServiceKind } from './serviceCatalog';
  2| import type { Profile } from './types';
  3| 
  4| /*
  5|  * «Retos y planes» (proposal v2, 3 October 2026; phase A): the products and the health requirements
  6|  * answered BEFORE paying (audit E01). Pure functions; the screens are src/app/plan-*.tsx. The
  7|  * questions are examples until the final ones are set (audit V08, V09); there is no nutritionist review: the coaches prepare the plans.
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
145|  *   - null: nothing open, or the same line running (that is a renewal: same line, the form is not asked again unless it is
146|  *     more than 6 months old, DM-03).
147|  * Retos never conflict.
148|  */
149| export function planConflict(product: ProductId, services: readonly { product: ProductId; state: string }[]): 'other_line' | 'not_started' | null {
150|   if (productKind(product) !== 'plan') return null;
151|   const open = services.filter((s) => productKind(s.product) === 'plan' && OPEN_PLAN_STATES.includes(s.state));
152|   if (open.some((s) => productLine(s.product) !== productLine(product))) return 'other_line';
153|   if (open.some((s) => NOT_STARTED_PLAN_STATES.includes(s.state))) return 'not_started';
154|   return null;
155| }
156| 
157| /** What a «yes» does: «exclude» = not this product; «review» = a health professional first. */
158| export type QuestionEffect = 'exclude' | 'review';
159| export type EligibilityQuestion = { id: string; effect: QuestionEffect; onlyFemale?: boolean };
160| 
161| /** Version of the questions, kept with each result (proposal v2, section 6). */
162| export const ELIGIBILITY_VERSION = 'ejemplo-2026-10-03';
163| 
164| /**
165|  * Example questions. Medications are asked one by one (audit V09). Owner's rule (4 October 2026):
166|  * nothing in the app may depend on someone else, such as a doctor's approval, so every «yes» excludes;
167|  * «review» stays possible in the code but no question uses it.
168|  */
169| export const ELIGIBILITY_QUESTIONS: EligibilityQuestion[] = [
170|   { id: 'pregnancy', effect: 'exclude', onlyFemale: true },
171|   { id: 'eatingDisorder', effect: 'exclude' },
172|   { id: 'kidney', effect: 'exclude' },
173|   { id: 'glucoseMeds', effect: 'exclude' },
174|   { id: 'heart', effect: 'exclude' },
175| ];
176| 
177| /** The questions for this person: pregnancy is not asked to men. */
178| export function questionsFor(profile: Pick<Profile, 'sex'> | null): EligibilityQuestion[] {
179|   return ELIGIBILITY_QUESTIONS.filter((q) => !q.onlyFemale || profile?.sex !== 'male');
180| }
181| 
182| export type Eligibility = 'incomplete' | 'eligible' | 'not_eligible' | 'needs_review';
183| export type Answers = Record<string, boolean | undefined>;
184| 
185| /**
186|  * The result of the requirements. Only «eligible» can go on to buy; «needs_review» never opens another
187|  * way to buy, not even through the coach, without a written professional protocol (audit V09).
188|  */
189| export function evaluateEligibility(questions: EligibilityQuestion[], answers: Answers, consent: boolean): Eligibility {
190|   if (!consent || questions.some((q) => typeof answers[q.id] !== 'boolean')) return 'incomplete';
191|   if (questions.some((q) => q.effect === 'exclude' && answers[q.id])) return 'not_eligible';
192|   if (questions.some((q) => q.effect === 'review' && answers[q.id])) return 'needs_review';
193|   return 'eligible';
194| }
195| 
196| export type StartTab = 'today' | 'plans';
197| 
198| export function sanitizeStartTab(value: unknown): StartTab {
199|   return value === 'plans' ? 'plans' : 'today';
200| }
201| 
202| let startHandled = false;
203| 
204| /**
205|  * Where the app opens (the two paths of the first screen, changeable in Settings): «Retos y planes»
206|  * is opened once per launch, the first time «Hoy» shows. Never without the preview flag.
207|  */
208| export function takeStartRedirect(startTab: StartTab, enabled: boolean): boolean {
209|   if (startHandled) return false;
210|   startHandled = true;
211|   return enabled && startTab === 'plans';
212| }
213| 
214| /** For tests only. */
215| export function resetStartRedirect(): void {
216|   startHandled = false;
217| }
```

### FILE: src/lib/plansPreviewContent.ts (commit e60ebc15)
```ts
 1| import { referencePriceUsd, type ProductId } from './plans';
 2| 
 3| /*
 4|  * Texts that only the preview builds may show (development, the internal «preview» profile and the QA app): «Aún no se
 5|  * ofrece en la app», the reference price in USD of a product that cannot be bought yet and the example notes. Store builds must not carry
 6|  * them (Apple 2.1(a), 2.3.1(a); audit of 7 Dec 2026, E6 and T4): src/config.ts loads this module behind a condition the
 7|  * build folds to false, so Metro leaves it out of the store bundle, and `npm run verify:store` fails if PREVIEW_MARKERS
 8|  * appear there.
 9|  */
10| 
11| /**
12|  * Strings `npm run verify:store` looks for in the store bundle: none may be there. Besides «Aún no se ofrece» and the reference
13|  * price, the four example notes (decision of 8 Dec 2026, L1-06): they live only here, never in src/i18n. No straight
14|  * apostrophe or closing bracket inside a marker (the script reads this list as plain text).
15|  */
16| export const PREVIEW_MARKERS = [
17|   'Aún no se ofrece en la app.',
18|   'Not offered in the app yet.',
19|   'come-feliz:reference-price-usd',
20|   'Contenido de ejemplo: los textos y las preguntas finales están pendientes. Todavía no se puede comprar nada.',
21|   'Example content: the final texts and questions are still pending. Nothing can be bought yet.',
22|   'Vista previa con contenido de ejemplo: los textos finales están pendientes y el precio definitivo lo pone la tienda. Todavía no se puede comprar.',
23|   'Preview with example content: the final texts are pending and the store sets the final price. You can’t buy yet.',
24|   'Preguntas de ejemplo: las definitivas estarán en la versión final de la app.',
25|   'Example questions: the final ones will be in the final version of the app.',
26|   'Comidas y rutina de ejemplo para probar cómo funciona: no son una guía validada. Lo que anotes queda en tu diario.',
27|   'Example meals and workout to try how it works: they are not a validated guide. What you log stays in your diary.',
28| ] as const;
29| 
30| /** Where an example note goes: the Planes tab, a product sheet, the requirements, the example challenge. */
31| export type ExampleNote = 'hub' | 'product' | 'eligibility' | 'guide';
32| const NOTE_INDEX: Record<ExampleNote, number> = { hub: 3, product: 5, eligibility: 7, guide: 9 };
33| 
34| /** The example note of a preview screen, in Spanish or English. */
35| export function exampleNote(which: ExampleNote, en: boolean): string {
36|   return PREVIEW_MARKERS[NOTE_INDEX[which] + (en ? 1 : 0)];
37| }
38| 
39| /** «Aún no se ofrece en la app.» after a row that cannot be opened yet. */
40| export function notOfferedText(en: boolean): string {
41|   return en ? PREVIEW_MARKERS[1] : PREVIEW_MARKERS[0];
42| }
43| 
44| /** The expected price of a product as the preview shows it (never a real store price): «150 USD»; null for an unknown one. */
45| export function referencePrice(product: ProductId): { amount: number; text: string; a11y: string; source: string } | null {
46|   const amount = referencePriceUsd(product);
47|   if (amount === null) return null;
48|   const text = `${amount} USD`;
49|   // `source` (PREVIEW_MARKERS[2]) is never shown: it only lets verify:store see whether this function reached a bundle.
50|   return { amount, text, a11y: text, source: PREVIEW_MARKERS[2] };
51| }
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

### FILE: src/lib/retoTipSource.ts (commit 92511914)
```ts
 1| import { FEATURES } from '../config';
 2| import { getBoughtGuide, getExampleService, lastServerTime, type PlanService } from '../db/planRepo';
 3| import { getLinkedAccount } from './accountState';
 4| import { dayForDate, guideDay, GUIDE_DAYS, type GuideDay } from './guideExample';
 5| import { toDateKey } from './dates';
 6| import { loadStoredTemplate } from './guideTemplateRuntime';
 7| import { tipText } from './guideTips';
 8| import { effectiveNow, hasAccess } from './planSync';
 9| import { productKind, type GuideGoal } from './plans';
10| import type { QuietHours } from './reminderPlan';
11| import { retoTipNotices, type RetoTipNotice } from './retoTips';
12| import type { Locale, MealType } from './types';
13| 
14| /*
15|  * The phone side of «Mensajes diarios del reto» (retoTips.ts): which challenge is running, the same one the challenge screen
16|  * shows (src/app/guide.tsx: the bought one, else the example), and its tips in the reminders' language. Read by notifications.ts
17|  * each time the reminders are planned; nothing here touches the network.
18|  */
19| 
20| /** The challenge that is running: started (active, with its day 1) and, when bought, still within its signed «valid until». */
21| async function runningChallenge(): Promise<PlanService | null> {
22|   if (!FEATURES.plansPreview && !FEATURES.plansStore) return null;
23|   const account = FEATURES.plansStore ? ((await getLinkedAccount())?.appUserId ?? null) : null;
24|   const bought = account ? await getBoughtGuide(account) : null;
25|   // The example challenge only in the preview; a store build that sells retos plans the bought one's tips.
26|   const s = bought ?? (FEATURES.plansPreview ? await getExampleService() : null);
27|   if (!s || productKind(s.product) !== 'guide' || s.state !== 'active' || !s.startDate) return null;
28|   if (bought && !hasAccess(bought, effectiveNow(Date.now(), await lastServerTime()))) return null;
29|   return s;
30| }
31| 
32| /** The next daily notices of the running challenge, or none (no challenge running, it is over, or its days have no tips). */
33| export async function retoTipPlan(now: Date, quiet: QuietHours | undefined, locale: Locale): Promise<RetoTipNotice[]> {
34|   const challenge = await runningChallenge();
35|   if (!challenge?.startDate) return [];
36|   // The challenge Marcos published (checked and stored), before reading its tips: never the example's over his days.
37|   await loadStoredTemplate();
38|   const goal = challenge.product === 'guide_bulk' ? 'bulk' : 'cut';
39|   return retoTipNotices({ startDate: challenge.startDate, now, quiet, tipFor: (day) => tipText(guideDay(goal, day).tip, locale) });
40| }
41| 
42| /**
43|  * L2-23: the running challenge's day today, for the «Día N de tu reto» card on Hoy: its day number, its goal and that day's
44|  * content (from the published challenge when there is one). Null when no challenge is running or today is outside its 28 days.
45|  */
46| export async function retoToday(now: Date): Promise<{ day: number; goal: GuideGoal; content: GuideDay } | null> {
47|   const challenge = await runningChallenge();
48|   if (!challenge?.startDate) return null;
49|   const day = dayForDate(challenge.startDate, toDateKey(now));
50|   if (day < 1 || day > GUIDE_DAYS) return null;
51|   await loadStoredTemplate();
52|   const goal: GuideGoal = challenge.product === 'guide_bulk' ? 'bulk' : 'cut';
53|   return { day, goal, content: guideDay(goal, day) };
54| }
55| 
56| /** The meal of the day that fits `slot` (the time of day); else the next one of the day, else its first. */
57| export function retoMealFor(content: GuideDay, slot: MealType): GuideDay['meals'][number] | null {
58|   const order: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner'];
59|   const exact = content.meals.find((m) => m.meal === slot);
60|   if (exact) return exact;
61|   const at = order.indexOf(slot);
62|   return content.meals.find((m) => order.indexOf(m.meal) > at) ?? content.meals[0] ?? null;
63| }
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
- src/lib/__tests__/checkinDraftPhotos.test.ts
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
- src/lib/__tests__/planPolicy.test.ts
- src/lib/__tests__/planPush.test.ts
- src/lib/__tests__/planRenewal.test.ts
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

