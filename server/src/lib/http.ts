/** Small HTTP helpers shared by all routes. */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message?: string,
    readonly extra?: Record<string, unknown>,
  ) {
    super(message ?? code);
  }
}

const BASE_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...BASE_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

/** `{ error: code, message?, ...extra }`, the body of every error response. */
export function errorBody(code: string, message?: string, extra?: Record<string, unknown>): Record<string, unknown> {
  const body: Record<string, unknown> = { error: code };
  if (message) body.message = message;
  if (extra) Object.assign(body, extra);
  return body;
}

export function errorResponse(
  status: number,
  code: string,
  message?: string,
  extra?: Record<string, unknown>,
): Response {
  return json(errorBody(code, message, extra), status);
}

export function html(body: string, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: {
      ...BASE_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "X-Frame-Options": "DENY",
      ...headers,
    },
  });
}

/** Escapes text for safe interpolation into HTML (text and quoted attributes). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Reads the request body as bytes, aborting as soon as more than `maxBytes` have arrived
 * (bytes are counted, not characters). A declared Content-Length above the limit is rejected
 * before reading anything.
 */
export async function readBodyLimited(
  request: Request,
  maxBytes: number,
  tooLargeCode = "payload_too_large",
): Promise<Uint8Array> {
  const tooLarge = () => new HttpError(413, tooLargeCode, "El contenido enviado es demasiado grande.");
  const declared = Number.parseInt(request.headers.get("Content-Length") ?? "", 10);
  if (Number.isFinite(declared) && declared > maxBytes) throw tooLarge();
  if (!request.body) return new Uint8Array(0);

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw tooLarge();
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Reads and parses a JSON request body (see `readBodyLimited`). Throws `HttpError(400, "bad_request")`
 * on invalid JSON or UTF-8, or `HttpError(413, tooLargeCode)` when the body exceeds `maxBytes`.
 * With `allowEmpty`, an empty body returns `undefined`.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number,
  tooLargeCode = "payload_too_large",
  allowEmpty = false,
): Promise<unknown> {
  const bytes = await readBodyLimited(request, maxBytes, tooLargeCode);
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch {
    throw new HttpError(400, "bad_request", "El cuerpo no es texto UTF-8 válido.");
  }
  if (text.trim() === "") {
    if (allowEmpty) return undefined;
    throw new HttpError(400, "bad_request", "Falta el cuerpo de la solicitud.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "bad_request", "El cuerpo no es JSON válido.");
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Client IP as seen by Cloudflare. */
/**
 * 429 of an hourly limiter, logged with the limiter's name only (never the IP, device or id), so real
 * users hitting a limit show up in the logs (docs/AUDITORIA.md, «Límites por IP»).
 */
export function rateLimited(limiter: string): HttpError {
  console.warn({ event: "rate_limited", limiter });
  return new HttpError(429, "too_many_requests", "Demasiadas solicitudes. Inténtalo de nuevo más tarde.");
}

export function clientIp(request: Request): string {
  return request.headers.get("CF-Connecting-IP")?.trim() || "unknown";
}
