/** Prices (US$ per million tokens) and cost estimates. */
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import type { BenchPhoto, RunConfig, UsagePart } from "./config";

export interface ModelPrice {
  inputPerMTok: number;
  outputPerMTok: number;
  source: string;
  checkedAt: string;
}

const ANTHROPIC_SOURCE =
  "Tabla de modelos de la skill claude-api (caché del 2026-09-25); página oficial: https://platform.claude.com/docs/en/about-claude/pricing";
const anthropic = (inputPerMTok: number, outputPerMTok: number): ModelPrice => ({
  inputPerMTok,
  outputPerMTok,
  source: ANTHROPIC_SOURCE,
  checkedAt: "2026-09-25",
});

/**
 * Anthropic first-party API prices. Opus 5.5 and Haiku 4.5 are the models under test; the others
 * are listed only because a server-side refusal fallback (`fallbacks: "default"`) may answer with
 * another model, which is billed at its own price.
 */
export const ANTHROPIC_PRICES: Readonly<Record<string, ModelPrice>> = {
  "claude-opus-5-5": anthropic(4, 20),
  "claude-haiku-4-5": anthropic(1, 5),
  "claude-opus-5": anthropic(5, 25),
  "claude-opus-4-8": anthropic(5, 25),
  "claude-sonnet-5-5": anthropic(2, 10),
  "claude-sonnet-5": anthropic(2, 10),
  "claude-fable-5-1": anthropic(10, 50),
};

/** Shape of bench/gemini-prices.json (copied by the owner from Google's pricing page). */
export interface GeminiPriceFile {
  source?: string;
  checkedAt?: string | null;
  models?: Record<string, { inputPerMTok?: number | null; outputPerMTok?: number | null }>;
}

export interface PriceTable {
  prices: Record<string, ModelPrice>;
  warnings: string[];
}

export function parseGeminiPrices(raw: unknown): PriceTable {
  const warnings: string[] = [];
  const prices: Record<string, ModelPrice> = {};
  const file = (typeof raw === "object" && raw !== null ? raw : {}) as GeminiPriceFile;
  const source = typeof file.source === "string" && file.source.trim() ? file.source.trim() : "gemini-prices.json";
  const checkedAt = typeof file.checkedAt === "string" && file.checkedAt.trim() ? file.checkedAt.trim() : "";
  if (!checkedAt) warnings.push('gemini-prices.json no tiene "checkedAt" (fecha en que copiaste los precios).');
  for (const [id, p] of Object.entries(file.models ?? {})) {
    const input = p?.inputPerMTok;
    const output = p?.outputPerMTok;
    if (typeof input === "number" && input >= 0 && typeof output === "number" && output >= 0) {
      prices[id.replace(/^models\//, "")] = { inputPerMTok: input, outputPerMTok: output, source, checkedAt: checkedAt || "sin fecha" };
    }
  }
  return { prices, warnings };
}

export async function loadGeminiPrices(path: string): Promise<PriceTable> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch {
    return { prices: {}, warnings: [`No hay ${basename(path)}: el costo de Gemini saldrá "sin precio" (copia bench/gemini-prices.example.json y llénalo).`] };
  }
  try {
    return parseGeminiPrices(JSON.parse(text));
  } catch {
    return { prices: {}, warnings: [`${basename(path)} no es JSON válido: el costo de Gemini saldrá "sin precio".`] };
  }
}

/** Price of a model id; also matches "models/<id>" and dated snapshots ("claude-haiku-4-5-20251001"). */
export function priceFor(model: string, prices: Record<string, ModelPrice>): ModelPrice | null {
  const bare = model.replace(/^models\//, "");
  return prices[model] ?? prices[bare] ?? prices[bare.replace(/-\d{8}$/, "")] ?? null;
}

/**
 * Cost in US$ of the tokens billed in one call; null when a model that ran has no known price.
 * Prompt caching is not used in production, so cache tokens should be 0; if any appear they are
 * charged conservatively (writes at 1.25× input, reads at 1× input).
 */
export function costOf(parts: readonly UsagePart[], prices: Record<string, ModelPrice>): number | null {
  let total = 0;
  for (const part of parts) {
    const price = priceFor(part.model, prices);
    if (!price) return null;
    const input = part.inputTokens + part.cacheWriteTokens * 1.25 + part.cacheReadTokens;
    total += (input * price.inputPerMTok + part.outputTokens * price.outputPerMTok) / 1_000_000;
  }
  return total;
}

/**
 * Upper-bound input tokens for one photo: image tokens (≈ width × height / 750, Anthropic's
 * published rule of thumb; Gemini counts images differently) plus a fixed allowance for the
 * system prompt, the user prompt and the JSON schema.
 */
export const PROMPT_TOKEN_ALLOWANCE = 1500;

export function estimateInputTokens(photo: Pick<BenchPhoto, "width" | "height">): number {
  return Math.ceil((photo.width * photo.height) / 750) + PROMPT_TOKEN_ALLOWANCE;
}

/** Worst case for one call: estimated input plus the whole max_tokens as output. Null if unpriced. */
export function worstCaseCallCost(config: RunConfig, photo: Pick<BenchPhoto, "width" | "height">, prices: Record<string, ModelPrice>): number | null {
  return costOf(
    [{ model: config.model, inputTokens: estimateInputTokens(photo), outputTokens: config.maxTokens, cacheWriteTokens: 0, cacheReadTokens: 0 }],
    prices,
  );
}
