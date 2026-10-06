/**
 * «Reportar un problema con este resultado» (POST /v1/ai/report, docs/API.md): with the phone's session, a
 * reason from the list, an optional note and what the app showed, never the photo. Limited per hour, kept
 * 180 days and deleted with the account.
 */
import { describe, expect, it } from "vitest";
import { deleteAccount } from "../src/lib/accounts";
import { HttpError } from "../src/lib/http";
import { cleanup, RETENTION } from "../src/lib/usage";
import { AI_REPORT_LIMITS, handleAiReport, parseAiReport } from "../src/routes/aiReport";
import { auth, DAY_MS, makeEnv, NOW } from "./helpers/setup";

const USER = "cf_report_user";
const KEY = "0b5c6f6e-6b1f-4a8e-9c35-1d2e3f4a5b6c";

async function report(env: ReturnType<typeof makeEnv>["env"], body: unknown, sub: string | null = USER, now = NOW) {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(sub ? await auth(sub) : {}) };
  const request = new Request("https://worker.test/v1/ai/report", { method: "POST", headers, body: JSON.stringify(body) });
  return handleAiReport(request, env, { now: () => now }).catch((e: HttpError) => e);
}

describe("POST /v1/ai/report", () => {
  it("stores the reason, the note and what the app showed, with the session's id", async () => {
    const w = makeEnv();
    const res = await report(w.env, {
      reason: "wrong_food",
      note: "  Era moro de guandules, no arroz blanco.\u0007 ",
      requestKey: KEY,
      items: [{ name: "Arroz blanco", grams: 180.4, kcal: 233.6 }],
    });
    expect(res).toBeInstanceOf(Response);
    expect(await (res as Response).json()).toEqual({ ok: true });
    const rows = w.d1.query("SELECT app_user_id, request_key, reason, note, result, created_at FROM ai_reports");
    expect(rows).toEqual([
      {
        app_user_id: USER,
        request_key: KEY,
        reason: "wrong_food",
        note: "Era moro de guandules, no arroz blanco.",
        result: JSON.stringify([{ name: "Arroz blanco", grams: 180, kcal: 234 }]),
        created_at: NOW,
      },
    ]);
  });

  it("a reason alone is enough; an empty note is not stored", async () => {
    const w = makeEnv();
    expect(await report(w.env, { reason: "offensive", note: "   " })).toBeInstanceOf(Response);
    expect(w.d1.query("SELECT reason, note, request_key, result FROM ai_reports")).toEqual([
      { reason: "offensive", note: null, request_key: null, result: null },
    ]);
  });

  it("needs the session", async () => {
    const w = makeEnv();
    const res = await report(w.env, { reason: "other" }, null);
    expect(res).toBeInstanceOf(HttpError);
    expect((res as HttpError).status).toBe(401);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM ai_reports")[0]?.n).toBe(0);
  });

  it("refuses what is not a report", () => {
    const fails = (body: unknown) => expect(() => parseAiReport(body)).toThrow(HttpError);
    fails(null);
    fails({});
    fails({ reason: "spam" });
    fails({ reason: "other", note: 5 });
    fails({ reason: "other", note: "x".repeat(AI_REPORT_LIMITS.noteChars + 1) });
    fails({ reason: "other", requestKey: "no spaces allowed" });
    fails({ reason: "other", items: "arroz" });
    fails({ reason: "other", items: Array.from({ length: AI_REPORT_LIMITS.items + 1 }, () => ({ name: "a", grams: 1, kcal: 1 })) });
    fails({ reason: "other", items: [{ name: "", grams: 1, kcal: 1 }] });
    fails({ reason: "other", items: [{ name: "Arroz", grams: -1, kcal: 1 }] });
    fails({ reason: "other", items: [{ name: "Arroz", grams: 100, kcal: Number.NaN }] });
    expect(parseAiReport({ reason: "other", note: "x".repeat(AI_REPORT_LIMITS.noteChars) }).note).toHaveLength(AI_REPORT_LIMITS.noteChars);
  });

  it(`at most ${AI_REPORT_LIMITS.perHour} reports per hour for the same id`, async () => {
    const w = makeEnv();
    for (let i = 0; i < AI_REPORT_LIMITS.perHour; i++) expect(await report(w.env, { reason: "other" })).toBeInstanceOf(Response);
    const over = await report(w.env, { reason: "other" });
    expect((over as HttpError).status).toBe(429);
    // Another id is not affected, and the next hour starts again.
    expect(await report(w.env, { reason: "other" }, "cf_someone_else")).toBeInstanceOf(Response);
    expect(await report(w.env, { reason: "other" }, USER, NOW + 3600 * 1000)).toBeInstanceOf(Response);
  });

  it(`kept ${RETENTION.aiReportDays} days, and deleted with the account`, async () => {
    const w = makeEnv();
    await report(w.env, { reason: "other" }, USER, NOW - (RETENTION.aiReportDays + 1) * DAY_MS);
    await report(w.env, { reason: "wrong_amount" }, USER, NOW - DAY_MS);
    await report(w.env, { reason: "wrong_food" }, "cf_someone_else", NOW - DAY_MS);
    await cleanup(w.env.DB, NOW);
    expect(w.d1.query("SELECT reason FROM ai_reports ORDER BY reason")).toEqual([{ reason: "wrong_amount" }, { reason: "wrong_food" }]);

    w.d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-r', ?, ?)", USER, NOW);
    await deleteAccount(w.env.DB, "acct-r", { appUserId: USER, now: NOW });
    expect(w.d1.query("SELECT reason FROM ai_reports")).toEqual([{ reason: "wrong_food" }]);
  });
});
