/// <reference types="jest" />
/*
 * Android memory relief (QA encargo 44, P1; docs/MEMORIA_ANDROID.md): the config plugin adds onTrimMemory/onLowMemory
 * to the generated MainApplication.kt so Fresco's image memory cache is emptied when the app is hidden.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- a CommonJS config plugin
const plugin = require('../../../plugins/withLowMemoryRelief.js') as { applyLowMemoryRelief: (source: string) => string; MARKER: string };

// The MainApplication.kt of the Expo SDK 57 template (node_modules/expo/template.tgz), as prebuild writes it.
const TEMPLATE = `package com.marcosfeliz.comefeliz.qa

import android.app.Application
import android.content.res.Configuration

import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactPackage
import com.facebook.react.ReactHost
import com.facebook.react.common.ReleaseLevel
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint

import expo.modules.ApplicationLifecycleDispatcher
import expo.modules.ExpoReactHostFactory

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    ExpoReactHostFactory.getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        }
    )
  }

  override fun onCreate() {
    super.onCreate()
    DefaultNewArchitectureEntryPoint.releaseLevel = try {
      ReleaseLevel.valueOf(BuildConfig.REACT_NATIVE_RELEASE_LEVEL.uppercase())
    } catch (e: IllegalArgumentException) {
      ReleaseLevel.STABLE
    }
    loadReactNative(this)
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig)
  }
}
`;

const count = (text: string, part: string) => text.split(part).length - 1;

describe('withLowMemoryRelief', () => {
  const result = plugin.applyLowMemoryRelief(TEMPLATE);

  it('empties Fresco’s memory caches from UI_HIDDEN up and on low memory, guarded', () => {
    expect(result).toContain('override fun onTrimMemory(level: Int) {\n    super.onTrimMemory(level)\n    if (level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) {');
    expect(result).toContain('override fun onLowMemory() {\n    super.onLowMemory()\n    clearImageMemoryCaches()');
    expect(result).toContain('if (FrescoModule.hasBeenInitialized()) {\n        Fresco.getImagePipeline().clearMemoryCaches()');
    expect(result).toContain('} catch (e: Throwable) {');
    expect(count(result, 'clearImageMemoryCaches()')).toBe(3);
  });

  it('adds the imports after the last import and the methods inside the class', () => {
    expect(result).toContain('import expo.modules.ExpoReactHostFactory\nimport android.content.ComponentCallbacks2\nimport com.facebook.drawee.backends.pipeline.Fresco\nimport com.facebook.react.modules.fresco.FrescoModule\n');
    const classStart = result.indexOf('class MainApplication');
    const methods = result.indexOf('override fun onTrimMemory');
    expect(methods).toBeGreaterThan(result.indexOf('override fun onConfigurationChanged'));
    expect(methods).toBeGreaterThan(classStart);
    expect(result.trimEnd().endsWith('}')).toBe(true);
    // The class still closes once: braces balance.
    expect(count(result, '{')).toBe(count(result, '}'));
    // Nothing of the template is lost.
    const removed = TEMPLATE.split('\n').filter((line) => !result.includes(line));
    expect(removed).toEqual([]);
  });

  it('is idempotent', () => {
    expect(plugin.applyLowMemoryRelief(result)).toBe(result);
    expect(count(result, plugin.MARKER)).toBe(1);
  });

  it('does not repeat imports that are already there', () => {
    const withImport = TEMPLATE.replace('import android.app.Application\n', 'import android.app.Application\nimport android.content.ComponentCallbacks2\n');
    expect(count(plugin.applyLowMemoryRelief(withImport), 'import android.content.ComponentCallbacks2')).toBe(1);
  });

  it('refuses a template it does not recognise instead of skipping silently', () => {
    expect(() => plugin.applyLowMemoryRelief('package x\n\nobject Other {\n}\n')).toThrow(/class MainApplication not found/);
    const ownTrim = TEMPLATE.replace(/\n}\n$/, '\n  override fun onTrimMemory(level: Int) { super.onTrimMemory(level) }\n}\n');
    expect(() => plugin.applyLowMemoryRelief(ownTrim)).toThrow(/already overrides/);
  });
});
