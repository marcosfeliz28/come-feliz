/** End to end: the CLI in simulation and in (mocked) real mode, plus the runner's backoff and concurrency. */
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type CliDeps, main, parseOptions, SIMULATED_GEMINI_MODEL } from "../../bench/cli";
import type { CallFn, CallRequest } from "../../bench/config";
import { makeAnthropicCaller } from "../../bench/providers/anthropic";
import { makeGeminiCaller } from "../../bench/providers/gemini";
import { type ForcedOutcome, mockFetchFor, type MockOptions } from "../../bench/providers/mock";
import { ANTHROPIC_PRICES } from "../../bench/pricing";
import { backoffMs, executeRun, planRun } from "../../bench/runner";
import { summarize } from "../../bench/scoring";
import { SYSTEM_PROMPT } from "../../src/ai/prompt";
import { makeConfig, makeJpeg, makePhoto, okResult, TRUTH } from "./helpers";

let dir: string;
let photoBase64: string[];

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bench-cli-"));
  const a = makeJpeg({ width: 1024, height: 768, gps: true, comment: "secreto" });
  const b = makeJpeg({ width: 768, height: 1024 });
  await writeFile(join(dir, "a.jpg"), a);
  await writeFile(join(dir, "b.jpg"), b);
  photoBase64 = [Buffer.from(a).toString("base64"), Buffer.from(b).toString("base64")];
  await writeFile(join(dir, "aliases.json"), JSON.stringify({ "moro de guandules": ["moro"] }));
  await writeFile(
    join(dir, "labels.json"),
    JSON.stringify([
      { file: "a.jpg", dish: "Bandera", items: TRUTH },
      { file: "b.jpg", dish: "Mangú", items: [{ name: "Mangú", grams: 250, kcal: 380, protein: 3.5, carbs: 78, fat: 7.5 }] },
    ]),
  );
});
afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dir, { recursive: true, force: true });
});

function harness(env: Record<string, string | undefined> = {}, extra: Partial<CliDeps> = {}) {
  const logs: string[] = [];
  const questions: string[] = [];
  const deps: CliDeps = {
    env,
    log: (l) => logs.push(l),
    error: (l) => logs.push(`ERROR ${l}`),
    confirm: async (q) => {
      questions.push(q);
      return false;
    },
    sleep: async () => {},
    ...extra,
  };
  return { deps, logs, questions };
}

const baseArgs = () => ["--dataset", dir, "--out", join(dir, "results"), "--aliases", join(dir, "aliases.json"), "--gemini-prices", join(dir, "no-prices.json")];

async function reportFiles(): Promise<Record<string, string>> {
  const runs = await readdir(join(dir, "results"));
  expect(runs).toHaveLength(1);
  const out: Record<string, string> = {};
  for (const f of await readdir(join(dir, "results", runs[0]!))) out[f] = await readFile(join(dir, "results", runs[0]!, f), "utf8");
  return out;
}

describe("simulation (default)", () => {
  it("runs every configuration without network or keys and writes the report and CSVs", async () => {
    const netFetch = vi.spyOn(globalThis, "fetch");
    const { deps, logs } = harness();
    expect(await main(baseArgs(), deps)).toBe(0);
    expect(netFetch).not.toHaveBeenCalled();

    const files = await reportFiles();
    expect(Object.keys(files).sort()).toEqual(["llamadas.csv", "reporte.md", "resumen.csv"]);
    expect(files["reporte.md"]).toContain("**SIMULACIÓN.**");
    expect(files["reporte.md"]).toMatch(/## Decisión/);
    expect(files["reporte.md"]).toContain("Regla (calidad primero)");
    expect(files["reporte.md"]).toContain("neto US$3.39");
    // 2 photos × (Opus low/medium + Haiku + simulated Gemini) × 2 max_tokens × 2 timeouts
    const rows = files["llamadas.csv"]!.trim().split("\r\n");
    expect(rows).toHaveLength(1 + 2 * 4 * 2 * 2);
    expect(files["resumen.csv"]!.trim().split("\r\n")).toHaveLength(1 + 16);
    expect(logs.join("\n")).toContain(SIMULATED_GEMINI_MODEL);

    // Never logs or stores images or prompts.
    const everything = [logs.join("\n"), ...Object.values(files)].join("\n");
    for (const b64 of photoBase64) expect(everything).not.toContain(b64.slice(20, 80));
    expect(everything).not.toContain(SYSTEM_PROMPT.slice(0, 60));
    expect(everything).not.toContain("secreto");
  });

  it("rejects values the server would change or does not know", async () => {
    const { deps, logs } = harness();
    expect(await main([...baseArgs(), "--max-tokens", "500"], deps)).toBe(1);
    expect(await main([...baseArgs(), "--efforts", "ultra"], deps)).toBe(1);
    expect(await main([...baseArgs(), "--timeouts", "2"], deps)).toBe(1);
    expect(await main([...baseArgs(), "--models", "gpt-x"], deps)).toBe(1);
    expect(await main([...baseArgs(), "--bogus"], deps)).toBe(1);
    expect(logs.join("\n")).toMatch(/1000 y 16000[\s\S]*ultra[\s\S]*5 y 120[\s\S]*claude- o gemini-/);
  });
});

describe("real mode (--run) with a mocked transport", () => {
  const args = () => [...baseArgs(), "--run", "--models", "claude-haiku-4-5,gemini-test-flash", "--max-tokens", "1000", "--timeouts", "15"];
  const keys = { ANTHROPIC_API_KEY: "sk-ant-secret-123", GEMINI_API_KEY: "test-gemini-key-not-real" };

  function transport(options: MockOptions = {}) {
    const urls: string[] = [];
    const fetchFor = mockFetchFor({ geminiModels: ["gemini-test-flash"], rateLimitChance: 0, force: () => "ok", onRequest: (r) => urls.push(r.url), ...options });
    return { urls, fetchFor };
  }

  it("needs the keys of the providers in use", async () => {
    const { deps, logs } = harness({});
    expect(await main(args(), deps)).toBe(1);
    expect(logs.join("\n")).toContain("Faltan claves: ANTHROPIC_API_KEY, GEMINI_API_KEY");
  });

  it("prints the number of calls and the worst case, and makes no analysis call if not confirmed", async () => {
    const { urls, fetchFor } = transport();
    const { deps, logs, questions } = harness(keys, { fetchFor });
    expect(await main(args(), deps)).toBe(2);
    expect(logs.join("\n")).toMatch(/Llamadas: 4 \(2 fotos × 2 configuraciones × 1 repetición\)/);
    expect(logs.join("\n")).toMatch(/Costo en el peor caso .*US\$\d+\.\d\d \+ 2 llamadas sin precio/);
    expect(logs.join("\n")).toContain("sin personas");
    expect(questions).toHaveLength(1);
    // Only the free start-up checks went out.
    expect(urls.some((u) => u.includes("/v1/messages") || u.includes(":generateContent"))).toBe(false);
    expect(urls.some((u) => u.includes("/v1/models/claude-haiku-4-5"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/models?pageSize=1000"))).toBe(true);
  });

  it("stops before spending when a configured model does not exist", async () => {
    const { urls, fetchFor } = transport({ geminiModels: ["gemini-other"] });
    const { deps, logs, questions } = harness(keys, { fetchFor });
    expect(await main([...args(), "--yes"], deps)).toBe(1);
    expect(logs.join("\n")).toContain('"gemini-test-flash" no existe');
    expect(questions).toHaveLength(0);
    expect(urls.some((u) => u.includes(":generateContent") || u.includes("/v1/messages"))).toBe(false);
  });

  it("with --yes runs the calls, and keys never reach the logs or the report", async () => {
    const { urls, fetchFor } = transport();
    const { deps, logs } = harness(keys, { fetchFor });
    expect(await main([...args(), "--yes"], deps)).toBe(0);
    expect(urls.filter((u) => u.includes("/v1/messages"))).toHaveLength(2);
    expect(urls.filter((u) => u.includes(":generateContent"))).toHaveLength(2);
    const files = await reportFiles();
    expect(files["reporte.md"]).not.toContain("SIMULACIÓN");
    const everything = [logs.join("\n"), ...Object.values(files)].join("\n");
    expect(everything).not.toContain(keys.ANTHROPIC_API_KEY);
    expect(everything).not.toContain(keys.GEMINI_API_KEY);
    expect(files["reporte.md"]).toContain("gemini-test-flash: sin precio");
  });
});

describe("runner", () => {
  const photos = [makePhoto("a.jpg"), makePhoto("b.jpg"), makePhoto("c.jpg")];

  it("accounts truncation and timeouts per configuration (simulated transport)", async () => {
    const byFile: Record<string, ForcedOutcome> = { "a.jpg": "timeout", "b.jpg": "max_tokens", "c.jpg": "ok" };
    const fetchFor = mockFetchFor({ rateLimitChance: 0, force: (r: CallRequest) => byFile[r.photo.entry.file] });
    const deps = { fetchFor, timeScale: 0.001 };
    const configs = [makeConfig({ id: "haiku" }), makeConfig({ id: "gem", provider: "gemini", model: "gemini-x" })];
    const plan = planRun(configs, photos, 1, ANTHROPIC_PRICES);
    const records = await executeRun(plan, { anthropic: makeAnthropicCaller("k", deps), gemini: makeGeminiCaller("k", deps) }, { locale: "es", concurrency: 3, prices: ANTHROPIC_PRICES });
    expect(records).toHaveLength(6);
    for (const c of configs) {
      const s = summarize(c, records.filter((r) => r.config.id === c.id));
      expect(s.okRate).toBeCloseTo(1 / 3);
      expect(s.truncatedRate).toBeCloseTo(1 / 3);
      expect(s.timeoutRate).toBeCloseTo(1 / 3);
      expect(s.errorRate).toBe(0);
    }
    const timeout = records.find((r) => r.config.id === "haiku" && r.file === "a.jpg")!;
    expect(timeout).toMatchObject({ costIsEstimate: true });
    expect(timeout.costUsd).toBeGreaterThan(0);
    const cut = records.find((r) => r.config.id === "haiku" && r.file === "b.jpg")!;
    expect(cut.costIsEstimate).toBe(false);
    expect(cut.result.usage![0]!.outputTokens).toBe(1000);
    expect(cut.score.kcalAbsPctError).toBe(100);
  });

  it("retries a 429 after the suggested wait, then gives up after the limit", async () => {
    const waits: number[] = [];
    let calls = 0;
    const flaky: CallFn = async (req) => {
      calls++;
      return req.attempt < 3 ? okResult({ outcome: "rate_limit", detail: "rate_limit", usage: null, retryAfterMs: 1000 * req.attempt }) : okResult();
    };
    const plan = planRun([makeConfig()], [photos[0]!], 1, ANTHROPIC_PRICES);
    const opts = { locale: "es" as const, concurrency: 1, prices: ANTHROPIC_PRICES, sleep: async (ms: number) => void waits.push(ms) };
    const [r] = await executeRun(plan, { anthropic: flaky }, opts);
    expect(r).toMatchObject({ attempts: 3, costUsd: expect.any(Number) });
    expect(r!.result.outcome).toBe("ok");
    expect(waits).toEqual([1000, 2000]);

    const always: CallFn = async () => okResult({ outcome: "rate_limit", detail: "rate_limit", usage: null });
    const [gaveUp] = await executeRun(plan, { anthropic: always }, { ...opts, maxRateLimitRetries: 2 });
    expect(gaveUp).toMatchObject({ attempts: 3, costUsd: 0 });
    expect(gaveUp!.result.outcome).toBe("rate_limit");
    expect(calls).toBe(3);
  });

  it("backoff doubles without a suggested wait and is capped", () => {
    expect(backoffMs(1, null, 2000, () => 0)).toBe(2000);
    expect(backoffMs(3, null, 2000, () => 0)).toBe(8000);
    expect(backoffMs(1, 5000, 2000)).toBe(5000);
    expect(backoffMs(10, null, 2000, () => 0)).toBe(60_000);
  });

  it("never runs more calls at once than the concurrency limit, and stops when asked", async () => {
    let inFlight = 0;
    let peak = 0;
    const slow: CallFn = async () => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await new Promise((r) => setTimeout(r, 5));
      inFlight--;
      return okResult();
    };
    const many = Array.from({ length: 10 }, (_, i) => makePhoto(`p${i}.jpg`));
    const plan = planRun([makeConfig()], many, 1, ANTHROPIC_PRICES);
    expect(await executeRun(plan, { anthropic: slow }, { locale: "es", concurrency: 3, prices: ANTHROPIC_PRICES })).toHaveLength(10);
    expect(peak).toBe(3);
    let done = 0;
    const partial = await executeRun(plan, { anthropic: slow }, { locale: "es", concurrency: 2, prices: ANTHROPIC_PRICES, onRecord: () => void done++, shouldStop: () => done >= 4 });
    expect(partial.length).toBeGreaterThanOrEqual(4);
    expect(partial.length).toBeLessThan(10);
  });
});

describe("parseOptions", () => {
  it("defaults to the owner's grid, adds GEMINI_MODELS and accepts a fee in percent", () => {
    const o = parseOptions(["--store-fee", "15"], { GEMINI_MODELS: "gemini-a, gemini-b" });
    expect(o).not.toBe("help");
    if (o === "help") return;
    expect(o.run).toBe(false);
    expect(o.models).toEqual(["claude-opus-5-5", "claude-haiku-4-5", "gemini-a", "gemini-b"]);
    expect(o.efforts).toEqual(["low", "medium"]);
    expect(o.maxTokens).toEqual([1000, 2000]);
    expect(o.timeoutsMs).toEqual([15_000, 30_000]);
    expect(o.repeats).toBe(1);
    expect(o.pack.storeFee).toBeCloseTo(0.15);
    expect(parseOptions(["--help"], {})).toBe("help");
  });
});
