/** Minimal router: exact paths and `:param` segments, 404/405 handling. */
import { errorResponse } from "./lib/http";

export type Handler<E> = (request: Request, env: E, ctx: ExecutionContext, params: Record<string, string>) =>
  Promise<Response> | Response;

interface Route<E> {
  method: string;
  segments: string[];
  handler: Handler<E>;
}

function split(path: string): string[] {
  return path.split("/").filter((s) => s.length > 0);
}

function match(segments: string[], parts: string[]): Record<string, string> | null {
  if (segments.length !== parts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    const part = parts[i]!;
    if (seg.startsWith(":")) {
      try {
        params[seg.slice(1)] = decodeURIComponent(part);
      } catch {
        return null;
      }
    } else if (seg !== part) {
      return null;
    }
  }
  return params;
}

export class Router<E> {
  private routes: Route<E>[] = [];

  on(method: string, path: string, handler: Handler<E>): this {
    this.routes.push({ method: method.toUpperCase(), segments: split(path), handler });
    return this;
  }

  get(path: string, handler: Handler<E>): this {
    return this.on("GET", path, handler);
  }

  post(path: string, handler: Handler<E>): this {
    return this.on("POST", path, handler);
  }

  async handle(request: Request, env: E, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const parts = split(url.pathname);
    const method = request.method.toUpperCase();
    const allowed = new Set<string>();

    for (const route of this.routes) {
      const params = match(route.segments, parts);
      if (!params) continue;
      allowed.add(route.method);
      if (route.method === method) return route.handler(request, env, ctx, params);
      if (method === "HEAD" && route.method === "GET") {
        const res = await route.handler(request, env, ctx, params);
        return new Response(null, { status: res.status, headers: res.headers });
      }
    }

    if (allowed.size > 0) {
      if (allowed.has("GET")) allowed.add("HEAD");
      const res = errorResponse(405, "method_not_allowed", "Método no permitido.");
      res.headers.set("Allow", [...allowed].join(", "));
      return res;
    }
    return errorResponse(404, "not_found", "Ruta no encontrada.");
  }
}
