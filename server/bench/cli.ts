/**
 * Benchmark of the meal-photo AI: compares models and limits on the owner's labelled photos.
 *
 *   npm run bench                 # simulation (default): no network, no keys, no cost
 *   npm run bench -- --run        # real calls (asks for confirmation; needs the API keys)
 *   npm run bench -- --help
 *
 * See docs/BENCHMARK_IA.md.
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { resolveMaxTokens } from "../src/ai/analyze";
import type { Locale } from "../src/lib/validation";
import { buildConfigs, type CallFn, type ProviderDeps, type ProviderId, type RunConfig } from "./config";
import { loadDataset } from "./dataset";
import { type AliasMap, buildAliasIndex, DEFAULT_MATCH_THRESHOLD } from "./matching";
import { ANTHROPIC_PRICES, loadGeminiPrices, type ModelPrice } from "./pricing";
import { checkAnthropicModels, makeAnthropicCaller } from "./providers/anthropic";
import { checkGeminiModels, type GeminiSchemaField, makeGeminiCaller } from "./providers/gemini";
import { mockFetchFor } from "./providers/mock";
import { writeReport } from "./report";
import { executeRun, planRun } from "./runner";
import { type CallRecord, decide, DEFAULT_PACK, DEFAULT_RULE, type DecisionRule, type PackEconomics, summarize } from "./scoring";
import { BenchError, sleep as realSleep } from "./util";

const BENCH_DIR = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ANTHROPIC_MODELS = ["claude-opus-5-5", "claude-haiku-4-5"];
/** Stand-in Gemini id used only by the simulation when no real id is configured. */
export const SIMULATED_GEMINI_MODEL = "gemini-simulado";
/** The simulation shrinks timeouts and waits by this factor so it finishes in seconds. */
export const SIMULATION_TIME_SCALE = 0.001;
const EFFORT_LEVELS = ["low", "medium", "high", "xhigh", "max"];

export const USAGE = `Benchmark de IA de fotos (Come Feliz). Guía: docs/BENCHMARK_IA.md

Uso:  npm run bench -- [opciones]

Por defecto es una SIMULACIÓN: no usa internet, claves ni dinero.

  --run                      Llamadas reales (necesita ANTHROPIC_API_KEY y/o GEMINI_API_KEY).
  --yes                      No pedir confirmación antes de gastar.
  --models a,b,c             Modelos (claude-... y/o gemini-...).
                             Por defecto: ${DEFAULT_ANTHROPIC_MODELS.join(",")} + los de GEMINI_MODELS.
  --efforts low,medium       Esfuerzos para modelos de Claude que lo aceptan (Opus). Haiku no lo acepta.
  --gemini-thinking default  Razonamiento de Gemini: default (no enviar), low, high, budget:N (A VERIFICAR).
  --max-tokens 1000,2000     Tope de tokens de salida (incluye el razonamiento).
  --timeouts 15,30           Tiempo máximo por llamada, en segundos (5–120).
  --repeats 1                Veces que se analiza cada foto con cada configuración.
  --limit N                  Usar solo las primeras N fotos (prueba barata).
  --concurrency 2            Llamadas a la vez (1–8).
  --locale es                Idioma de la respuesta: es o en.
  --dataset DIR              Carpeta de fotos (por defecto bench/dataset).
  --labels ARCHIVO           Etiquetas (por defecto DIR/labels.json).
  --aliases ARCHIVO          Sinónimos de alimentos (por defecto bench/aliases.json).
  --gemini-prices ARCHIVO    Precios de Gemini (por defecto bench/gemini-prices.json).
  --gemini-schema-field F    responseJsonSchema (por defecto) o responseSchema (A VERIFICAR).
  --out DIR                  Carpeta de resultados (por defecto bench/results).
  --match-threshold 0.6      Parecido mínimo (0–1) para emparejar nombres de alimentos.
  --kcal-margin 2            Margen de la regla, en puntos de error de kcal.
  --f1-margin 0.03           Margen de la regla en F1.
  --min-ok 0.9               Mínimo de respuestas válidas para poder ganar.
  --pack-price 3.99          Precio del paquete de fotos (US$).
  --store-fee 0.15           Comisión de la tienda (0.15 = 15 %).
  --pack-photos 100          Fotos por paquete.
  --help                     Esta ayuda.
`;

export interface CliDeps {
  env: Record<string, string | undefined>;
  log: (line: string) => void;
  error: (line: string) => void;
  /** Asks before spending money. */
  confirm: (question: string) => Promise<boolean>;
  /** Transport for --run (tests). Default: the network. The simulation always uses the mocks. */
  fetchFor?: ProviderDeps["fetchFor"];
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  /** Registers a handler for Ctrl+C; returns a function that unregisters it. */
  onInterrupt?: (handler: () => void) => () => void;
}

export interface CliOptions {
  run: boolean;
  yes: boolean;
  models: string[];
  modelsFromUser: boolean;
  efforts: string[];
  geminiThinking: string[];
  maxTokens: number[];
  timeoutsMs: number[];
  repeats: number;
  limit: number | undefined;
  concurrency: number;
  locale: Locale;
  datasetDir: string;
  labelsPath: string | undefined;
  aliasesPath: string;
  aliasesFromUser: boolean;
  geminiPricesPath: string;
  geminiSchemaField: GeminiSchemaField;
  outDir: string;
  matchThreshold: number;
  rule: DecisionRule;
  pack: PackEconomics;
}

const list = (value: string | undefined): string[] =>
  (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function numberOption(name: string, value: string | undefined, fallback: number, min: number, max: number, integer = false): number {
  if (value === undefined) return fallback;
  const n = Number(value.trim());
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
    throw new BenchError(`--${name} debe ser ${integer ? "un entero" : "un número"} entre ${min} y ${max} (recibí "${value}").`);
  }
  return n;
}

export function parseOptions(argv: string[], env: Record<string, string | undefined>): CliOptions | "help" {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: false,
      strict: true,
      options: {
        run: { type: "boolean" },
        yes: { type: "boolean" },
        help: { type: "boolean", short: "h" },
        models: { type: "string" },
        efforts: { type: "string" },
        "gemini-thinking": { type: "string" },
        "max-tokens": { type: "string" },
        timeouts: { type: "string" },
        repeats: { type: "string" },
        limit: { type: "string" },
        concurrency: { type: "string" },
        locale: { type: "string" },
        dataset: { type: "string" },
        labels: { type: "string" },
        aliases: { type: "string" },
        "gemini-prices": { type: "string" },
        "gemini-schema-field": { type: "string" },
        out: { type: "string" },
        "match-threshold": { type: "string" },
        "kcal-margin": { type: "string" },
        "f1-margin": { type: "string" },
        "min-ok": { type: "string" },
        "pack-price": { type: "string" },
        "store-fee": { type: "string" },
        "pack-photos": { type: "string" },
      },
    });
  } catch (err) {
    throw new BenchError(`${err instanceof Error ? err.message : String(err)}\n\n${USAGE}`);
  }
  const v = parsed.values;
  if (v.help) return "help";

  const modelsFromUser = v.models !== undefined;
  const models = modelsFromUser ? list(v.models) : [...DEFAULT_ANTHROPIC_MODELS, ...list(env.GEMINI_MODELS)];
  if (models.length === 0) throw new BenchError("--models está vacío.");

  const efforts = v.efforts !== undefined ? list(v.efforts) : ["low", "medium"];
  for (const e of efforts) if (!EFFORT_LEVELS.includes(e)) throw new BenchError(`Effort "${e}" no existe (usa ${EFFORT_LEVELS.join(", ")}).`);

  const maxTokens = (v["max-tokens"] !== undefined ? list(v["max-tokens"]) : ["1000", "2000"]).map((s) => {
    const n = Number(s);
    // The Worker clamps CLAUDE_MAX_TOKENS; testing a value it would change would be misleading.
    if (!Number.isInteger(n) || resolveMaxTokens(s) !== n) throw new BenchError(`--max-tokens ${s}: usa enteros entre 1000 y 16000 (lo que acepta el servidor).`);
    return n;
  });
  const timeoutsMs = (v.timeouts !== undefined ? list(v.timeouts) : ["15", "30"]).map((s) => {
    const n = Number(s.replace(/s$/i, ""));
    // Same range the Worker accepts for CLAUDE_TIMEOUT_MS (5–120 s, see claudeTimeoutMs in src/env.ts).
    if (!Number.isFinite(n) || n < 5 || n > 120) throw new BenchError(`--timeouts ${s}: usa segundos entre 5 y 120 (lo que acepta el servidor).`);
    return Math.round(n * 1000);
  });
  const locale = (v.locale ?? "es").trim().toLowerCase();
  if (locale !== "es" && locale !== "en") throw new BenchError('--locale debe ser "es" o "en".');
  const schemaField = (v["gemini-schema-field"] ?? env.GEMINI_SCHEMA_FIELD ?? "responseJsonSchema").trim();
  if (schemaField !== "responseJsonSchema" && schemaField !== "responseSchema") {
    throw new BenchError('--gemini-schema-field debe ser "responseJsonSchema" o "responseSchema".');
  }
  const fee = numberOption("store-fee", v["store-fee"], DEFAULT_PACK.storeFee, 0, 100);

  const cwd = process.cwd();
  const datasetDir = resolve(cwd, v.dataset ?? join(BENCH_DIR, "dataset"));
  return {
    run: v.run === true,
    yes: v.yes === true,
    models,
    modelsFromUser,
    efforts,
    geminiThinking: v["gemini-thinking"] !== undefined ? list(v["gemini-thinking"]) : ["default"],
    maxTokens,
    timeoutsMs,
    repeats: numberOption("repeats", v.repeats, 1, 1, 10, true),
    limit: v.limit === undefined ? undefined : numberOption("limit", v.limit, 0, 1, 100_000, true),
    concurrency: numberOption("concurrency", v.concurrency, 2, 1, 8, true),
    locale,
    datasetDir,
    labelsPath: v.labels === undefined ? undefined : resolve(cwd, v.labels),
    aliasesPath: resolve(cwd, v.aliases ?? join(BENCH_DIR, "aliases.json")),
    aliasesFromUser: v.aliases !== undefined,
    geminiPricesPath: resolve(cwd, v["gemini-prices"] ?? join(BENCH_DIR, "gemini-prices.json")),
    geminiSchemaField: schemaField,
    outDir: resolve(cwd, v.out ?? join(BENCH_DIR, "results")),
    matchThreshold: numberOption("match-threshold", v["match-threshold"], DEFAULT_MATCH_THRESHOLD, 0, 1),
    rule: {
      kcalMarginPts: numberOption("kcal-margin", v["kcal-margin"], DEFAULT_RULE.kcalMarginPts, 0, 100),
      f1Margin: numberOption("f1-margin", v["f1-margin"], DEFAULT_RULE.f1Margin, 0, 1),
      minOkRate: numberOption("min-ok", v["min-ok"], DEFAULT_RULE.minOkRate, 0, 1),
    },
    pack: {
      packPrice: numberOption("pack-price", v["pack-price"], DEFAULT_PACK.packPrice, 0, 1000),
      storeFee: fee > 1 ? fee / 100 : fee,
      packPhotos: numberOption("pack-photos", v["pack-photos"], DEFAULT_PACK.packPhotos, 1, 100_000, true),
    },
  };
}

async function loadAliases(path: string, required: boolean): Promise<AliasMap> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch {
    if (required) throw new BenchError(`No encuentro el archivo de alias ${path}.`);
    return {};
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BenchError(`${path} no es JSON válido.`);
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new BenchError(`${path} debe ser un objeto { "nombre": ["sinónimo", ...] }.`);
  const map: AliasMap = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith("_")) continue; // comments
    if (!Array.isArray(v) || !v.every((x) => typeof x === "string")) throw new BenchError(`${path}: "${k}" debe ser una lista de textos.`);
    map[k] = v as string[];
  }
  return map;
}

const money = (x: number) => `US$${x.toFixed(2)}`;
const show = (p: string) => relative(process.cwd(), p) || ".";

function priceNotes(configs: RunConfig[], prices: Record<string, ModelPrice>, geminiWarnings: string[]): string[] {
  const notes: string[] = [];
  for (const model of [...new Set(configs.map((c) => c.model))]) {
    const p = prices[model];
    notes.push(
      p
        ? `${model}: US$${p.inputPerMTok} entrada / US$${p.outputPerMTok} salida por millón de tokens — ${p.source} (consultado ${p.checkedAt}).`
        : `${model}: sin precio (el costo sale "sin precio").`,
    );
  }
  notes.push("Si un fallback hace responder a otro modelo de Claude, se usa el precio de ese modelo (tabla en bench/pricing.ts).");
  return [...notes, ...geminiWarnings];
}

const PRIVACY =
  "Privacidad: cada foto se envía al proveedor de IA (Anthropic y/o Google) para analizarla, igual que en la app. " +
  "Usa solo fotos tuyas de comida, sin personas ni documentos. Se les quitan los metadatos (ubicación, fecha, teléfono) antes de enviarlas. " +
  "Las fotos no salen de tu computadora por ningún otro camino, y los resultados se guardan en bench/results/ (fuera de git).";

export async function main(argv: string[], deps: CliDeps): Promise<number> {
  const { log } = deps;
  try {
    const parsed = parseOptions(argv, deps.env);
    if (parsed === "help") {
      log(USAGE);
      return 0;
    }
    const o = parsed;
    const dryRun = !o.run;
    const startedAt = deps.now?.() ?? new Date();
    log(dryRun ? "SIMULACIÓN (sin internet, sin claves, sin costo). Para llamadas reales usa --run." : "LLAMADAS REALES (--run).");

    // Models: the simulation adds a stand-in Gemini id when none is configured, to show every provider.
    const models = [...o.models];
    const warnings: string[] = [];
    if (dryRun && !o.modelsFromUser && !models.some((m) => m.startsWith("gemini"))) {
      models.push(SIMULATED_GEMINI_MODEL);
      warnings.push(`"${SIMULATED_GEMINI_MODEL}" es un modelo de relleno de la simulación. Para Gemini real define GEMINI_MODELS o --models.`);
    }
    const configs = buildConfigs({ models, efforts: o.efforts, geminiThinking: o.geminiThinking, maxTokens: o.maxTokens, timeoutsMs: o.timeoutsMs });
    const providers = new Set<ProviderId>(configs.map((c) => c.provider));

    const aliases = buildAliasIndex(await loadAliases(o.aliasesPath, o.aliasesFromUser));
    const gemini = await loadGeminiPrices(o.geminiPricesPath);
    const prices: Record<string, ModelPrice> = { ...ANTHROPIC_PRICES, ...gemini.prices };

    const dataset = await loadDataset({ dir: o.datasetDir, ...(o.labelsPath ? { labelsPath: o.labelsPath } : {}), dryRun, ...(o.limit ? { limit: o.limit } : {}) });
    for (const w of dataset.warnings) log(`Aviso: ${w}`);
    for (const s of dataset.skipped) log(`Omitida ${s.file}: ${s.reason}`);
    if (dataset.photos.length === 0) throw new BenchError("No hay ninguna foto utilizable.");
    warnings.push(...dataset.warnings);

    const plan = planRun(configs, dataset.photos, o.repeats, prices);
    log("");
    log(`Configuraciones (${configs.length}):`);
    for (const c of configs) log(`  - ${c.id}`);
    log("");
    log(`Llamadas: ${plan.totalCalls} (${dataset.photos.length} fotos × ${configs.length} configuraciones × ${o.repeats} repetición${o.repeats > 1 ? "es" : ""}).`);
    for (const [model, m] of Object.entries(plan.byModel)) {
      log(`  ${model}: ${m.calls} llamadas, peor caso ${m.worstCaseUsd === null ? "sin precio" : money(m.worstCaseUsd)}`);
    }
    log(
      `Costo en el peor caso (cada respuesta usa todo max_tokens): ${money(plan.worstCaseUsd)}` +
        (plan.unpricedCalls ? ` + ${plan.unpricedCalls} llamadas sin precio.` : "."),
    );
    for (const w of gemini.warnings) if (providers.has("gemini")) log(`Aviso: ${w}`);

    // Keys (real runs only). They are read from the environment and never printed.
    const keys: Partial<Record<ProviderId, string>> = {};
    if (!dryRun) {
      const missing: string[] = [];
      if (providers.has("anthropic")) {
        const key = deps.env.ANTHROPIC_API_KEY?.trim();
        if (key) keys.anthropic = key;
        else missing.push("ANTHROPIC_API_KEY");
      }
      if (providers.has("gemini")) {
        const key = deps.env.GEMINI_API_KEY?.trim();
        if (key) keys.gemini = key;
        else missing.push("GEMINI_API_KEY");
      }
      if (missing.length) {
        throw new BenchError(`Faltan claves: ${missing.join(", ")}. Ponlas en bench/.env o en la terminal (ver docs/BENCHMARK_IA.md).`);
      }
    }

    const geminiModels = [...new Set(configs.filter((c) => c.provider === "gemini").map((c) => c.model))];
    const providerDeps: ProviderDeps = dryRun
      ? { fetchFor: mockFetchFor({ geminiModels }), timeScale: SIMULATION_TIME_SCALE }
      : { ...(deps.fetchFor ? { fetchFor: deps.fetchFor } : {}), timeScale: 1 };
    const anthropicKey = keys.anthropic ?? "simulacion";
    const geminiKey = keys.gemini ?? "simulacion";

    // Start-up checks (free): models exist for these keys and accept images.
    log("");
    log("Comprobando los modelos...");
    const checks = await Promise.all([
      providers.has("anthropic") ? checkAnthropicModels(anthropicKey, configs, providerDeps) : { errors: [], warnings: [] },
      providers.has("gemini") ? checkGeminiModels(geminiKey, configs, providerDeps) : { errors: [], warnings: [] },
    ]);
    for (const c of checks) for (const w of c.warnings) log(`Aviso: ${w}`);
    const checkErrors = checks.flatMap((c) => c.errors);
    if (checkErrors.length) throw new BenchError(`No se puede empezar:\n- ${checkErrors.join("\n- ")}`);
    log("Modelos OK.");

    if (!dryRun) {
      log("");
      log(PRIVACY);
      if (!o.yes) {
        const ok = await deps.confirm(`\n¿Hacer ${plan.totalCalls} llamadas reales (peor caso ${money(plan.worstCaseUsd)}${plan.unpricedCalls ? " + Gemini sin precio" : ""})? Escribe "si" para continuar: `);
        if (!ok) {
          log("Cancelado. No se hizo ninguna llamada de análisis.");
          return 2;
        }
      }
    }

    const callers: Partial<Record<ProviderId, CallFn>> = {
      anthropic: makeAnthropicCaller(anthropicKey, providerDeps),
      gemini: makeGeminiCaller(geminiKey, providerDeps, { schemaField: o.geminiSchemaField }),
    };
    let stopped = false;
    const unregister = deps.onInterrupt?.(() => {
      stopped = true;
      log("\nDeteniendo: se terminan las llamadas en curso y se escribe el reporte parcial (otra vez Ctrl+C para salir ya).");
    });
    const baseSleep = deps.sleep ?? realSleep;
    log("");
    let records: CallRecord[];
    try {
      records = await executeRun(plan, callers, {
        locale: o.locale,
        concurrency: o.concurrency,
        prices,
        aliases,
        matchThreshold: o.matchThreshold,
        sleep: dryRun ? (ms) => baseSleep(ms * SIMULATION_TIME_SCALE) : baseSleep,
        shouldStop: () => stopped,
        onRecord: (r, done, total) => {
          const secs = `${(r.result.latencyMs / 1000).toFixed(1)} s`.padStart(7);
          log(`[${done}/${total}] ${r.result.outcome === "ok" ? "ok" : r.result.detail} · ${secs} · ${r.config.id} · ${r.file}`);
        },
      });
    } finally {
      unregister?.();
    }

    const summaries = configs.map((c) => summarize(c, records.filter((r) => r.config.id === c.id))).filter((s) => s.calls > 0);
    const decision = decide(summaries, o.rule);
    const finishedAt = deps.now?.() ?? new Date();
    const report = await writeReport(o.outDir, {
      dryRun,
      startedAt,
      finishedAt,
      plan,
      records,
      summaries,
      decision,
      rule: o.rule,
      pack: o.pack,
      locale: o.locale,
      labelsPath: show(dataset.labelsPath),
      usedExample: dataset.usedExample,
      skipped: dataset.skipped,
      placeholders: dataset.photos.filter((p) => p.placeholder).length,
      priceNotes: priceNotes(configs, prices, providers.has("gemini") ? gemini.warnings : []),
      warnings,
      stoppedEarly: stopped,
      matchThreshold: o.matchThreshold,
      geminiSchemaField: o.geminiSchemaField,
    });
    log("");
    log(decision.winner ? `Ganadora${dryRun ? " (SIMULADA)" : ""}: ${decision.winner.config.id}` : "No hay ganadora (ver el reporte).");
    log(`Reporte: ${show(report.files[0]!)}`);
    log(`CSV: ${report.files.slice(1).map(show).join(", ")}`);
    return 0;
  } catch (err) {
    if (err instanceof BenchError) {
      deps.error(err.message);
      return 1;
    }
    deps.error(`Error inesperado: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

async function terminalConfirm(question: string): Promise<boolean> {
  if (!process.stdin.isTTY) {
    console.error("\nNo se puede pedir confirmación (no es una terminal interactiva). Añade --yes si estás seguro.");
    return false;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl.on("SIGINT", () => rl.close()); // Ctrl+C at the question = no
  try {
    return ["s", "si", "sí", "y", "yes"].includes((await rl.question(question)).trim().toLowerCase());
  } catch {
    return false;
  } finally {
    rl.close();
  }
}

const isEntryPoint = process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isEntryPoint) {
  // Keys can live in bench/.env (ignored by git) instead of the terminal.
  const envFile = join(BENCH_DIR, ".env");
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  main(process.argv.slice(2), {
    env: process.env,
    log: (line) => console.log(line),
    error: (line) => console.error(line),
    confirm: terminalConfirm,
    onInterrupt: (handler) => {
      process.once("SIGINT", handler);
      return () => process.off("SIGINT", handler);
    },
  }).then(
    (code) => {
      process.exitCode = code;
    },
    (err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    },
  );
}
