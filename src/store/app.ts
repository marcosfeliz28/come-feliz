import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';

import { kvGet, kvSet, kvSetMany } from '../db/repo';
import { setLanguage as applyLanguage, type LanguageSetting } from '../i18n';
import { calculateGoals } from '../lib/nutrition';
import { resolveTier, type CoachAccess } from '../lib/tiers';
import type { Goals, Profile, Tier } from '../lib/types';
import { sanitizeCoach, sanitizeGoals, sanitizeLanguage, sanitizeProfile, sanitizeReminders, sanitizeTier } from '../lib/validate';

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
  /** Highest tier bought through the stores (cached for offline starts). */
  purchasedTier: Tier;
  coach: CoachAccess | null;
  deviceId: string;
  /** Increments whenever diary data changes so screens can reload. */
  dataVersion: number;

  load: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  saveGoals: (goals: Goals) => Promise<void>;
  setLanguage: (language: LanguageSetting) => Promise<void>;
  setReminders: (reminders: ReminderSettings) => Promise<void>;
  setPurchasedTier: (tier: Tier) => Promise<void>;
  setCoach: (coach: CoachAccess | null) => Promise<void>;
  touchData: () => void;
  /** Time used to decide whether a coach code is still active. */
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
  coach: null,
  deviceId: '',
  dataVersion: 0,
  clock: Date.now(),

  load: async () => {
    const [rawProfile, rawGoals, rawLanguage, rawReminders, rawTier, rawCoach, storedDeviceId] = await Promise.all([
      kvGet<unknown>('profile'),
      kvGet<unknown>('goals'),
      kvGet<unknown>('language'),
      kvGet<unknown>('reminders'),
      kvGet<unknown>('purchasedTier'),
      kvGet<unknown>('coachAccess'),
      kvGet<unknown>('deviceId'),
    ]);
    // Stored values are checked at runtime: anything invalid falls back to a safe default.
    const profile = sanitizeProfile(rawProfile);
    const goals = sanitizeGoals(rawGoals);
    let deviceId = typeof storedDeviceId === 'string' && storedDeviceId.length >= 8 ? storedDeviceId : '';
    if (!deviceId) {
      deviceId = randomUUID();
      await kvSet('deviceId', deviceId);
    }
    const lang = sanitizeLanguage(rawLanguage);
    applyLanguage(lang);
    set({
      ready: true,
      profile,
      goals: goals ?? (profile ? calculateGoals(profile) : null),
      language: lang,
      reminders: sanitizeReminders(rawReminders, DEFAULT_REMINDERS),
      purchasedTier: sanitizeTier(rawTier),
      coach: sanitizeCoach(rawCoach),
      deviceId,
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

  setPurchasedTier: async (tier) => {
    if (tier === get().purchasedTier) return;
    await kvSet('purchasedTier', tier);
    set({ purchasedTier: tier });
  },

  setCoach: async (coach) => {
    await kvSet('coachAccess', coach);
    set({ coach });
  },

  touchData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),

  tick: () => set({ clock: Date.now() }),
}));

/**
 * The user's effective plan (purchases + coach code). Re-evaluated whenever `clock` ticks
 * (on returning to the app and when a coach code expires), not only on data changes.
 */
export function useTier(): Tier {
  const purchasedTier = useApp((s) => s.purchasedTier);
  const coach = useApp((s) => s.coach);
  const clock = useApp((s) => s.clock);
  return resolveTier(purchasedTier, coach, new Date(clock));
}
