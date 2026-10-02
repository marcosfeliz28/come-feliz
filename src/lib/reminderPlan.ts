import { addDays, toDateKey } from './dates';

/**
 * Improvement 27, smart reminders: a meal reminder only goes off if that meal has nothing logged
 * that day, and the water reminders stop once the day's water goal is reached. Phones can't run the
 * app at the moment a reminder fires, so each reminder is scheduled for a specific day and time a
 * few days ahead, and the plan is made again whenever the diary changes or the app is opened: once a
 * meal is logged, that day's reminder is no longer in the plan.
 */

export type ReminderKind = 'breakfast' | 'lunch' | 'dinner' | 'water';

export type PlanSettings = {
  breakfast: { enabled: boolean; hour: number; minute: number };
  lunch: { enabled: boolean; hour: number; minute: number };
  dinner: { enabled: boolean; hour: number; minute: number };
  water: { enabled: boolean };
};

/** Hours of the water reminders (every 2 hours, 10:00 to 20:00). */
export const WATER_HOURS = [10, 12, 14, 16, 18, 20];
/** Days ahead planned each time. iOS keeps at most 64 scheduled: 3 × 10 + 6 × 4 = 54. */
export const MEAL_DAYS = 10;
export const WATER_DAYS = 4;

export type PlannedReminder = { kind: ReminderKind; at: Date };

export function planReminders(input: {
  settings: PlanSettings;
  now: Date;
  /** Meals with something logged, by day ('YYYY-MM-DD'). */
  loggedMeals: Readonly<Record<string, readonly string[]>>;
  /** Water drunk, by day, in ml. */
  waterMl: Readonly<Record<string, number>>;
  waterGoalMl: number;
}): PlannedReminder[] {
  const { settings, now } = input;
  const today = toDateKey(now);
  const out: PlannedReminder[] = [];
  const at = (day: string, hour: number, minute: number) => {
    const [y, m, d] = day.split('-').map(Number);
    return new Date(y, m - 1, d, hour, minute, 0, 0);
  };

  for (const kind of ['breakfast', 'lunch', 'dinner'] as const) {
    const r = settings[kind];
    if (!r.enabled) continue;
    for (let i = 0; i < MEAL_DAYS; i++) {
      const day = addDays(today, i);
      if (input.loggedMeals[day]?.includes(kind)) continue;
      const when = at(day, r.hour, r.minute);
      if (when > now) out.push({ kind, at: when });
    }
  }

  if (settings.water.enabled) {
    for (let i = 0; i < WATER_DAYS; i++) {
      const day = addDays(today, i);
      if (input.waterGoalMl > 0 && (input.waterMl[day] ?? 0) >= input.waterGoalMl) continue;
      for (const hour of WATER_HOURS) {
        const when = at(day, hour, 0);
        if (when > now) out.push({ kind: 'water', at: when });
      }
    }
  }

  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}
