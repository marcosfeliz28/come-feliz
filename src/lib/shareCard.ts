import type { MacroTotals } from './types';

/**
 * What goes on the Stories card. Only what the user turns on: a neutral phrase by default (redesign
 * COM01: «Hoy registré mi alimentación»; the owner's phrases are choices), figures are off until
 * chosen, and nothing about weight, health profile or identity (name, email, goal) is ever on it.
 */
export const SHARE_PHRASES = ['logged', 'happy', 'healthy'] as const;
export type SharePhrase = (typeof SHARE_PHRASES)[number];

export type ShareCardOptions = {
  /** «Hoy registré mi alimentación», «Hoy comí feliz en RD» or «…feliz y saludable…». */
  phrase: SharePhrase;
  /** Calories and macros eaten that day. */
  numbers: boolean;
  /** Logging streak (only for today). */
  streak: boolean;
};

export const DEFAULT_SHARE_OPTIONS: ShareCardOptions = { phrase: 'logged', numbers: false, streak: true };

export type ShareCardContent = {
  headlineKey: `share.phrase.${SharePhrase}`;
  numbers: MacroTotals | null;
  streakDays: number | null;
};

/** `hideNumbers` is the user setting «Ocultar calorías y números»: then the card never carries figures, whatever the options say. */
export function shareCardContent(options: ShareCardOptions, totals: MacroTotals, streakDays: number, hideNumbers = false): ShareCardContent {
  return {
    headlineKey: `share.phrase.${options.phrase}`,
    numbers: options.numbers && !hideNumbers ? { kcal: totals.kcal, protein: totals.protein, carbs: totals.carbs, fat: totals.fat } : null,
    streakDays: options.streak && streakDays > 0 ? streakDays : null,
  };
}

/** Stories size (9:16). The preview is drawn smaller and captured at this size. */
export const STORY_SIZE = { width: 1080, height: 1920 };
