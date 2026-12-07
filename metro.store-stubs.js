// Hard rule (owner): RepDB drawings and data NEVER ship in store builds. The exclusion is tied to its own flag,
// EXPO_PUBLIC_INCLUDE_REPDB, and not to the plans preview (EXPO_PUBLIC_PLANS_PREVIEW / EXPO_PUBLIC_PREVIEW_CONTENT;
// plansPreview is off in store builds since 7 Dec 2026, src/config.ts PREVIEW_BUILD). Stand-ins apply when NODE_ENV === 'production' and
// EXPO_PUBLIC_INCLUDE_REPDB !== '1': only the eas.json «preview» profile sets it to '1'; «production» must never set it.
// A store build gets empty stand-ins (src/data/store-stubs) for the Library posters, the RepDB drawings and the RepDB data, so
// it does not carry them. Used by metro.config.js; kept apart so it can be tested without Metro.
// Owner decision (7 Dec 2026, QA 41): the app's OWN videos (the own library's clips and the Higgsfield selection, in
// src/data/ownVideoMedia.ts, with their thumbnails in src/data/videoThumbs.ts) are not RepDB and ship in every build,
// QA and store included. They are listed in OWN_MEDIA_FILES and must never be added back to FILES.
// Owner decision (7 Dec 2026, «son videos hechos por IA, no necesitan permisos»): the presenters' clips of «Retos y planes»
// (src/data/exerciseMediaBundled.ts) are AI-generated, need no presenter consent, and ship in every build too (they were
// stubbed in store builds while a written consent was thought to be pending).
const path = require('node:path');

const FILES = ['exerciseImages.ts', 'exercises.json', 'libraryPosters.ts'];
/** Own media: shipped in every build, never stubbed (see above). */
const OWN_MEDIA_FILES = ['ownVideoMedia.ts', 'videoThumbs.ts', 'exerciseMediaBundled.ts'];

/** The files a build replaces with stand-ins (the same in the QA build and in store builds). */
function stubbedFiles() {
  return FILES;
}

function isStoreBuild(env) {
  return env.NODE_ENV === 'production' && env.EXPO_PUBLIC_INCLUDE_REPDB !== '1';
}

/** A Metro `resolveRequest` that swaps those files for their stand-ins, or undefined outside a store build. */
function storeStubResolver(root, env, upstream) {
  if (!isStoreBuild(env)) return undefined;
  const stubs = new Map(stubbedFiles().map((file) => [path.join(root, 'src', 'data', file), path.join(root, 'src', 'data', 'store-stubs', file)]));
  return (context, moduleName, platform) => {
    const resolved = (upstream ?? context.resolveRequest)(context, moduleName, platform);
    const stub = resolved.type === 'sourceFile' ? stubs.get(resolved.filePath) : undefined;
    return stub ? { type: 'sourceFile', filePath: stub } : resolved;
  };
}

module.exports = { FILES, OWN_MEDIA_FILES, isStoreBuild, stubbedFiles, storeStubResolver };
