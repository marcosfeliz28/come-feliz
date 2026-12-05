const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

module.exports = (config) => withAndroidManifest(config, (mod) => {
  if (mod.android?.package !== 'com.marcosfeliz.comefeliz.qa') {
    throw new Error('QA package required');
  }

  const manifest = mod.modResults.manifest;
  manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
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
  return mod;
});
