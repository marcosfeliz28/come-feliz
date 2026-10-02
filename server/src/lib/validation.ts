/** Validation of the POST /v1/analyze-photo body. */
import { isRecord } from "./http";

export const ALLOWED_MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type MediaType = (typeof ALLOWED_MEDIA_TYPES)[number];
export type Locale = "es" | "en";

export const MAX_IMAGE_CHARS = 2_000_000;

export interface AnalyzeInput {
  image: string;
  mediaType: MediaType;
  locale: Locale;
}

export type ValidationResult =
  | { ok: true; value: AnalyzeInput }
  | { ok: false; status: 400 | 413; error: "bad_request" | "image_too_large"; message: string };

function fail(message: string): ValidationResult {
  return { ok: false, status: 400, error: "bad_request", message };
}

/** Detects the real image type from the first bytes of the base64 data. */
export function sniffMediaType(base64: string): MediaType | null {
  let bytes: string;
  try {
    bytes = atob(base64.slice(0, 16));
  } catch {
    return null;
  }
  const b = (i: number) => bytes.charCodeAt(i);
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg";
  if (bytes.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** "en" for any value starting with "en" (en, en-US…), otherwise "es". */
export function normalizeLocale(value: unknown): Locale {
  if (typeof value === "string" && value.trim().toLowerCase().startsWith("en")) return "en";
  return "es";
}

export function validateAnalyzeBody(body: unknown): ValidationResult {
  if (!isRecord(body)) return fail("El cuerpo debe ser un objeto JSON.");

  const { mediaType, image } = body;
  if (typeof image !== "string" || image.length === 0) {
    return fail("Falta la imagen.");
  }
  if (image.length > MAX_IMAGE_CHARS) {
    return {
      ok: false,
      status: 413,
      error: "image_too_large",
      message: "La imagen es demasiado grande. Intenta con una foto más pequeña.",
    };
  }
  if (typeof mediaType !== "string" || !(ALLOWED_MEDIA_TYPES as readonly string[]).includes(mediaType)) {
    return fail("Tipo de imagen no permitido. Usa JPEG, PNG o WebP.");
  }

  // Tolerate a data: URL prefix and line breaks inserted by some encoders.
  let data = image;
  if (data.startsWith("data:")) {
    const comma = data.indexOf(",");
    if (comma !== -1) data = data.slice(comma + 1);
  }
  data = data.replace(/\s+/g, "");

  if (data.length < 16 || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    return fail("La imagen no es base64 válido.");
  }

  const sniffed = sniffMediaType(data);
  if (!sniffed) return fail("Tipo de imagen no permitido. Usa JPEG, PNG o WebP.");

  // Trust the actual bytes over the declared type (Claude rejects mismatches).
  return { ok: true, value: { image: data, mediaType: sniffed, locale: normalizeLocale(body.locale) } };
}
