/**
 * Estimated cost of one Claude call, for telemetry (table `ai_calls`). Not used for billing users.
 *
 * USD per million tokens (input / output). Source: Anthropic API pricing
 * (https://www.anthropic.com/pricing and platform.claude.com/docs models overview), cached 2026-09-25.
 * Re-check before relying on these numbers; unknown models get no estimate (NULL).
 * Only input and output tokens are priced: the photo requests set no cache_control, so cache writes
 * and reads are 0 (they are still stored as tokens when the API reports them).
 */
export const PRICES_PER_MTOK: Readonly<Record<string, { input: number; output: number }>> = {
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-haiku-4-5": { input: 1, output: 5 },
};

/**
 * Cost in micro-USD (millionths of a dollar): tokens × USD per million tokens. Null when the model has
 * no known price or the API reported no usage.
 */
export function estimateCostMicroUsd(
  model: string | null,
  inputTokens: number | null,
  outputTokens: number | null,
): number | null {
  const price = model ? PRICES_PER_MTOK[model] : undefined;
  if (!price || (inputTokens === null && outputTokens === null)) return null;
  return Math.round((inputTokens ?? 0) * price.input + (outputTokens ?? 0) * price.output);
}
