// Hard rule (owner): RepDB drawings and data never ship in store builds. plansPreview being on in every build
// (29 Nov 2026) does NOT change this: a store build without EXPO_PUBLIC_PLANS_PREVIEW=1 still gets the stand-ins.
// «Retos y planes» only shows in development and in preview builds (FEATURES.plansPreview in
// src/config.ts). A store build (production, without EXPO_PUBLIC_PLANS_PREVIEW=1) gets empty stand-ins
// (src/data/store-stubs) for the exercise videos, the Library posters, the RepDB drawings and the RepDB data, so it does not
// carry them. Used by metro.config.js; kept apart so it can be tested without Metro.
const path = require('node:path');

const FILES = ['exerciseImages.ts', 'exerciseMediaBundled.ts', 'exercises.json', 'libraryPosters.ts'];

function isStoreBuild(env) {
  return env.NODE_ENV === 'production' && env.EXPO_PUBLIC_PLANS_PREVIEW !== '1';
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
