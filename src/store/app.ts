import { useMemo } from 'react';
import { create } from 'zustand';

import { FEATURES } from '../config';
import { kvGet, kvSet, kvSetMany } from '../db/repo';
import { setLanguage as applyLanguage, type LanguageSetting } from '../i18n';
import { APPEARANCE_KV, MOTION_KV, sanitizeAppearance, sanitizeMotionSetting, type AppearanceSetting, type MotionSetting } from '../lib/appearance';
import { checkDeviceBinding } from '../lib/deviceBinding';
import { todayKey } from '../lib/dates';
import { GOAL_HISTORY_KV, goalsOn, recordGoalChange, sanitizeGoalHistory, type GoalChange } from '../lib/goalHistory';
import { calculateGoals } from '../lib/nutrition';
import { previewGoals, withPlanMacros, type MacroOverlay, type PreviewPlan } from '../lib/personalizedMacros';
import { sanitizeStartTab, type StartTab } from '../lib/plans';
import { sanitizeProteinSplit, type ProteinSplit } from '../lib/proteinSplit';
import type { QuietHours, WaterEvery } from '../lib/reminderPlan';
import { resolveTier } from '../lib/access';
import type { AccessService } from '../lib/access';
import type { CreditSources } from '../lib/creditSources';
import { ENTITLEMENT_IDS } from '../lib/serviceCatalog';
import type { AppMode, Goals, Profile, TextSize, Tier } from '../lib/types';
import { DEFAULT_WEIGH_FREQUENCY, sanitizeWeighFrequency, WEIGH_KV, type WeighFrequency } from '../lib/weighFrequency';
import { goalOutOfRange, goalsForProfile, sanitizeDateTime, sanitizeGoals, sanitizeLanguage, sanitizeMode, sanitizeProfile, sanitizeReminders, sanitizeTextSize, sanitizeTier } from '../lib/validate';
import { applyAppearance, applyTextSize, syncSystemScheme } from '../theme';

export type ReminderTime = { enabled: boolean; hour: number; minute: number };

export type ReminderSettings = {
  breakfast: ReminderTime;
  lunch: ReminderTime;
  dinner: ReminderTime;
  water: { enabled: boolean; everyHours: WaterEvery };
  /** Rest time: no reminder goes off inside it (src/lib/reminderPlan.ts). */
  quiet: QuietHours;
  /** Days of the week with reminders, 0 Sunday … 6 Saturday. */
  days: number[];
  /**
   * «Mensajes diarios del reto»: the running challenge's tip each day at 8:00 (src/lib/retoTips.ts). On unless turned off;
   * it only goes off once the phone allows notifications.
   */
  retoTips: boolean;
  /**
   * «Aviso de fin de plan» (L3-21, src/lib/planNotices.ts): one notice 5 days before a coach plan ends. On unless turned off;
   * it only goes off once the phone allows notifications.
   */
  planEnd: boolean;
};

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export const DEFAULT_REMINDERS: ReminderSettings = {
  breakfast: { enabled: false, hour: 8, minute: 0 },
  lunch: { enabled: false, hour: 12, minute: 30 },
  dinner: { enabled: false, hour: 19, minute: 0 },
  water: { enabled: false, everyHours: 2 },
  quiet: { enabled: false, start: 22 * 60, end: 7 * 60 },
  days: ALL_DAYS,
  retoTips: true,
  planEnd: true,
};

type AppState = {
  ready: boolean;
  profile: Profile | null;
  goals: Goals | null;
  macroOverlay: MacroOverlay | null;
  setPreviewPlan: (plan: PreviewPlan | null) => void;
  /** L3-02: the goal in force on each day (src/lib/goalHistory.ts); empty until the goal first changes. */
  goalHistory: GoalChange[];
  language: LanguageSetting;
  reminders: ReminderSettings;
  /** Highest one-time plan bought through the stores (cached for offline starts). */
  purchasedTier: Tier;
  /** End of the Coach months redeemed with official store codes (cached for offline starts). */
  coachUntil: string | null;
  /** Active store entitlements (macros_avanzada, rutina_avanzada), cached for offline starts. */
  toolEntitlements: string[];
  /** The account's bought services, as stored on the phone (signed by the server): plans and retos grant while they last. */
  accessServices: AccessService[];
  /** AI photo credits as last reported by the server (null = unknown). */
  credits: { granted: number; used: number; remaining: number; sources?: CreditSources } | null;
  /** Increments whenever diary data changes so screens can reload. */
  dataVersion: number;
  /** Confetti when a logging streak reaches a milestone (the message is shown either way). */
  celebrations: boolean;
  /** Badges shown on «Tu constancia» (they can be hidden). */
  showBadges: boolean;
  /**
   * The food traffic light (improvement 24). Off unless the person turns it on: its criteria await a
   * professional review (owner's decision, 2 October 2026, with the redesign package).
   */
  showFoodLight: boolean;
  /** The coach's message of the day on Today (on unless the person turns it off). */
  showCoachTip: boolean;
  /** «Sin números» (improvement 6): Today shows meals and words, not calories or macros. Off by default. */
  hideNumbers: boolean;
  /** Sencillo or Avanzado: which tools are shown (types.ts AppMode). */
  mode: AppMode;
  /** The app's text size (improvement 29). */
  textSize: TextSize;
  /** Protein wanted in each meal, decided by the person (Avanzado, improvement 19); null = off. */
  proteinSplit: ProteinSplit | null;
  /** The last bulk add (a copied or saved meal), offered for undo on the Today screen. */
  undo: { message: string; ids: number[] } | null;
  /** Where the app opens: «Hoy» or «Retos y planes» (only with FEATURES.plansPreview). */
  startTab: StartTab;
  /** How often Today asks for the weight: every day (the default), once a week or never (lib/weighFrequency.ts). */
  weighFrequency: WeighFrequency;
  /** «Apariencia»: follow the phone (default), always light or always dark. */
  appearance: AppearanceSetting;
  /** «Reducir movimiento»: follow the phone (default), always reduced (on) or never reduced (off). */
  reduceMotion: MotionSetting;

  load: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  saveGoals: (goals: Goals) => Promise<void>;
  setLanguage: (language: LanguageSetting) => Promise<void>;
  setReminders: (reminders: ReminderSettings) => Promise<void>;
  setPurchaseState: (state: { tier: Tier; coachUntil: string | null; entitlements?: string[] }) => Promise<void>;
  setAccessServices: (services: AccessService[]) => void;
  setCredits: (credits: AppState['credits']) => void;
  setCelebrations: (on: boolean) => Promise<void>;
  setShowBadges: (on: boolean) => Promise<void>;
  setShowFoodLight: (on: boolean) => Promise<void>;
  setShowCoachTip: (on: boolean) => Promise<void>;
  setHideNumbers: (on: boolean) => Promise<void>;
  setMode: (mode: AppMode) => Promise<void>;
  setTextSize: (size: TextSize) => Promise<void>;
  setProteinSplit: (split: ProteinSplit | null) => Promise<void>;
  setStartTab: (tab: StartTab) => Promise<void>;
  setWeighFrequency: (frequency: WeighFrequency) => Promise<void>;
  setAppearance: (appearance: AppearanceSetting) => Promise<void>;
  setReduceMotion: (setting: MotionSetting) => Promise<void>;
  setUndo: (undo: AppState['undo']) => void;
  touchData: () => void;
  /** Time used to decide whether Coach months are still active. */
  clock: number;
  tick: () => void;
};

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  profile: null,
  goals: null,
  macroOverlay: null,
  setPreviewPlan: (plan) => {
    if (!(FEATURES.plansPreview || FEATURES.plansStore) || !get().profile) return;
    const { macroOverlay, goals } = get();
    if (plan && plan.state !== 'active' && macroOverlay && plan.id !== macroOverlay.plan.id) return;
    set(previewGoals(macroOverlay?.personal ?? goals, plan, todayKey()));
  },
  goalHistory: [],
  language: 'system',
  reminders: DEFAULT_REMINDERS,
  purchasedTier: 'free',
  coachUntil: null,
  toolEntitlements: [],
  accessServices: [],
  credits: null,
  dataVersion: 0,
  celebrations: true,
  showBadges: true,
  showFoodLight: false,
  showCoachTip: true,
  hideNumbers: false,
  mode: 'simple',
  textSize: 'normal',
  proteinSplit: null,
  startTab: 'today',
  undo: null,
  weighFrequency: DEFAULT_WEIGH_FREQUENCY,
  appearance: 'system',
  reduceMotion: 'system',
  clock: Date.now(),

  load: async () => {
    // A diary restored from another phone's backup drops what belonged to that phone (deviceBinding.ts).
    await checkDeviceBinding().catch((error: unknown) => console.warn('Device binding check failed', error));
    const [rawProfile, rawGoals, rawLanguage, rawReminders, rawTier, rawCoachUntil, rawCelebrations, rawMode, rawTextSize, rawShowBadges, rawProteinSplit, rawShowFoodLight, rawShowCoachTip, rawStartTab, rawHideNumbers, rawWeighFrequency, rawAppearance, rawReduceMotion, rawEntitlements] = await Promise.all([
      kvGet<unknown>('profile'),
      kvGet<unknown>('goals'),
      kvGet<unknown>('language'),
      kvGet<unknown>('reminders'),
      kvGet<unknown>('purchasedTier'),
      kvGet<unknown>('coachUntil'),
      kvGet<unknown>('celebrations'),
      kvGet<unknown>('appMode'),
      kvGet<unknown>('textSize'),
      kvGet<unknown>('showBadges'),
      kvGet<unknown>('proteinSplit'),
      kvGet<unknown>('showFoodLight'),
      kvGet<unknown>('showCoachTip'),
      kvGet<unknown>('startTab'),
      kvGet<unknown>('hideNumbers'),
      kvGet<unknown>(WEIGH_KV),
      kvGet<unknown>(APPEARANCE_KV),
      kvGet<unknown>(MOTION_KV),
      kvGet<unknown>('toolEntitlements'),
    ]);
    const rawGoalHistory = await kvGet<unknown>(GOAL_HISTORY_KV).catch(() => null);
    // Stored values are checked at runtime: anything invalid falls back to a safe default.
    const profile = sanitizeProfile(rawProfile);
    const goals = sanitizeGoals(rawGoals);
    // A diary purge reloads the same local profile. Never carry this session over to a different one.
    const overlay = get().macroOverlay;
    const keepPlan = profile && overlay && JSON.stringify(profile) === JSON.stringify(sanitizeProfile(get().profile));
    const lang = sanitizeLanguage(rawLanguage);
    applyLanguage(lang);
    const textSize = sanitizeTextSize(rawTextSize);
    applyTextSize(textSize);
    const appearance = sanitizeAppearance(rawAppearance);
    applyAppearance(appearance);
    // The splash still covers the screen: the phone's scheme is re-read now, so the first visible frame is not light in dark
    // mode (QA 41, Android).
    syncSystemScheme();
    set({
      ready: true,
      profile,
      ...previewGoals(goals ?? (profile ? calculateGoals(profile) : null), keepPlan ? overlay.plan : null, todayKey()),
      goalHistory: sanitizeGoalHistory(rawGoalHistory, sanitizeGoals),
      language: lang,
      reminders: sanitizeReminders(rawReminders, DEFAULT_REMINDERS),
      purchasedTier: sanitizeTier(rawTier),
      coachUntil: sanitizeDateTime(rawCoachUntil),
      toolEntitlements: sanitizeEntitlements(rawEntitlements),
      celebrations: rawCelebrations !== false,
      showBadges: rawShowBadges !== false,
      showFoodLight: rawShowFoodLight === true,
      showCoachTip: rawShowCoachTip !== false,
      hideNumbers: rawHideNumbers === true,
      mode: sanitizeMode(rawMode),
      textSize,
      proteinSplit: sanitizeProteinSplit(rawProteinSplit),
      startTab: sanitizeStartTab(rawStartTab),
      weighFrequency: sanitizeWeighFrequency(rawWeighFrequency),
      appearance,
      reduceMotion: sanitizeMotionSetting(rawReduceMotion),
    });
  },

  saveProfile: async (profile) => {
    // Hand-edited goals stay; recalculated ones are only saved if a backup could restore them.
    const personal = get().macroOverlay?.personal ?? get().goals;
    const goals = goalsForProfile(profile, personal);
    const goalHistory = recordGoalChange(get().goalHistory, personal, goals, todayKey());
    await kvSetMany({ profile, goals, [GOAL_HISTORY_KV]: goalHistory });
    set({ profile, ...previewGoals(goals, get().macroOverlay?.plan ?? null, todayKey()), goalHistory });
  },

  saveGoals: async (goals) => {
    // Goals outside GOAL_LIMITS would make every later backup impossible to restore.
    const bad = goalOutOfRange(goals);
    if (bad) throw new Error(`goal_out_of_range:${bad}`);
    const write = goalsWrite(goals);
    await kvSetMany(write);
    set({ ...previewGoals(write.goals, get().macroOverlay?.plan ?? null, todayKey()), goalHistory: write[GOAL_HISTORY_KV] });
  },

  setLanguage: async (language) => {
    await kvSet('language', language);
    applyLanguage(language);
    set({ language });
  },

  setReminders: async (reminders) => {
    await kvSet('reminders', reminders);
    set({ reminders });
  },

  setPurchaseState: async ({ tier, coachUntil, entitlements }) => {
    const current = get();
    const tools = entitlements === undefined ? current.toolEntitlements : sanitizeEntitlements(entitlements);
    if (tier === current.purchasedTier && coachUntil === current.coachUntil && tools.join() === current.toolEntitlements.join()) return;
    await kvSetMany({ purchasedTier: tier, coachUntil, toolEntitlements: tools });
    set({ purchasedTier: tier, coachUntil, toolEntitlements: tools, clock: Date.now() });
  },

  setAccessServices: (services) => set({ accessServices: services, clock: Date.now() }),

  setCredits: (credits) => set({ credits }),

  setCelebrations: async (on) => {
    await kvSet('celebrations', on);
    set({ celebrations: on });
  },

  setShowBadges: async (on) => {
    await kvSet('showBadges', on);
    set({ showBadges: on });
  },

  setShowFoodLight: async (on) => {
    await kvSet('showFoodLight', on);
    set({ showFoodLight: on });
  },

  setShowCoachTip: async (on) => {
    await kvSet('showCoachTip', on);
    set({ showCoachTip: on });
  },

  setHideNumbers: async (on) => {
    await kvSet('hideNumbers', on);
    set({ hideNumbers: on });
  },

  setMode: async (mode) => {
    await kvSet('appMode', mode);
    set({ mode });
  },

  setTextSize: async (textSize) => {
    await kvSet('textSize', textSize);
    applyTextSize(textSize);
    set({ textSize });
  },

  setProteinSplit: async (proteinSplit) => {
    await kvSet('proteinSplit', proteinSplit);
    set({ proteinSplit });
  },

  setStartTab: async (startTab) => {
    await kvSet('startTab', startTab);
    set({ startTab });
  },

  setWeighFrequency: async (weighFrequency) => {
    await kvSet(WEIGH_KV, weighFrequency);
    set({ weighFrequency });
  },

  setAppearance: async (appearance) => {
    await kvSet(APPEARANCE_KV, appearance);
    applyAppearance(appearance);
    set({ appearance });
  },

  setReduceMotion: async (reduceMotion) => {
    await kvSet(MOTION_KV, reduceMotion);
    set({ reduceMotion });
  },

  setUndo: (undo) => set({ undo }),

  touchData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),

  tick: () => {
    const overlay = get().macroOverlay;
    set({ clock: Date.now(), ...(overlay && todayKey() > overlay.plan.endDate ? { goals: overlay.personal, macroOverlay: null } : {}) });
  },
}));

/**
 * L3-02: what to write when the daily goal becomes `next` (the goals and their dated history), so a caller that writes more
 * keys in the same transaction (the weekly review) keeps them together. After writing, set both in the store.
 */
export function goalsWrite(next: Goals, today = todayKey()): { goals: Goals; [GOAL_HISTORY_KV]: GoalChange[] } {
  const { goals, goalHistory, macroOverlay } = useApp.getState();
  const personal = macroOverlay?.personal ?? goals;
  if (macroOverlay && goals) {
    if (next.kcal !== goals.kcal || next.protein !== goals.protein || next.carbs !== goals.carbs || next.fat !== goals.fat) {
      throw new Error('personalized_plan_macros');
    }
    next = { ...macroOverlay.personal, waterMl: next.waterMl };
  }
  return { goals: next, [GOAL_HISTORY_KV]: recordGoalChange(goalHistory, personal, next, today) };
}

/** L3-02: the goal in force on a day (the current one when the history is empty, or with no goals yet). */
export function useGoalsOn(): ((date: string) => Goals) | null {
  const goals = useApp((s) => s.goals);
  const history = useApp((s) => s.goalHistory);
  const overlay = useApp((s) => s.macroOverlay);
  return useMemo(() => (goals ? (date: string) => {
    const personal = goalsOn(history, date, overlay?.personal ?? goals);
    return overlay ? withPlanMacros(personal, overlay.plan, date) : personal;
  } : null), [goals, history, overlay]);
}

/**
 * The user's effective plan (one-time purchases + Coach months). Re-evaluated whenever `clock`
 * ticks (on returning to the app and when Coach months run out), not only on data changes.
 */
export function useTier(): Tier {
  const purchasedTier = useApp((s) => s.purchasedTier);
  const coachUntil = useApp((s) => s.coachUntil);
  const clock = useApp((s) => s.clock);
  return resolveTier(purchasedTier, coachUntil, new Date(clock));
}

/** Only the store entitlement ids the app knows; anything else stored is dropped without error. */
export function sanitizeEntitlements(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return ENTITLEMENT_IDS.filter((id) => v.includes(id));
}

/** True in Vista completa mode (types.ts AppMode «advanced»: free, a display choice; not the paid Avanzadas). */
export function useAdvanced(): boolean {
  return useApp((s) => s.mode === 'advanced');
}
