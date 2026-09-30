import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';

import { kvGet, kvSet } from '../db/repo';
import { setLanguage as applyLanguage, type LanguageSetting } from '../i18n';
import { calculateGoals } from '../lib/nutrition';
import { resolveTier, type CoachAccess } from '../lib/tiers';
import type { Goals, Profile, Tier } from '../lib/types';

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

  load: async () => {
    const [profile, goals, language, reminders, purchasedTier, coach, storedDeviceId] = await Promise.all([
      kvGet<Profile>('profile'),
      kvGet<Goals>('goals'),
      kvGet<LanguageSetting>('language'),
      kvGet<ReminderSettings>('reminders'),
      kvGet<Tier>('purchasedTier'),
      kvGet<CoachAccess>('coachAccess'),
      kvGet<string>('deviceId'),
    ]);
    let deviceId = storedDeviceId;
    if (!deviceId) {
      deviceId = randomUUID();
      await kvSet('deviceId', deviceId);
    }
    const lang = language ?? 'system';
    applyLanguage(lang);
    set({
      ready: true,
      profile,
      goals: goals ?? (profile ? calculateGoals(profile) : null),
      language: lang,
      reminders: { ...DEFAULT_REMINDERS, ...reminders },
      purchasedTier: purchasedTier ?? 'free',
      coach,
      deviceId,
    });
  },

  saveProfile: async (profile) => {
    const current = get().goals;
    // Keep hand-edited goals; otherwise recalculate from the new profile.
    const goals = current?.custom ? current : calculateGoals(profile);
    await Promise.all([kvSet('profile', profile), kvSet('goals', goals)]);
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
}));

/** The user's effective plan (purchases + coach code). */
export function useTier(): Tier {
  const purchasedTier = useApp((s) => s.purchasedTier);
  const coach = useApp((s) => s.coach);
  return resolveTier(purchasedTier, coach);
}
