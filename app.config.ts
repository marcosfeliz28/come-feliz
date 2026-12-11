import type { ExpoConfig } from 'expo/config';

/**
 * App configuration. Identifiers can't change once the app is published in the stores.
 * Values that depend on your accounts come from environment variables (see .env.example);
 * for EAS builds, set them as EAS environment variables.
 */
const IS_DEV = process.env.APP_VARIANT === 'development';

const BUNDLE_ID = 'com.marcosfeliz.comefeliz';

// Paste the id printed by `npx eas-cli@latest init` (docs/PUBLICAR.md, step 3).
const EAS_PROJECT_ID = 'd8152fd0-b4a4-443e-a16c-11dd449dec35';

// Google's sample AdMob app ids (safe for development). Replace with your own via env vars.
const ADMOB_ANDROID_APP_ID = process.env.ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713';
/** AdMob SKAdNetwork identifiers (Google's official list, https://developers.google.com/admob/ios/3p-skadnetworks, página actualizada 2026-02-10, leída 2026-12-11; 50 ids, ver docs/SKADNETWORK-ADMOB-2026-12.md). */
const ADMOB_SKADNETWORK_ITEMS: string[] = [
  'cstr6suwn9.skadnetwork',
  '4fzdc2evr5.skadnetwork',
  '2fnua5tdw4.skadnetwork',
  'ydx93a7ass.skadnetwork',
  'p78axxw29g.skadnetwork',
  'v72qych5uu.skadnetwork',
  'ludvb6z3bs.skadnetwork',
  'cp8zw746q7.skadnetwork',
  '3sh42y64q3.skadnetwork',
  'c6k4g5qg8m.skadnetwork',
  's39g8k73mm.skadnetwork',
  'wg4vff78zm.skadnetwork',
  '3qy4746246.skadnetwork',
  'f38h382jlk.skadnetwork',
  'hs6bdukanm.skadnetwork',
  'mlmmfzh3r3.skadnetwork',
  'v4nxqhlyqp.skadnetwork',
  'wzmmz9fp6w.skadnetwork',
  'su67r6k2v3.skadnetwork',
  'yclnxrl5pm.skadnetwork',
  't38b2kh725.skadnetwork',
  '7ug5zh24hu.skadnetwork',
  'gta9lk7p23.skadnetwork',
  'vutu7akeur.skadnetwork',
  'y5ghdn5j9k.skadnetwork',
  'v9wttpbfk9.skadnetwork',
  'n38lu8286q.skadnetwork',
  '47vhws6wlr.skadnetwork',
  'kbd757ywx3.skadnetwork',
  '9t245vhmpl.skadnetwork',
  'a2p9lx4jpn.skadnetwork',
  '22mmun2rn5.skadnetwork',
  '44jx6755aq.skadnetwork',
  'k674qkevps.skadnetwork',
  '4468km3ulz.skadnetwork',
  '2u9pt9hc89.skadnetwork',
  '8s468mfl3y.skadnetwork',
  'klf5c3l5u5.skadnetwork',
  'ppxm28t8ap.skadnetwork',
  'kbmxgpxpgc.skadnetwork',
  'uw77j35x4d.skadnetwork',
  '578prtvx9j.skadnetwork',
  '4dzt52r2t5.skadnetwork',
  'tl55sbb4fm.skadnetwork',
  'c3frkrj4fj.skadnetwork',
  'e5fvkxwrpn.skadnetwork',
  '8c4e2ghe7u.skadnetwork',
  '3rd42ekr43.skadnetwork',
  '97r2b46745.skadnetwork',
  '3qcr597p9d.skadnetwork',
];

const ADMOB_IOS_APP_ID = process.env.ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511';
// A store build with the sample ids would never show a real ad: say so in the build log.
if (process.env.EAS_BUILD_PROFILE === 'production' && (!process.env.ADMOB_ANDROID_APP_ID || !process.env.ADMOB_IOS_APP_ID)) {
  console.warn('ADMOB_ANDROID_APP_ID / ADMOB_IOS_APP_ID are missing: this production build uses Google’s sample AdMob ids (docs/PUBLICAR.md, step 6).');
}
// Without banner unit ids a production build shows no banner (src/lib/ads.ts, bannerUnitId): warn, never fail.
if (process.env.EAS_BUILD_PROFILE === 'production' && (!process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS || !process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID)) {
  console.warn('EXPO_PUBLIC_ADMOB_BANNER_IOS / EXPO_PUBLIC_ADMOB_BANNER_ANDROID are missing: this production build shows no banner ads (docs/PUBLICAR.md, step 6).');
}

// Google Sign-In on iOS needs the reversed iOS client id as a URL scheme
// ("123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc"). Without the id, the
// plugin is left out and the app hides «Continuar con Google» on iOS (src/lib/account.ts).
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
const GOOGLE_IOS_URL_SCHEME = GOOGLE_IOS_CLIENT_ID.endsWith('.apps.googleusercontent.com')
  ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/, '')}`
  : '';

// Regla del micrófono: solo las compilaciones con el chat encendido (COME_FELIZ_CHAT=1, junto con
// FEATURES.chat en src/config.ts) llevan el plugin de expo-audio, con su permiso de micrófono
// (NSMicrophoneUsageDescription) y RECORD_AUDIO. Sin la variable, RECORD_AUDIO se bloquea en Android
// para que ninguna librería lo añada, y en iOS no se declara ningún uso del micrófono.
const CHAT_IN_BUILD = process.env.COME_FELIZ_CHAT === '1';

const config: ExpoConfig = {
  name: IS_DEV ? 'Come Feliz (Dev)' : 'Come Feliz',
  slug: 'come-feliz',
  scheme: 'comefeliz',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/brand-c/ios-icon-1024.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    supportsTablet: false,
    // Optional linking of purchases with Sign in with Apple (enable the capability for the App ID).
    usesAppleSignIn: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      // «Guardar imagen» in the share sheet (the card to share your day) needs it; translated in locales/.
      NSPhotoLibraryAddUsageDescription:
        'Come Feliz guarda en tus fotos solo las imágenes que tú decidas guardar, como la tarjeta para compartir tu día.',
    },
    // App-level privacy manifest (App Store Connect rejects uploads that use "required reason" APIs
    // without declaring them). These are the reasons declared by the linked libraries' own manifests
    // (react-native, expo-file-system, expo-application, expo-constants, expo-localization,
    // expo-notifications, expo-system-ui); re-check them when adding native libraries.
    privacyManifests: {
      NSPrivacyAccessedAPITypes: [
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['0A2A.1', '3B52.1', 'C617.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['85F4.1', 'E174.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
      ],
      // The free plan shows AdMob ads and asks for App Tracking Transparency (src/lib/ads.ts); the App Store
      // answer is «sí, rastrea» (docs/TIENDAS.md), so the manifest says the same. The tracking domains come in
      // Google's own SDK manifest. Re-check against the Xcode privacy report of the first build.
      NSPrivacyTracking: true,
    },
  },
  android: {
    package: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#183E33',
      foregroundImage: './assets/brand-c/android-foreground-1024.png',
      backgroundImage: './assets/brand-c/android-background-1024.png',
      monochromeImage: './assets/brand-c/android-monochrome-1024.png',
    },
    predictiveBackGestureEnabled: false,
    // "Display over other apps" comes from the native template (developer tools); the app never uses it.
    // The microphone only with the chat on (see CHAT_IN_BUILD above).
    // The Google Mobile Ads SDK (play-services-ads) merges the Privacy Sandbox permissions ACCESS_ADSERVICES_* into the
    // manifest (QA 61: the APK carried them). The app has no Topics or conversion-attribution use, and the SDK serves ads
    // without them (they only feed optional Privacy Sandbox signals), so Topics and Attribution are removed from the merge.
    // ACCESS_ADSERVICES_AD_ID stays: it is the ad-id signal of the SDK on Android 13+ (the SDK's own AD_ID declaration).
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.ACCESS_ADSERVICES_TOPICS',
      'android.permission.ACCESS_ADSERVICES_ATTRIBUTION',
      ...(CHAT_IN_BUILD ? [] : ['android.permission.RECORD_AUDIO']),
    ],
  },
  web: {
    // The same app in a browser (docs/VERSION_WEB.md). `npx expo export --platform web` builds a static folder; the
    // data stays in the browser's own storage. The dark theme colour is switched at runtime (src/lib/webLayout.ts).
    bundler: 'metro',
    output: 'single',
    name: IS_DEV ? 'Come Feliz (Dev)' : 'Come Feliz',
    shortName: 'Come Feliz',
    lang: 'es',
    description: 'Cuenta tus calorías y macros, anota tus comidas y entrena. Tus datos se quedan en tu navegador.',
    themeColor: '#183E33',
    backgroundColor: '#F7F5F1',
    favicon: './assets/brand-c/favicon-192.png',
  },
  // Localized app name and permission texts (iOS).
  locales: {
    es: './locales/es.json',
    en: './locales/en.json',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    'expo-localization',
    'expo-web-browser',
    // The app's fonts (ChatGPT's typography spec, 26 Nov 2026): IBM Plex Sans for the body and Source Serif 4
    // for the titles, all under the SIL Open Font License 1.1 (assets/fonts/OFL-IBMPlexSans.txt, OFL-SourceSerif4.txt and,
    // for Adobe's static files, OFL-SourceSerif4-Static.txt). iOS and the web use the official variable fonts: they pick the
    // weight on the wght axis. Android does not: a font XML entry that points at a variable file without
    // fontVariationSettings draws the file's default instance (400), so every bold and semibold text looked regular on the
    // QA phone (QA 52 item 7, QA 54 finding 2). Android therefore gets the official STATIC file of each weight the app uses,
    // unmodified: IBM Plex Sans 3.006 from github.com/IBM/plex (packages/plex-sans/fonts/complete/ttf) and Source Serif 4
    // 4.005 from github.com/adobe-fonts/source-serif (release branch, TTF/), downloaded 8 Dec 2026 (google/fonts only ships
    // the variable files now). src/theme/__tests__/androidFontWeights.test.ts checks the generated XML against the files.
    [
      'expo-font',
      {
        ios: {
          fonts: [
            './assets/fonts/IBMPlexSans-Variable.ttf',
            // The real italic face (scientific names of the supplement entries), same family name: fontStyle 'italic' selects it.
            './assets/fonts/IBMPlexSans-Italic-Variable.ttf',
            './assets/fonts/SourceSerif4-Variable.ttf',
            './assets/fonts/DMSerifDisplay-Regular.ttf',
          ],
        },
        android: {
          fonts: [
            {
              fontFamily: 'IBMPlexSans',
              fontDefinitions: [
                { path: './assets/fonts/IBMPlexSans-Regular.ttf', weight: 400 },
                { path: './assets/fonts/IBMPlexSans-Medium.ttf', weight: 500 },
                { path: './assets/fonts/IBMPlexSans-SemiBold.ttf', weight: 600 },
                { path: './assets/fonts/IBMPlexSans-Bold.ttf', weight: 700 },
                // The real italic faces (scientific names of the supplement entries): fontStyle 'italic' selects them.
                { path: './assets/fonts/IBMPlexSans-Italic.ttf', weight: 400, style: 'italic' },
                { path: './assets/fonts/IBMPlexSans-MediumItalic.ttf', weight: 500, style: 'italic' },
                { path: './assets/fonts/IBMPlexSans-SemiBoldItalic.ttf', weight: 600, style: 'italic' },
                { path: './assets/fonts/IBMPlexSans-BoldItalic.ttf', weight: 700, style: 'italic' },
              ],
            },
            {
              fontFamily: 'SourceSerif4',
              fontDefinitions: [
                { path: './assets/fonts/SourceSerif4-Regular.ttf', weight: 400 },
                { path: './assets/fonts/SourceSerif4-Semibold.ttf', weight: 600 },
                { path: './assets/fonts/SourceSerif4-Bold.ttf', weight: 700 },
              ],
            },
            // The share card's headline (assets/fonts/OFL-DMSerifDisplay.txt).
            { fontFamily: 'DMSerifDisplay', fontDefinitions: [{ path: './assets/fonts/DMSerifDisplay-Regular.ttf', weight: 400 }] },
          ],
        },
      },
    ],
    // No Face ID: the device key (src/lib/identity.ts) is read without biometrics. Its Android backup
    // rules are replaced by ours (next plugin), which leave the key out too: a restored copy could not be
    // decrypted on another device.
    ['expo-secure-store', { faceIDPermission: false, configureAndroidBackup: false }],
    // The exercise demonstrations (src/components/ExerciseDemo.tsx): local, muted clips that play only
    // on screen, so no background playback and no Picture in Picture.
    ['expo-video', { supportsBackgroundPlayback: false, supportsPictureInPicture: false }],
    // The phone's own backup on Android: only the diary, encrypted; photos only phone to phone.
    './plugins/withBackupRules',
    // Android: empties the image memory cache (Fresco) when the app is hidden or memory runs low, so the system does
    // not kill it behind the PDF viewer or the file picker (docs/MEMORIA_ANDROID.md). Every variant, QA included.
    './plugins/withLowMemoryRelief',
    [
      'expo-splash-screen',
      {
        // Logo C (approved by Marcos 30 Nov 2026): the transparent 1024² symbol (PLATFORM-C-SPEC.md) over the theme's own background
        // colour. The green F nearly vanished on deep forest #10201B (phone test, 30 Nov), so dark mode also starts on cream until a
        // dark variant is approved (P-SPLASH-OSCURO). The light/dark PNGs of the package are only proofs.
        image: './assets/brand-c/splash-symbol-transparent-1024.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#F7F5F1',
        dark: { image: './assets/brand-c/splash-symbol-transparent-1024.png', backgroundColor: '#F7F5F1' },
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Come Feliz usa la cámara para escanear códigos de barras y tomar fotos de tus comidas.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    // The microphone for voice notes to the coach (src/lib/chatAudio.ts): asked only when the person taps «Grabar
    // audio» in the chat. No background recording or playback. Only in builds with the chat on (CHAT_IN_BUILD).
    ...(CHAT_IN_BUILD
      ? [
          [
            'expo-audio',
            {
              microphonePermission: 'Come Feliz usa el micrófono solo cuando grabas un audio para tu coach en el chat.',
              recordAudioAndroid: true,
              enableBackgroundRecording: false,
              enableBackgroundPlayback: false,
            },
          ] as [string, unknown],
        ]
      : []),
    [
      'expo-image-picker',
      {
        photosPermission: 'Come Feliz usa tus fotos para analizar las comidas que elijas.',
        cameraPermission: 'Come Feliz usa la cámara para tomar fotos de tus comidas.',
        microphonePermission: false,
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/brand-c/notification-white-96.png',
        color: '#B74426',
      },
    ],
    [
      'expo-tracking-transparency',
      {
        userTrackingPermission:
          'Esto permite mostrarte anuncios más relevantes en la versión gratis. Puedes decir que no y la app funciona igual.',
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: ADMOB_ANDROID_APP_ID,
        iosAppId: ADMOB_IOS_APP_ID,
        // Google's SKAdNetwork identifiers for AdMob (iOS ad attribution): the official list, see ADMOB_SKADNETWORK_ITEMS.
        skAdNetworkItems: ADMOB_SKADNETWORK_ITEMS,
        // The SDK's measurement starts only when the app calls initialize(), which src/lib/ads.ts
        // does after the consent form (UMP) says ads may be requested.
        delayAppMeasurementInit: true,
      },
    ],
    // Optional linking of purchases (src/lib/account.ts).
    'expo-apple-authentication',
    ...(GOOGLE_IOS_URL_SCHEME
      ? [['@react-native-google-signin/google-signin', { iosUrlScheme: GOOGLE_IOS_URL_SCHEME }] as [string, unknown]]
      : []),
  ],
  experiments: {
    typedRoutes: false,
  },
  extra: {
    eas: EAS_PROJECT_ID ? { projectId: EAS_PROJECT_ID } : {},
  },
};

// INTERNET stays in QA (QA encargo 32, A2): without it OkHttp throws a SecurityException on its own thread and
// the app closes on the first network request (food search). The qa profile of eas.json leaves every
// Come Feliz URL and key empty, so the QA app contacts no Come Feliz server (only Open Food Facts on request).
const QA_BLOCKED_PERMISSIONS = [
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.RECORD_AUDIO',
  'android.permission.CAMERA',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.READ_MEDIA_IMAGES',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.AD_ID',
  'com.google.android.gms.permission.AD_ID',
  'com.android.vending.BILLING',
  // The QA app shows no ads (the AdMob plugin is out), so the whole Privacy Sandbox set goes, the ad id included.
  'android.permission.ACCESS_ADSERVICES_AD_ID',
];

const QA_UNSAFE_PLUGINS = new Set([
  'react-native-google-mobile-ads',
  'expo-apple-authentication',
  '@react-native-google-signin/google-signin',
  'expo-notifications',
  'expo-tracking-transparency',
  'expo-audio',
  './plugins/withBackupRules',
]);

// Opt-in for the qa profile (eas.json): QA_LOCAL_NOTIFICATIONS=1 keeps the reminders testable on the QA app. The
// expo-notifications plugin stays (icon and colour on Android) and POST_NOTIFICATIONS is not blocked, so the app can ask
// for it and schedule local reminders. Nothing for push: no google-services file (no FCM), no EAS project id (no push
// token), and plugins/withQaNoPush.cjs removes the iOS aps-environment entitlement the plugin adds. Read only for QA.
const QA_LOCAL_NOTIFICATION_PERMISSIONS = new Set(['android.permission.POST_NOTIFICATIONS']);

function qaConfig(base: ExpoConfig): ExpoConfig {
  const identifier = `${BUNDLE_ID}.qa`;
  const localNotifications = process.env.QA_LOCAL_NOTIFICATIONS === '1';
  const blocked = localNotifications ? QA_BLOCKED_PERMISSIONS.filter((p) => !QA_LOCAL_NOTIFICATION_PERMISSIONS.has(p)) : QA_BLOCKED_PERMISSIONS;
  const unsafe = (name: string) => QA_UNSAFE_PLUGINS.has(name) && !(localNotifications && name === 'expo-notifications');

  return {
    ...base,
    name: 'Come Feliz QA',
    slug: 'come-feliz-qa',
    scheme: 'comefeliz-qa',
    updates: { enabled: false },
    extra: {},
    ios: {
      ...base.ios,
      bundleIdentifier: identifier,
      usesAppleSignIn: false,
      privacyManifests: undefined,
    },
    android: {
      ...base.android,
      package: identifier,
      permissions: [],
      blockedPermissions: [
        ...new Set([...(base.android?.blockedPermissions ?? []), ...blocked]),
      ],
    },
    plugins: [
      // First on purpose: its mod runs last (plugins/withQaNoPush.cjs).
      './plugins/withQaNoPush.cjs',
      ...(base.plugins ?? []).filter((plugin) =>
        !unsafe(typeof plugin === 'string' ? plugin : (plugin[0] ?? '')),
      ),
      './plugins/withQaIsolation.cjs',
    ],
  };
}

export default process.env.APP_VARIANT === 'qa' ? qaConfig(config) : config;
