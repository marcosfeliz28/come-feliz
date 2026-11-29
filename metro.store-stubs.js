// «Retos y planes» shows in every build since 29 November 2026 (FEATURES.plansPreview in src/config.ts, owner's
// decision). Only a production build with EXPO_PUBLIC_PLANS_PREVIEW=0 gets empty stand-ins
// (src/data/store-stubs) for the exercise videos, the RepDB drawings and the RepDB data, so it does not
// carry them. Used by metro.config.js; kept apart so it can be tested without Metro.
const path = require('node:path');

const FILES = ['exerciseImages.ts', 'exerciseMediaBundled.ts', 'exercises.json'];

function isStoreBuild(env) {
  return env.NODE_ENV === 'production' && env.EXPO_PUBLIC_PLANS_PREVIEW === '0';
}

/** A Metro `resolveRequest` that swaps those files for their stand-ins, or undefined outside a store build. */
function storeStubResolver(root, env, upstream) {
  if (!isStoreBuild(env)) return undefined;
  const stubs = new Map(FILES.map((file) => [path.join(root, 'src', 'data', file), path.join(root, 'src', 'data', 'store-stubs', file)]));
  return (context, moduleName, platform) => {
    const resolved = (upstream ?? context.resolveRequest)(context, moduleName, platform);
    const stub = resolved.type === 'sourceFile' ? stubs.get(resolved.filePath) : undefined;
    return stub ? { type: 'sourceFile', filePath: stub } : resolved;
  };
}

module.exports = { FILES, isStoreBuild, storeStubResolver };
