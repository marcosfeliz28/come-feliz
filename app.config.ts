import type { ExpoConfig } from 'expo/config';

/**
 * App configuration. Identifiers can't change once the app is published in the stores.
 * Values that depend on your accounts come from environment variables (see .env.example);
 * for EAS builds, set them as EAS environment variables.
 */
const IS_DEV = process.env.APP_VARIANT === 'development';

const BUNDLE_ID = 'com.marcosfeliz.comefeliz';

// Paste the id printed by `npx eas-cli@latest init` (docs/PUBLICAR.md, step 3).
const EAS_PROJECT_ID = '';

// Google's sample AdMob app ids (safe for development). Replace with your own via env vars.
const ADMOB_ANDROID_APP_ID = process.env.ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713';
const ADMOB_IOS_APP_ID = process.env.ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511';

// Google Sign-In on iOS needs the reversed iOS client id as a URL scheme
// ("123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc"). Without the id, the
// plugin is left out and the app hides «Continuar con Google» on iOS (src/lib/account.ts).
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
const GOOGLE_IOS_URL_SCHEME = GOOGLE_IOS_CLIENT_ID.endsWith('.apps.googleusercontent.com')
  ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/, '')}`
  : '';

const config: ExpoConfig = {
  name: IS_DEV ? 'Come Feliz (Dev)' : 'Come Feliz',
  slug: 'come-feliz',
  scheme: 'comefeliz',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    supportsTablet: false,
    // Optional linking of purchases with Sign in with Apple (enable the capability for the App ID).
    usesAppleSignIn: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#E8590C',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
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
    // Keeps the device key (src/lib/identity.ts) out of Android Auto Backup: a restored copy could not be
    // decrypted on another device. No Face ID: the key is read without biometrics.
    ['expo-secure-store', { faceIDPermission: false }],
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#FFF8F3',
        dark: { backgroundColor: '#141216' },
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
        icon: './assets/notification-icon.png',
        color: '#D9480F',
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

export default config;
