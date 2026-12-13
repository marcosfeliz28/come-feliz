const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const inheritedKeys = ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'ComSpec'];
const cleanEnv = Object.fromEntries(inheritedKeys.filter((key) => process.env[key]).map((key) => [key, process.env[key]]));

function expoConfig(overrides = {}, type = 'public') {
  const env = { ...cleanEnv, EXPO_NO_DOTENV: '1', EXPO_OFFLINE: '1', CI: '1', ...overrides };
  const result = spawnSync(
    process.execPath,
    ['node_modules/expo/bin/cli', 'config', '--type', type, '--json'],
    { env, encoding: 'utf8' },
  );
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}

const QA_ENV = {
  APP_VARIANT: 'qa',
  EXPO_PUBLIC_API_URL: '',
  EXPO_PUBLIC_REVENUECAT_IOS_KEY: '',
  EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: '',
  EXPO_PUBLIC_ADMOB_BANNER_IOS: '',
  EXPO_PUBLIC_ADMOB_BANNER_ANDROID: '',
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: '',
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: '',
  EXPO_PUBLIC_PLANS_PREVIEW: '0',
  EXPO_PUBLIC_INCLUDE_REPDB: '0',
  COME_FELIZ_CHAT: '0',
};
// QA_LOCAL_NOTIFICATIONS=1 (the qa profile of eas.json sets it): local reminders on the QA app, no push. Both modes are
// checked; the variable is passed explicitly because the environment above is a whitelist.
const QA_LOCAL_ENV = { ...QA_ENV, QA_LOCAL_NOTIFICATIONS: '1' };
const qa = expoConfig(QA_ENV);
const qaLocal = expoConfig(QA_LOCAL_ENV);
const development = expoConfig({ APP_VARIANT: 'development' });
const production = expoConfig();

assert.equal(qa.name, 'Come Feliz QA');
assert.equal(qa.android.package, 'com.marcosfeliz.comefeliz.qa');
assert.equal(qa.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz.qa');
assert.equal(qa.scheme, 'comefeliz-qa');
assert.equal(qa.updates.enabled, false);
assert.equal(qa.extra?.eas, undefined);
// QA keeps INTERNET (QA encargo 32, A2): without it the first network request closes the app. The qa
// profile leaves every Come Feliz URL and key empty (checked below), so no Come Feliz server is contacted.
assert(!qa.android.blockedPermissions.includes('android.permission.INTERNET'));
for (const permission of [
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.CAMERA',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.READ_MEDIA_IMAGES',
  'com.android.vending.BILLING',
  'android.permission.ACCESS_ADSERVICES_AD_ID',
  'android.permission.ACCESS_ADSERVICES_TOPICS',
  'android.permission.ACCESS_ADSERVICES_ATTRIBUTION',
]) assert(qa.android.blockedPermissions.includes(permission));

const qaPlugins = qa.plugins.map((plugin) => typeof plugin === 'string' ? plugin : plugin[0]);
for (const unsafe of [
  'react-native-google-mobile-ads',
  'expo-apple-authentication',
  '@react-native-google-signin/google-signin',
  'expo-notifications',
  'expo-tracking-transparency',
  'expo-audio',
  './plugins/withBackupRules',
]) assert(!qaPlugins.includes(unsafe));
assert(qaPlugins.includes('./plugins/withQaIsolation.cjs'));
assert.equal(qaPlugins[0], './plugins/withQaNoPush.cjs');
// The memory relief (docs/MEMORIA_ANDROID.md) is in every variant: QA is the build Android kills for memory.
for (const variant of [qa, qaLocal, development, production]) {
  assert(variant.plugins.some((plugin) => (typeof plugin === 'string' ? plugin : plugin[0]) === './plugins/withLowMemoryRelief'));
}
assert(qa.android.blockedPermissions.includes('android.permission.POST_NOTIFICATIONS'));

// QA with local notifications: the expo-notifications plugin and POST_NOTIFICATIONS stay; everything else is as above,
// and nothing sets up push (no google-services file, no EAS project id for a push token).
const qaLocalPlugins = qaLocal.plugins.map((plugin) => typeof plugin === 'string' ? plugin : plugin[0]);
assert(qaLocalPlugins.includes('expo-notifications'));
for (const unsafe of [
  'react-native-google-mobile-ads',
  'expo-apple-authentication',
  '@react-native-google-signin/google-signin',
  'expo-tracking-transparency',
  'expo-audio',
  './plugins/withBackupRules',
]) assert(!qaLocalPlugins.includes(unsafe));
assert(qaLocalPlugins.includes('./plugins/withQaIsolation.cjs'));
assert.equal(qaLocalPlugins[0], './plugins/withQaNoPush.cjs');
assert(!qaLocal.android.blockedPermissions.includes('android.permission.POST_NOTIFICATIONS'));
assert.deepEqual(
  [...qaLocal.android.blockedPermissions].sort(),
  qa.android.blockedPermissions.filter((permission) => permission !== 'android.permission.POST_NOTIFICATIONS').sort(),
);
assert.equal(qaLocal.android.googleServicesFile, undefined);
assert.equal(qaLocal.ios.googleServicesFile, undefined);
assert.equal(qaLocal.extra?.eas, undefined);
assert.equal(qaLocal.android.package, 'com.marcosfeliz.comefeliz.qa');

// The app manifest after the config mods (introspect; the Gradle merge applies these directives to the libraries'
// manifests): AdMob's init provider is removed and the SDK gets Google's sample app id
// (QA encargo 32, A1: «Invalid application ID» at launch), INTERNET is not removed.
const QA_ADMOB_PROVIDER = 'com.google.android.gms.ads.MobileAdsInitProvider';
const QA_ADMOB_SAMPLE_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const manifestOf = (introspected) => introspected._internal.modResults.android.manifest.manifest;
const qaManifest = manifestOf(expoConfig(QA_ENV, 'introspect'));
const qaApp = qaManifest.application[0];
const removedPermissions = (qaManifest['uses-permission'] ?? [])
  .filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']);
assert(!removedPermissions.includes('android.permission.INTERNET'));
assert(removedPermissions.includes('android.permission.ACCESS_NETWORK_STATE'));
assert((qaApp.provider ?? []).some((item) => item.$['android:name'] === QA_ADMOB_PROVIDER && item.$['tools:node'] === 'remove'));
const qaMeta = Object.fromEntries((qaApp['meta-data'] ?? []).map((item) => [item.$['android:name'], item.$]));
assert.equal(qaMeta['com.google.android.gms.ads.APPLICATION_ID']['android:value'], QA_ADMOB_SAMPLE_ANDROID_APP_ID);
assert.equal(qaMeta['com.google.android.gms.ads.APPLICATION_ID']['tools:replace'], 'android:value');
assert.equal(qaApp.$['android:allowBackup'], 'false');
const qaIntrospect = expoConfig(QA_ENV, 'introspect');
assert.equal(qaIntrospect._internal.modResults.ios.entitlements['aps-environment'], undefined);
const qaLocalIntrospect = expoConfig(QA_LOCAL_ENV, 'introspect');
const qaLocalManifest = manifestOf(qaLocalIntrospect);
const qaLocalRemoved = (qaLocalManifest['uses-permission'] ?? [])
  .filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']);
assert(!qaLocalRemoved.includes('android.permission.POST_NOTIFICATIONS'));
assert(qaLocalRemoved.includes('android.permission.ACCESS_NETWORK_STATE'));
assert.equal(qaLocalManifest.application[0].$['android:allowBackup'], 'false');
// No push entitlement on iOS, even with the notifications plugin.
assert.equal(qaLocalIntrospect._internal.modResults.ios.entitlements['aps-environment'], undefined);

const productionIntrospect = expoConfig({}, 'introspect');
const productionApp = manifestOf(productionIntrospect).application[0];
assert(!(productionApp.provider ?? []).some((item) => item.$['android:name'] === QA_ADMOB_PROVIDER));
// The flag means nothing outside QA: the normal app's config is byte for byte the same with it.
assert.deepEqual(expoConfig({ QA_LOCAL_NOTIFICATIONS: '1' }, 'introspect'), productionIntrospect);

assert.equal(development.name, 'Come Feliz (Dev)');
assert.equal(development.android.package, 'com.marcosfeliz.comefeliz.dev');
assert.equal(development.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz.dev');
assert.equal(development.extra.eas.projectId, 'd8152fd0-b4a4-443e-a16c-11dd449dec35');

assert.equal(production.name, 'Come Feliz');
assert.equal(production.android.package, 'com.marcosfeliz.comefeliz');
assert.equal(production.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz');
assert.equal(production.extra.eas.projectId, 'd8152fd0-b4a4-443e-a16c-11dd449dec35');

const eas = require('../eas.json');
assert.equal(eas.build.qa.android.buildType, 'apk');
assert.equal(eas.build.qa.env.APP_VARIANT, 'qa');
for (const key of [
  'EXPO_PUBLIC_API_URL',
  'EXPO_PUBLIC_REVENUECAT_IOS_KEY',
  'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY',
  'EXPO_PUBLIC_ADMOB_BANNER_IOS',
  'EXPO_PUBLIC_ADMOB_BANNER_ANDROID',
  'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
  'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
]) assert.equal(eas.build.qa.env[key], '');
assert.equal(eas.build.qa.env.QA_LOCAL_NOTIFICATIONS, '1');
// Example content and code redemption (src/config.ts PREVIEW_BUILD): kept in the QA app with its own flag (its
// EXPO_PUBLIC_PLANS_PREVIEW stays '0' for the offline Macros fixture); never in the store profile (audit of 7 Dec 2026).
assert.equal(eas.build.qa.env.EXPO_PUBLIC_PLANS_PREVIEW, '0');
assert.equal(eas.build.qa.env.EXPO_PUBLIC_PREVIEW_CONTENT, '1');
assert.equal(eas.build.production.env?.EXPO_PUBLIC_PREVIEW_CONTENT, undefined);
assert.notEqual(eas.build.production.env?.EXPO_PUBLIC_PLANS_PREVIEW, '1');
// The coach chat has its own switch (src/config.ts FEATURES.chat, decision of 8 Dec 2026, L1-05): on in the internal
// «preview» profile, never in the offline QA app; the store profile turns it on only with a new version that sells plans.
assert.equal(eas.build.preview.env?.EXPO_PUBLIC_CHAT_ENABLED, '1');
assert.notEqual(eas.build.qa.env.EXPO_PUBLIC_CHAT_ENABLED, '1');
assert.notEqual(eas.build.production.env?.EXPO_PUBLIC_CHAT_ENABLED, '1');
for (const [profile, build] of Object.entries(eas.build)) {
  if (profile !== 'qa' && profile !== 'qa-compras') assert.equal(build.env?.EXPO_PUBLIC_PREVIEW_CONTENT, undefined);
}
for (const [profile, build] of Object.entries(eas.build)) {
  if (profile !== 'qa' && profile !== 'qa-compras') assert.equal(build.env?.QA_LOCAL_NOTIFICATIONS, undefined);
}
// The opening-time meter of Suplementos (src/lib/qaTiming.ts, L1-15) exists only in the QA app: its flag is set in the qa
// profile and in no other, and verify:store checks that its marker is not in a store bundle.
assert.equal(eas.build.qa.env.EXPO_PUBLIC_QA_TIMINGS, '1');
for (const [profile, build] of Object.entries(eas.build)) {
  if (profile !== 'qa' && profile !== 'qa-compras') assert.equal(build.env?.EXPO_PUBLIC_QA_TIMINGS, undefined);
}

// The local demo plan of the «qa-compras» QA build (src/lib/qaDemoPlan.ts, docs/QA-COMPRAS-PERFIL.md): its flag is set in
// that profile and in no other (not qa, preview, development or production). The profile is the qa one plus the flag: same
// isolated identity, no Come Feliz URL or key, no chat, no plans preview, no RepDB, so it contacts no server and cannot charge.
const compras = eas.build['qa-compras'];
assert.equal(compras.env.EXPO_PUBLIC_QA_DEMO_PLAN, '1');
for (const [profile, build] of Object.entries(eas.build)) {
  if (profile !== 'qa-compras') assert.equal(build.env?.EXPO_PUBLIC_QA_DEMO_PLAN, undefined);
}
assert.deepEqual({ ...compras.env, EXPO_PUBLIC_QA_DEMO_PLAN: undefined }, { ...eas.build.qa.env, EXPO_PUBLIC_QA_DEMO_PLAN: undefined });
assert.deepEqual(compras.android, eas.build.qa.android);
assert.equal(compras.distribution, 'internal');
assert.equal(compras.env.APP_VARIANT, 'qa');
for (const key of [
  'EXPO_PUBLIC_API_URL',
  'EXPO_PUBLIC_REVENUECAT_IOS_KEY',
  'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY',
]) assert.equal(compras.env[key], '');
assert.equal(compras.env.COME_FELIZ_CHAT, '0');
assert.equal(compras.env.EXPO_PUBLIC_PLANS_PREVIEW, '0');
assert.equal(compras.env.EXPO_PUBLIC_INCLUDE_REPDB, '0');
assert.notEqual(compras.env.EXPO_PUBLIC_CHAT_ENABLED, '1');
// With that profile's variables the config is the QA app's (BILLING stays blocked, no push, no store plugins).
const comprasConfig = expoConfig({ ...QA_LOCAL_ENV, EXPO_PUBLIC_QA_DEMO_PLAN: '1' });
assert.deepEqual(comprasConfig, qaLocal);
assert(comprasConfig.android.blockedPermissions.includes('com.android.vending.BILLING'));

console.log(JSON.stringify({
  qa: {
    name: qa.name,
    package: qa.android.package,
    scheme: qa.scheme,
    updates: qa.updates,
    blockedPermissions: qa.android.blockedPermissions,
    removedProviders: (qaApp.provider ?? []).filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']),
    admobAppId: qaMeta['com.google.android.gms.ads.APPLICATION_ID']['android:value'],
  },
  qaLocalNotifications: {
    plugins: qaLocalPlugins.filter((plugin) => plugin === 'expo-notifications' || plugin.startsWith('./plugins/')),
    blockedPermissions: qaLocal.android.blockedPermissions,
  },
  development: { name: development.name, package: development.android.package },
  production: { name: production.name, package: production.android.package },
  qaProfile: eas.build.qa,
}, null, 2));
