// Hard rule (owner): RepDB drawings and data NEVER ship in store builds. The exclusion is tied to its own flag,
// EXPO_PUBLIC_INCLUDE_REPDB, and not to the plans preview (EXPO_PUBLIC_PLANS_PREVIEW; plansPreview is on in every
// build since 29 Nov 2026, src/config.ts). Stand-ins apply when NODE_ENV === 'production' and
// EXPO_PUBLIC_INCLUDE_REPDB !== '1': only the eas.json «preview» profile sets it to '1'; «production» must never set it.
// A store build gets empty stand-ins (src/data/store-stubs) for the «Retos y planes» exercise videos, the Library posters,
// the RepDB drawings and the RepDB data, so it does not carry them. Used by metro.config.js; kept apart so it can be tested
// without Metro.
// Owner decision (7 Dec 2026, QA 41): the app's OWN videos (the own library's clips and the Higgsfield selection, in
// src/data/ownVideoMedia.ts, with their thumbnails in src/data/videoThumbs.ts) are not RepDB and ship in every build,
// QA and store included. They are listed in OWN_MEDIA_FILES and must never be added back to FILES.
const path = require('node:path');

const FILES = ['exerciseImages.ts', 'exerciseMediaBundled.ts', 'exercises.json', 'libraryPosters.ts'];
/** Own media: shipped in every build, never stubbed (see above). */
const OWN_MEDIA_FILES = ['ownVideoMedia.ts', 'videoThumbs.ts'];
/**
 * Kept in the private QA build (APP_VARIANT=qa, internal distribution) but still out of store builds: the presenters'
 * clips of «Retos y planes» are own media too, but the female presenter's written consent is still pending, so they cannot
 * be published yet. The QA build needs them to show the linked clips and «Video en revisión» (QA 41).
 */
const QA_INCLUDED_FILES = ['exerciseMediaBundled.ts'];

/** The files a build replaces with stand-ins: FILES, minus QA_INCLUDED_FILES in the QA build. */
function stubbedFiles(env) {
  return env.APP_VARIANT === 'qa' ? FILES.filter((file) => !QA_INCLUDED_FILES.includes(file)) : FILES;
}

function isStoreBuild(env) {
  return env.NODE_ENV === 'production' && env.EXPO_PUBLIC_INCLUDE_REPDB !== '1';
}

/** A Metro `resolveRequest` that swaps those files for their stand-ins, or undefined outside a store build. */
function storeStubResolver(root, env, upstream) {
  if (!isStoreBuild(env)) return undefined;
  const stubs = new Map(stubbedFiles(env).map((file) => [path.join(root, 'src', 'data', file), path.join(root, 'src', 'data', 'store-stubs', file)]));
  return (context, moduleName, platform) => {
    const resolved = (upstream ?? context.resolveRequest)(context, moduleName, platform);
    const stub = resolved.type === 'sourceFile' ? stubs.get(resolved.filePath) : undefined;
    return stub ? { type: 'sourceFile', filePath: stub } : resolved;
  };
}

module.exports = { FILES, OWN_MEDIA_FILES, QA_INCLUDED_FILES, isStoreBuild, stubbedFiles, storeStubResolver };
