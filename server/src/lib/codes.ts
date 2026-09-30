/** Coach code generation and normalization. Format: MF-XXXX-XXXX. */
import { randomBytes } from "./crypto";

/** Unambiguous alphabet: no 0/O, 1/I, L. 31 symbols. */
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_PREFIX = "MF";
const RANDOM_LENGTH = 8;

const NORMALIZED_RE = new RegExp(`^${CODE_PREFIX}[${CODE_ALPHABET}]{${RANDOM_LENGTH}}$`);

/** Picks `count` symbols uniformly from the alphabet (rejection sampling, no modulo bias). */
function randomSymbols(count: number): string {
  const n = CODE_ALPHABET.length;
  const limit = 256 - (256 % n); // 248 for 31 symbols
  let out = "";
  while (out.length < count) {
    for (const byte of randomBytes(count * 2)) {
      if (byte < limit) {
        out += CODE_ALPHABET[byte % n];
        if (out.length === count) break;
      }
    }
  }
  return out;
}

/** Generates a new code. Returns the normalized form (stored in `codes.code`) and display form. */
export function generateCode(): { code: string; displayCode: string } {
  const code = CODE_PREFIX + randomSymbols(RANDOM_LENGTH);
  return { code, displayCode: formatCode(code) };
}

/**
 * Normalizes user input: uppercase, removes spaces and dashes (including typographic dashes that
 * phone keyboards insert). If the user typed only the 8 random characters, the "MF" prefix is added.
 */
export function normalizeCode(input: string): string {
  const cleaned = input
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s\-‐-―−_.]/g, "");
  // A full code is always 10 characters, so 8 characters can only be the part after "MF".
  return cleaned.length === RANDOM_LENGTH ? CODE_PREFIX + cleaned : cleaned;
}

export function isWellFormedCode(normalized: string): boolean {
  return NORMALIZED_RE.test(normalized);
}

/** "MFAB7K9QXZ" → "MF-AB7K-9QXZ". */
export function formatCode(normalized: string): string {
  if (normalized.length !== CODE_PREFIX.length + RANDOM_LENGTH) return normalized;
  const rest = normalized.slice(CODE_PREFIX.length);
  return `${CODE_PREFIX}-${rest.slice(0, 4)}-${rest.slice(4)}`;
}
