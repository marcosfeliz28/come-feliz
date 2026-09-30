import type { MacroTotals } from './types';

/**
 * What goes on the Stories card. Only what the user turns on: the phrase can drop "saludable",
 * figures are off until chosen, and nothing about weight, health profile or identity (name, email,
 * goal) is ever on it.
 */
export type ShareCardOptions = {
  /** "…feliz y saludable…" instead of "…feliz…". */
  healthyClaim: boolean;
  /** Calories and macros eaten that day. */
  numbers: boolean;
  /** Logging streak (only for today). */
  streak: boolean;
};

export const DEFAULT_SHARE_OPTIONS: ShareCardOptions = { healthyClaim: true, numbers: false, streak: true };

export type ShareCardContent = {
  headlineKey: 'share.headline' | 'share.headlinePlain';
  numbers: MacroTotals | null;
  streakDays: number | null;
};

export function shareCardContent(options: ShareCardOptions, totals: MacroTotals, streakDays: number): ShareCardContent {
  return {
    headlineKey: options.healthyClaim ? 'share.headline' : 'share.headlinePlain',
    numbers: options.numbers ? { kcal: totals.kcal, protein: totals.protein, carbs: totals.carbs, fat: totals.fat } : null,
    streakDays: options.streak && streakDays > 0 ? streakDays : null,
  };
}

/** Stories size (9:16). The preview is drawn smaller and captured at this size. */
export const STORY_SIZE = { width: 1080, height: 1920 };
