/** Quality metrics per photo, summaries per configuration, the decision rule and the pack margin. */
import type { FoodItem } from "../src/ai/sanitize";
import type { CallResult, Outcome, RunConfig, TruthItem } from "./config";
import { matchItems } from "./matching";

export interface PhotoScore {
  truthCount: number;
  predCount: number;
  matched: number;
  /** null when the model returned no foods. */
  precision: number | null;
  recall: number;
  truthKcal: number;
  predKcal: number;
  /** |predicted total − true total| / true total × 100. A failed call counts as 0 kcal (100 %). */
  kcalAbsPctError: number;
  proteinAbsErr: number;
  carbsAbsErr: number;
  fatAbsErr: number;
  /** Per matched food: |predicted grams − true grams| / true grams × 100. */
  gramsAbsPctErrors: number[];
  /** Per matched food: |predicted kcal − true kcal| / true kcal × 100. */
  itemKcalAbsPctErrors: number[];
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pctErr = (pred: number, truth: number) => (Math.abs(pred - truth) / truth) * 100;

/**
 * Scores one call against the truth. `pred` null means the call failed: the user gets nothing, so
 * nothing is detected and the total is 0 kcal.
 */
export function scorePhoto(
  truth: readonly TruthItem[],
  pred: readonly FoodItem[] | null,
  options: { aliases?: Map<string, string>; threshold?: number } = {},
): PhotoScore {
  const items = pred ?? [];
  const pairs = matchItems(
    truth.map((t) => t.name),
    items.map((p) => p.name),
    options,
  );
  const truthKcal = sum(truth.map((t) => t.kcal));
  const predKcal = sum(items.map((p) => p.calories));
  const gramsAbsPctErrors: number[] = [];
  const itemKcalAbsPctErrors: number[] = [];
  for (const { truthIndex, predIndex } of pairs) {
    const t = truth[truthIndex]!;
    const p = items[predIndex]!;
    if (t.grams > 0) gramsAbsPctErrors.push(pctErr(p.grams, t.grams));
    if (t.kcal > 0) itemKcalAbsPctErrors.push(pctErr(p.calories, t.kcal));
  }
  return {
    truthCount: truth.length,
    predCount: items.length,
    matched: pairs.length,
    precision: items.length ? pairs.length / items.length : null,
    recall: truth.length ? pairs.length / truth.length : 0,
    truthKcal,
    predKcal,
    kcalAbsPctError: truthKcal > 0 ? pctErr(predKcal, truthKcal) : 0,
    proteinAbsErr: Math.abs(sum(items.map((p) => p.protein)) - sum(truth.map((t) => t.protein))),
    carbsAbsErr: Math.abs(sum(items.map((p) => p.carbs)) - sum(truth.map((t) => t.carbs))),
    fatAbsErr: Math.abs(sum(items.map((p) => p.fat)) - sum(truth.map((t) => t.fat))),
    gramsAbsPctErrors,
    itemKcalAbsPctErrors,
  };
}

/** Percentile with linear interpolation between ranks (p in 0–100). Null for no data. */
export function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = (Math.min(100, Math.max(0, p)) / 100) * (sorted.length - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (rank - lo);
}

export interface Stats {
  p50: number | null;
  p90: number | null;
  p95: number | null;
  p99: number | null;
}

export function stats(values: readonly number[]): Stats {
  return { p50: percentile(values, 50), p90: percentile(values, 90), p95: percentile(values, 95), p99: percentile(values, 99) };
}

export interface CallRecord {
  config: RunConfig;
  file: string;
  repeat: number;
  /** Tries including 429 retries. */
  attempts: number;
  result: CallResult;
  /** US$; null = no price for a model that ran. */
  costUsd: number | null;
  /** True when the cost is the worst-case estimate (timeouts: may be billed, usage unknown). */
  costIsEstimate: boolean;
  score: PhotoScore;
}

export interface ConfigSummary {
  config: RunConfig;
  calls: number;
  okRate: number;
  truncatedRate: number;
  timeoutRate: number;
  /** Everything else that failed (invalid JSON/shape, refusals, API errors, 429 after retries). */
  errorRate: number;
  outcomes: Partial<Record<Outcome, number>>;
  details: Record<string, number>;
  fallbacks: number;
  kcalErr: Stats;
  /** Same, counting only the calls that returned foods. */
  kcalErrOkOnly: Stats;
  precision: number | null;
  recall: number;
  f1: number | null;
  proteinAbsErr: Stats;
  carbsAbsErr: Stats;
  fatAbsErr: Stats;
  gramsAbsPctErr: Stats;
  itemKcalAbsPctErr: Stats;
  latencyMs: Stats;
  inputTokens: Stats;
  outputTokens: Stats;
  costPerCall: Stats;
  /** Calls whose model had no price (their cost is left out). */
  unpricedCalls: number;
  estimatedCostCalls: number;
  meanCostPerCall: number | null;
  /** 100 × mean cost per call. */
  costPer100Calls: number | null;
  /**
   * Cost of delivering 100 analyses: failed calls give the credit back and the user tries again,
   * so each delivered photo costs mean cost / success rate.
   */
  costPer100Delivered: number | null;
}

export function summarize(config: RunConfig, records: readonly CallRecord[]): ConfigSummary {
  const n = records.length;
  const outcomes: Partial<Record<Outcome, number>> = {};
  const details: Record<string, number> = {};
  for (const r of records) {
    outcomes[r.result.outcome] = (outcomes[r.result.outcome] ?? 0) + 1;
    if (r.result.outcome !== "ok") details[r.result.detail] = (details[r.result.detail] ?? 0) + 1;
  }
  const count = (o: Outcome) => outcomes[o] ?? 0;
  const rate = (k: number) => (n ? k / n : 0);
  const ok = records.filter((r) => r.result.outcome === "ok");

  const tp = sum(records.map((r) => r.score.matched));
  const predTotal = sum(records.map((r) => r.score.predCount));
  const truthTotal = sum(records.map((r) => r.score.truthCount));
  const precision = predTotal ? tp / predTotal : null;
  const recall = truthTotal ? tp / truthTotal : 0;
  const f1 = precision === null ? null : precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  const withUsage = records.filter((r) => r.result.usage);
  const tokens = (pick: (u: { inputTokens: number; outputTokens: number }) => number) =>
    withUsage.map((r) => sum(r.result.usage!.map(pick)));
  const priced = records.filter((r) => r.costUsd !== null);
  const meanCost = priced.length ? sum(priced.map((r) => r.costUsd!)) / priced.length : null;
  const okRate = rate(ok.length);

  return {
    config,
    calls: n,
    okRate,
    truncatedRate: rate(count("max_tokens")),
    timeoutRate: rate(count("timeout")),
    errorRate: rate(n - ok.length - count("max_tokens") - count("timeout")),
    outcomes,
    details,
    fallbacks: records.filter((r) => r.result.fallback).length,
    kcalErr: stats(records.map((r) => r.score.kcalAbsPctError)),
    kcalErrOkOnly: stats(ok.map((r) => r.score.kcalAbsPctError)),
    precision,
    recall,
    f1,
    proteinAbsErr: stats(records.map((r) => r.score.proteinAbsErr)),
    carbsAbsErr: stats(records.map((r) => r.score.carbsAbsErr)),
    fatAbsErr: stats(records.map((r) => r.score.fatAbsErr)),
    gramsAbsPctErr: stats(records.flatMap((r) => r.score.gramsAbsPctErrors)),
    itemKcalAbsPctErr: stats(records.flatMap((r) => r.score.itemKcalAbsPctErrors)),
    latencyMs: stats(records.map((r) => r.result.latencyMs)),
    inputTokens: stats(tokens((u) => u.inputTokens)),
    outputTokens: stats(tokens((u) => u.outputTokens)),
    costPerCall: stats(priced.map((r) => r.costUsd!)),
    unpricedCalls: n - priced.length,
    estimatedCostCalls: records.filter((r) => r.costIsEstimate).length,
    meanCostPerCall: meanCost,
    costPer100Calls: meanCost === null ? null : meanCost * 100,
    costPer100Delivered: meanCost === null || okRate === 0 ? null : (meanCost * 100) / okRate,
  };
}

export interface DecisionRule {
  /** Configurations within this many percentage points of the best median kcal error... */
  kcalMarginPts: number;
  /** ...and within this much of the best F1 count as "as good". */
  f1Margin: number;
  /** Configurations that return valid foods less often than this are not eligible. */
  minOkRate: number;
}

export const DEFAULT_RULE: DecisionRule = { kcalMarginPts: 2, f1Margin: 0.03, minOkRate: 0.9 };

export interface Decision {
  winner: ConfigSummary | null;
  /** Best quality among the eligible configurations. */
  best: ConfigSummary | null;
  /** Eligible configurations within the margin of the best (winner is the cheapest, then fastest). */
  nearBest: ConfigSummary[];
  /** All configurations, best quality first. */
  ranking: ConfigSummary[];
  excluded: { summary: ConfigSummary; reason: string }[];
}

const orInf = (x: number | null) => (x === null ? Number.POSITIVE_INFINITY : x);

/** Quality first: lower median kcal error, then higher F1. */
export function qualityOrder(a: ConfigSummary, b: ConfigSummary): number {
  return orInf(a.kcalErr.p50) - orInf(b.kcalErr.p50) || (b.f1 ?? -1) - (a.f1 ?? -1);
}

/**
 * Decision rule: quality first. The best configuration has the lowest median error in total kcal
 * (ties: higher detection F1). Every eligible configuration within `kcalMarginPts` and `f1Margin`
 * of it is "as good"; among those the cheapest per delivered photo wins, then the fastest (p95).
 */
export function decide(summaries: readonly ConfigSummary[], rule: DecisionRule = DEFAULT_RULE): Decision {
  const ranking = [...summaries].sort(qualityOrder);
  const excluded = ranking
    .filter((s) => s.okRate < rule.minOkRate)
    .map((summary) => ({
      summary,
      reason: `${Math.round(summary.okRate * 100)} % de respuestas válidas; mínimo ${Math.round(rule.minOkRate * 100)} %`,
    }));
  const eligible = ranking.filter((s) => s.okRate >= rule.minOkRate);
  const best = eligible[0] ?? null;
  if (!best) return { winner: null, best: null, nearBest: [], ranking, excluded };
  const nearBest = eligible.filter(
    (s) =>
      orInf(s.kcalErr.p50) <= orInf(best.kcalErr.p50) + rule.kcalMarginPts &&
      (s.f1 ?? 0) >= (best.f1 ?? 0) - rule.f1Margin,
  );
  const winner =
    [...nearBest].sort(
      (a, b) =>
        orInf(a.costPer100Delivered) - orInf(b.costPer100Delivered) ||
        orInf(a.latencyMs.p95) - orInf(b.latencyMs.p95) ||
        qualityOrder(a, b),
    )[0] ?? best;
  return { winner, best, nearBest, ranking, excluded };
}

export interface PackEconomics {
  packPrice: number;
  storeFee: number;
  packPhotos: number;
}

export const DEFAULT_PACK: PackEconomics = { packPrice: 3.99, storeFee: 0.15, packPhotos: 100 };

/** Net income of one pack after the store fee, and what is left after the AI cost of its photos. */
export function packMargin(costPer100Delivered: number | null, pack: PackEconomics = DEFAULT_PACK): { net: number; aiCost: number | null; margin: number | null } {
  const net = pack.packPrice * (1 - pack.storeFee);
  const aiCost = costPer100Delivered === null ? null : (costPer100Delivered * pack.packPhotos) / 100;
  return { net, aiCost, margin: aiCost === null ? null : net - aiCost };
}
