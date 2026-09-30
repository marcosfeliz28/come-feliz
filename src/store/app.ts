import { create } from 'zustand';

import { kvGet, kvSet, kvSetMany } from '../db/repo';
import { setLanguage as applyLanguage, type LanguageSetting } from '../i18n';
import { calculateGoals } from '../lib/nutrition';
import { resolveTier } from '../lib/tiers';
import type { Goals, Profile, Tier } from '../lib/types';
import { sanitizeDateTime, sanitizeGoals, sanitizeLanguage, sanitizeProfile, sanitizeReminders, sanitizeTier } from '../lib/validate';

export type ReminderTime = { enabled: boolean; hour: number; minute: number };

export type ReminderSettings = {
  breakfast: ReminderTime;
  lunch: ReminderTime;
  dinner: ReminderTime;
  water: { enabled: boolean };
};

export const DEFAULT_REMINDERS: ReminderSettings = {
  breakfast: { enabled: false, hour: 8, minute: 0 },
  lunch: { enabled: false, hour: 12, minute: 30 },
  dinner: { enabled: false, hour: 19, minute: 0 },
  water: { enabled: false },
};

type AppState = {
  ready: boolean;
  profile: Profile | null;
  goals: Goals | null;
  language: LanguageSetting;
  reminders: ReminderSettings;
  /** Highest one-time plan bought through the stores (cached for offline starts). */
  purchasedTier: Tier;
  /** End of the Coach months redeemed with official store codes (cached for offline starts). */
  coachUntil: string | null;
  /** AI photo credits as last reported by the server (null = unknown). */
  credits: { granted: number; used: number; remaining: number } | null;
  /** Increments whenever diary data changes so screens can reload. */
  dataVersion: number;
  /** Confetti when a logging streak reaches a milestone (the message is shown either way). */
  celebrations: boolean;

  load: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  saveGoals: (goals: Goals) => Promise<void>;
  setLanguage: (language: LanguageSetting) => Promise<void>;
  setReminders: (reminders: ReminderSettings) => Promise<void>;
  setPurchaseState: (state: { tier: Tier; coachUntil: string | null }) => Promise<void>;
  setCredits: (credits: AppState['credits']) => void;
  setCelebrations: (on: boolean) => Promise<void>;
  touchData: () => void;
  /** Time used to decide whether Coach months are still active. */
  clock: number;
  tick: () => void;
};

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  profile: null,
  goals: null,
  language: 'system',
  reminders: DEFAULT_REMINDERS,
  purchasedTier: 'free',
  coachUntil: null,
  credits: null,
  dataVersion: 0,
  celebrations: true,
  clock: Date.now(),

  load: async () => {
    const [rawProfile, rawGoals, rawLanguage, rawReminders, rawTier, rawCoachUntil, rawCelebrations] = await Promise.all([
      kvGet<unknown>('profile'),
      kvGet<unknown>('goals'),
      kvGet<unknown>('language'),
      kvGet<unknown>('reminders'),
      kvGet<unknown>('purchasedTier'),
      kvGet<unknown>('coachUntil'),
      kvGet<unknown>('celebrations'),
    ]);
    // Stored values are checked at runtime: anything invalid falls back to a safe default.
    const profile = sanitizeProfile(rawProfile);
    const goals = sanitizeGoals(rawGoals);
    const lang = sanitizeLanguage(rawLanguage);
    applyLanguage(lang);
    set({
      ready: true,
      profile,
      goals: goals ?? (profile ? calculateGoals(profile) : null),
      language: lang,
      reminders: sanitizeReminders(rawReminders, DEFAULT_REMINDERS),
      purchasedTier: sanitizeTier(rawTier),
      coachUntil: sanitizeDateTime(rawCoachUntil),
      celebrations: rawCelebrations !== false,
    });
  },

  saveProfile: async (profile) => {
    const current = get().goals;
    // Keep hand-edited goals; otherwise recalculate from the new profile.
    const goals = current?.custom ? current : calculateGoals(profile);
    await kvSetMany({ profile, goals });
    set({ profile, goals });
  },

  saveGoals: async (goals) => {
    await kvSet('goals', goals);
    set({ goals });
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

  setPurchaseState: async ({ tier, coachUntil }) => {
    const current = get();
    if (tier === current.purchasedTier && coachUntil === current.coachUntil) return;
    await kvSetMany({ purchasedTier: tier, coachUntil });
    set({ purchasedTier: tier, coachUntil, clock: Date.now() });
  },

  setCredits: (credits) => set({ credits }),

  setCelebrations: async (on) => {
    await kvSet('celebrations', on);
    set({ celebrations: on });
  },

  touchData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),

  tick: () => set({ clock: Date.now() }),
}));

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
