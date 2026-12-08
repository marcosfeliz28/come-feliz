# Come Feliz — paquete 01-hoy-diario-c: Hoy y diario

Candidato: `wt/cand18` (65185ba7). Parte 3 de 3 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/lib/weeklyReview.ts
- src/lib/weighFrequency.ts
- src/lib/wins.ts
- src/store/app.ts

---

### FILE: src/lib/weeklyReview.ts (commit d06c0468)
```ts
  1| import { addDays, daysBetween, fromDateKey } from './dates';
  2| import { bmr, goalsForCalories, isUnderweight, KCAL_PER_KG, MIN_KCAL } from './nutrition';
  3| import { weeklyRate, type TrendPoint } from './trend';
  4| import type { Goals, Profile } from './types';
  5| 
  6| /**
  7|  * Improvements 2, 3 and 4 (Avanzado): the estimated expenditure, the weekly review and the estimated
  8|  * date. Decisions of the owner (2 October 2026):
  9|  *   - the expenditure is shown only with 2 weeks of data: at least 10 logged days and 4 weigh-ins that
 10|  *     are at least 7 days apart (audit L02: a few weigh-ins in a row are not a trend);
 11|  *   - the weekly review proposes at most 150 kcal of change; the person accepts it, keeps their goal,
 12|  *     pauses the review or undoes it. Nothing changes a goal by itself;
 13|  *   - the date to reach the goal weight is a range of months, only while the weight moves towards it;
 14|  *   - each person picks the review day (Monday by default).
 15|  * Pure functions (no database), tested directly.
 16|  */
 17| 
 18| /** Days of data looked at (ending yesterday: today isn't finished). */
 19| export const WINDOW_DAYS = 14;
 20| export const MIN_LOGGED_DAYS = 10;
 21| export const MIN_WEIGH_INS = 4;
 22| /**
 23|  * The weigh-ins must also be spread out: from the first to the last at least this many days apart (so they
 24|  * fall in two different weeks). Four weigh-ins in three days say nothing about a weekly trend.
 25|  */
 26| export const MIN_WEIGH_SPAN_DAYS = 7;
 27| /** Largest change of the calorie goal a review proposes. */
 28| export const MAX_CHANGE_KCAL = 150;
 29| /** Smaller differences aren't worth a change. */
 30| export const MIN_CHANGE_KCAL = 50;
 31| /**
 32|  * The review never proposes eating less when the person ate, on average, under the minimum (1200 or
 33|  * 1500 kcal) or under 70 % of their goal: either meals are missing from the diary or they are already
 34|  * eating very little. Nor when the estimated expenditure is under the resting metabolism (Mifflin–St
 35|  * Jeor): nobody burns less than that in a day, so meals are missing and the estimate is too low. It
 36|  * says so instead.
 37|  */
 38| export const LOW_INTAKE_SHARE = 0.7;
 39| /** An estimate outside this range means the data doesn't add up (something isn't being logged). */
 40| export const PLAUSIBLE_KCAL = { min: 1000, max: 6000 } as const;
 41| /** The date is a range: the current pace up to 25 % faster or slower. */
 42| export const PACE_SPREAD = 0.25;
 43| /** No date beyond two years. */
 44| export const MAX_WEEKS = 104;
 45| export const DEFAULT_REVIEW_DAY = 1; // Monday (0 = Sunday, like Date.getDay)
 46| export const TARGET_WEIGHT_KG = { min: 30, max: 300 } as const;
 47| 
 48| export type DayIntake = { date: string; kcal: number };
 49| 
 50| export type Expenditure =
 51|   | {
 52|       ok: true;
 53|       /** Estimated daily expenditure, rounded to 10 kcal. */
 54|       kcal: number;
 55|       avgIntake: number;
 56|       /** Days whose intake was used (complete days when there are enough, else logged days). */
 57|       days: number;
 58|       usedComplete: boolean;
 59|       /** Trend change per week in the window (kg; negative = losing). */
 60|       kgPerWeek: number;
 61|     }
 62|   | {
 63|       ok: false;
 64|       reason: 'data' | 'implausible';
 65|       logged: number;
 66|       weighIns: number;
 67|       /** Days from the first to the last weigh-in of the window (0 with fewer than two). */
 68|       spanDays: number;
 69|     };
 70| 
 71| /** The 14 days the estimate looks at: from 14 days ago to yesterday. */
 72| export function reviewWindow(today: string): { from: string; to: string } {
 73|   return { from: addDays(today, -WINDOW_DAYS), to: addDays(today, -1) };
 74| }
 75| 
 76| /**
 77|  * Estimated expenditure = average intake − (trend change in kg per day × 7700). Days marked complete
 78|  * are used when there are at least 10 (they are the most reliable); otherwise every logged day.
 79|  */
 80| export function estimateExpenditure(input: {
 81|   today: string;
 82|   intake: readonly DayIntake[];
 83|   completeDays: readonly string[];
 84|   trend: readonly TrendPoint[];
 85| }): Expenditure {
 86|   const { from, to } = reviewWindow(input.today);
 87|   const inWindow = (d: string) => d >= from && d <= to;
 88|   const logged = input.intake.filter((d) => inWindow(d.date) && d.kcal > 0);
 89|   const complete = new Set(input.completeDays.filter(inWindow));
 90|   const weighIns = input.trend.filter((p) => inWindow(p.date));
 91|   const spanDays = weighIns.length >= 2 ? daysBetween(weighIns[0].date, weighIns[weighIns.length - 1].date) : 0;
 92|   if (logged.length < MIN_LOGGED_DAYS || weighIns.length < MIN_WEIGH_INS || spanDays < MIN_WEIGH_SPAN_DAYS) {
 93|     return { ok: false, reason: 'data', logged: logged.length, weighIns: weighIns.length, spanDays };
 94|   }
 95|   const completeLogged = logged.filter((d) => complete.has(d.date));
 96|   const usedComplete = completeLogged.length >= MIN_LOGGED_DAYS;
 97|   const used = usedComplete ? completeLogged : logged;
 98|   const avgIntake = used.reduce((s, d) => s + d.kcal, 0) / used.length;
 99|   const first = weighIns[0];
100|   const last = weighIns[weighIns.length - 1];
101|   const span = Math.max(1, spanDays);
102|   const kgPerDay = (last.trend - first.trend) / span;
103|   const kcal = Math.round((avgIntake - kgPerDay * KCAL_PER_KG) / 10) * 10;
104|   if (kcal < PLAUSIBLE_KCAL.min || kcal > PLAUSIBLE_KCAL.max) {
105|     return { ok: false, reason: 'implausible', logged: logged.length, weighIns: weighIns.length, spanDays };
106|   }
107|   return { ok: true, kcal, avgIntake: Math.round(avgIntake), days: used.length, usedComplete, kgPerWeek: Math.round(kgPerDay * 7 * 100) / 100 };
108| }
109| 
110| export type Proposal =
111|   | { kind: 'keep'; target: number }
112|   | { kind: 'lowIntake'; target: number }
113|   | { kind: 'belowResting'; target: number; restingKcal: number }
114|   | { kind: 'change'; target: number; goals: Goals; delta: number; capped: boolean };
115| 
116| /**
117|  * What the review proposes for the calorie goal: the estimated expenditure minus (or plus) what the
118|  * person's weekly pace needs, never below the minimum when losing, and at most 150 kcal away from
119|  * the current goal. Goals calculated by the app keep the profile's split; goals set by hand (or by
120|  * the coach) keep their protein and fat, and only the carbohydrates move (the fat only if there are
121|  * no carbohydrates left).
122|  */
123| export function proposeGoals(input: { expenditureKcal: number; avgIntake: number; profile: Profile; goals: Goals; now?: Date }): Proposal {
124|   const { expenditureKcal, avgIntake, profile, goals } = input;
125|   const dailyDelta = (profile.weeklyRateKg * KCAL_PER_KG) / 7;
126|   let target = expenditureKcal;
127|   // The minimum only shortens a deficit: losing never proposes more than the expenditure (point 67).
128|   // With a BMI under 18.5 no deficit is proposed either (point 68).
129|   if (profile.goal === 'lose' && isUnderweight(profile)) target = expenditureKcal;
130|   else if (profile.goal === 'lose') target = Math.min(expenditureKcal, Math.max(expenditureKcal - dailyDelta, MIN_KCAL[profile.sex]));
131|   else if (profile.goal === 'gain') target = expenditureKcal + dailyDelta;
132|   target = Math.round(target / 10) * 10;
133| 
134|   const wanted = target - goals.kcal;
135|   if (Math.abs(wanted) < MIN_CHANGE_KCAL) return { kind: 'keep', target };
136|   if (wanted < 0 && avgIntake < Math.max(MIN_KCAL[profile.sex], goals.kcal * LOW_INTAKE_SHARE)) return { kind: 'lowIntake', target };
137|   const restingKcal = Math.round(bmr(profile, input.now) / 10) * 10;
138|   if (wanted < 0 && expenditureKcal < restingKcal) return { kind: 'belowResting', target, restingKcal };
139|   const delta = Math.max(-MAX_CHANGE_KCAL, Math.min(MAX_CHANGE_KCAL, wanted));
140|   let kcal = goals.kcal + delta;
141|   // Never propose going under the minimum when losing (a goal already under it isn't lowered further).
142|   if (profile.goal === 'lose' && delta < 0) kcal = Math.max(kcal, Math.min(goals.kcal, MIN_KCAL[profile.sex]));
143|   const realDelta = kcal - goals.kcal;
144|   if (Math.abs(realDelta) < MIN_CHANGE_KCAL) return { kind: 'keep', target };
145| 
146|   let next: Goals;
147|   if (goals.custom) {
148|     let carbs = goals.carbs + realDelta / 4;
149|     let fat = goals.fat;
150|     if (carbs < 0) {
151|       fat = Math.max(0, fat + (carbs * 4) / 9);
152|       carbs = 0;
153|     }
154|     next = { ...goals, kcal, carbs: Math.round(carbs), fat: Math.round(fat) };
155|   } else {
156|     next = { ...goalsForCalories(kcal, profile, input.now), waterMl: goals.waterMl, custom: false };
157|   }
158|   return { kind: 'change', target, goals: next, delta: realDelta, capped: realDelta !== wanted };
159| }
160| 
161| /** The review day of the week `today` is in: the latest review weekday on or before today. */
162| export function reviewWeekKey(today: string, reviewDay: number): string {
163|   const day = fromDateKey(today).getDay();
164|   return addDays(today, -((day - reviewDay + 7) % 7));
165| }
166| 
167| export const sanitizeReviewDay = (v: unknown): number =>
168|   typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 6 ? v : DEFAULT_REVIEW_DAY;
169| 
170| export const sanitizeTargetWeight = (v: unknown): number | null =>
171|   typeof v === 'number' && Number.isFinite(v) && v >= TARGET_WEIGHT_KG.min && v <= TARGET_WEIGHT_KG.max ? v : null;
172| 
173| /** What the person did with a week's review (kv 'weeklyReview'). */
174| export type ReviewState = {
175|   /** The review day of the last week reviewed. */
176|   week: string | null;
177|   /** Goals before the last accepted change (to undo it). */
178|   previous: Goals | null;
179|   paused: boolean;
180| };
181| 
182| export function sanitizeReviewState(v: unknown, sanitizeGoals: (g: unknown) => Goals | null): ReviewState {
183|   const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
184|   return {
185|     week: typeof o.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.week) ? o.week : null,
186|     previous: sanitizeGoals(o.previous),
187|     paused: o.paused === true,
188|   };
189| }
190| 
191| /** The review state after accepting a change: remembers the goals it replaced, so it can be undone. */
192| export const acceptedState = (state: ReviewState, week: string, previous: Goals): ReviewState => ({ ...state, week, previous });
193| /** The review state after undoing the accepted change. */
194| export const undoneState = (state: ReviewState): ReviewState => ({ ...state, previous: null });
195| /**
196|  * Whether the goal card is shown. Besides when there is a proposal, it stays while this week's accepted
197|  * change can still be undone: Deshacer must not depend on the data that produced the proposal.
198|  */
199| export const showGoalCard = (hasProposal: boolean, state: ReviewState, doneThisWeek: boolean): boolean =>
200|   hasProposal || (doneThisWeek && state.previous !== null);
201| 
202| /** True when this week's review hasn't been done yet (and the review isn't paused). */
203| export const reviewDue = (state: ReviewState, today: string, reviewDay: number): boolean =>
204|   !state.paused && state.week !== reviewWeekKey(today, reviewDay);
205| 
206| export type GoalDate =
207|   | { ok: true; earliest: string; latest: string; kgLeft: number }
208|   | { ok: false; reason: 'no_target' | 'no_rate' | 'reached' | 'away' | 'too_far' };
209| 
210| /**
211|  * When the goal weight would be reached at the pace of the last two weeks, as a range (the pace up to
212|  * 25 % faster or slower). Only while the trend moves towards the goal weight.
213|  */
214| export function estimateGoalDate(input: { today: string; trend: readonly TrendPoint[]; targetKg: number | null }): GoalDate {
215|   const { today, targetKg } = input;
216|   // The same cut for the whole series: a weigh-in dated after today (imported, clock change) is not used for
217|   // the rate nor for the current weight (audit L07).
218|   const trend = input.trend.filter((p) => p.date <= today);
219|   if (targetKg === null) return { ok: false, reason: 'no_target' };
220|   const rate = weeklyRate(trend, today);
221|   const current = trend[trend.length - 1]?.trend;
222|   if (rate === null || current === undefined) return { ok: false, reason: 'no_rate' };
223|   const kgLeft = targetKg - current;
224|   if (Math.abs(kgLeft) < 0.3) return { ok: false, reason: 'reached' };
225|   if (Math.abs(rate) < 0.1 || Math.sign(rate) !== Math.sign(kgLeft)) return { ok: false, reason: 'away' };
226|   const weeks = kgLeft / rate;
227|   const fast = weeks / (1 + PACE_SPREAD);
228|   const slow = weeks / (1 - PACE_SPREAD);
229|   if (slow > MAX_WEEKS) return { ok: false, reason: 'too_far' };
230|   const at = (w: number) => addDays(today, Math.round(w * 7));
231|   return { ok: true, earliest: at(fast), latest: at(slow), kgLeft: Math.round(kgLeft * 10) / 10 };
232| }
```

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

### FILE: src/store/app.ts (commit 95b40886)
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
 13| import type { CreditSources } from '../lib/creditSources';
 14| import { ENTITLEMENT_IDS } from '../lib/serviceCatalog';
 15| import type { AppMode, Goals, Profile, TextSize, Tier } from '../lib/types';
 16| import { DEFAULT_WEIGH_FREQUENCY, sanitizeWeighFrequency, WEIGH_KV, type WeighFrequency } from '../lib/weighFrequency';
 17| import { goalOutOfRange, goalsForProfile, sanitizeDateTime, sanitizeGoals, sanitizeLanguage, sanitizeMode, sanitizeProfile, sanitizeReminders, sanitizeTextSize, sanitizeTier } from '../lib/validate';
 18| import { applyAppearance, applyTextSize, syncSystemScheme } from '../theme';
 19| 
 20| export type ReminderTime = { enabled: boolean; hour: number; minute: number };
 21| 
 22| export type ReminderSettings = {
 23|   breakfast: ReminderTime;
 24|   lunch: ReminderTime;
 25|   dinner: ReminderTime;
 26|   water: { enabled: boolean; everyHours: WaterEvery };
 27|   /** Rest time: no reminder goes off inside it (src/lib/reminderPlan.ts). */
 28|   quiet: QuietHours;
 29|   /** Days of the week with reminders, 0 Sunday … 6 Saturday. */
 30|   days: number[];
 31|   /**
 32|    * «Mensajes diarios del reto»: the running challenge's tip each day at 8:00 (src/lib/retoTips.ts). On unless turned off;
 33|    * it only goes off once the phone allows notifications.
 34|    */
 35|   retoTips: boolean;
 36| };
 37| 
 38| export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
 39| 
 40| export const DEFAULT_REMINDERS: ReminderSettings = {
 41|   breakfast: { enabled: false, hour: 8, minute: 0 },
 42|   lunch: { enabled: false, hour: 12, minute: 30 },
 43|   dinner: { enabled: false, hour: 19, minute: 0 },
 44|   water: { enabled: false, everyHours: 2 },
 45|   quiet: { enabled: false, start: 22 * 60, end: 7 * 60 },
 46|   days: ALL_DAYS,
 47|   retoTips: true,
 48| };
 49| 
 50| type AppState = {
 51|   ready: boolean;
 52|   profile: Profile | null;
 53|   goals: Goals | null;
 54|   language: LanguageSetting;
 55|   reminders: ReminderSettings;
 56|   /** Highest one-time plan bought through the stores (cached for offline starts). */
 57|   purchasedTier: Tier;
 58|   /** End of the Coach months redeemed with official store codes (cached for offline starts). */
 59|   coachUntil: string | null;
 60|   /** Active store entitlements (macros_avanzada, rutina_avanzada), cached for offline starts. */
 61|   toolEntitlements: string[];
 62|   /** The account's bought services, as stored on the phone (signed by the server): plans and retos grant while they last. */
 63|   accessServices: AccessService[];
 64|   /** AI photo credits as last reported by the server (null = unknown). */
 65|   credits: { granted: number; used: number; remaining: number; sources?: CreditSources } | null;
 66|   /** Increments whenever diary data changes so screens can reload. */
 67|   dataVersion: number;
 68|   /** Confetti when a logging streak reaches a milestone (the message is shown either way). */
 69|   celebrations: boolean;
 70|   /** Badges shown on «Tu constancia» (they can be hidden). */
 71|   showBadges: boolean;
 72|   /**
 73|    * The food traffic light (improvement 24). Off unless the person turns it on: its criteria await a
 74|    * professional review (owner's decision, 2 October 2026, with the redesign package).
 75|    */
 76|   showFoodLight: boolean;
 77|   /** The coach's message of the day on Today (on unless the person turns it off). */
 78|   showCoachTip: boolean;
 79|   /** «Sin números» (improvement 6): Today shows meals and words, not calories or macros. Off by default. */
 80|   hideNumbers: boolean;
 81|   /** Sencillo or Avanzado: which tools are shown (types.ts AppMode). */
 82|   mode: AppMode;
 83|   /** The app's text size (improvement 29). */
 84|   textSize: TextSize;
 85|   /** Protein wanted in each meal, decided by the person (Avanzado, improvement 19); null = off. */
 86|   proteinSplit: ProteinSplit | null;
 87|   /** The last bulk add (a copied or saved meal), offered for undo on the Today screen. */
 88|   undo: { message: string; ids: number[] } | null;
 89|   /** Where the app opens: «Hoy» or «Retos y planes» (only with FEATURES.plansPreview). */
 90|   startTab: StartTab;
 91|   /** How often Today asks for the weight: every day (the default), once a week or never (lib/weighFrequency.ts). */
 92|   weighFrequency: WeighFrequency;
 93|   /** «Apariencia»: follow the phone (default), always light or always dark. */
 94|   appearance: AppearanceSetting;
 95|   /** «Reducir movimiento»: follow the phone (default), always reduced (on) or never reduced (off). */
 96|   reduceMotion: MotionSetting;
 97| 
 98|   load: () => Promise<void>;
 99|   saveProfile: (profile: Profile) => Promise<void>;
100|   saveGoals: (goals: Goals) => Promise<void>;
101|   setLanguage: (language: LanguageSetting) => Promise<void>;
102|   setReminders: (reminders: ReminderSettings) => Promise<void>;
103|   setPurchaseState: (state: { tier: Tier; coachUntil: string | null; entitlements?: string[] }) => Promise<void>;
104|   setAccessServices: (services: AccessService[]) => void;
105|   setCredits: (credits: AppState['credits']) => void;
106|   setCelebrations: (on: boolean) => Promise<void>;
107|   setShowBadges: (on: boolean) => Promise<void>;
108|   setShowFoodLight: (on: boolean) => Promise<void>;
109|   setShowCoachTip: (on: boolean) => Promise<void>;
110|   setHideNumbers: (on: boolean) => Promise<void>;
111|   setMode: (mode: AppMode) => Promise<void>;
112|   setTextSize: (size: TextSize) => Promise<void>;
113|   setProteinSplit: (split: ProteinSplit | null) => Promise<void>;
114|   setStartTab: (tab: StartTab) => Promise<void>;
115|   setWeighFrequency: (frequency: WeighFrequency) => Promise<void>;
116|   setAppearance: (appearance: AppearanceSetting) => Promise<void>;
117|   setReduceMotion: (setting: MotionSetting) => Promise<void>;
118|   setUndo: (undo: AppState['undo']) => void;
119|   touchData: () => void;
120|   /** Time used to decide whether Coach months are still active. */
121|   clock: number;
122|   tick: () => void;
123| };
124| 
125| export const useApp = create<AppState>((set, get) => ({
126|   ready: false,
127|   profile: null,
128|   goals: null,
129|   language: 'system',
130|   reminders: DEFAULT_REMINDERS,
131|   purchasedTier: 'free',
132|   coachUntil: null,
133|   toolEntitlements: [],
134|   accessServices: [],
135|   credits: null,
136|   dataVersion: 0,
137|   celebrations: true,
138|   showBadges: true,
139|   showFoodLight: false,
140|   showCoachTip: true,
141|   hideNumbers: false,
142|   mode: 'simple',
143|   textSize: 'normal',
144|   proteinSplit: null,
145|   startTab: 'today',
146|   undo: null,
147|   weighFrequency: DEFAULT_WEIGH_FREQUENCY,
148|   appearance: 'system',
149|   reduceMotion: 'system',
150|   clock: Date.now(),
151| 
152|   load: async () => {
153|     // A diary restored from another phone's backup drops what belonged to that phone (deviceBinding.ts).
154|     await checkDeviceBinding().catch((error: unknown) => console.warn('Device binding check failed', error));
155|     const [rawProfile, rawGoals, rawLanguage, rawReminders, rawTier, rawCoachUntil, rawCelebrations, rawMode, rawTextSize, rawShowBadges, rawProteinSplit, rawShowFoodLight, rawShowCoachTip, rawStartTab, rawHideNumbers, rawWeighFrequency, rawAppearance, rawReduceMotion, rawEntitlements] = await Promise.all([
156|       kvGet<unknown>('profile'),
157|       kvGet<unknown>('goals'),
158|       kvGet<unknown>('language'),
159|       kvGet<unknown>('reminders'),
160|       kvGet<unknown>('purchasedTier'),
161|       kvGet<unknown>('coachUntil'),
162|       kvGet<unknown>('celebrations'),
163|       kvGet<unknown>('appMode'),
164|       kvGet<unknown>('textSize'),
165|       kvGet<unknown>('showBadges'),
166|       kvGet<unknown>('proteinSplit'),
167|       kvGet<unknown>('showFoodLight'),
168|       kvGet<unknown>('showCoachTip'),
169|       kvGet<unknown>('startTab'),
170|       kvGet<unknown>('hideNumbers'),
171|       kvGet<unknown>(WEIGH_KV),
172|       kvGet<unknown>(APPEARANCE_KV),
173|       kvGet<unknown>(MOTION_KV),
174|       kvGet<unknown>('toolEntitlements'),
175|     ]);
176|     // Stored values are checked at runtime: anything invalid falls back to a safe default.
177|     const profile = sanitizeProfile(rawProfile);
178|     const goals = sanitizeGoals(rawGoals);
179|     const lang = sanitizeLanguage(rawLanguage);
180|     applyLanguage(lang);
181|     const textSize = sanitizeTextSize(rawTextSize);
182|     applyTextSize(textSize);
183|     const appearance = sanitizeAppearance(rawAppearance);
184|     applyAppearance(appearance);
185|     // The splash still covers the screen: the phone's scheme is re-read now, so the first visible frame is not light in dark
186|     // mode (QA 41, Android).
187|     syncSystemScheme();
188|     set({
189|       ready: true,
190|       profile,
191|       goals: goals ?? (profile ? calculateGoals(profile) : null),
192|       language: lang,
193|       reminders: sanitizeReminders(rawReminders, DEFAULT_REMINDERS),
194|       purchasedTier: sanitizeTier(rawTier),
195|       coachUntil: sanitizeDateTime(rawCoachUntil),
196|       toolEntitlements: sanitizeEntitlements(rawEntitlements),
197|       celebrations: rawCelebrations !== false,
198|       showBadges: rawShowBadges !== false,
199|       showFoodLight: rawShowFoodLight === true,
200|       showCoachTip: rawShowCoachTip !== false,
201|       hideNumbers: rawHideNumbers === true,
202|       mode: sanitizeMode(rawMode),
203|       textSize,
204|       proteinSplit: sanitizeProteinSplit(rawProteinSplit),
205|       startTab: sanitizeStartTab(rawStartTab),
206|       weighFrequency: sanitizeWeighFrequency(rawWeighFrequency),
207|       appearance,
208|       reduceMotion: sanitizeMotionSetting(rawReduceMotion),
209|     });
210|   },
211| 
212|   saveProfile: async (profile) => {
213|     // Hand-edited goals stay; recalculated ones are only saved if a backup could restore them.
214|     const goals = goalsForProfile(profile, get().goals);
215|     await kvSetMany({ profile, goals });
216|     set({ profile, goals });
217|   },
218| 
219|   saveGoals: async (goals) => {
220|     // Goals outside GOAL_LIMITS would make every later backup impossible to restore.
221|     const bad = goalOutOfRange(goals);
222|     if (bad) throw new Error(`goal_out_of_range:${bad}`);
223|     await kvSet('goals', goals);
224|     set({ goals });
225|   },
226| 
227|   setLanguage: async (language) => {
228|     await kvSet('language', language);
229|     applyLanguage(language);
230|     set({ language });
231|   },
232| 
233|   setReminders: async (reminders) => {
234|     await kvSet('reminders', reminders);
235|     set({ reminders });
236|   },
237| 
238|   setPurchaseState: async ({ tier, coachUntil, entitlements }) => {
239|     const current = get();
240|     const tools = entitlements === undefined ? current.toolEntitlements : sanitizeEntitlements(entitlements);
241|     if (tier === current.purchasedTier && coachUntil === current.coachUntil && tools.join() === current.toolEntitlements.join()) return;
242|     await kvSetMany({ purchasedTier: tier, coachUntil, toolEntitlements: tools });
243|     set({ purchasedTier: tier, coachUntil, toolEntitlements: tools, clock: Date.now() });
244|   },
245| 
246|   setAccessServices: (services) => set({ accessServices: services, clock: Date.now() }),
247| 
248|   setCredits: (credits) => set({ credits }),
249| 
250|   setCelebrations: async (on) => {
251|     await kvSet('celebrations', on);
252|     set({ celebrations: on });
253|   },
254| 
255|   setShowBadges: async (on) => {
256|     await kvSet('showBadges', on);
257|     set({ showBadges: on });
258|   },
259| 
260|   setShowFoodLight: async (on) => {
261|     await kvSet('showFoodLight', on);
262|     set({ showFoodLight: on });
263|   },
264| 
265|   setShowCoachTip: async (on) => {
266|     await kvSet('showCoachTip', on);
267|     set({ showCoachTip: on });
268|   },
269| 
270|   setHideNumbers: async (on) => {
271|     await kvSet('hideNumbers', on);
272|     set({ hideNumbers: on });
273|   },
274| 
275|   setMode: async (mode) => {
276|     await kvSet('appMode', mode);
277|     set({ mode });
278|   },
279| 
280|   setTextSize: async (textSize) => {
281|     await kvSet('textSize', textSize);
282|     applyTextSize(textSize);
283|     set({ textSize });
284|   },
285| 
286|   setProteinSplit: async (proteinSplit) => {
287|     await kvSet('proteinSplit', proteinSplit);
288|     set({ proteinSplit });
289|   },
290| 
291|   setStartTab: async (startTab) => {
292|     await kvSet('startTab', startTab);
293|     set({ startTab });
294|   },
295| 
296|   setWeighFrequency: async (weighFrequency) => {
297|     await kvSet(WEIGH_KV, weighFrequency);
298|     set({ weighFrequency });
299|   },
300| 
301|   setAppearance: async (appearance) => {
302|     await kvSet(APPEARANCE_KV, appearance);
303|     applyAppearance(appearance);
304|     set({ appearance });
305|   },
306| 
307|   setReduceMotion: async (reduceMotion) => {
308|     await kvSet(MOTION_KV, reduceMotion);
309|     set({ reduceMotion });
310|   },
311| 
312|   setUndo: (undo) => set({ undo }),
313| 
314|   touchData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
315| 
316|   tick: () => set({ clock: Date.now() }),
317| }));
318| 
319| /**
320|  * The user's effective plan (one-time purchases + Coach months). Re-evaluated whenever `clock`
321|  * ticks (on returning to the app and when Coach months run out), not only on data changes.
322|  */
323| export function useTier(): Tier {
324|   const purchasedTier = useApp((s) => s.purchasedTier);
325|   const coachUntil = useApp((s) => s.coachUntil);
326|   const clock = useApp((s) => s.clock);
327|   return resolveTier(purchasedTier, coachUntil, new Date(clock));
328| }
329| 
330| /** Only the store entitlement ids the app knows; anything else stored is dropped without error. */
331| export function sanitizeEntitlements(v: unknown): string[] {
332|   if (!Array.isArray(v)) return [];
333|   return ENTITLEMENT_IDS.filter((id) => v.includes(id));
334| }
335| 
336| /** True in Vista completa mode (types.ts AppMode «advanced»: free, a display choice; not the paid Avanzadas). */
337| export function useAdvanced(): boolean {
338|   return useApp((s) => s.mode === 'advanced');
339| }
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

