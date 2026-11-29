/**
 * Account deletion (audit P02): every row of the account's data goes in ONE batch. If any step fails, nothing
 * is deleted, the call throws (never «success»), and a retry finishes the job.
 */
import { describe, expect, it } from "vitest";
import { deleteAccount } from "../src/lib/accounts";
import { makeEnv, NOW, seedPlan } from "./helpers/setup";

const USER = "user-del-atomic";

function seeded() {
  const w = makeEnv();
  const d = w.d1;
  d.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-x', ?, ?)", USER, NOW);
  d.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES ('m1', ?, 'client', 'text', '{}', 2, ?)", USER, NOW);
  seedPlan(d, USER, "active");
  return w;
}

const counts = (w: ReturnType<typeof seeded>) => ({
  accounts: w.d1.query("SELECT COUNT(*) AS n FROM accounts")[0]?.n,
  messages: w.d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]?.n,
  marks: w.d1.query("SELECT state FROM plan_services WHERE app_user_id = ?", USER).map((r) => r.state),
});

describe("deleteAccount is all-or-nothing", () => {
  it("deletes the account and all its data together", async () => {
    const w = seeded();
    await deleteAccount(w.env.DB, "acct-x", { appUserId: USER, now: NOW });
    expect(counts(w)).toEqual({ accounts: 0, messages: 0, marks: ["deleted"] });
  });

  for (const table of ["chat_files", "chat_keys", "plan_intakes", "ai_reports", "coach_plans", "chat_messages"]) {
    it(`a failure cleaning ${table} throws and leaves everything in place; the retry finishes`, async () => {
      const w = seeded();
      w.d1.fault = (sql) => (sql.includes(`DELETE FROM ${table}`) ? new Error("boom") : null);
      await expect(deleteAccount(w.env.DB, "acct-x", { appUserId: USER, now: NOW })).rejects.toThrow("boom");
      expect(counts(w)).toEqual({ accounts: 1, messages: 1, marks: ["active"] });
      w.d1.fault = null;
      await deleteAccount(w.env.DB, "acct-x", { appUserId: USER, now: NOW });
      expect(counts(w)).toEqual({ accounts: 0, messages: 0, marks: ["deleted"] });
    });
  }
});
