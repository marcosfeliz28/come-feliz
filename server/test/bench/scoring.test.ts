import { describe, expect, it } from "vitest";
import type { FoodItem } from "../../src/ai/sanitize";
import type { CallResult, Outcome, RunConfig } from "../../bench/config";
import { costOf, estimateInputTokens, parseGeminiPrices, priceFor, ANTHROPIC_PRICES, worstCaseCallCost } from "../../bench/pricing";
import { costOfResult, planRun } from "../../bench/runner";
import { type CallRecord, type ConfigSummary, decide, packMargin, percentile, scorePhoto, summarize } from "../../bench/scoring";
import { makeConfig, makePhoto, okResult, TRUTH } from "./helpers";

const food = (name: string, grams: number, calories: number, protein = 0, carbs = 0, fat = 0): FoodItem => ({
  name,
  portion: "",
  grams,
  calories,
  protein,
  carbs,
  fat,
  confidence: "medium",
});

describe("percentile", () => {
  it("interpolates between ranks", () => {
    expect(percentile([5, 1, 3, 2, 4], 50)).toBe(3);
    expect(percentile([1, 2, 3, 4, 5], 90)).toBeCloseTo(4.6);
    expect(percentile([1, 2, 3, 4], 50)).toBe(2.5);
    expect(percentile([7], 99)).toBe(7);
    expect(percentile([], 50)).toBeNull();
  });
});

describe("scorePhoto", () => {
  it("a perfect answer has no error", () => {
    const s = scorePhoto(TRUTH, TRUTH.map((t) => food(t.name, t.grams, t.kcal, t.protein, t.carbs, t.fat)));
    expect(s).toMatchObject({ matched: 3, precision: 1, recall: 1, kcalAbsPctError: 0, proteinAbsErr: 0, carbsAbsErr: 0, fatAbsErr: 0 });
    expect(s.gramsAbsPctErrors).toEqual([0, 0, 0]);
  });

  it("a failed call detects nothing and counts as 0 kcal (100 % error)", () => {
    const s = scorePhoto(TRUTH, null);
    expect(s).toMatchObject({ predCount: 0, matched: 0, precision: null, recall: 0, predKcal: 0, kcalAbsPctError: 100 });
    expect(s.proteinAbsErr).toBe(45);
  });

  it("uses the photo total for kcal (extra foods count) and matched foods for grams", () => {
    // truth: 280 + 190 + 300 = 770 kcal
    const s = scorePhoto(TRUTH, [
      food("arroz", 250, 350, 6, 70, 4), // +25 % grams
      food("pollo frito", 150, 300, 30, 4, 18),
      food("Aceite", 10, 88, 0, 0, 10), // not in the labels
    ]);
    expect(s.matched).toBe(2);
    expect(s.precision).toBeCloseTo(2 / 3);
    expect(s.recall).toBeCloseTo(2 / 3);
    expect(s.predKcal).toBe(738);
    expect(s.kcalAbsPctError).toBeCloseTo((32 / 770) * 100);
    expect(s.gramsAbsPctErrors).toEqual([25, 0]);
    expect(s.itemKcalAbsPctErrors[0]).toBeCloseTo(25);
    expect(s.fatAbsErr).toBeCloseTo(Math.abs(32 - 24.5));
  });
});

function record(config: RunConfig, outcome: Outcome, over: Partial<CallResult> = {}, cost: number | null = 0.01, predicted: FoodItem[] | null = null): CallRecord {
  const result = okResult({ outcome, detail: outcome, ...over });
  const items = outcome === "ok" ? (predicted ?? TRUTH.map((t) => food(t.name, t.grams, t.kcal * 1.1, t.protein, t.carbs, t.fat))) : null;
  return {
    config,
    file: "x.jpg",
    repeat: 1,
    attempts: 1,
    result: { ...result, items },
    costUsd: cost,
    costIsEstimate: outcome === "timeout",
    score: scorePhoto(TRUTH, items),
  };
}

describe("summarize (truncation and timeout accounting)", () => {
  const config = makeConfig();
  const records = [
    record(config, "ok", { latencyMs: 2000 }),
    record(config, "ok", { latencyMs: 4000 }),
    record(config, "max_tokens", { latencyMs: 9000, usage: [{ model: "claude-haiku-4-5", inputTokens: 1000, outputTokens: 1000, cacheWriteTokens: 0, cacheReadTokens: 0 }] }, 0.006),
    record(config, "timeout", { latencyMs: 15000, usage: null }, 0.0065),
    record(config, "error", { detail: "api_error_529", latencyMs: 500, usage: null }, 0),
  ];
  const s = summarize(config, records);

  it("counts each outcome once", () => {
    expect(s.calls).toBe(5);
    expect(s.okRate).toBeCloseTo(0.4);
    expect(s.truncatedRate).toBeCloseTo(0.2);
    expect(s.timeoutRate).toBeCloseTo(0.2);
    expect(s.errorRate).toBeCloseTo(0.2);
    expect(s.details).toEqual({ max_tokens: 1, timeout: 1, api_error_529: 1 });
  });

  it("failed calls count in quality, latency and cost", () => {
    // kcal errors: 10, 10, 100, 100, 100 -> median 100
    expect(s.kcalErr.p50).toBeCloseTo(100);
    expect(s.kcalErrOkOnly.p50).toBeCloseTo(10);
    expect(s.recall).toBeCloseTo(6 / 15);
    expect(s.precision).toBe(1);
    expect(s.latencyMs.p50).toBe(4000);
    expect(s.estimatedCostCalls).toBe(1);
    expect(s.meanCostPerCall).toBeCloseTo((0.01 + 0.01 + 0.006 + 0.0065 + 0) / 5);
    // A delivered photo costs mean cost / success rate (failures are retried by the user).
    expect(s.costPer100Delivered).toBeCloseTo((s.meanCostPerCall! * 100) / 0.4);
  });

  it("token percentiles use only calls with reported usage", () => {
    expect(s.outputTokens.p50).toBe(500);
    expect(s.outputTokens.p99).toBeCloseTo(1000 - 0.02 * 500, 0);
    expect(s.inputTokens.p50).toBe(1000);
  });

  it("unpriced calls are left out of the cost", () => {
    const u = summarize(config, [record(config, "ok", {}, null), record(config, "ok", {}, 0.02)]);
    expect(u.unpricedCalls).toBe(1);
    expect(u.meanCostPerCall).toBeCloseTo(0.02);
    expect(summarize(config, [record(config, "ok", {}, null)]).costPer100Calls).toBeNull();
  });
});

function fakeSummary(id: string, over: Partial<ConfigSummary>): ConfigSummary {
  const base = summarize(makeConfig({ id }), []);
  return { ...base, okRate: 1, f1: 0.9, kcalErr: { p50: 10, p90: 20, p95: 25, p99: 30 }, costPer100Delivered: 1, latencyMs: { p50: 5000, p90: 8000, p95: 9000, p99: 9500 }, ...over };
}

describe("decide (quality first, then cost, then speed)", () => {
  it("picks the cheaper configuration when it is within the margin of the best", () => {
    const opus = fakeSummary("opus", { kcalErr: { p50: 10, p90: 20, p95: 25, p99: 30 }, f1: 0.95, costPer100Delivered: 2.5 });
    const haiku = fakeSummary("haiku", { kcalErr: { p50: 11.5, p90: 22, p95: 25, p99: 30 }, f1: 0.93, costPer100Delivered: 0.5 });
    const d = decide([haiku, opus]);
    expect(d.best?.config.id).toBe("opus");
    expect(d.nearBest.map((s) => s.config.id)).toEqual(["opus", "haiku"]);
    expect(d.winner?.config.id).toBe("haiku");
  });

  it("keeps the best when the cheaper one is clearly worse", () => {
    const opus = fakeSummary("opus", { kcalErr: { p50: 10, p90: 20, p95: 25, p99: 30 }, f1: 0.95, costPer100Delivered: 2.5 });
    const haiku = fakeSummary("haiku", { kcalErr: { p50: 18, p90: 30, p95: 35, p99: 40 }, f1: 0.95, costPer100Delivered: 0.5 });
    const lowF1 = fakeSummary("gemini", { kcalErr: { p50: 10.5, p90: 20, p95: 25, p99: 30 }, f1: 0.8, costPer100Delivered: 0.2 });
    expect(decide([haiku, opus, lowF1]).winner?.config.id).toBe("opus");
  });

  it("uses p95 latency when the cost is the same, and prefers priced configurations", () => {
    const slow = fakeSummary("slow", { latencyMs: { p50: 9000, p90: 12000, p95: 14000, p99: 14500 } });
    const fast = fakeSummary("fast", { latencyMs: { p50: 3000, p90: 4000, p95: 5000, p99: 5500 } });
    expect(decide([slow, fast]).winner?.config.id).toBe("fast");
    const unpriced = fakeSummary("unpriced", { costPer100Delivered: null, latencyMs: { p50: 1000, p90: 1000, p95: 1000, p99: 1000 } });
    expect(decide([unpriced, slow]).winner?.config.id).toBe("slow");
  });

  it("excludes unreliable configurations, even with the best quality", () => {
    const flaky = fakeSummary("flaky", { okRate: 0.7, kcalErr: { p50: 5, p90: 10, p95: 10, p99: 10 } });
    const steady = fakeSummary("steady", {});
    const d = decide([flaky, steady]);
    expect(d.winner?.config.id).toBe("steady");
    expect(d.excluded.map((e) => e.summary.config.id)).toEqual(["flaky"]);
    expect(decide([flaky]).winner).toBeNull();
  });
});

describe("pack margin", () => {
  it("US$3.99 minus a 15 % store fee leaves about US$3.39", () => {
    const m = packMargin(0.5);
    expect(m.net).toBeCloseTo(3.3915);
    expect(m.margin).toBeCloseTo(2.8915);
    expect(packMargin(null).margin).toBeNull();
    expect(packMargin(1, { packPrice: 3.99, storeFee: 0.3, packPhotos: 50 }).aiCost).toBeCloseTo(0.5);
  });
});

describe("prices and cost", () => {
  it("records the documented Anthropic prices with source and date", () => {
    expect(ANTHROPIC_PRICES["claude-opus-5-5"]).toMatchObject({ inputPerMTok: 4, outputPerMTok: 20, checkedAt: "2026-09-25" });
    expect(ANTHROPIC_PRICES["claude-haiku-4-5"]).toMatchObject({ inputPerMTok: 1, outputPerMTok: 5 });
    expect(priceFor("claude-haiku-4-5-20251001", ANTHROPIC_PRICES)?.inputPerMTok).toBe(1);
  });

  it("prices each model that ran (refusal fallback) and returns null without a price", () => {
    const parts = [
      { model: "claude-opus-5-5", inputTokens: 1000, outputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0 },
      { model: "claude-opus-5", inputTokens: 1000, outputTokens: 1000, cacheWriteTokens: 0, cacheReadTokens: 0 },
    ];
    expect(costOf(parts, ANTHROPIC_PRICES)).toBeCloseTo((1000 * 4 + 1000 * 5 + 1000 * 25) / 1e6);
    expect(costOf([{ ...parts[0]!, model: "gemini-x" }], ANTHROPIC_PRICES)).toBeNull();
  });

  it("reads Gemini prices only when filled in, and warns without a date", () => {
    const t = parseGeminiPrices({ source: "https://ai.google.dev/gemini-api/docs/pricing", checkedAt: null, models: { "gemini-a": { inputPerMTok: 0.3, outputPerMTok: 2.5 }, "gemini-b": { inputPerMTok: null, outputPerMTok: null } } });
    expect(Object.keys(t.prices)).toEqual(["gemini-a"]);
    expect(t.warnings.join()).toContain("checkedAt");
  });

  it("worst case = estimated input + the whole max_tokens as output", () => {
    const photo = makePhoto();
    expect(estimateInputTokens(photo)).toBe(Math.ceil((1024 * 768) / 750) + 1500);
    const opus = makeConfig({ model: "claude-opus-5-5", maxTokens: 2000 });
    expect(worstCaseCallCost(opus, photo, ANTHROPIC_PRICES)).toBeCloseTo((estimateInputTokens(photo) * 4 + 2000 * 20) / 1e6);
  });

  it("a timeout is charged at the worst case, an API error at 0", () => {
    const config = makeConfig({ model: "claude-haiku-4-5", maxTokens: 1000 });
    const photo = makePhoto();
    const t = costOfResult(okResult({ outcome: "timeout", usage: null }), config, photo, ANTHROPIC_PRICES);
    expect(t.costIsEstimate).toBe(true);
    expect(t.costUsd).toBeCloseTo(worstCaseCallCost(config, photo, ANTHROPIC_PRICES)!);
    expect(costOfResult(okResult({ outcome: "error", usage: null }), config, photo, ANTHROPIC_PRICES)).toEqual({ costUsd: 0, costIsEstimate: false });
  });

  it("plans the number of calls and the worst-case total", () => {
    const configs = [makeConfig({ id: "a", model: "claude-opus-5-5" }), makeConfig({ id: "b" }), makeConfig({ id: "g", provider: "gemini", model: "gemini-x" })];
    const photos = [makePhoto("a.jpg"), makePhoto("b.jpg")];
    const plan = planRun(configs, photos, 3, ANTHROPIC_PRICES);
    expect(plan.totalCalls).toBe(18);
    expect(plan.unpricedCalls).toBe(6);
    const perCall = (m: RunConfig) => worstCaseCallCost(m, photos[0]!, ANTHROPIC_PRICES)!;
    expect(plan.worstCaseUsd).toBeCloseTo(6 * perCall(configs[0]!) + 6 * perCall(configs[1]!));
    expect(plan.byModel["gemini-x"]).toEqual({ calls: 6, worstCaseUsd: null });
  });
});
