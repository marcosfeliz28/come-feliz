# Come Feliz — paquete 01-hoy-diario-c: Hoy y diario

Candidato: `wt/cand15` (fe10a6bb). Parte 3 de 3 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/lib/weighFrequency.ts
- src/lib/wins.ts
- src/store/app.ts

---

### FILE: src/lib/weighFrequency.ts (commit 9770723f)
```ts
 1| import { daysBetween } from './dates';
 2| 
 3| /*
 4|  * «¿Cada cuánto quieres pesarte?» (Ajustes). Decides how often the weight row shows on Today. Nothing is
 5|  * scheduled: the app has no weight reminder, so there is nothing else to switch off. Kept on the phone
 6|  * (kv `weighFrequency`, included in the backup like the other settings).
 7|  */
 8| 
 9| export const WEIGH_FREQUENCIES = ['daily', 'weekly', 'never'] as const;
10| export type WeighFrequency = (typeof WEIGH_FREQUENCIES)[number];
11| export const DEFAULT_WEIGH_FREQUENCY: WeighFrequency = 'daily';
12| export const WEIGH_KV = 'weighFrequency';
13| 
14| /** What was stored, or the default when it is missing or unknown. */
15| export function sanitizeWeighFrequency(raw: unknown): WeighFrequency {
16|   return (WEIGH_FREQUENCIES as readonly unknown[]).includes(raw) ? (raw as WeighFrequency) : DEFAULT_WEIGH_FREQUENCY;
17| }
18| 
19| /**
20|  * Whether Today shows the weight row. «Never»: never. «Daily»: always. «Weekly»: only when there is no
21|  * weigh-in in the last 7 days (today and the 6 days before). A weigh-in dated after today counts as recent.
22|  */
23| export function shouldShowWeightRow(frequency: WeighFrequency, lastWeightDate: string | null, today: string): boolean {
24|   if (frequency === 'never') return false;
25|   if (frequency === 'daily') return true;
26|   if (lastWeightDate === null) return true;
27|   return daysBetween(lastWeightDate, today) >= 7;
28| }
```

### FILE: src/lib/wins.ts (commit 9770723f)
```ts
 1| import { isValidDateKey } from './dates';
 2| 
 3| /*
 4|  * «Logros sin báscula» (improvement 8 of the 20 for calories and macros): what changes that the scale
 5|  * doesn't see. The person writes it down when they notice it («duermo mejor», «la ropa me queda mejor»).
 6|  * Nothing is computed or judged: it is their own diary of wins, kept on the phone (kv `nonScaleWins`,
 7|  * included in the backup like the rest of the kv) and never sent anywhere.
 8|  */
 9| 
10| export const WIN_KINDS = ['sleep', 'energy', 'clothes', 'stairs', 'mood', 'cooking', 'water', 'strength', 'other'] as const;
11| export type WinKind = (typeof WIN_KINDS)[number];
12| 
13| export type Win = { id: string; kind: WinKind; /** Own words; required for «other», optional note for the rest. */ text?: string; date: string };
14| 
15| export const WINS_KV = 'nonScaleWins';
16| export const WIN_LIMITS = { count: 300, textChars: 120 } as const;
17| 
18| const isKind = (v: unknown): v is WinKind => typeof v === 'string' && (WIN_KINDS as readonly string[]).includes(v);
19| 
20| /** What was stored, kept only where it is valid: newest first, within the limits. */
21| export function sanitizeWins(raw: unknown): Win[] {
22|   if (!Array.isArray(raw)) return [];
23|   const out: Win[] = [];
24|   const ids = new Set<string>();
25|   for (const r of raw) {
26|     if (!r || typeof r !== 'object') continue;
27|     const { id, kind, text, date } = r as Record<string, unknown>;
28|     if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id) || !isKind(kind) || typeof date !== 'string' || !isValidDateKey(date)) continue;
29|     const clean = typeof text === 'string' ? text.trim().slice(0, WIN_LIMITS.textChars) : '';
30|     if (kind === 'other' && !clean) continue;
31|     ids.add(id);
32|     out.push(clean ? { id, kind, text: clean, date } : { id, kind, date });
33|   }
34|   return sortWins(out).slice(0, WIN_LIMITS.count);
35| }
36| 
37| const sortWins = (list: Win[]) => [...list].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
38| 
39| /**
40|  * Adds a win. The same kind twice on the same day (without own words) is kept once: a second tap
41|  * doesn't double it. Returns the same list when the win is not valid.
42|  */
43| export function addWin(list: readonly Win[], win: Win): Win[] {
44|   const [clean] = sanitizeWins([win]);
45|   if (!clean) return [...list];
46|   if (!clean.text && list.some((w) => w.kind === clean.kind && w.date === clean.date && !w.text)) return [...list];
47|   return sortWins([clean, ...list.filter((w) => w.id !== clean.id)]).slice(0, WIN_LIMITS.count);
48| }
49| 
50| export function removeWin(list: readonly Win[], id: string): Win[] {
51|   return list.filter((w) => w.id !== id);
52| }
53| 
54| /** How many wins of each kind, most frequent first (only kinds with at least one). */
55| export function winCounts(list: readonly Win[]): { kind: WinKind; count: number }[] {
56|   const counts = new Map<WinKind, number>();
57|   for (const w of list) counts.set(w.kind, (counts.get(w.kind) ?? 0) + 1);
58|   return [...counts].map(([kind, count]) => ({ kind, count })).sort((a, b) => b.count - a.count || WIN_KINDS.indexOf(a.kind) - WIN_KINDS.indexOf(b.kind));
59| }
```

### FILE: src/store/app.ts (commit a3d8680c)
```ts
  1| import { create } from 'zustand';
  2| 
  3| import { kvGet, kvSet, kvSetMany } from '../db/repo';
  4| import { setLanguage as applyLanguage, type LanguageSetting } from '../i18n';
  5| import { APPEARANCE_KV, MOTION_KV, sanitizeAppearance, sanitizeMotionSetting, type AppearanceSetting, type MotionSetting } from '../lib/appearance';
  6| import { checkDeviceBinding } from '../lib/deviceBinding';
  7| import { calculateGoals } from '../lib/nutrition';
  8| import { sanitizeStartTab, type StartTab } from '../lib/plans';
  9| import { sanitizeProteinSplit, type ProteinSplit } from '../lib/proteinSplit';
 10| import type { QuietHours, WaterEvery } from '../lib/reminderPlan';
 11| import { resolveTier } from '../lib/tiers';
 12| import type { AccessService } from '../lib/access';
 13| import { ENTITLEMENT_IDS } from '../lib/serviceCatalog';
 14| import type { AppMode, Goals, Profile, TextSize, Tier } from '../lib/types';
 15| import { DEFAULT_WEIGH_FREQUENCY, sanitizeWeighFrequency, WEIGH_KV, type WeighFrequency } from '../lib/weighFrequency';
 16| import { goalOutOfRange, goalsForProfile, sanitizeDateTime, sanitizeGoals, sanitizeLanguage, sanitizeMode, sanitizeProfile, sanitizeReminders, sanitizeTextSize, sanitizeTier } from '../lib/validate';
 17| import { applyAppearance, applyTextSize, syncSystemScheme } from '../theme';
 18| 
 19| export type ReminderTime = { enabled: boolean; hour: number; minute: number };
 20| 
 21| export type ReminderSettings = {
 22|   breakfast: ReminderTime;
 23|   lunch: ReminderTime;
 24|   dinner: ReminderTime;
 25|   water: { enabled: boolean; everyHours: WaterEvery };
 26|   /** Rest time: no reminder goes off inside it (src/lib/reminderPlan.ts). */
 27|   quiet: QuietHours;
 28|   /** Days of the week with reminders, 0 Sunday … 6 Saturday. */
 29|   days: number[];
 30|   /**
 31|    * «Mensajes diarios del reto»: the running challenge's tip each day at 8:00 (src/lib/retoTips.ts). On unless turned off;
 32|    * it only goes off once the phone allows notifications.
 33|    */
 34|   retoTips: boolean;
 35| };
 36| 
 37| export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
 38| 
 39| export const DEFAULT_REMINDERS: ReminderSettings = {
 40|   breakfast: { enabled: false, hour: 8, minute: 0 },
 41|   lunch: { enabled: false, hour: 12, minute: 30 },
 42|   dinner: { enabled: false, hour: 19, minute: 0 },
 43|   water: { enabled: false, everyHours: 2 },
 44|   quiet: { enabled: false, start: 22 * 60, end: 7 * 60 },
 45|   days: ALL_DAYS,
 46|   retoTips: true,
 47| };
 48| 
 49| type AppState = {
 50|   ready: boolean;
 51|   profile: Profile | null;
 52|   goals: Goals | null;
 53|   language: LanguageSetting;
 54|   reminders: ReminderSettings;
 55|   /** Highest one-time plan bought through the stores (cached for offline starts). */
 56|   purchasedTier: Tier;
 57|   /** End of the Coach months redeemed with official store codes (cached for offline starts). */
 58|   coachUntil: string | null;
 59|   /** Active store entitlements (macros_avanzada, rutina_avanzada), cached for offline starts. */
 60|   toolEntitlements: string[];
 61|   /** The account's bought services, as stored on the phone (signed by the server): plans and retos grant while they last. */
 62|   accessServices: AccessService[];
 63|   /** AI photo credits as last reported by the server (null = unknown). */
 64|   credits: { granted: number; used: number; remaining: number } | null;
 65|   /** Increments whenever diary data changes so screens can reload. */
 66|   dataVersion: number;
 67|   /** Confetti when a logging streak reaches a milestone (the message is shown either way). */
 68|   celebrations: boolean;
 69|   /** Badges shown on «Tu constancia» (they can be hidden). */
 70|   showBadges: boolean;
 71|   /**
 72|    * The food traffic light (improvement 24). Off unless the person turns it on: its criteria await a
 73|    * professional review (owner's decision, 2 October 2026, with the redesign package).
 74|    */
 75|   showFoodLight: boolean;
 76|   /** The coach's message of the day on Today (on unless the person turns it off). */
 77|   showCoachTip: boolean;
 78|   /** «Sin números» (improvement 6): Today shows meals and words, not calories or macros. Off by default. */
 79|   hideNumbers: boolean;
 80|   /** Sencillo or Avanzado: which tools are shown (types.ts AppMode). */
 81|   mode: AppMode;
 82|   /** The app's text size (improvement 29). */
 83|   textSize: TextSize;
 84|   /** Protein wanted in each meal, decided by the person (Avanzado, improvement 19); null = off. */
 85|   proteinSplit: ProteinSplit | null;
 86|   /** The last bulk add (a copied or saved meal), offered for undo on the Today screen. */
 87|   undo: { message: string; ids: number[] } | null;
 88|   /** Where the app opens: «Hoy» or «Retos y planes» (only with FEATURES.plansPreview). */
 89|   startTab: StartTab;
 90|   /** How often Today asks for the weight: every day (the default), once a week or never (lib/weighFrequency.ts). */
 91|   weighFrequency: WeighFrequency;
 92|   /** «Apariencia»: follow the phone (default), always light or always dark. */
 93|   appearance: AppearanceSetting;
 94|   /** «Reducir movimiento»: follow the phone (default), always reduced (on) or never reduced (off). */
 95|   reduceMotion: MotionSetting;
 96| 
 97|   load: () => Promise<void>;
 98|   saveProfile: (profile: Profile) => Promise<void>;
 99|   saveGoals: (goals: Goals) => Promise<void>;
100|   setLanguage: (language: LanguageSetting) => Promise<void>;
101|   setReminders: (reminders: ReminderSettings) => Promise<void>;
102|   setPurchaseState: (state: { tier: Tier; coachUntil: string | null; entitlements?: string[] }) => Promise<void>;
103|   setAccessServices: (services: AccessService[]) => void;
104|   setCredits: (credits: AppState['credits']) => void;
105|   setCelebrations: (on: boolean) => Promise<void>;
106|   setShowBadges: (on: boolean) => Promise<void>;
107|   setShowFoodLight: (on: boolean) => Promise<void>;
108|   setShowCoachTip: (on: boolean) => Promise<void>;
109|   setHideNumbers: (on: boolean) => Promise<void>;
110|   setMode: (mode: AppMode) => Promise<void>;
111|   setTextSize: (size: TextSize) => Promise<void>;
112|   setProteinSplit: (split: ProteinSplit | null) => Promise<void>;
113|   setStartTab: (tab: StartTab) => Promise<void>;
114|   setWeighFrequency: (frequency: WeighFrequency) => Promise<void>;
115|   setAppearance: (appearance: AppearanceSetting) => Promise<void>;
116|   setReduceMotion: (setting: MotionSetting) => Promise<void>;
117|   setUndo: (undo: AppState['undo']) => void;
118|   touchData: () => void;
119|   /** Time used to decide whether Coach months are still active. */
120|   clock: number;
121|   tick: () => void;
122| };
123| 
124| export const useApp = create<AppState>((set, get) => ({
125|   ready: false,
126|   profile: null,
127|   goals: null,
128|   language: 'system',
129|   reminders: DEFAULT_REMINDERS,
130|   purchasedTier: 'free',
131|   coachUntil: null,
132|   toolEntitlements: [],
133|   accessServices: [],
134|   credits: null,
135|   dataVersion: 0,
136|   celebrations: true,
137|   showBadges: true,
138|   showFoodLight: false,
139|   showCoachTip: true,
140|   hideNumbers: false,
141|   mode: 'simple',
142|   textSize: 'normal',
143|   proteinSplit: null,
144|   startTab: 'today',
145|   undo: null,
146|   weighFrequency: DEFAULT_WEIGH_FREQUENCY,
147|   appearance: 'system',
148|   reduceMotion: 'system',
149|   clock: Date.now(),
150| 
151|   load: async () => {
152|     // A diary restored from another phone's backup drops what belonged to that phone (deviceBinding.ts).
153|     await checkDeviceBinding().catch((error: unknown) => console.warn('Device binding check failed', error));
154|     const [rawProfile, rawGoals, rawLanguage, rawReminders, rawTier, rawCoachUntil, rawCelebrations, rawMode, rawTextSize, rawShowBadges, rawProteinSplit, rawShowFoodLight, rawShowCoachTip, rawStartTab, rawHideNumbers, rawWeighFrequency, rawAppearance, rawReduceMotion, rawEntitlements] = await Promise.all([
155|       kvGet<unknown>('profile'),
156|       kvGet<unknown>('goals'),
157|       kvGet<unknown>('language'),
158|       kvGet<unknown>('reminders'),
159|       kvGet<unknown>('purchasedTier'),
160|       kvGet<unknown>('coachUntil'),
161|       kvGet<unknown>('celebrations'),
162|       kvGet<unknown>('appMode'),
163|       kvGet<unknown>('textSize'),
164|       kvGet<unknown>('showBadges'),
165|       kvGet<unknown>('proteinSplit'),
166|       kvGet<unknown>('showFoodLight'),
167|       kvGet<unknown>('showCoachTip'),
168|       kvGet<unknown>('startTab'),
169|       kvGet<unknown>('hideNumbers'),
170|       kvGet<unknown>(WEIGH_KV),
171|       kvGet<unknown>(APPEARANCE_KV),
172|       kvGet<unknown>(MOTION_KV),
173|       kvGet<unknown>('toolEntitlements'),
174|     ]);
175|     // Stored values are checked at runtime: anything invalid falls back to a safe default.
176|     const profile = sanitizeProfile(rawProfile);
177|     const goals = sanitizeGoals(rawGoals);
178|     const lang = sanitizeLanguage(rawLanguage);
179|     applyLanguage(lang);
180|     const textSize = sanitizeTextSize(rawTextSize);
181|     applyTextSize(textSize);
182|     const appearance = sanitizeAppearance(rawAppearance);
183|     applyAppearance(appearance);
184|     // The splash still covers the screen: the phone's scheme is re-read now, so the first visible frame is not light in dark
185|     // mode (QA 41, Android).
186|     syncSystemScheme();
187|     set({
188|       ready: true,
189|       profile,
190|       goals: goals ?? (profile ? calculateGoals(profile) : null),
191|       language: lang,
192|       reminders: sanitizeReminders(rawReminders, DEFAULT_REMINDERS),
193|       purchasedTier: sanitizeTier(rawTier),
194|       coachUntil: sanitizeDateTime(rawCoachUntil),
195|       toolEntitlements: sanitizeEntitlements(rawEntitlements),
196|       celebrations: rawCelebrations !== false,
197|       showBadges: rawShowBadges !== false,
198|       showFoodLight: rawShowFoodLight === true,
199|       showCoachTip: rawShowCoachTip !== false,
200|       hideNumbers: rawHideNumbers === true,
201|       mode: sanitizeMode(rawMode),
202|       textSize,
203|       proteinSplit: sanitizeProteinSplit(rawProteinSplit),
204|       startTab: sanitizeStartTab(rawStartTab),
205|       weighFrequency: sanitizeWeighFrequency(rawWeighFrequency),
206|       appearance,
207|       reduceMotion: sanitizeMotionSetting(rawReduceMotion),
208|     });
209|   },
210| 
211|   saveProfile: async (profile) => {
212|     // Hand-edited goals stay; recalculated ones are only saved if a backup could restore them.
213|     const goals = goalsForProfile(profile, get().goals);
214|     await kvSetMany({ profile, goals });
215|     set({ profile, goals });
216|   },
217| 
218|   saveGoals: async (goals) => {
219|     // Goals outside GOAL_LIMITS would make every later backup impossible to restore.
220|     const bad = goalOutOfRange(goals);
221|     if (bad) throw new Error(`goal_out_of_range:${bad}`);
222|     await kvSet('goals', goals);
223|     set({ goals });
224|   },
225| 
226|   setLanguage: async (language) => {
227|     await kvSet('language', language);
228|     applyLanguage(language);
229|     set({ language });
230|   },
231| 
232|   setReminders: async (reminders) => {
233|     await kvSet('reminders', reminders);
234|     set({ reminders });
235|   },
236| 
237|   setPurchaseState: async ({ tier, coachUntil, entitlements }) => {
238|     const current = get();
239|     const tools = entitlements === undefined ? current.toolEntitlements : sanitizeEntitlements(entitlements);
240|     if (tier === current.purchasedTier && coachUntil === current.coachUntil && tools.join() === current.toolEntitlements.join()) return;
241|     await kvSetMany({ purchasedTier: tier, coachUntil, toolEntitlements: tools });
242|     set({ purchasedTier: tier, coachUntil, toolEntitlements: tools, clock: Date.now() });
243|   },
244| 
245|   setAccessServices: (services) => set({ accessServices: services, clock: Date.now() }),
246| 
247|   setCredits: (credits) => set({ credits }),
248| 
249|   setCelebrations: async (on) => {
250|     await kvSet('celebrations', on);
251|     set({ celebrations: on });
252|   },
253| 
254|   setShowBadges: async (on) => {
255|     await kvSet('showBadges', on);
256|     set({ showBadges: on });
257|   },
258| 
259|   setShowFoodLight: async (on) => {
260|     await kvSet('showFoodLight', on);
261|     set({ showFoodLight: on });
262|   },
263| 
264|   setShowCoachTip: async (on) => {
265|     await kvSet('showCoachTip', on);
266|     set({ showCoachTip: on });
267|   },
268| 
269|   setHideNumbers: async (on) => {
270|     await kvSet('hideNumbers', on);
271|     set({ hideNumbers: on });
272|   },
273| 
274|   setMode: async (mode) => {
275|     await kvSet('appMode', mode);
276|     set({ mode });
277|   },
278| 
279|   setTextSize: async (textSize) => {
280|     await kvSet('textSize', textSize);
281|     applyTextSize(textSize);
282|     set({ textSize });
283|   },
284| 
285|   setProteinSplit: async (proteinSplit) => {
286|     await kvSet('proteinSplit', proteinSplit);
287|     set({ proteinSplit });
288|   },
289| 
290|   setStartTab: async (startTab) => {
291|     await kvSet('startTab', startTab);
292|     set({ startTab });
293|   },
294| 
295|   setWeighFrequency: async (weighFrequency) => {
296|     await kvSet(WEIGH_KV, weighFrequency);
297|     set({ weighFrequency });
298|   },
299| 
300|   setAppearance: async (appearance) => {
301|     await kvSet(APPEARANCE_KV, appearance);
302|     applyAppearance(appearance);
303|     set({ appearance });
304|   },
305| 
306|   setReduceMotion: async (reduceMotion) => {
307|     await kvSet(MOTION_KV, reduceMotion);
308|     set({ reduceMotion });
309|   },
310| 
311|   setUndo: (undo) => set({ undo }),
312| 
313|   touchData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
314| 
315|   tick: () => set({ clock: Date.now() }),
316| }));
317| 
318| /**
319|  * The user's effective plan (one-time purchases + Coach months). Re-evaluated whenever `clock`
320|  * ticks (on returning to the app and when Coach months run out), not only on data changes.
321|  */
322| export function useTier(): Tier {
323|   const purchasedTier = useApp((s) => s.purchasedTier);
324|   const coachUntil = useApp((s) => s.coachUntil);
325|   const clock = useApp((s) => s.clock);
326|   return resolveTier(purchasedTier, coachUntil, new Date(clock));
327| }
328| 
329| /** Only the store entitlement ids the app knows; anything else stored is dropped without error. */
330| export function sanitizeEntitlements(v: unknown): string[] {
331|   if (!Array.isArray(v)) return [];
332|   return ENTITLEMENT_IDS.filter((id) => v.includes(id));
333| }
334| 
335| /** True in Vista completa mode (types.ts AppMode «advanced»: free, a display choice; not the paid Avanzadas). */
336| export function useAdvanced(): boolean {
337|   return useApp((s) => s.mode === 'advanced');
338| }
```

## Pruebas existentes (solo nombres, sin contenido)
- server/test/dates.test.ts
- src/components/__tests__/UndoBar.test.tsx
- src/components/__tests__/hoyG1Fix.test.tsx
- src/components/__tests__/seguimientoEditorial.test.tsx
- src/components/__tests__/zoneChips.test.ts
- src/db/__tests__/undoEntries.test.ts
- src/lib/__tests__/chartData.test.ts
- src/lib/__tests__/chartLayout.test.ts
- src/lib/__tests__/compareRecords.test.ts
- src/lib/__tests__/consistency.test.ts
- src/lib/__tests__/dayChange.test.ts
- src/lib/__tests__/diaryNavigation.test.ts
- src/lib/__tests__/fasting.test.ts
- src/lib/__tests__/habits.test.ts
- src/lib/__tests__/hoyLayout.test.ts
- src/lib/__tests__/monthSummary.test.ts
- src/lib/__tests__/periods.test.ts
- src/lib/__tests__/streak.test.ts
- src/lib/__tests__/tuDia.test.ts
- src/lib/__tests__/undoRetention.test.ts
- src/lib/__tests__/weeklyReview.test.ts
- src/lib/__tests__/weighFrequency.test.ts
- src/lib/__tests__/wins.test.ts

