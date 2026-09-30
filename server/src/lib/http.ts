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

export function errorResponse(
  status: number,
  code: string,
  message?: string,
  extra?: Record<string, unknown>,
): Response {
  const body: Record<string, unknown> = { error: code };
  if (message) body.message = message;
  if (extra) Object.assign(body, extra);
  return json(body, status);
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
 * Reads and parses a JSON request body. Throws `HttpError(400, "bad_request")` on invalid JSON,
 * or `HttpError(413, tooLargeCode)` when the body exceeds `maxBytes`. With `allowEmpty`, an empty
 * body returns `undefined`.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number,
  tooLargeCode = "payload_too_large",
  allowEmpty = false,
): Promise<unknown> {
  const declared = Number.parseInt(request.headers.get("Content-Length") ?? "", 10);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new HttpError(413, tooLargeCode, "El contenido enviado es demasiado grande.");
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    throw new HttpError(413, tooLargeCode, "El contenido enviado es demasiado grande.");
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
export function clientIp(request: Request): string {
  return request.headers.get("CF-Connecting-IP")?.trim() || "unknown";
}
