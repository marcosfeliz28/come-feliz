/** Small helpers shared by the providers and the runner. */

/** An error with a message for the owner (Spanish); printed without a stack trace. */
export class BenchError extends Error {}

/** Mock transports report the simulated latency here (real APIs never send it). */
export const SIMULATED_LATENCY_HEADER = "x-bench-simulated-latency-ms";

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function asFetch(fn: FetchLike): typeof fetch {
  return fn as unknown as typeof fetch;
}

export function defaultFetch(): typeof fetch {
  return globalThis.fetch.bind(globalThis) as typeof fetch;
}

/** Retry-After header (seconds or HTTP date) in ms, or null. */
export function parseRetryAfter(value: string | null, now = Date.now()): number | null {
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0, date - now) : null;
}

/** Simulated latency sent by a mock transport, if any. */
export function simulatedLatency(res: Response): number | null {
  const n = Number(res.headers.get(SIMULATED_LATENCY_HEADER));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Shortens a provider error message for the CSV: no API keys (Google keys start with "AIza",
 * Anthropic keys with "sk-ant-"), no long base64 runs, at most 160 characters.
 */
export function safeErrorText(text: unknown, secrets: readonly string[] = []): string {
  if (typeof text !== "string") return "";
  // The configured keys first, whatever their format; then anything that looks like a key.
  const withoutSecrets = secrets.filter((s) => s.length >= 6).reduce((t, s) => t.split(s).join("[clave]"), text);
  return withoutSecrets
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[clave]")
    .replace(/sk-ant-[0-9A-Za-z_-]+/g, "[clave]")
    .replace(/[A-Za-z0-9+/=]{80,}/g, "[datos]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
