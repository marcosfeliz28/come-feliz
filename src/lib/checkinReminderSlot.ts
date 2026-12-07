import type { QuietHours } from './reminderPlan';

/**
 * When the next weekly check-in reminders go off (point 60). Set once at start (startup.ts) with
 * checkinReminderSource.ts, which reads the plans' database; notifications.ts only reads it here, so it never opens
 * that database itself. Until it is set no check-in reminder is planned.
 */
export type CheckinReminderSource = (now: Date, quiet: QuietHours | undefined) => Promise<Date[]>;

let source: CheckinReminderSource | null = null;

export function setCheckinReminderSource(next: CheckinReminderSource | null): void {
  source = next;
}

export function checkinReminderSource(): CheckinReminderSource | null {
  return source;
}
