import { describe, expect, it } from "vitest";
import { addMonthsEndOfDayDR, drDayString, extendExpiry, formatDateDR, hourBucket } from "../src/lib/dates";

/** Epoch ms for a wall-clock time in the Dominican Republic (UTC-4). */
const dr = (y: number, m: number, d: number, h = 12, min = 0) => Date.UTC(y, m - 1, d, h + 4, min);
const endOfDay = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d, 23, 59, 59, 999) + 4 * 3600_000;

describe("Dominican Republic day", () => {
  it("uses UTC-4", () => {
    expect(drDayString(Date.UTC(2026, 8, 30, 3, 59))).toBe("2026-09-29"); // 23:59 in DR
    expect(drDayString(Date.UTC(2026, 8, 30, 4, 0))).toBe("2026-09-30"); // 00:00 in DR
    expect(drDayString(Date.UTC(2027, 0, 1, 2, 0))).toBe("2026-12-31");
  });

  it("formats dd/mm/aaaa", () => {
    expect(formatDateDR(endOfDay(2026, 10, 30))).toBe("30/10/2026");
    expect(formatDateDR(Date.UTC(2026, 0, 1, 3, 0))).toBe("31/12/2025");
  });

  it("builds UTC hour buckets", () => {
    expect(hourBucket(Date.UTC(2026, 8, 30, 7, 45))).toBe("2026-09-30T07");
  });
});

describe("month arithmetic", () => {
  it("adds months and ends the day at 23:59:59.999 DR time", () => {
    const res = addMonthsEndOfDayDR(dr(2026, 9, 30, 10), 1);
    expect(res).toBe(endOfDay(2026, 10, 30));
    expect(new Date(res).toISOString()).toBe("2026-10-31T03:59:59.999Z");
  });

  it("clamps to the last day of shorter months", () => {
    expect(addMonthsEndOfDayDR(dr(2027, 1, 31), 1)).toBe(endOfDay(2027, 2, 28));
    expect(addMonthsEndOfDayDR(dr(2028, 1, 31), 1)).toBe(endOfDay(2028, 2, 29)); // leap year
    expect(addMonthsEndOfDayDR(dr(2026, 8, 31), 1)).toBe(endOfDay(2026, 9, 30));
    expect(addMonthsEndOfDayDR(dr(2026, 3, 31), 11)).toBe(endOfDay(2027, 2, 28));
  });

  it("crosses year boundaries", () => {
    expect(addMonthsEndOfDayDR(dr(2026, 11, 15), 3)).toBe(endOfDay(2027, 2, 15));
    expect(addMonthsEndOfDayDR(dr(2026, 12, 31), 12)).toBe(endOfDay(2027, 12, 31));
  });

  it("uses the DR date, not the UTC date", () => {
    // 22:00 on Jan 31 in DR is already Feb 1 in UTC.
    expect(addMonthsEndOfDayDR(dr(2027, 1, 31, 22), 1)).toBe(endOfDay(2027, 2, 28));
  });

  it("extends from the current expiry when it is in the future, else from now", () => {
    const now = dr(2026, 9, 30, 9);
    const future = endOfDay(2026, 11, 15);
    expect(extendExpiry(future, 1, now)).toBe(endOfDay(2026, 12, 15));
    const past = endOfDay(2026, 8, 1);
    expect(extendExpiry(past, 1, now)).toBe(endOfDay(2026, 10, 30));
  });
});
