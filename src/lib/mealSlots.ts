import type { MealType } from './types';

/**
 * Point 81: the meal «¿Qué como ahora?» suggests for, by the clock (local time, minutes included):
 * breakfast 5:00–10:30, lunch 11:30–15:00, dinner 18:00–21:30, both ends included; any other time is
 * a snack (mid-morning, afternoon, late night). Separate from suggestedMeal (src/lib/meals.ts), which
 * picks the meal to log to and has wider hours.
 */
const SLOTS: readonly { meal: MealType; from: number; to: number }[] = [
  { meal: 'breakfast', from: 5 * 60, to: 10 * 60 + 30 },
  { meal: 'lunch', from: 11 * 60 + 30, to: 15 * 60 },
  { meal: 'dinner', from: 18 * 60, to: 21 * 60 + 30 },
];

export function mealSlotAt(now: Date = new Date()): MealType {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return SLOTS.find((s) => minutes >= s.from && minutes <= s.to)?.meal ?? 'snack';
}
