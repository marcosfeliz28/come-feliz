/** Plans the calls, runs them with limited concurrency and a simple backoff on 429, and scores them. */
import type { Locale } from "../src/lib/validation";
import type { BenchPhoto, CallFn, CallResult, ProviderId, RunConfig } from "./config";
import { costOf, type ModelPrice, worstCaseCallCost } from "./pricing";
import { type CallRecord, scorePhoto } from "./scoring";
import { sleep as realSleep } from "./util";

export interface RunPlan {
  configs: RunConfig[];
  photos: BenchPhoto[];
  repeats: number;
  totalCalls: number;
  /** Worst case (whole max_tokens as output) for the calls that have a price, in US$. */
  worstCaseUsd: number;
  /** Calls whose model has no price (left out of worstCaseUsd). */
  unpricedCalls: number;
  byModel: Record<string, { calls: number; worstCaseUsd: number | null }>;
}

export function planRun(configs: RunConfig[], photos: BenchPhoto[], repeats: number, prices: Record<string, ModelPrice>): RunPlan {
  const byModel: RunPlan["byModel"] = {};
  let worstCaseUsd = 0;
  let unpricedCalls = 0;
  for (const config of configs) {
    const entry = (byModel[config.model] ??= { calls: 0, worstCaseUsd: 0 });
    for (const photo of photos) {
      const cost = worstCaseCallCost(config, photo, prices);
      entry.calls += repeats;
      if (cost === null) {
        unpricedCalls += repeats;
        entry.worstCaseUsd = null;
      } else {
        worstCaseUsd += cost * repeats;
        if (entry.worstCaseUsd !== null) entry.worstCaseUsd += cost * repeats;
      }
    }
  }
  return { configs, photos, repeats, totalCalls: configs.length * photos.length * repeats, worstCaseUsd, unpricedCalls, byModel };
}

export interface RunOptions {
  locale: Locale;
  concurrency: number;
  prices: Record<string, ModelPrice>;
  aliases?: Map<string, string>;
  matchThreshold?: number;
  /** Retries after a 429 (the provider did not bill it). Default 5. */
  maxRateLimitRetries?: number;
  /** First wait after a 429 when the provider does not say how long (doubles each time). Default 2 s. */
  backoffBaseMs?: number;
  sleep?: (ms: number) => Promise<void>;
  onRecord?: (record: CallRecord, done: number, total: number) => void;
  /** Checked before each new call (Ctrl+C stops starting new calls). */
  shouldStop?: () => boolean;
}

interface Task {
  config: RunConfig;
  photo: BenchPhoto;
  repeat: number;
}

/** Waiting time before retry number `attempt` (1-based) after a 429. */
export function backoffMs(attempt: number, retryAfterMs: number | null, baseMs: number, random: () => number = Math.random): number {
  const wait = retryAfterMs ?? baseMs * 2 ** (attempt - 1) * (1 + random() * 0.25);
  return Math.min(60_000, Math.max(0, wait));
}

/** Cost of one result: billed usage; for timeouts the worst case (it may have been billed); else 0. */
export function costOfResult(result: CallResult, config: RunConfig, photo: BenchPhoto, prices: Record<string, ModelPrice>): { costUsd: number | null; costIsEstimate: boolean } {
  if (result.usage) return { costUsd: costOf(result.usage, prices), costIsEstimate: false };
  if (result.outcome === "timeout") return { costUsd: worstCaseCallCost(config, photo, prices), costIsEstimate: true };
  return { costUsd: 0, costIsEstimate: false }; // API/connection errors and 429s are not billed
}

export async function executeRun(plan: RunPlan, callers: Partial<Record<ProviderId, CallFn>>, options: RunOptions): Promise<CallRecord[]> {
  const tasks: Task[] = [];
  // Interleaved (photo by photo across configurations) so a run stopped early stays balanced.
  for (let repeat = 1; repeat <= plan.repeats; repeat++) {
    for (const photo of plan.photos) for (const config of plan.configs) tasks.push({ config, photo, repeat });
  }
  const maxRetries = options.maxRateLimitRetries ?? 5;
  const baseMs = options.backoffBaseMs ?? 2000;
  const sleep = options.sleep ?? realSleep;
  const results: (CallRecord | undefined)[] = new Array(tasks.length);
  let next = 0;
  let done = 0;

  async function run(task: Task): Promise<CallRecord> {
    const caller = callers[task.config.provider];
    if (!caller) throw new Error(`Falta el proveedor ${task.config.provider}.`);
    let attempt = 1;
    let result: CallResult;
    for (;;) {
      result = await caller({ config: task.config, photo: task.photo, locale: options.locale, repeat: task.repeat, attempt });
      if (result.outcome !== "rate_limit" || attempt > maxRetries) break;
      await sleep(backoffMs(attempt, result.retryAfterMs, baseMs));
      attempt++;
    }
    return {
      config: task.config,
      file: task.photo.entry.file,
      repeat: task.repeat,
      attempts: attempt,
      result,
      ...costOfResult(result, task.config, task.photo, options.prices),
      score: scorePhoto(task.photo.entry.items, result.outcome === "ok" ? result.items : null, {
        ...(options.aliases ? { aliases: options.aliases } : {}),
        ...(options.matchThreshold !== undefined ? { threshold: options.matchThreshold } : {}),
      }),
    };
  }

  async function worker(): Promise<void> {
    while (next < tasks.length && !options.shouldStop?.()) {
      const index = next++;
      const record = await run(tasks[index]!);
      results[index] = record;
      done++;
      options.onRecord?.(record, done, tasks.length);
    }
  }

  const workers = Math.max(1, Math.min(options.concurrency, tasks.length));
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return results.filter((r): r is CallRecord => r !== undefined);
}
