const { withAndroidManifest, withInfoPlist, AndroidConfig } = require('expo/config-plugins');

const QA_ID = 'com.marcosfeliz.comefeliz.qa';

// The QA APK leaves out the AdMob config plugin (app.config.ts, QA_UNSAFE_PLUGINS), but
// react-native-google-mobile-ads is still autolinked, so Google's SDK ships in the APK. Its
// MobileAdsInitProvider starts with the app and, with the empty APPLICATION_ID that the library's own
// manifest carries without the plugin, stops the app at launch («Invalid application ID», QA encargo 32, A1).
// QA removes the provider from the merged manifest and, as a second guard, gives the SDK Google's public
// sample app id (never a real account). The JS side never loads the ads module in QA (src/lib/ads.ts).
const QA_ADMOB_PROVIDER = 'com.google.android.gms.ads.MobileAdsInitProvider';
const QA_ADMOB_SAMPLE_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const QA_ADMOB_SAMPLE_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';

function setMetaData(app, name, value) {
  app['meta-data'] = (app['meta-data'] ?? []).filter((item) => item.$?.['android:name'] !== name);
  app['meta-data'].push({ $: { 'android:name': name, 'android:value': value, 'tools:replace': 'android:value' } });
}

/** The QA changes to the app's AndroidManifest (xml2js shape, as the config plugins see it). */
function applyQaAndroidManifest(androidManifest) {
  const manifest = androidManifest.manifest;
  manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(androidManifest);
  app.$['android:allowBackup'] = 'false';
  app.$['android:usesCleartextTraffic'] = 'false';
  app.$['tools:remove'] = [
    ...new Set([
      ...(app.$['tools:remove'] ?? '').split(',').filter(Boolean),
      'android:dataExtractionRules',
      'android:fullBackupContent',
    ]),
  ].join(',');
  delete app.$['android:dataExtractionRules'];
  delete app.$['android:fullBackupContent'];

  app.provider = (app.provider ?? []).filter((item) => item.$?.['android:name'] !== QA_ADMOB_PROVIDER);
  app.provider.push({ $: { 'android:name': QA_ADMOB_PROVIDER, 'tools:node': 'remove' } });
  setMetaData(app, 'com.google.android.gms.ads.APPLICATION_ID', QA_ADMOB_SAMPLE_ANDROID_APP_ID);
  setMetaData(app, 'com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT', 'true');
  return androidManifest;
}

const withQaAndroid = (config) => withAndroidManifest(config, (mod) => {
  if (mod.android?.package !== QA_ID) {
    throw new Error('QA package required');
  }
  applyQaAndroidManifest(mod.modResults);
  return mod;
});

// The same SDK is linked on iOS: without GADApplicationIdentifier it stops the app the first time it is touched.
const withQaIos = (config) => withInfoPlist(config, (mod) => {
  if (mod.ios?.bundleIdentifier !== QA_ID) {
    throw new Error('QA bundle identifier required');
  }
  mod.modResults.GADApplicationIdentifier = QA_ADMOB_SAMPLE_IOS_APP_ID;
  mod.modResults.GADDelayAppMeasurementInit = true;
  return mod;
});

module.exports = (config) => withQaIos(withQaAndroid(config));
module.exports.applyQaAndroidManifest = applyQaAndroidManifest;
module.exports.QA_ADMOB_PROVIDER = QA_ADMOB_PROVIDER;
module.exports.QA_ADMOB_SAMPLE_ANDROID_APP_ID = QA_ADMOB_SAMPLE_ANDROID_APP_ID;
