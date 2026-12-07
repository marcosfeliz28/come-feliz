/// <reference types="jest" />
/*
 * The internal QA APK (APP_VARIANT=qa; scripts/check-qa-config.cjs checks the real merged manifest with
 * `expo config --type introspect`). QA encargo 32 on the ZTE: A1 «Invalid application ID» at launch (AdMob's
 * init provider started without an app id) and A2 a SecurityException on the first network request (no INTERNET).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins and the CommonJS config plugin */
const { join } = require('node:path') as { join(...parts: string[]): string };
type Manifest = {
  manifest: {
    $: Record<string, string>;
    application?: { $: Record<string, string>; provider?: { $: Record<string, string> }[]; 'meta-data'?: { $: Record<string, string> }[] }[];
  };
};
const noPush = require(join(process.cwd(), 'plugins', 'withQaNoPush.cjs')) as { applyQaNoPush(e: Record<string, unknown>): Record<string, unknown> };
const plugin = require(join(process.cwd(), 'plugins', 'withQaIsolation.cjs')) as {
  applyQaAndroidManifest(m: Manifest): Manifest;
  QA_ADMOB_PROVIDER: string;
  QA_ADMOB_SAMPLE_ANDROID_APP_ID: string;
};
/* eslint-enable @typescript-eslint/no-require-imports */

type LoadedConfig = { android: { blockedPermissions: string[]; package: string }; plugins: (string | [string, unknown?])[] };

function loadConfig(variant: string | undefined, localNotifications?: string): LoadedConfig {
  const previous = process.env.APP_VARIANT;
  const previousLocal = process.env.QA_LOCAL_NOTIFICATIONS;
  if (variant === undefined) delete process.env.APP_VARIANT;
  else process.env.APP_VARIANT = variant;
  if (localNotifications === undefined) delete process.env.QA_LOCAL_NOTIFICATIONS;
  else process.env.QA_LOCAL_NOTIFICATIONS = localNotifications;
  try {
    let config!: LoadedConfig;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      config = (require(join(process.cwd(), 'app.config.ts')) as { default: LoadedConfig }).default;
    });
    return config;
  } finally {
    if (previous === undefined) delete process.env.APP_VARIANT;
    else process.env.APP_VARIANT = previous;
    if (previousLocal === undefined) delete process.env.QA_LOCAL_NOTIFICATIONS;
    else process.env.QA_LOCAL_NOTIFICATIONS = previousLocal;
  }
}

const baseManifest = (): Manifest => ({
  manifest: {
    $: { 'xmlns:android': 'http://schemas.android.com/apk/res/android' },
    application: [{
      $: { 'android:name': '.MainApplication', 'android:dataExtractionRules': '@xml/x' },
      'meta-data': [{ $: { 'android:name': 'com.google.android.gms.ads.APPLICATION_ID', 'android:value': '' } }],
    }],
  },
});

describe('QA isolation plugin (A1: AdMob crash at launch)', () => {
  it('removes Google’s MobileAdsInitProvider from the merged manifest', () => {
    const app = plugin.applyQaAndroidManifest(baseManifest()).manifest.application![0];
    expect(plugin.QA_ADMOB_PROVIDER).toBe('com.google.android.gms.ads.MobileAdsInitProvider');
    expect(app.provider).toEqual([{ $: { 'android:name': plugin.QA_ADMOB_PROVIDER, 'tools:node': 'remove' } }]);
  });

  it('replaces the empty AdMob app id with Google’s public sample id, once', () => {
    const app = plugin.applyQaAndroidManifest(plugin.applyQaAndroidManifest(baseManifest())).manifest.application![0];
    const ids = (app['meta-data'] ?? []).filter((m) => m.$['android:name'] === 'com.google.android.gms.ads.APPLICATION_ID');
    expect(ids).toEqual([{ $: {
      'android:name': 'com.google.android.gms.ads.APPLICATION_ID',
      'android:value': 'ca-app-pub-3940256099942544~3347511713',
      'tools:replace': 'android:value',
    } }]);
    expect(app.provider).toHaveLength(1);
  });

  it('keeps the backup isolation', () => {
    const result = plugin.applyQaAndroidManifest(baseManifest()).manifest;
    expect(result.$['xmlns:tools']).toBe('http://schemas.android.com/tools');
    expect(result.application![0].$['android:allowBackup']).toBe('false');
    expect(result.application![0].$['android:dataExtractionRules']).toBeUndefined();
  });
});

describe('app.config.ts QA variant (A2: no crash on the first network request)', () => {
  it('keeps INTERNET, still blocks the other sensitive permissions and drops the AdMob plugin', () => {
    const qa = loadConfig('qa');
    expect(qa.android.package).toBe('com.marcosfeliz.comefeliz.qa');
    expect(qa.android.blockedPermissions).not.toContain('android.permission.INTERNET');
    expect(qa.android.blockedPermissions).toEqual(expect.arrayContaining([
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.CAMERA',
      'com.android.vending.BILLING',
      'com.google.android.gms.permission.AD_ID',
    ]));
    const names = qa.plugins.map((p) => (Array.isArray(p) ? p[0] : p));
    expect(names).not.toContain('react-native-google-mobile-ads');
    expect(names).toContain('./plugins/withQaIsolation.cjs');
  });

  it('the normal variant never gets the QA plugin', () => {
    const normal = loadConfig(undefined);
    const names = normal.plugins.map((p) => (Array.isArray(p) ? p[0] : p));
    expect(names).not.toContain('./plugins/withQaIsolation.cjs');
    expect(names).toContain('react-native-google-mobile-ads');
    expect(normal.android.blockedPermissions).not.toContain('android.permission.INTERNET');
  });
});

describe('QA local notifications (QA_LOCAL_NOTIFICATIONS=1, reminders on the QA app, no push)', () => {
  const names = (c: LoadedConfig) => c.plugins.map((p) => (Array.isArray(p) ? p[0] : p));

  it('off by default: no notifications plugin, POST_NOTIFICATIONS blocked', () => {
    const qa = loadConfig('qa');
    expect(names(qa)).not.toContain('expo-notifications');
    expect(qa.android.blockedPermissions).toContain('android.permission.POST_NOTIFICATIONS');
    expect(names(qa)[0]).toBe('./plugins/withQaNoPush.cjs');
  });

  it('on: keeps the notifications plugin and POST_NOTIFICATIONS, and nothing else changes', () => {
    const qa = loadConfig('qa');
    const local = loadConfig('qa', '1');
    expect(names(local)).toContain('expo-notifications');
    expect(names(local)).not.toContain('react-native-google-mobile-ads');
    expect(names(local)).not.toContain('expo-audio');
    expect(names(local)[0]).toBe('./plugins/withQaNoPush.cjs');
    expect(local.android.blockedPermissions).not.toContain('android.permission.POST_NOTIFICATIONS');
    expect([...local.android.blockedPermissions].sort()).toEqual(qa.android.blockedPermissions.filter((p) => p !== 'android.permission.POST_NOTIFICATIONS').sort());
    expect(names(local).filter((n) => n !== 'expo-notifications')).toEqual(names(qa));
  });

  it('means nothing outside QA', () => {
    expect(loadConfig(undefined, '1')).toEqual(loadConfig(undefined));
  });

  it('removes the iOS push entitlement and keeps the rest', () => {
    expect(noPush.applyQaNoPush({ 'aps-environment': 'development', 'com.apple.developer.applesignin': ['Default'] })).toEqual({ 'com.apple.developer.applesignin': ['Default'] });
  });
});
