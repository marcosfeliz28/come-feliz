/**
 * The coaching team (audit point 65, docs/DISENO-DOS-COACHES.md): Marcos and Génesis sell and attend personalized
 * plans together. Each plan service says who attends it (plan_services.coach, NULL = the default coach). This is a
 * label for the team and the client, not an access control: both coaches share the same Central key on purpose (owner,
 * DM-01, 8 Dec 2026), so either can open and answer the other's clients to give support. The audit keeps the label.
 * The same roster lives in the app and the Central (src/lib/coaches.ts); keep both in step.
 */
import type { Env } from "../env";
import { coachName } from "../env";

export const COACH_IDS = ["marcos", "genesis"] as const;
export type CoachId = (typeof COACH_IDS)[number];
export const DEFAULT_COACH: CoachId = "marcos";

export function isCoachId(v: unknown): v is CoachId {
  return typeof v === "string" && (COACH_IDS as readonly string[]).includes(v);
}

/** A stored value as a coach id: NULL, empty or unknown is the default coach. */
export function coachIdOf(v: unknown): CoachId {
  return isCoachId(v) ? v : DEFAULT_COACH;
}

/** The coach's full name as the client sees it. Marcos keeps COACH_NAME (wrangler.jsonc) so a rename stays in one place. */
export function coachFullName(env: Env, id: CoachId): string {
  return id === "genesis" ? "Génesis Vargas" : coachName(env);
}

/**
 * Who attends this client now: the coach of their newest personalized plan that is not deleted or refunded; the
 * default coach without one. Used by /v1/chat/info (the chat header) and the push notices.
 */
export async function attendingCoach(db: D1Database, appUserId: string): Promise<CoachId> {
  try {
    const row = await db
      .prepare("SELECT coach FROM plan_services WHERE app_user_id = ? AND kind = 'plan' AND state NOT IN ('deleted', 'refunded') ORDER BY created_at DESC, id LIMIT 1")
      .bind(appUserId)
      .first<{ coach: string | null }>();
    return coachIdOf(row?.coach);
  } catch {
    // Before migration 0020 (or 0013) is applied: the default coach, as before.
    return DEFAULT_COACH;
  }
}
