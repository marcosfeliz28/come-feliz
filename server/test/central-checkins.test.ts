import { describe, expect, it } from "vitest";

import { CHECKIN_EVERY_DAYS, CHECKIN_GRACE_DAYS, checkinOverdueDays, checkinUnreviewed, cleanByClient, cleanCheckin, needsAttention, noteCheckinPage, sawCheckin, type CareThread } from "../../coach-app/src/clientCare";

/* L3-28: «Necesitan atención» also lists check-ins received but not reviewed, and those that are missing; each client once. */

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-08T15:00:00Z");
const id = (n: number) => `cf_${String(n).padStart(43, "a")}`;
const thread = (n: number, over: Partial<CareThread> = {}): CareThread => ({ client: id(n), lastAt: NOW - DAY, unread: 0, ...over });

describe("L3-28: check-in state", () => {
  it("only a newer check-in replaces what is known; reviewed up to a seq", () => {
    const a = sawCheckin(undefined, 10, "2026-11-30", NOW - 2 * DAY);
    expect(a).toEqual({ seq: 10, week: "2026-11-30", at: NOW - 2 * DAY });
    expect(sawCheckin(a, 9, "2026-11-23", NOW)).toBe(a);
    expect(checkinUnreviewed(a)).toBe(true);
    expect(checkinUnreviewed({ ...a, reviewedSeq: 10 })).toBe(false);
    expect(checkinUnreviewed({ ...a, reviewedSeq: 12 })).toBe(false);
    expect(checkinUnreviewed(undefined)).toBe(false);
  });

  it("what settings.bin holds is cleaned: odd keys and values are dropped", () => {
    const raw = { [id(1)]: { seq: 4, week: "2026-12-07", at: 5, reviewedSeq: 3, scannedAt: 6, extra: "x" }, __proto__x: { seq: 1 }, [id(2)]: { seq: -1, week: "ayer" }, bad: 1 };
    expect(cleanByClient(raw, cleanCheckin)).toEqual({ [id(1)]: { seq: 4, week: "2026-12-07", at: 5, reviewedSeq: 3, scannedAt: 6 } });
  });

  it("a running plan expects one every 7 days, counted as missing after 2 more", () => {
    const plan = { startDate: "2026-11-20" }; // 18 days ago
    expect(CHECKIN_EVERY_DAYS + CHECKIN_GRACE_DAYS).toBe(9);
    expect(checkinOverdueDays(plan, undefined, NOW)).toBe(18);
    expect(checkinOverdueDays(plan, { seq: 3, at: NOW - 8 * DAY }, NOW)).toBeNull();
    expect(checkinOverdueDays(plan, { seq: 3, at: NOW - 9 * DAY }, NOW)).toBe(9);
    // Day 1 a week ago: nothing due yet. Not started, ended, or no plan: nothing expected.
    expect(checkinOverdueDays({ startDate: "2026-12-01" }, undefined, NOW)).toBeNull();
    expect(checkinOverdueDays({ startDate: "2026-12-20" }, undefined, NOW)).toBeNull();
    expect(checkinOverdueDays({ startDate: "2026-10-01", endDate: "2026-11-30" }, undefined, NOW)).toBeNull();
    expect(checkinOverdueDays(undefined, undefined, NOW)).toBeNull();
  });
});

describe("L3-28: needsAttention with check-ins", () => {
  it("two new reasons, in order after «waiting» and before «quiet»; never twice for the same client", () => {
    const states = {
      [id(1)]: { seq: 5, at: NOW - 2 * DAY }, // read, not reviewed
      [id(2)]: { seq: 5, at: NOW - 3 * DAY, reviewedSeq: 5 }, // reviewed
      [id(3)]: { seq: 7, at: NOW - DAY }, // unread too: «waiting» wins
      [id(4)]: { scannedAt: NOW }, // looked at: no check-in ever
    };
    const plans = { [id(1)]: { startDate: "2026-10-01" }, [id(2)]: { startDate: "2026-10-01" }, [id(4)]: { startDate: "2026-11-01" }, [id(3)]: { startDate: "2026-10-01" } };
    const list = needsAttention(
      [thread(1), thread(2, { lastAt: NOW - 20 * DAY }), thread(3, { unread: 2 }), thread(4), thread(5, { lastAt: NOW - 10 * DAY })],
      {},
      NOW,
      { states, plans },
    );
    expect(list.map((a) => [a.client, a.reason])).toEqual([
      [id(3), "waiting"],
      [id(1), "checkin_unreviewed"],
      // id(2): reviewed 3 days ago, so its check-in is not missing; it is quiet (no message for 20 days).
      [id(4), "checkin_missing"],
      [id(2), "quiet"],
      [id(5), "quiet"],
    ]);
    expect(new Set(list.map((a) => a.client)).size).toBe(list.length);
    expect(list.find((a) => a.client === id(1))!.days).toBe(2);
    expect(list.find((a) => a.client === id(4))!.days).toBe(37);
  });

  it("«pausa» leaves out a missing check-in; without check-in data it works as before", () => {
    const plans = { [id(4)]: { startDate: "2026-11-01" } };
    const states = { [id(4)]: { scannedAt: NOW } };
    expect(needsAttention([thread(4)], {}, NOW, { plans, states }).map((a) => a.reason)).toEqual(["checkin_missing"]);
    expect(needsAttention([thread(4)], { [id(4)]: ["pausa"] }, NOW, { plans, states })).toEqual([]);
    expect(needsAttention([thread(4)], {}, NOW).map((a) => a.reason)).toEqual([]);
    expect(needsAttention([thread(4, { unread: 1 })], {}, NOW).map((a) => a.reason)).toEqual(["waiting"]);
  });
});

describe("L3-28: first run after the upgrade", () => {
  it("a thread not looked at yet is never called «missing» (its newest messages may hold the check-in)", () => {
    const plans = { [id(6)]: { startDate: "2026-11-01" } };
    expect(needsAttention([thread(6)], {}, NOW, { plans, states: {} })).toEqual([]);
    expect(needsAttention([thread(6)], {}, NOW, { plans, states: { [id(6)]: { scannedAt: NOW - 2 * DAY } } })).toEqual([]);
    expect(needsAttention([thread(6)], {}, NOW, { plans, states: { [id(6)]: { scannedAt: NOW - DAY } } }).map((a) => a.reason)).toEqual(["checkin_missing"]);
  });

  it("first sight: a check-in the coach already answered counts as reviewed; one not answered does not", () => {
    const answered = noteCheckinPage(undefined, [
      { seq: 1, sender: "client", createdAt: NOW - 20 * DAY, checkinWeek: "2026-11-16" },
      { seq: 2, sender: "client", createdAt: NOW - 13 * DAY, checkinWeek: "2026-11-23" },
      { seq: 3, sender: "coach", createdAt: NOW - 12 * DAY },
    ], true);
    expect(answered).toEqual({ seq: 2, week: "2026-11-23", at: NOW - 13 * DAY, reviewedSeq: 2, scannedAt: NOW - 12 * DAY });
    expect(checkinUnreviewed(answered)).toBe(false);
    const waiting = noteCheckinPage(undefined, [
      { seq: 3, sender: "coach", createdAt: NOW - 3 * DAY },
      { seq: 4, sender: "client", createdAt: NOW - 2 * DAY, checkinWeek: "2026-11-30" },
    ], true);
    expect(checkinUnreviewed(waiting)).toBe(true);
    // Later pages: a new check-in after one already known is not marked reviewed by a coach reply.
    const later = noteCheckinPage(waiting, [
      { seq: 5, sender: "client", createdAt: NOW - DAY, checkinWeek: "2026-12-07" },
      { seq: 6, sender: "coach", createdAt: NOW },
    ], false);
    expect(later).toMatchObject({ seq: 5, week: "2026-12-07" });
    expect(checkinUnreviewed(later)).toBe(true);
    // An older page (not the newest) does not move scannedAt.
    expect(later!.scannedAt).toBe(NOW - 2 * DAY);
  });
});
