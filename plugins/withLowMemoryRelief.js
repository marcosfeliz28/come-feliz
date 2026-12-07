/**
 * Android memory relief (QA encargo 44, P1; docs/MEMORIA_ANDROID.md).
 *
 * React Native never connects Fresco (the image pipeline behind <Image> on Android) to the system's memory callbacks:
 * its bitmap memory cache stays full while the app is behind the Drive PDF viewer or the system file picker, and
 * Android then kills the app (LOW_MEMORY). This plugin adds to the generated MainApplication.kt:
 *
 * - onTrimMemory(level): from TRIM_MEMORY_UI_HIDDEN up (every activity of the app is hidden, or the system is short of
 *   memory), empties Fresco's memory caches. Bitmaps still drawn by a mounted view are kept by their references; only
 *   the cached, unused ones go (they are decoded again from the APK when needed).
 * - onLowMemory(): the same.
 *
 * Guarded: Fresco is initialised lazily by React Native's FrescoModule, so nothing is done before that
 * (FrescoModule.hasBeenInitialized()), and any failure is swallowed (memory relief must never close the app). Idempotent through the marker comment.
 *
 * Not done (docs/MEMORIA_ANDROID.md): a smaller bitmap cache. React Native's own Fresco configuration
 * (FrescoModule.getDefaultConfigBuilder) needs a ReactContext and an internal network fetcher, so a config built in
 * MainApplication would drop its defaults (DownsampleMode.AUTO, which resizeMethod="resize" relies on, binary XML,
 * cookies).
 */
const { withMainApplication } = require('expo/config-plugins');

const MARKER = '// @generated withLowMemoryRelief';

// FrescoModule.hasBeenInitialized() is React Native's own flag (ReactAndroid/.../modules/fresco/FrescoModule.kt), set when
// it calls Fresco.initialize; Fresco and react-android's Fresco are `api` dependencies of react-android.
const IMPORTS = [
  'import android.content.ComponentCallbacks2',
  'import com.facebook.drawee.backends.pipeline.Fresco',
  'import com.facebook.react.modules.fresco.FrescoModule',
];

const METHODS = `
  ${MARKER}: empties Fresco's image memory cache when the app is hidden or the system is short of memory.
  override fun onTrimMemory(level: Int) {
    super.onTrimMemory(level)
    if (level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) {
      clearImageMemoryCaches()
    }
  }

  override fun onLowMemory() {
    super.onLowMemory()
    clearImageMemoryCaches()
  }

  private fun clearImageMemoryCaches() {
    try {
      if (FrescoModule.hasBeenInitialized()) {
        Fresco.getImagePipeline().clearMemoryCaches()
      }
    } catch (e: Throwable) {
      // Memory relief must never close the app.
    }
  }
`;

/** Adds the memory callbacks to the source of MainApplication.kt. Throws if the template is not the expected one. */
function applyLowMemoryRelief(source) {
  if (source.includes(MARKER)) return source;
  if (/\bfun onTrimMemory\b|\bfun onLowMemory\b/.test(source)) {
    throw new Error('withLowMemoryRelief: MainApplication.kt already overrides onTrimMemory/onLowMemory; merge by hand.');
  }
  const classMatch = /^class MainApplication\b[^\n]*\{\s*$/m.exec(source);
  if (!classMatch) throw new Error('withLowMemoryRelief: class MainApplication not found in MainApplication.kt.');

  // The imports, after the last existing import.
  const missing = IMPORTS.filter((line) => !new RegExp(`^${line.replace(/\./g, '\\.')}$`, 'm').test(source));
  let result = source;
  if (missing.length) {
    const imports = [...result.matchAll(/^import [^\n]+$/gm)];
    if (!imports.length) throw new Error('withLowMemoryRelief: no imports found in MainApplication.kt.');
    const last = imports[imports.length - 1];
    const at = last.index + last[0].length;
    result = `${result.slice(0, at)}\n${missing.join('\n')}${result.slice(at)}`;
  }

  // The methods, before the class's closing brace (the last "}" at column 0).
  const close = result.lastIndexOf('\n}');
  if (close < 0 || close < result.indexOf('class MainApplication')) {
    throw new Error('withLowMemoryRelief: end of class MainApplication not found.');
  }
  return `${result.slice(0, close)}\n${METHODS}${result.slice(close)}`;
}

function withLowMemoryRelief(config) {
  return withMainApplication(config, (mod) => {
    if (mod.modResults.language !== 'kt') {
      throw new Error(`withLowMemoryRelief: expected a Kotlin MainApplication, got ${mod.modResults.language}.`);
    }
    mod.modResults.contents = applyLowMemoryRelief(mod.modResults.contents);
    return mod;
  });
}

module.exports = withLowMemoryRelief;
module.exports.applyLowMemoryRelief = applyLowMemoryRelief;
module.exports.MARKER = MARKER;
