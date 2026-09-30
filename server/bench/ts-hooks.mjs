/**
 * Lets Node run the benchmark's TypeScript directly (no extra dependency): Node >= 22.15 strips the
 * types (--experimental-transform-types) and this hook resolves extensionless relative imports
 * ("./prompt" -> "./prompt.ts"), as the Worker's bundler does.
 */
import * as nodeModule from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

if (typeof nodeModule.registerHooks !== "function") {
  console.error(`Necesitas Node.js 22.15 o más reciente (tienes ${process.version}). Descárgalo en https://nodejs.org`);
  process.exit(1);
}

nodeModule.registerHooks({
  resolve(specifier, context, nextResolve) {
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    if (relative && !/\.[cm]?[jt]s$|\.json$/.test(specifier) && context.parentURL?.startsWith("file:")) {
      for (const suffix of [".ts", "/index.ts"]) {
        const url = new URL(specifier + suffix, context.parentURL);
        if (existsSync(fileURLToPath(url))) return nextResolve(url.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
