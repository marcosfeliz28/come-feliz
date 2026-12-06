const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const inheritedKeys = ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'ComSpec'];
const cleanEnv = Object.fromEntries(inheritedKeys.filter((key) => process.env[key]).map((key) => [key, process.env[key]]));

function expoConfig(overrides = {}) {
  const env = { ...cleanEnv, EXPO_NO_DOTENV: '1', EXPO_OFFLINE: '1', CI: '1', ...overrides };
  const result = spawnSync(
    process.execPath,
    ['node_modules/expo/bin/cli', 'config', '--type', 'public', '--json'],
    { env, encoding: 'utf8' },
  );
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}

const qa = expoConfig({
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
});
const development = expoConfig({ APP_VARIANT: 'development' });
const production = expoConfig();

assert.equal(qa.name, 'Come Feliz QA');
assert.equal(qa.android.package, 'com.marcosfeliz.comefeliz.qa');
assert.equal(qa.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz.qa');
assert.equal(qa.scheme, 'comefeliz-qa');
assert.equal(qa.updates.enabled, false);
assert.equal(qa.extra?.eas, undefined);
for (const permission of [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.CAMERA',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.READ_MEDIA_IMAGES',
  'com.android.vending.BILLING',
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

console.log(JSON.stringify({
  qa: { name: qa.name, package: qa.android.package, scheme: qa.scheme, updates: qa.updates, blockedPermissions: qa.android.blockedPermissions },
  development: { name: development.name, package: development.android.package },
  production: { name: production.name, package: production.android.package },
  qaProfile: eas.build.qa,
}, null, 2));
