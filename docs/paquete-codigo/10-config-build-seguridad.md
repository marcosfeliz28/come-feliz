# Come Feliz — paquete 10-config-build-seguridad: Configuración, build y seguridad de build

Candidato: `wt/cand18` (65185ba7). Parte 1 de 1 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- app.config.ts
- eas.json
- eslint.config.js
- jest.global-setup.js
- metro.config.js
- metro.store-stubs.js
- modules/backup-exclusion/expo-module.config.json
- modules/backup-exclusion/ios/BackupExclusionModule.swift
- package.json
- plugins/withBackupRules.js
- plugins/withLowMemoryRelief.js
- plugins/withQaIsolation.cjs
- plugins/withQaNoPush.cjs
- scripts/build-generic-foods.js
- scripts/build-local-nutrients.js
- scripts/bundle-exercise-media.js
- scripts/check-qa-config.cjs
- scripts/check-supplement-links.mjs
- scripts/check-supplement-photo-rights.mjs
- scripts/exercise-names.js
- scripts/food-groups.js
- scripts/import-exercises.js
- scripts/measure-size.mjs
- scripts/migrate-higgsfield-selection.js
- scripts/supplement-photo-rights.mjs
- scripts/verify-store-bundle.mjs
- src/config.ts
- src/data/store-stubs/exerciseImages.ts
- src/data/store-stubs/libraryPosters.ts
- tsconfig.json

---

### FILE: app.config.ts (commit 33b50202)
```ts
  1| import type { ExpoConfig } from 'expo/config';
  2| 
  3| /**
  4|  * App configuration. Identifiers can't change once the app is published in the stores.
  5|  * Values that depend on your accounts come from environment variables (see .env.example);
  6|  * for EAS builds, set them as EAS environment variables.
  7|  */
  8| const IS_DEV = process.env.APP_VARIANT === 'development';
  9| 
 10| const BUNDLE_ID = 'com.marcosfeliz.comefeliz';
 11| 
 12| // Paste the id printed by `npx eas-cli@latest init` (docs/PUBLICAR.md, step 3).
 13| const EAS_PROJECT_ID = 'd8152fd0-b4a4-443e-a16c-11dd449dec35';
 14| 
 15| // Google's sample AdMob app ids (safe for development). Replace with your own via env vars.
 16| const ADMOB_ANDROID_APP_ID = process.env.ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713';
 17| const ADMOB_IOS_APP_ID = process.env.ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511';
 18| // A store build with the sample ids would never show a real ad: say so in the build log.
 19| if (process.env.EAS_BUILD_PROFILE === 'production' && (!process.env.ADMOB_ANDROID_APP_ID || !process.env.ADMOB_IOS_APP_ID)) {
 20|   console.warn('ADMOB_ANDROID_APP_ID / ADMOB_IOS_APP_ID are missing: this production build uses Google’s sample AdMob ids (docs/PUBLICAR.md, step 6).');
 21| }
 22| // Without banner unit ids a production build shows no banner (src/lib/ads.ts, bannerUnitId): warn, never fail.
 23| if (process.env.EAS_BUILD_PROFILE === 'production' && (!process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS || !process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID)) {
 24|   console.warn('EXPO_PUBLIC_ADMOB_BANNER_IOS / EXPO_PUBLIC_ADMOB_BANNER_ANDROID are missing: this production build shows no banner ads (docs/PUBLICAR.md, step 6).');
 25| }
 26| 
 27| // Google Sign-In on iOS needs the reversed iOS client id as a URL scheme
 28| // ("123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc"). Without the id, the
 29| // plugin is left out and the app hides «Continuar con Google» on iOS (src/lib/account.ts).
 30| const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';
 31| const GOOGLE_IOS_URL_SCHEME = GOOGLE_IOS_CLIENT_ID.endsWith('.apps.googleusercontent.com')
 32|   ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/, '')}`
 33|   : '';
 34| 
 35| // Regla del micrófono: solo las compilaciones con el chat encendido (COME_FELIZ_CHAT=1, junto con
 36| // FEATURES.chat en src/config.ts) llevan el plugin de expo-audio, con su permiso de micrófono
 37| // (NSMicrophoneUsageDescription) y RECORD_AUDIO. Sin la variable, RECORD_AUDIO se bloquea en Android
 38| // para que ninguna librería lo añada, y en iOS no se declara ningún uso del micrófono.
 39| const CHAT_IN_BUILD = process.env.COME_FELIZ_CHAT === '1';
 40| 
 41| const config: ExpoConfig = {
 42|   name: IS_DEV ? 'Come Feliz (Dev)' : 'Come Feliz',
 43|   slug: 'come-feliz',
 44|   scheme: 'comefeliz',
 45|   version: '1.0.0',
 46|   orientation: 'portrait',
 47|   icon: './assets/brand-c/ios-icon-1024.png',
 48|   userInterfaceStyle: 'automatic',
 49|   ios: {
 50|     bundleIdentifier: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
 51|     supportsTablet: false,
 52|     // Optional linking of purchases with Sign in with Apple (enable the capability for the App ID).
 53|     usesAppleSignIn: true,
 54|     infoPlist: {
 55|       ITSAppUsesNonExemptEncryption: false,
 56|       // «Guardar imagen» in the share sheet (the card to share your day) needs it; translated in locales/.
 57|       NSPhotoLibraryAddUsageDescription:
 58|         'Come Feliz guarda en tus fotos solo las imágenes que tú decidas guardar, como la tarjeta para compartir tu día.',
 59|     },
 60|     // App-level privacy manifest (App Store Connect rejects uploads that use "required reason" APIs
 61|     // without declaring them). These are the reasons declared by the linked libraries' own manifests
 62|     // (react-native, expo-file-system, expo-application, expo-constants, expo-localization,
 63|     // expo-notifications, expo-system-ui); re-check them when adding native libraries.
 64|     privacyManifests: {
 65|       NSPrivacyAccessedAPITypes: [
 66|         { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
 67|         { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['0A2A.1', '3B52.1', 'C617.1'] },
 68|         { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['85F4.1', 'E174.1'] },
 69|         { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
 70|       ],
 71|       // The free plan shows AdMob ads and asks for App Tracking Transparency (src/lib/ads.ts); the App Store
 72|       // answer is «sí, rastrea» (docs/TIENDAS.md), so the manifest says the same. The tracking domains come in
 73|       // Google's own SDK manifest. Re-check against the Xcode privacy report of the first build.
 74|       NSPrivacyTracking: true,
 75|     },
 76|   },
 77|   android: {
 78|     package: IS_DEV ? `${BUNDLE_ID}.dev` : BUNDLE_ID,
 79|     adaptiveIcon: {
 80|       backgroundColor: '#183E33',
 81|       foregroundImage: './assets/brand-c/android-foreground-1024.png',
 82|       backgroundImage: './assets/brand-c/android-background-1024.png',
 83|       monochromeImage: './assets/brand-c/android-monochrome-1024.png',
 84|     },
 85|     predictiveBackGestureEnabled: false,
 86|     // "Display over other apps" comes from the native template (developer tools); the app never uses it.
 87|     // The microphone only with the chat on (see CHAT_IN_BUILD above).
 88|     blockedPermissions: [
 89|       'android.permission.SYSTEM_ALERT_WINDOW',
 90|       ...(CHAT_IN_BUILD ? [] : ['android.permission.RECORD_AUDIO']),
 91|     ],
 92|   },
 93|   web: {
 94|     // The same app in a browser (docs/VERSION_WEB.md). `npx expo export --platform web` builds a static folder; the
 95|     // data stays in the browser's own storage. The dark theme colour is switched at runtime (src/lib/webLayout.ts).
 96|     bundler: 'metro',
 97|     output: 'single',
 98|     name: IS_DEV ? 'Come Feliz (Dev)' : 'Come Feliz',
 99|     shortName: 'Come Feliz',
100|     lang: 'es',
101|     description: 'Cuenta tus calorías y macros, anota tus comidas y entrena. Tus datos se quedan en tu navegador.',
102|     themeColor: '#183E33',
103|     backgroundColor: '#F7F5F1',
104|     favicon: './assets/brand-c/favicon-192.png',
105|   },
106|   // Localized app name and permission texts (iOS).
107|   locales: {
108|     es: './locales/es.json',
109|     en: './locales/en.json',
110|   },
111|   plugins: [
112|     'expo-router',
113|     'expo-sqlite',
114|     'expo-localization',
115|     'expo-web-browser',
116|     // The app's fonts (ChatGPT's typography spec, 26 Nov 2026): IBM Plex Sans for the body and Source Serif 4
117|     // for the titles, both the official variable fonts under the SIL Open Font License 1.1
118|     // (assets/fonts/OFL-IBMPlexSans.txt, OFL-SourceSerif4.txt). Android gets one family per file; iOS takes
119|     // the family name from the files.
120|     [
121|       'expo-font',
122|       {
123|         ios: {
124|           fonts: [
125|             './assets/fonts/IBMPlexSans-Variable.ttf',
126|             // The real italic face (scientific names of the supplement entries), same family name: fontStyle 'italic' selects it.
127|             './assets/fonts/IBMPlexSans-Italic-Variable.ttf',
128|             './assets/fonts/SourceSerif4-Variable.ttf',
129|             './assets/fonts/DMSerifDisplay-Regular.ttf',
130|           ],
131|         },
132|         android: {
133|           fonts: [
134|             {
135|               fontFamily: 'IBMPlexSans',
136|               fontDefinitions: [
137|                 { path: './assets/fonts/IBMPlexSans-Variable.ttf', weight: 400 },
138|                 { path: './assets/fonts/IBMPlexSans-Variable.ttf', weight: 500 },
139|                 { path: './assets/fonts/IBMPlexSans-Variable.ttf', weight: 600 },
140|                 { path: './assets/fonts/IBMPlexSans-Variable.ttf', weight: 700 },
141|                 { path: './assets/fonts/IBMPlexSans-Italic-Variable.ttf', weight: 400, style: 'italic' },
142|                 { path: './assets/fonts/IBMPlexSans-Italic-Variable.ttf', weight: 500, style: 'italic' },
143|                 { path: './assets/fonts/IBMPlexSans-Italic-Variable.ttf', weight: 600, style: 'italic' },
144|                 { path: './assets/fonts/IBMPlexSans-Italic-Variable.ttf', weight: 700, style: 'italic' },
145|               ],
146|             },
147|             {
148|               fontFamily: 'SourceSerif4',
149|               fontDefinitions: [
150|                 { path: './assets/fonts/SourceSerif4-Variable.ttf', weight: 400 },
151|                 { path: './assets/fonts/SourceSerif4-Variable.ttf', weight: 600 },
152|                 { path: './assets/fonts/SourceSerif4-Variable.ttf', weight: 700 },
153|               ],
154|             },
155|             // The share card's headline (assets/fonts/OFL-DMSerifDisplay.txt).
156|             { fontFamily: 'DMSerifDisplay', fontDefinitions: [{ path: './assets/fonts/DMSerifDisplay-Regular.ttf', weight: 400 }] },
157|           ],
158|         },
159|       },
160|     ],
161|     // No Face ID: the device key (src/lib/identity.ts) is read without biometrics. Its Android backup
162|     // rules are replaced by ours (next plugin), which leave the key out too: a restored copy could not be
163|     // decrypted on another device.
164|     ['expo-secure-store', { faceIDPermission: false, configureAndroidBackup: false }],
165|     // The exercise demonstrations (src/components/ExerciseDemo.tsx): local, muted clips that play only
166|     // on screen, so no background playback and no Picture in Picture.
167|     ['expo-video', { supportsBackgroundPlayback: false, supportsPictureInPicture: false }],
168|     // The phone's own backup on Android: only the diary, encrypted; photos only phone to phone.
169|     './plugins/withBackupRules',
170|     // Android: empties the image memory cache (Fresco) when the app is hidden or memory runs low, so the system does
171|     // not kill it behind the PDF viewer or the file picker (docs/MEMORIA_ANDROID.md). Every variant, QA included.
172|     './plugins/withLowMemoryRelief',
173|     [
174|       'expo-splash-screen',
175|       {
176|         // Logo C (approved by Marcos 30 Nov 2026): the transparent 1024² symbol (PLATFORM-C-SPEC.md) over the theme's own background
177|         // colour. The green F nearly vanished on deep forest #10201B (phone test, 30 Nov), so dark mode also starts on cream until a
178|         // dark variant is approved (P-SPLASH-OSCURO). The light/dark PNGs of the package are only proofs.
179|         image: './assets/brand-c/splash-symbol-transparent-1024.png',
180|         imageWidth: 180,
181|         resizeMode: 'contain',
182|         backgroundColor: '#F7F5F1',
183|         dark: { image: './assets/brand-c/splash-symbol-transparent-1024.png', backgroundColor: '#F7F5F1' },
184|       },
185|     ],
186|     [
187|       'expo-camera',
188|       {
189|         cameraPermission: 'Come Feliz usa la cámara para escanear códigos de barras y tomar fotos de tus comidas.',
190|         microphonePermission: false,
191|         recordAudioAndroid: false,
192|       },
193|     ],
194|     // The microphone for voice notes to the coach (src/lib/chatAudio.ts): asked only when the person taps «Grabar
195|     // audio» in the chat. No background recording or playback. Only in builds with the chat on (CHAT_IN_BUILD).
196|     ...(CHAT_IN_BUILD
197|       ? [
198|           [
199|             'expo-audio',
200|             {
201|               microphonePermission: 'Come Feliz usa el micrófono solo cuando grabas un audio para tu coach en el chat.',
202|               recordAudioAndroid: true,
203|               enableBackgroundRecording: false,
204|               enableBackgroundPlayback: false,
205|             },
206|           ] as [string, unknown],
207|         ]
208|       : []),
209|     [
210|       'expo-image-picker',
211|       {
212|         photosPermission: 'Come Feliz usa tus fotos para analizar las comidas que elijas.',
213|         cameraPermission: 'Come Feliz usa la cámara para tomar fotos de tus comidas.',
214|         microphonePermission: false,
215|       },
216|     ],
217|     [
218|       'expo-notifications',
219|       {
220|         icon: './assets/brand-c/notification-white-96.png',
221|         color: '#B74426',
222|       },
223|     ],
224|     [
225|       'expo-tracking-transparency',
226|       {
227|         userTrackingPermission:
228|           'Esto permite mostrarte anuncios más relevantes en la versión gratis. Puedes decir que no y la app funciona igual.',
229|       },
230|     ],
231|     [
232|       'react-native-google-mobile-ads',
233|       {
234|         androidAppId: ADMOB_ANDROID_APP_ID,
235|         iosAppId: ADMOB_IOS_APP_ID,
236|         // Google's own SKAdNetwork id (iOS ad attribution). AdMob also publishes a list of third-party
237|         // buyer ids: add them here from its "SKAdNetwork" page before publishing.
238|         skAdNetworkItems: ['cstr6suwn9.skadnetwork'],
239|         // The SDK's measurement starts only when the app calls initialize(), which src/lib/ads.ts
240|         // does after the consent form (UMP) says ads may be requested.
241|         delayAppMeasurementInit: true,
242|       },
243|     ],
244|     // Optional linking of purchases (src/lib/account.ts).
245|     'expo-apple-authentication',
246|     ...(GOOGLE_IOS_URL_SCHEME
247|       ? [['@react-native-google-signin/google-signin', { iosUrlScheme: GOOGLE_IOS_URL_SCHEME }] as [string, unknown]]
248|       : []),
249|   ],
250|   experiments: {
251|     typedRoutes: false,
252|   },
253|   extra: {
254|     eas: EAS_PROJECT_ID ? { projectId: EAS_PROJECT_ID } : {},
255|   },
256| };
257| 
258| // INTERNET stays in QA (QA encargo 32, A2): without it OkHttp throws a SecurityException on its own thread and
259| // the app closes on the first network request (food search). The qa profile of eas.json leaves every
260| // Come Feliz URL and key empty, so the QA app contacts no Come Feliz server (only Open Food Facts on request).
261| const QA_BLOCKED_PERMISSIONS = [
262|   'android.permission.ACCESS_NETWORK_STATE',
263|   'android.permission.RECORD_AUDIO',
264|   'android.permission.CAMERA',
265|   'android.permission.READ_EXTERNAL_STORAGE',
266|   'android.permission.WRITE_EXTERNAL_STORAGE',
267|   'android.permission.READ_MEDIA_IMAGES',
268|   'android.permission.POST_NOTIFICATIONS',
269|   'android.permission.AD_ID',
270|   'com.google.android.gms.permission.AD_ID',
271|   'com.android.vending.BILLING',
272| ];
273| 
274| const QA_UNSAFE_PLUGINS = new Set([
275|   'react-native-google-mobile-ads',
276|   'expo-apple-authentication',
277|   '@react-native-google-signin/google-signin',
278|   'expo-notifications',
279|   'expo-tracking-transparency',
280|   'expo-audio',
281|   './plugins/withBackupRules',
282| ]);
283| 
284| // Opt-in for the qa profile (eas.json): QA_LOCAL_NOTIFICATIONS=1 keeps the reminders testable on the QA app. The
285| // expo-notifications plugin stays (icon and colour on Android) and POST_NOTIFICATIONS is not blocked, so the app can ask
286| // for it and schedule local reminders. Nothing for push: no google-services file (no FCM), no EAS project id (no push
287| // token), and plugins/withQaNoPush.cjs removes the iOS aps-environment entitlement the plugin adds. Read only for QA.
288| const QA_LOCAL_NOTIFICATION_PERMISSIONS = new Set(['android.permission.POST_NOTIFICATIONS']);
289| 
290| function qaConfig(base: ExpoConfig): ExpoConfig {
291|   const identifier = `${BUNDLE_ID}.qa`;
292|   const localNotifications = process.env.QA_LOCAL_NOTIFICATIONS === '1';
293|   const blocked = localNotifications ? QA_BLOCKED_PERMISSIONS.filter((p) => !QA_LOCAL_NOTIFICATION_PERMISSIONS.has(p)) : QA_BLOCKED_PERMISSIONS;
294|   const unsafe = (name: string) => QA_UNSAFE_PLUGINS.has(name) && !(localNotifications && name === 'expo-notifications');
295| 
296|   return {
297|     ...base,
298|     name: 'Come Feliz QA',
299|     slug: 'come-feliz-qa',
300|     scheme: 'comefeliz-qa',
301|     updates: { enabled: false },
302|     extra: {},
303|     ios: {
304|       ...base.ios,
305|       bundleIdentifier: identifier,
306|       usesAppleSignIn: false,
307|       privacyManifests: undefined,
308|     },
309|     android: {
310|       ...base.android,
311|       package: identifier,
312|       permissions: [],
313|       blockedPermissions: [
314|         ...new Set([...(base.android?.blockedPermissions ?? []), ...blocked]),
315|       ],
316|     },
317|     plugins: [
318|       // First on purpose: its mod runs last (plugins/withQaNoPush.cjs).
319|       './plugins/withQaNoPush.cjs',
320|       ...(base.plugins ?? []).filter((plugin) =>
321|         !unsafe(typeof plugin === 'string' ? plugin : (plugin[0] ?? '')),
322|       ),
323|       './plugins/withQaIsolation.cjs',
324|     ],
325|   };
326| }
327| 
328| export default process.env.APP_VARIANT === 'qa' ? qaConfig(config) : config;
```

### FILE: eas.json (commit ffab79de)
```json
 1| {
 2|   "cli": {
 3|     "version": ">= 16.0.0",
 4|     "appVersionSource": "remote"
 5|   },
 6|   "build": {
 7|     "development": {
 8|       "developmentClient": true,
 9|       "distribution": "internal",
10|       "env": {
11|         "APP_VARIANT": "development",
12|         "EXPO_PUBLIC_API_URL": "https://come-feliz-server.marcosfeliz.workers.dev"
13|       },
14|       "environment": "development"
15|     },
16|     "preview": {
17|       "distribution": "internal",
18|       "env": {
19|         "EXPO_PUBLIC_PLANS_PREVIEW": "1",
20|         "EXPO_PUBLIC_CHAT_ENABLED": "1",
21|         "EXPO_PUBLIC_INCLUDE_REPDB": "1",
22|         "EXPO_PUBLIC_API_URL": "https://come-feliz-server.marcosfeliz.workers.dev"
23|       },
24|       "android": {
25|         "buildType": "apk"
26|       },
27|       "environment": "preview"
28|     },
29|     "qa": {
30|       "distribution": "internal",
31|       "env": {
32|         "APP_VARIANT": "qa",
33|         "EXPO_NO_DOTENV": "1",
34|         "EXPO_PUBLIC_API_URL": "",
35|         "EXPO_PUBLIC_REVENUECAT_IOS_KEY": "",
36|         "EXPO_PUBLIC_REVENUECAT_ANDROID_KEY": "",
37|         "EXPO_PUBLIC_ADMOB_BANNER_IOS": "",
38|         "EXPO_PUBLIC_ADMOB_BANNER_ANDROID": "",
39|         "EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID": "",
40|         "EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID": "",
41|         "EXPO_PUBLIC_QA_MACROS_ADVANCED": "1",
42|         "EXPO_PUBLIC_PLANS_PREVIEW": "0",
43|         "EXPO_PUBLIC_PREVIEW_CONTENT": "1",
44|         "EXPO_PUBLIC_INCLUDE_REPDB": "0",
45|         "COME_FELIZ_CHAT": "0",
46|         "QA_LOCAL_NOTIFICATIONS": "1"
47|       },
48|       "android": {
49|         "buildType": "apk"
50|       }
51|     },
52|     "production": {
53|       "autoIncrement": true,
54|       "env": {
55|         "EXPO_PUBLIC_API_URL": "https://come-feliz-server.marcosfeliz.workers.dev"
56|       },
57|       "environment": "production"
58|     }
59|   },
60|   "submit": {
61|     "production": {
62|       "android": {
63|         "track": "internal",
64|         "releaseStatus": "draft"
65|       },
66|       "ios": {}
67|     }
68|   }
69| }
```

### FILE: eslint.config.js (commit 9770723f)
```js
 1| // https://docs.expo.dev/guides/using-eslint/
 2| const { defineConfig } = require('eslint/config');
 3| const expoConfig = require('eslint-config-expo/flat');
 4| 
 5| module.exports = defineConfig([
 6|   expoConfig,
 7|   {
 8|     ignores: ['dist/*', 'server/*', 'coach-app/*', 'assets/ui/**'],
 9|   },
10| ]);
```

### FILE: jest.global-setup.js (commit 3b3698ad)
```js
1| // Every test runs in a time zone with daylight-saving changes, so date bugs around 23- or 25-hour
2| // days show up regardless of the machine's own time zone.
3| module.exports = async () => {
4|   process.env.TZ = 'America/New_York';
5|   // jest-expo creates a fresh environment per suite. Its lazy Expo fetch getter can otherwise be
6|   // evaluated after an environment is torn down, turning an all-green run into exit code 1.
7|   // Tests use React Native's fetch implementation (or their explicit mocks) instead.
8|   process.env.EXPO_PUBLIC_USE_RN_FETCH = '1';
9| };
```

### FILE: metro.config.js (commit 51baeeeb)
```js
 1| // Learn more: https://docs.expo.dev/guides/customizing-metro/
 2| const { getDefaultConfig } = require('expo/metro-config');
 3| const { storeStubResolver } = require('./metro.store-stubs');
 4| 
 5| const config = getDefaultConfig(__dirname);
 6| 
 7| // expo-sqlite on web loads a .wasm file.
 8| config.resolver.assetExts.push('wasm');
 9| 
10| // The generic food list ships as a read-only SQLite file (src/lib/genericFoods.ts).
11| config.resolver.assetExts.push('db');
12| 
13| // The 3D muscle atlas is one self-contained HTML page shown in a WebView (src/components/Atlas3D.tsx).
14| config.resolver.assetExts.push('html');
15| 
16| // Synthetic bundled PDF used by the isolated Android QA reader.
17| config.resolver.assetExts.push('pdf');
18| 
19| // The Cloudflare Worker has its own package; keep it out of the app bundle.
20| config.resolver.blockList = [/\/server\/.*/];
21| 
22| // A store build does not carry the RepDB drawings and data nor the Library posters (metro.store-stubs.js).
23| const storeResolver = storeStubResolver(__dirname, process.env, config.resolver.resolveRequest);
24| if (storeResolver) config.resolver.resolveRequest = storeResolver;
25| 
26| module.exports = config;
```

### FILE: metro.store-stubs.js (commit 5481177c)
```js
 1| // Hard rule (owner): RepDB drawings and data NEVER ship in store builds. The exclusion is tied to its own flag,
 2| // EXPO_PUBLIC_INCLUDE_REPDB, and not to the plans preview (EXPO_PUBLIC_PLANS_PREVIEW / EXPO_PUBLIC_PREVIEW_CONTENT;
 3| // plansPreview is off in store builds since 7 Dec 2026, src/config.ts PREVIEW_BUILD). Stand-ins apply when NODE_ENV === 'production' and
 4| // EXPO_PUBLIC_INCLUDE_REPDB !== '1': only the eas.json «preview» profile sets it to '1'; «production» must never set it.
 5| // A store build gets empty stand-ins (src/data/store-stubs) for the Library posters, the RepDB drawings and the RepDB data, so
 6| // it does not carry them. Used by metro.config.js; kept apart so it can be tested without Metro.
 7| // Owner decision (7 Dec 2026, QA 41): the app's OWN videos (the own library's clips and the Higgsfield selection, in
 8| // src/data/ownVideoMedia.ts, with their thumbnails in src/data/videoThumbs.ts) are not RepDB and ship in every build,
 9| // QA and store included. They are listed in OWN_MEDIA_FILES and must never be added back to FILES.
10| // Owner decision (7 Dec 2026, «son videos hechos por IA, no necesitan permisos»): the presenters' clips of «Retos y planes»
11| // (src/data/exerciseMediaBundled.ts) are AI-generated, need no presenter consent, and ship in every build too (they were
12| // stubbed in store builds while a written consent was thought to be pending).
13| const path = require('node:path');
14| 
15| const FILES = ['exerciseImages.ts', 'exercises.json', 'libraryPosters.ts'];
16| /** Own media: shipped in every build, never stubbed (see above). */
17| const OWN_MEDIA_FILES = ['ownVideoMedia.ts', 'videoThumbs.ts', 'exerciseMediaBundled.ts'];
18| 
19| /** The files a build replaces with stand-ins (the same in the QA build and in store builds). */
20| function stubbedFiles() {
21|   return FILES;
22| }
23| 
24| function isStoreBuild(env) {
25|   return env.NODE_ENV === 'production' && env.EXPO_PUBLIC_INCLUDE_REPDB !== '1';
26| }
27| 
28| /** A Metro `resolveRequest` that swaps those files for their stand-ins, or undefined outside a store build. */
29| function storeStubResolver(root, env, upstream) {
30|   if (!isStoreBuild(env)) return undefined;
31|   const stubs = new Map(stubbedFiles().map((file) => [path.join(root, 'src', 'data', file), path.join(root, 'src', 'data', 'store-stubs', file)]));
32|   return (context, moduleName, platform) => {
33|     const resolved = (upstream ?? context.resolveRequest)(context, moduleName, platform);
34|     const stub = resolved.type === 'sourceFile' ? stubs.get(resolved.filePath) : undefined;
35|     return stub ? { type: 'sourceFile', filePath: stub } : resolved;
36|   };
37| }
38| 
39| module.exports = { FILES, OWN_MEDIA_FILES, isStoreBuild, stubbedFiles, storeStubResolver };
```

### FILE: modules/backup-exclusion/expo-module.config.json (commit 9770723f)
```json
1| {
2|   "platforms": ["apple"],
3|   "apple": {
4|     "modules": ["BackupExclusionModule"]
5|   }
6| }
```

### FILE: modules/backup-exclusion/ios/BackupExclusionModule.swift (commit 9770723f)
```swift
 1| import ExpoModulesCore
 2| 
 3| /**
 4|  * Apple's rule 5.1.3 does not let an app keep personal health information in iCloud (owner's decision,
 5|  * 5 October 2026: whatever Apple may not accept goes). A file or folder marked here, and everything inside
 6|  * a marked folder, is left out of iCloud and computer backups. Come Feliz's own backup file stays.
 7|  */
 8| public class BackupExclusionModule: Module {
 9|   public func definition() -> ModuleDefinition {
10|     Name("BackupExclusion")
11| 
12|     /// Marks a path (a plain path or a file:// URI) as not to be backed up. False if it does not exist or fails.
13|     Function("excludeFromBackup") { (path: String) -> Bool in
14|       guard var url = Self.fileURL(path) else { return false }
15|       var values = URLResourceValues()
16|       values.isExcludedFromBackup = true
17|       do {
18|         try url.setResourceValues(values)
19|         return true
20|       } catch {
21|         return false
22|       }
23|     }
24| 
25|     /// Whether a path is marked; nil if it cannot be read (for the diagnostics screen and checks).
26|     Function("isExcludedFromBackup") { (path: String) -> Bool? in
27|       guard let url = Self.fileURL(path) else { return nil }
28|       return try? url.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup
29|     }
30|   }
31| 
32|   private static func fileURL(_ path: String) -> URL? {
33|     if path.hasPrefix("file://") {
34|       return URL(string: path)
35|     }
36|     return path.isEmpty ? nil : URL(fileURLWithPath: path)
37|   }
38| }
```

### FILE: package.json (commit d6313aee)
```json
 1| {
 2|   "name": "come-feliz",
 3|   "version": "1.0.0",
 4|   "main": "expo-router/entry",
 5|   "dependencies": {
 6|     "@expo/vector-icons": "^15.0.2",
 7|     "@noble/ciphers": "^1.3.0",
 8|     "@noble/curves": "^1.9.7",
 9|     "@noble/hashes": "^1.8.0",
10|     "@react-native-community/slider": "5.2.0",
11|     "@react-native-google-signin/google-signin": "^16.1.5",
12|     "expo": "~57.0.26",
13|     "expo-apple-authentication": "~57.0.2",
14|     "expo-application": "~57.0.3",
15|     "expo-asset": "~57.0.18",
16|     "expo-audio": "~57.0.5",
17|     "expo-camera": "~57.0.6",
18|     "expo-constants": "~57.0.20",
19|     "expo-crypto": "~57.0.3",
20|     "expo-dev-client": "~57.0.19",
21|     "expo-document-picker": "~57.0.3",
22|     "expo-file-system": "~57.0.7",
23|     "expo-font": "~57.0.4",
24|     "expo-haptics": "~57.0.3",
25|     "expo-image-manipulator": "~57.0.20",
26|     "expo-image-picker": "~57.0.20",
27|     "expo-intent-launcher": "~57.0.1",
28|     "expo-linking": "~57.0.11",
29|     "expo-localization": "~57.0.2",
30|     "expo-notifications": "~57.0.21",
31|     "expo-router": "~57.0.24",
32|     "expo-secure-store": "~57.0.4",
33|     "expo-sharing": "~57.0.22",
34|     "expo-splash-screen": "~57.0.9",
35|     "expo-sqlite": "~57.0.3",
36|     "expo-status-bar": "~57.0.1",
37|     "expo-system-ui": "~57.0.4",
38|     "expo-tracking-transparency": "~57.0.2",
39|     "expo-video": "~57.0.5",
40|     "expo-web-browser": "~57.0.3",
41|     "i18next": "^26.4.2",
42|     "react": "19.2.3",
43|     "react-dom": "19.2.3",
44|     "react-i18next": "^17.0.15",
45|     "react-native": "0.86.3",
46|     "react-native-gesture-handler": "~2.32.0",
47|     "react-native-google-mobile-ads": "^17.2.0",
48|     "react-native-purchases": "^10.10.2",
49|     "react-native-reanimated": "4.5.1",
50|     "react-native-safe-area-context": "~5.7.0",
51|     "react-native-screens": "~4.26.0",
52|     "react-native-svg": "15.15.4",
53|     "react-native-view-shot": "5.1.0",
54|     "react-native-web": "~0.21.0",
55|     "react-native-webview": "13.16.1",
56|     "react-native-worklets": "0.10.1",
57|     "zod": "^3.25.76",
58|     "zustand": "^5.0.15"
59|   },
60|   "devDependencies": {
61|     "@react-native/jest-preset": "^0.86.3",
62|     "@types/jest": "^29.5.14",
63|     "@types/react": "~19.2.2",
64|     "eslint": "^9.39.5",
65|     "eslint-config-expo": "~57.0.2",
66|     "jest": "^29.7.0",
67|     "jest-expo": "~57.0.5",
68|     "typescript": "~6.0.3"
69|   },
70|   "scripts": {
71|     "start": "expo start",
72|     "eas-build-post-install": "node scripts/check-supplement-photo-rights.mjs --eas-production-only",
73|     "android": "expo start --android",
74|     "ios": "expo start --ios",
75|     "test": "jest",
76|     "typecheck": "tsc --noEmit",
77|     "lint": "expo lint",
78|     "doctor": "expo-doctor",
79|     "check:supplement-links": "node scripts/check-supplement-links.mjs",
80|     "verify:qa-config": "node scripts/check-qa-config.cjs",
81|     "verify:store": "node scripts/verify-store-bundle.mjs"
82|   },
83|   "private": true,
84|   "jest": {
85|     "preset": "jest-expo",
86|     "testPathIgnorePatterns": [
87|       "/node_modules/",
88|       "/server/",
89|       "/coach-app/"
90|     ],
91|     "globalSetup": "./jest.global-setup.js"
92|   }
93| }
```

### FILE: plugins/withBackupRules.js (commit 9770723f)
```js
 1| /**
 2|  * Android's own backup (Google) and phone-to-phone transfer for Come Feliz (audit, 3 October 2026).
 3|  *
 4|  * - Google backup: only the diary database (`comefeliz.db` and its write-ahead log), and only when the
 5|  *   phone can encrypt it end to end (a screen lock is set). Not the device key (SecureStore), not the
 6|  *   photos (Google keeps at most 25 MB per app, and past that it stops backing up the app at all), not
 7|  *   the generic food list (the app copies it again) nor any cache.
 8|  * - Transfer to a new phone (cable or Wi-Fi, Android 12+): the diary and the progress photos, which go
 9|  *   straight from phone to phone.
10|  *
11|  * Replaces the rules of expo-secure-store (its plugin is set to `configureAndroidBackup: false`); the
12|  * device key stays out because nothing else is included. iPhone: see src/lib/genericFoods.ts.
13|  */
14| const fs = require('fs');
15| const path = require('path');
16| const { withAndroidManifest, withDangerousMod, AndroidConfig } = require('expo/config-plugins');
17| 
18| const BACKUP_RULES = 'comefeliz_backup_rules';
19| const EXTRACTION_RULES = 'comefeliz_data_extraction_rules';
20| 
21| // expo-sqlite keeps databases in filesDir/SQLite; photoStore keeps progress photos in filesDir/progreso.
22| const DIARY = ['SQLite/comefeliz.db', 'SQLite/comefeliz.db-wal'];
23| const PROGRESS_PHOTOS = 'progreso';
24| 
25| const include = (p, extra = '') => `    <include domain="file" path="${p}"${extra}/>`;
26| 
27| function backupRulesXml() {
28|   return [
29|     '<?xml version="1.0" encoding="utf-8"?>',
30|     '<!-- Android 11 and lower. Generated by plugins/withBackupRules.js: edit it there. -->',
31|     '<full-backup-content>',
32|     ...DIARY.map((p) => include(p, ' requireFlags="clientSideEncryption"').replace(/^ {2}/, '')),
33|     '</full-backup-content>',
34|     '',
35|   ].join('\n');
36| }
37| 
38| function extractionRulesXml() {
39|   return [
40|     '<?xml version="1.0" encoding="utf-8"?>',
41|     '<!-- Android 12 and higher. Generated by plugins/withBackupRules.js: edit it there. -->',
42|     '<data-extraction-rules>',
43|     '  <cloud-backup disableIfNoEncryptionCapabilities="true">',
44|     ...DIARY.map((p) => include(p)),
45|     '  </cloud-backup>',
46|     '  <device-transfer>',
47|     ...DIARY.map((p) => include(p)),
48|     include(PROGRESS_PHOTOS),
49|     '  </device-transfer>',
50|     '</data-extraction-rules>',
51|     '',
52|   ].join('\n');
53| }
54| 
55| function withBackupRules(config) {
56|   config = withAndroidManifest(config, (c) => {
57|     const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
58|     app.$['android:allowBackup'] = 'true';
59|     app.$['android:fullBackupContent'] = `@xml/${BACKUP_RULES}`;
60|     app.$['android:dataExtractionRules'] = `@xml/${EXTRACTION_RULES}`;
61|     return c;
62|   });
63|   return withDangerousMod(config, [
64|     'android',
65|     (c) => {
66|       const dir = path.join(c.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
67|       fs.mkdirSync(dir, { recursive: true });
68|       fs.writeFileSync(path.join(dir, `${BACKUP_RULES}.xml`), backupRulesXml());
69|       fs.writeFileSync(path.join(dir, `${EXTRACTION_RULES}.xml`), extractionRulesXml());
70|       return c;
71|     },
72|   ]);
73| }
74| 
75| module.exports = withBackupRules;
76| module.exports.backupRulesXml = backupRulesXml;
77| module.exports.extractionRulesXml = extractionRulesXml;
```

### FILE: plugins/withLowMemoryRelief.js (commit 33b50202)
```js
 1| /**
 2|  * Android memory relief (QA encargo 44, P1; docs/MEMORIA_ANDROID.md).
 3|  *
 4|  * React Native never connects Fresco (the image pipeline behind <Image> on Android) to the system's memory callbacks:
 5|  * its bitmap memory cache stays full while the app is behind the Drive PDF viewer or the system file picker, and
 6|  * Android then kills the app (LOW_MEMORY). This plugin adds to the generated MainApplication.kt:
 7|  *
 8|  * - onTrimMemory(level): from TRIM_MEMORY_UI_HIDDEN up (every activity of the app is hidden, or the system is short of
 9|  *   memory), empties Fresco's memory caches. Bitmaps still drawn by a mounted view are kept by their references; only
10|  *   the cached, unused ones go (they are decoded again from the APK when needed).
11|  * - onLowMemory(): the same.
12|  *
13|  * Guarded: Fresco is initialised lazily by React Native's FrescoModule, so nothing is done before that
14|  * (FrescoModule.hasBeenInitialized()), and any failure is swallowed (memory relief must never close the app). Idempotent through the marker comment.
15|  *
16|  * Not done (docs/MEMORIA_ANDROID.md): a smaller bitmap cache. React Native's own Fresco configuration
17|  * (FrescoModule.getDefaultConfigBuilder) needs a ReactContext and an internal network fetcher, so a config built in
18|  * MainApplication would drop its defaults (DownsampleMode.AUTO, which resizeMethod="resize" relies on, binary XML,
19|  * cookies).
20|  */
21| const { withMainApplication } = require('expo/config-plugins');
22| 
23| const MARKER = '// @generated withLowMemoryRelief';
24| 
25| // FrescoModule.hasBeenInitialized() is React Native's own flag (ReactAndroid/.../modules/fresco/FrescoModule.kt), set when
26| // it calls Fresco.initialize; Fresco and react-android's Fresco are `api` dependencies of react-android.
27| const IMPORTS = [
28|   'import android.content.ComponentCallbacks2',
29|   'import com.facebook.drawee.backends.pipeline.Fresco',
30|   'import com.facebook.react.modules.fresco.FrescoModule',
31| ];
32| 
33| const METHODS = `
34|   ${MARKER}: empties Fresco's image memory cache when the app is hidden or the system is short of memory.
35|   override fun onTrimMemory(level: Int) {
36|     super.onTrimMemory(level)
37|     if (level >= ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) {
38|       clearImageMemoryCaches()
39|     }
40|   }
41| 
42|   override fun onLowMemory() {
43|     super.onLowMemory()
44|     clearImageMemoryCaches()
45|   }
46| 
47|   private fun clearImageMemoryCaches() {
48|     try {
49|       if (FrescoModule.hasBeenInitialized()) {
50|         Fresco.getImagePipeline().clearMemoryCaches()
51|       }
52|     } catch (e: Throwable) {
53|       // Memory relief must never close the app.
54|     }
55|   }
56| `;
57| 
58| /** Adds the memory callbacks to the source of MainApplication.kt. Throws if the template is not the expected one. */
59| function applyLowMemoryRelief(source) {
60|   if (source.includes(MARKER)) return source;
61|   if (/\bfun onTrimMemory\b|\bfun onLowMemory\b/.test(source)) {
62|     throw new Error('withLowMemoryRelief: MainApplication.kt already overrides onTrimMemory/onLowMemory; merge by hand.');
63|   }
64|   const classMatch = /^class MainApplication\b[^\n]*\{\s*$/m.exec(source);
65|   if (!classMatch) throw new Error('withLowMemoryRelief: class MainApplication not found in MainApplication.kt.');
66| 
67|   // The imports, after the last existing import.
68|   const missing = IMPORTS.filter((line) => !new RegExp(`^${line.replace(/\./g, '\\.')}$`, 'm').test(source));
69|   let result = source;
70|   if (missing.length) {
71|     const imports = [...result.matchAll(/^import [^\n]+$/gm)];
72|     if (!imports.length) throw new Error('withLowMemoryRelief: no imports found in MainApplication.kt.');
73|     const last = imports[imports.length - 1];
74|     const at = last.index + last[0].length;
75|     result = `${result.slice(0, at)}\n${missing.join('\n')}${result.slice(at)}`;
76|   }
77| 
78|   // The methods, before the class's closing brace (the last "}" at column 0).
79|   const close = result.lastIndexOf('\n}');
80|   if (close < 0 || close < result.indexOf('class MainApplication')) {
81|     throw new Error('withLowMemoryRelief: end of class MainApplication not found.');
82|   }
83|   return `${result.slice(0, close)}\n${METHODS}${result.slice(close)}`;
84| }
85| 
86| function withLowMemoryRelief(config) {
87|   return withMainApplication(config, (mod) => {
88|     if (mod.modResults.language !== 'kt') {
89|       throw new Error(`withLowMemoryRelief: expected a Kotlin MainApplication, got ${mod.modResults.language}.`);
90|     }
91|     mod.modResults.contents = applyLowMemoryRelief(mod.modResults.contents);
92|     return mod;
93|   });
94| }
95| 
96| module.exports = withLowMemoryRelief;
97| module.exports.applyLowMemoryRelief = applyLowMemoryRelief;
98| module.exports.MARKER = MARKER;
```

### FILE: plugins/withQaIsolation.cjs (commit b9bbd785)
```js
 1| const { withAndroidManifest, withInfoPlist, AndroidConfig } = require('expo/config-plugins');
 2| 
 3| const QA_ID = 'com.marcosfeliz.comefeliz.qa';
 4| 
 5| // The QA APK leaves out the AdMob config plugin (app.config.ts, QA_UNSAFE_PLUGINS), but
 6| // react-native-google-mobile-ads is still autolinked, so Google's SDK ships in the APK. Its
 7| // MobileAdsInitProvider starts with the app and, with the empty APPLICATION_ID that the library's own
 8| // manifest carries without the plugin, stops the app at launch («Invalid application ID», QA encargo 32, A1).
 9| // QA removes the provider from the merged manifest and, as a second guard, gives the SDK Google's public
10| // sample app id (never a real account). The JS side never loads the ads module in QA (src/lib/ads.ts).
11| const QA_ADMOB_PROVIDER = 'com.google.android.gms.ads.MobileAdsInitProvider';
12| const QA_ADMOB_SAMPLE_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
13| const QA_ADMOB_SAMPLE_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';
14| 
15| function setMetaData(app, name, value) {
16|   app['meta-data'] = (app['meta-data'] ?? []).filter((item) => item.$?.['android:name'] !== name);
17|   app['meta-data'].push({ $: { 'android:name': name, 'android:value': value, 'tools:replace': 'android:value' } });
18| }
19| 
20| /** The QA changes to the app's AndroidManifest (xml2js shape, as the config plugins see it). */
21| function applyQaAndroidManifest(androidManifest) {
22|   const manifest = androidManifest.manifest;
23|   manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
24|   const app = AndroidConfig.Manifest.getMainApplicationOrThrow(androidManifest);
25|   app.$['android:allowBackup'] = 'false';
26|   app.$['android:usesCleartextTraffic'] = 'false';
27|   app.$['tools:remove'] = [
28|     ...new Set([
29|       ...(app.$['tools:remove'] ?? '').split(',').filter(Boolean),
30|       'android:dataExtractionRules',
31|       'android:fullBackupContent',
32|     ]),
33|   ].join(',');
34|   delete app.$['android:dataExtractionRules'];
35|   delete app.$['android:fullBackupContent'];
36| 
37|   app.provider = (app.provider ?? []).filter((item) => item.$?.['android:name'] !== QA_ADMOB_PROVIDER);
38|   app.provider.push({ $: { 'android:name': QA_ADMOB_PROVIDER, 'tools:node': 'remove' } });
39|   setMetaData(app, 'com.google.android.gms.ads.APPLICATION_ID', QA_ADMOB_SAMPLE_ANDROID_APP_ID);
40|   setMetaData(app, 'com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT', 'true');
41|   return androidManifest;
42| }
43| 
44| const withQaAndroid = (config) => withAndroidManifest(config, (mod) => {
45|   if (mod.android?.package !== QA_ID) {
46|     throw new Error('QA package required');
47|   }
48|   applyQaAndroidManifest(mod.modResults);
49|   return mod;
50| });
51| 
52| // The same SDK is linked on iOS: without GADApplicationIdentifier it stops the app the first time it is touched.
53| const withQaIos = (config) => withInfoPlist(config, (mod) => {
54|   if (mod.ios?.bundleIdentifier !== QA_ID) {
55|     throw new Error('QA bundle identifier required');
56|   }
57|   mod.modResults.GADApplicationIdentifier = QA_ADMOB_SAMPLE_IOS_APP_ID;
58|   mod.modResults.GADDelayAppMeasurementInit = true;
59|   return mod;
60| });
61| 
62| module.exports = (config) => withQaIos(withQaAndroid(config));
63| module.exports.applyQaAndroidManifest = applyQaAndroidManifest;
64| module.exports.QA_ADMOB_PROVIDER = QA_ADMOB_PROVIDER;
65| module.exports.QA_ADMOB_SAMPLE_ANDROID_APP_ID = QA_ADMOB_SAMPLE_ANDROID_APP_ID;
```

### FILE: plugins/withQaNoPush.cjs (commit 8f377fd2)
```js
 1| const { withEntitlementsPlist } = require('expo/config-plugins');
 2| 
 3| // The QA app never uses push. With QA_LOCAL_NOTIFICATIONS=1 (app.config.ts) the expo-notifications plugin stays for local
 4| // reminders, and its iOS side adds the push entitlement (aps-environment); Expo also adds it on its own when the plugin is
 5| // not listed. This removes it. It is listed FIRST among the QA plugins: config mods run in reverse order of the plugins,
 6| // so its change is applied after every other plugin's.
 7| function applyQaNoPush(entitlements) {
 8|   delete entitlements['aps-environment'];
 9|   return entitlements;
10| }
11| 
12| module.exports = (config) => withEntitlementsPlist(config, (mod) => {
13|   mod.modResults = applyQaNoPush(mod.modResults);
14|   return mod;
15| });
16| module.exports.applyQaNoPush = applyQaNoPush;
```

### FILE: scripts/build-generic-foods.js (commit 9770723f)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Builds assets/data/generic-foods.db, the read-only list of generic foods bundled with the app,
  4|  * from the owner's nutrition data package v2.1 (USDA FoodData Central: Foundation, SR Legacy, FNDDS,
  5|  * with Spanish names, Dominican/Latin synonyms and household portions; the 649 popular foods carry
  6|  * the value verified against UK CoFID, AU AFCD and BR TACO, view `alimentos_app`).
  7|  *
  8|  *   node scripts/build-generic-foods.js data/nutricion.sqlite
  9|  *
 10|  * Needs Node 22+ (node:sqlite). Bump GENERIC_DB_VERSION in src/lib/genericFoods.ts whenever the
 11|  * file changes, so installed apps copy the new one.
 12|  */
 13| const fs = require('node:fs');
 14| const path = require('node:path');
 15| 
 16| const { groupOf } = require('./food-groups');
 17| 
 18| /** Same as normalizeText in src/lib/search.ts (tested against it). */
 19| function normalize(text) {
 20|   return String(text ?? '')
 21|     .normalize('NFD')
 22|     .replace(/[̀-ͯ]/g, '')
 23|     .toLowerCase()
 24|     .replace(/[^a-z0-9ñ ]+/g, ' ')
 25|     .replace(/\s+/g, ' ')
 26|     .trim();
 27| }
 28| 
 29| /** RFC 4180 CSV (quoted fields, doubled quotes, newlines inside quotes) → array of objects. */
 30| function parseCsv(text) {
 31|   const rows = [];
 32|   let row = [];
 33|   let field = '';
 34|   let quoted = false;
 35|   for (let i = 0; i < text.length; i++) {
 36|     const ch = text[i];
 37|     if (quoted) {
 38|       if (ch === '"') {
 39|         if (text[i + 1] === '"') {
 40|           field += '"';
 41|           i++;
 42|         } else quoted = false;
 43|       } else field += ch;
 44|     } else if (ch === '"') quoted = true;
 45|     else if (ch === ',') {
 46|       row.push(field);
 47|       field = '';
 48|     } else if (ch === '\n' || ch === '\r') {
 49|       if (ch === '\r' && text[i + 1] === '\n') i++;
 50|       row.push(field);
 51|       rows.push(row);
 52|       row = [];
 53|       field = '';
 54|     } else field += ch;
 55|   }
 56|   if (field !== '' || row.length > 0) {
 57|     row.push(field);
 58|     rows.push(row);
 59|   }
 60|   const [header, ...data] = rows.filter((r) => r.length > 1 || r[0] !== '');
 61|   return data.map((r) => Object.fromEntries(header.map((h, i) => [h.replace(/^﻿/, ''), r[i] ?? ''])));
 62| }
 63| 
 64| const num = (v) => {
 65|   const n = Number(v);
 66|   // null comes from SQLite: missing, never zero (Number(null) would be 0).
 67|   return v === '' || v === undefined || v === null || !Number.isFinite(n) ? null : n;
 68| };
 69| const round = (v, digits = 2) => (v === null ? null : Math.round(v * 10 ** digits) / 10 ** digits);
 70| 
 71| /** "1.0 taza" → "1 taza"; "2.50 cda" → "2.5 cda". */
 72| function portionLabel(label) {
 73|   return String(label)
 74|     .replace(/(\d+)\.0+\b/g, '$1')
 75|     .replace(/(\d+\.\d*?)0+\b/g, '$1')
 76|     .replace(/\s+/g, ' ')
 77|     .trim();
 78| }
 79| 
 80| const MAX_PORTIONS = 6;
 81| 
 82| /** Short name of the USDA data set (traceability: the id keeps USDA's own FDC id after «US»). */
 83| const DATA_SETS = { USDA_SR_Legacy: 'SR Legacy', USDA_FNDDS: 'FNDDS', USDA_Foundation: 'Foundation' };
 84| 
 85| /**
 86|  * Food group, preparation, added-sugar basis and flags (scripts/food-groups.js), and the nutrients
 87|  * the traffic light needs, per 100 g as USDA gives them (also for drinks: 100 g, not 100 ml).
 88|  * Units: sat fat g; vitamin A µg RAE; vitamin C, calcium, iron, magnesium, potassium mg.
 89|  * A nutrient USDA does not report stays NULL: missing is not zero.
 90|  */
 91| function qualityColumns(f) {
 92|   const g = groupOf({ category_es: f.categoria_es, name_es: f.nombre_es, name_en: f.nombre_en, alcohol_g: f.alcohol_g });
 93|   return {
 94|     grp: g.group,
 95|     prep: g.preparation,
 96|     added_sugar: g.addedSugar,
 97|     flags: [g.liquid && 'liquid', g.solidFat && 'solidFat', g.sweetened && 'sweetened', g.alcohol && 'alcohol'].filter(Boolean).join(',') || null,
 98|     data_set: DATA_SETS[f.fuente] ?? (f.fuente || null),
 99|     sat_fat: round(num(f.grasa_saturada_g)),
100|     vit_a: round(num(f.vit_a_rae_ug), 1),
101|     vit_c: round(num(f.vit_c_mg), 1),
102|     calcium: round(num(f.calcio_mg), 1),
103|     iron: round(num(f.hierro_mg)),
104|     magnesium: round(num(f.magnesio_mg), 1),
105|     potassium: round(num(f.potasio_mg), 1),
106|   };
107| }
108| 
109| /**
110|  * Where a food's value comes from: the table the verified list took it from (its own record id),
111|  * else USDA. Read by src/lib/dataSources.ts (parseReference).
112|  */
113| function referenceOf(id, pop) {
114|   const origin = String(pop?.valor_recomendado_origen || '');
115|   if (origin.startsWith('UK_') && pop.uk_id) return `cofid:${pop.uk_id}`;
116|   if (origin.startsWith('AU_') && pop.au_id) return `afcd:${pop.au_id}`;
117|   if (origin.startsWith('BR_') && pop.br_id) return `taco:${pop.br_id}`;
118|   return /^US\d+$/.test(id) ? `usda:${id.slice(2)}` : null;
119| }
120| 
121| /** Rows ready to insert. `foods` carry the values of view alimentos_app. Exported for tests. */
122| function prepare(foods, portions, popular) {
123|   // The verified list of popular foods has short everyday names ("Habichuelas rojas, cocidas")
124|   // where USDA's are long literal translations; the long name is kept for searching. Its values
125|   // are the ones of that list (alimentos_app), so its name always describes them.
126|   const popularById = new Map(popular.map((p) => [p.alimento_id, p]));
127|   const outFoods = [];
128|   for (const f of foods) {
129|     const kcal = num(f.kcal);
130|     const protein = num(f.proteina_g);
131|     const carbs = num(f.carbohidratos_g);
132|     const fat = num(f.grasa_g);
133|     if (!f.id || !f.nombre_es || kcal === null || protein === null || carbs === null || fat === null) continue;
134|     const pop = popularById.get(f.id);
135|     const synonyms = `${f.sinonimos || ''} ${pop?.sinonimos || ''}`.replace(/\|/g, ' ');
136|     const ref = referenceOf(f.id, pop);
137|     outFoods.push({
138|       id: f.id,
139|       name_es: (pop?.nombre_es || f.nombre_es).trim(),
140|       name_en: (f.nombre_en || f.nombre_es).trim(),
141|       search: normalize(`${pop?.nombre_es || ''} ${f.nombre_es} ${synonyms} ${f.nombre_en}`),
142|       category_es: f.categoria_es || null,
143|       category_en: f.categoria_en || null,
144|       kcal: round(kcal, 1),
145|       protein: round(protein),
146|       carbs: round(Math.max(0, carbs)),
147|       fat: round(fat),
148|       fiber: round(num(f.fibra_g)),
149|       // Macros from UK/AU/BR with USDA's sugar can give more sugar than carbs (owner's call, 7 Nov 2026):
150|       // that sugar is hidden, so it shows as "not available".
151|       // And sugar above the carbs (+0.5 g of rounding) is impossible: also hidden (24 November 2026).
152|       sugar: ref?.startsWith('usda:') && !(num(f.azucares_g) > carbs + 0.5) ? round(num(f.azucares_g)) : null,
153|       sodium: round(num(f.sodio_mg), 0),
154|       popular: Number(f.es_popular) === 1 ? 1 : 0,
155|       // 0 = another record with the same name is preferred: kept for saved foods, left out of search.
156|       preferred: Number(f.es_preferido) === 1 ? 1 : 0,
157|       ref,
158|       // For the traffic light and the Plato Come Feliz (src/lib/foodQuality.ts).
159|       ...qualityColumns(f),
160|     });
161|   }
162|   const ids = new Set(outFoods.map((f) => f.id));
163|   const perFood = new Map();
164|   for (const p of portions) {
165|     const grams = round(num(p.gramos), 1);
166|     // A portion under 0.05 g (a 0.02 g sweetener tablet) would round to 0 g: left out.
167|     if (!ids.has(p.alimento_id) || grams === null || grams <= 0 || grams > 5000) continue;
168|     const list = perFood.get(p.alimento_id) ?? [];
169|     if (list.length >= MAX_PORTIONS) continue;
170|     list.push({ food_id: p.alimento_id, label_es: portionLabel(p.porcion_es), label_en: portionLabel(p.porcion_en || p.porcion_es), grams });
171|     perFood.set(p.alimento_id, list);
172|   }
173|   return { foods: outFoods, portions: [...perFood.values()].flat() };
174| }
175| 
176| /*
177|  * USDA's own name and category (the food group is worked out from them), the macros of view
178|  * alimentos_app (the verified value for popular foods) and the rest of USDA's nutrients.
179|  */
180| const SOURCE_FOODS = `
181|   SELECT a.id, a.nombre_es, a.nombre_en, a.sinonimos, a.categoria_es, a.categoria_en, a.fuente, a.alcohol_g,
182|          v.kcal, v.proteina_g, v.carbohidratos_g, v.grasa_g, v.fibra_g,
183|          a.azucares_g, a.sodio_mg, a.grasa_saturada_g, a.vit_a_rae_ug, a.vit_c_mg, a.calcio_mg, a.hierro_mg, a.magnesio_mg, a.potasio_mg,
184|          v.es_popular, v.es_preferido
185|   FROM alimentos a JOIN alimentos_app v ON v.id = a.id
186|   ORDER BY a.rowid`;
187| 
188| function build(sourceFile, outFile) {
189|   const { DatabaseSync } = require('node:sqlite');
190|   const source = new DatabaseSync(sourceFile, { readOnly: true });
191|   const { foods, portions } = prepare(
192|     source.prepare(SOURCE_FOODS).all(),
193|     source.prepare('SELECT * FROM porciones ORDER BY rowid').all(),
194|     source.prepare('SELECT * FROM populares_rd').all(),
195|   );
196|   const ids = new Set(foods.map((f) => f.id));
197|   const searchRows = source.prepare('SELECT id, nombre_es, sinonimos, nombre_en FROM buscar').all().filter((r) => ids.has(r.id));
198|   source.close();
199|   fs.rmSync(outFile, { force: true });
200|   const db = new DatabaseSync(outFile);
201|   db.exec(`
202|     PRAGMA page_size = 4096;
203|     CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
204|     CREATE TABLE foods (
205|       id TEXT PRIMARY KEY, name_es TEXT NOT NULL, name_en TEXT NOT NULL, search TEXT NOT NULL,
206|       category_es TEXT, category_en TEXT,
207|       kcal REAL NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL, fat REAL NOT NULL,
208|       fiber REAL, sugar REAL, sodium REAL, popular INTEGER NOT NULL, preferred INTEGER NOT NULL, ref TEXT,
209|       grp TEXT, prep TEXT, added_sugar TEXT, flags TEXT, data_set TEXT, sat_fat REAL, vit_a REAL, vit_c REAL, calcium REAL, iron REAL, magnesium REAL, potassium REAL
210|     ) WITHOUT ROWID;
211|     CREATE TABLE portions (food_id TEXT NOT NULL, label_es TEXT NOT NULL, label_en TEXT NOT NULL, grams REAL NOT NULL);
212|     CREATE VIRTUAL TABLE buscar USING fts5(id UNINDEXED, nombre_es, sinonimos, nombre_en, tokenize='unicode61 remove_diacritics 2');
213|   `);
214|   db.exec('BEGIN');
215|   const insFood = db.prepare(
216|     `INSERT INTO foods VALUES (:id, :name_es, :name_en, :search, :category_es, :category_en, :kcal, :protein, :carbs, :fat, :fiber, :sugar, :sodium, :popular, :preferred, :ref,
217|        :grp, :prep, :added_sugar, :flags, :data_set, :sat_fat, :vit_a, :vit_c, :calcium, :iron, :magnesium, :potassium)`,
218|   );
219|   for (const f of foods) insFood.run(f);
220|   const insPortion = db.prepare('INSERT INTO portions VALUES (:food_id, :label_es, :label_en, :grams)');
221|   for (const p of portions) insPortion.run(p);
222|   // The data package's own search index, as it is (one row per food).
223|   const insSearch = db.prepare('INSERT INTO buscar VALUES (:id, :nombre_es, :sinonimos, :nombre_en)');
224|   for (const r of searchRows) insSearch.run(r);
225|   const insMeta = db.prepare('INSERT INTO meta VALUES (?, ?)');
226|   insMeta.run('source', 'USDA FoodData Central (Foundation 2026-04, SR Legacy 2018-04, FNDDS 2021-2023), public domain; popular foods verified against UK CoFID 2021, AU AFCD R3, BR TACO 4 (data package v2.1, 2026-11-06)');
227|   insMeta.run('foods', String(foods.length));
228|   insMeta.run('portions', String(portions.length));
229|   insMeta.run('quality', 'grp, prep, added_sugar, flags (scripts/food-groups.js, review of 2026-10-03) and per-100 g sat fat (g), vitamin A (µg RAE), vitamin C, calcium, iron, magnesium, potassium (mg); NULL = not reported');
230|   db.exec('COMMIT');
231|   db.exec("CREATE INDEX portions_food ON portions(food_id); INSERT INTO buscar(buscar) VALUES ('optimize'); VACUUM;");
232|   db.close();
233|   return { foods: foods.length, portions: portions.length, bytes: fs.statSync(outFile).size };
234| }
235| 
236| module.exports = { normalize, parseCsv, portionLabel, prepare, qualityColumns, referenceOf };
237| 
238| /* global __dirname */
239| if (require.main === module) {
240|   const sourceFile = process.argv[2];
241|   if (!sourceFile) {
242|     console.error('Usage: node scripts/build-generic-foods.js <path to nutricion.sqlite>');
243|     process.exit(1);
244|   }
245|   const out = path.join(__dirname, '..', 'assets', 'data', 'generic-foods.db');
246|   console.log(build(sourceFile, out), '→', out);
247| }
```

### FILE: scripts/build-local-nutrients.js (commit 9770723f)
```js
 1| #!/usr/bin/env node
 2| /*
 3|  * Builds src/data/localNutrients.ts: for each built-in food whose values come from a USDA record
 4|  * (`source: 'usda:<id>'` in src/data/foods-latam.ts), the nutrients the traffic light needs, per 100 g
 5|  * of that record. Built-in foods without a USDA record get no color (the owner's decision: only foods
 6|  * with data).
 7|  *
 8|  *   node scripts/build-local-nutrients.js <folder with alimentos.csv>
 9|  */
10| /* global __dirname */
11| const fs = require('node:fs');
12| const path = require('node:path');
13| 
14| const { parseCsv } = require('./build-generic-foods');
15| 
16| const num = (v) => {
17|   const n = Number(v);
18|   return v === '' || v === undefined || !Number.isFinite(n) ? undefined : Math.round(n * 100) / 100;
19| };
20| 
21| function build(folder) {
22|   const rows = parseCsv(fs.readFileSync(path.join(folder, 'alimentos.csv'), 'utf8'));
23|   const byFdc = new Map(rows.filter((r) => /^USDA/.test(r.fuente)).map((r) => [String(r.fuente_id), r]));
24|   const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'foods-latam.ts'), 'utf8');
25|   const out = {};
26|   const missing = [];
27|   for (const m of src.matchAll(/id: '([^']+)',[\s\S]*?(?=\n {2}\{|\n\];)/g)) {
28|     const source = /source: 'usda:(\d+)'/.exec(m[0]);
29|     if (!source) continue;
30|     const r = byFdc.get(source[1]);
31|     if (!r) {
32|       missing.push(`${m[1]} (usda:${source[1]})`);
33|       continue;
34|     }
35|     const n = {
36|       fiber: num(r.fibra_g),
37|       sugar: num(r.azucares_g),
38|       sodium: num(r.sodio_mg),
39|       satFat: num(r.grasa_saturada_g),
40|       vitA: num(r.vit_a_rae_ug),
41|       vitC: num(r.vit_c_mg),
42|       calcium: num(r.calcio_mg),
43|       iron: num(r.hierro_mg),
44|       magnesium: num(r.magnesio_mg),
45|       potassium: num(r.potasio_mg),
46|     };
47|     out[m[1]] = Object.fromEntries(Object.entries(n).filter(([, v]) => v !== undefined));
48|   }
49|   const body = Object.entries(out)
50|     .map(([id, n]) => `  '${id}': { ${Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(', ')} },`)
51|     .join('\n');
52|   const file = `// Generated by scripts/build-local-nutrients.js from the USDA records of src/data/foods-latam.ts.
53| // Do not edit by hand. Per 100 g of the USDA record: fiber, sugars, saturated fat (g), sodium,
54| // vitamin C, calcium, iron, magnesium, potassium (mg) and vitamin A (µg RAE).
55| import type { QualityNutrients } from '../lib/foodQuality';
56| 
57| export const LOCAL_NUTRIENTS: Record<string, QualityNutrients> = {
58| ${body}
59| };
60| `;
61|   fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'localNutrients.ts'), file);
62|   return { foods: Object.keys(out).length, missing };
63| }
64| 
65| if (require.main === module) {
66|   const folder = process.argv[2];
67|   if (!folder) {
68|     console.error('Usage: node scripts/build-local-nutrients.js <folder with alimentos.csv>');
69|     process.exit(1);
70|   }
71|   console.log(build(folder));
72| }
```

### FILE: scripts/bundle-exercise-media.js (commit 18a84f72)
```js
 1| #!/usr/bin/env node
 2| /*
 3|  * Writes src/data/exerciseMediaBundled.ts: the exercise videos that travel inside the app, and
 4|  * src/data/ownVideoMedia.ts: the own library's videos (assets/own-exercises/videos/<id>.mp4 + posters/<id>.jpg), where the
 5|  * owner-approved Higgsfield selection (assets/exercises/higgsfield-selection/videos/<id>.mp4 + posters/<id>.webp) wins.
 6|  *
 7|  *   node scripts/bundle-exercise-media.js
 8|  *
 9|  * The whole package (assets/come-feliz/exercises: 61 exercises, 122 videos and stills) stays in the
10|  * project, but only the videos a screen uses go into the app (owner's choice B, 4 October 2026: the
11|  * 122 would add about 70 MB). Those are the ones GUIDE_VIDEOS, OWN_EXERCISE_VIDEOS and EASIER_VIDEOS name in
12|  * src/lib/exerciseVideos.ts. To show another video, link it there and run this again. The requires stay
13|  * literal, copied from the package's registry, so Metro bundles exactly those files.
14|  */
15| /* global __dirname */
16| const fs = require('node:fs');
17| const path = require('node:path');
18| 
19| const ROOT = path.join(__dirname, '..');
20| const REGISTRY = path.join(ROOT, 'assets/come-feliz/exercises/index.ts');
21| const LINKS = path.join(ROOT, 'src/lib/exerciseVideos.ts');
22| const OUT = path.join(ROOT, 'src/data/exerciseMediaBundled.ts');
23| 
24| /** The media keys inside `export const NAME ... = { ... };` of exerciseVideos.ts. */
25| function keysOf(source, name) {
26|   const block = source.match(new RegExp(`export const ${name}[^=]*= \\{([\\s\\S]*?)\\};`));
27|   if (!block) throw new Error(`${name} not found in src/lib/exerciseVideos.ts`);
28|   return [...block[1].matchAll(/:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);
29| }
30| 
31| const links = fs.readFileSync(LINKS, 'utf8');
32| const keys = [...new Set([...keysOf(links, 'GUIDE_VIDEOS'), ...keysOf(links, 'OWN_EXERCISE_VIDEOS'), ...keysOf(links, 'EASIER_VIDEOS')])].sort();
33| 
34| const registry = fs.readFileSync(REGISTRY, 'utf8');
35| const lines = [
36|   '// Generated by scripts/bundle-exercise-media.js: do not edit by hand.',
37|   'import type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey } from \'../../assets/come-feliz/exercises\';',
38|   '',
39|   '/** The exercise videos inside the app: only those a screen uses (the rest of the package is not bundled). */',
40|   'export const bundledExerciseMedia: Partial<Record<ExerciseMediaKey, Record<ExerciseCharacter, ExerciseMedia>>> = {',
41| ];
42| for (const key of keys) {
43|   lines.push(`  '${key}': {`);
44|   for (const character of ['marcos', 'mujer']) {
45|     const file = (kind, ext) => {
46|       const m = registry.match(new RegExp(`\\./${kind}/(\\d+-${key}-${character}\\.${ext})`));
47|       if (!m) throw new Error(`${key} ${character}: no ${kind} in the registry`);
48|       if (!fs.existsSync(path.join(ROOT, 'assets/come-feliz/exercises', kind, m[1]))) throw new Error(`missing ${kind}/${m[1]}`);
49|       return `require('../../assets/come-feliz/exercises/${kind}/${m[1]}')`;
50|     };
51|     lines.push(`    ${character}: { video: ${file('videos', 'mp4')}, poster: ${file('posters', 'jpg')} },`);
52|   }
53|   lines.push('  },');
54| }
55| lines.push('};', '');
56| fs.writeFileSync(OUT, lines.join('\n'));
57| console.log(`${keys.length} exercises, ${keys.length * 2} videos in the app: ${keys.join(', ')}`);
58| 
59| const OWN = path.join(ROOT, 'assets/own-exercises');
60| // The owner-approved Higgsfield selection (scripts/migrate-higgsfield-selection.js) replaces the own clip of the same id.
61| const SELECTION = path.join(ROOT, 'assets/exercises/higgsfield-selection');
62| const videosIn = (dir) => (fs.existsSync(path.join(dir, 'videos')) ? fs.readdirSync(path.join(dir, 'videos')).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)) : []);
63| const selectionIds = new Set(videosIn(SELECTION));
64| const ownIds = [...new Set([...videosIn(OWN), ...selectionIds])].sort();
65| const ownLines = ownIds.map((id) => {
66|   const dir = selectionIds.has(id) ? SELECTION : OWN;
67|   const rel = path.relative(ROOT, dir).split(path.sep).join('/');
68|   const poster = ['webp', 'jpg'].map((ext) => `${id}.${ext}`).find((file) => fs.existsSync(path.join(dir, 'posters', file)));
69|   if (!poster) throw new Error(`missing poster for ${rel}/videos/${id}.mp4`);
70|   return `  '${id}': { video: require('../../${rel}/videos/${id}.mp4'), poster: require('../../${rel}/posters/${poster}') },`;
71| });
72| fs.writeFileSync(path.join(ROOT, 'src/data/ownVideoMedia.ts'), [
73|   '// Generated by scripts/bundle-exercise-media.js: do not edit by hand.',
74|   "import type { ExerciseMedia } from '../../assets/come-feliz/exercises';",
75|   '',
76|   "/** The own library's videos, by own exercise id (one presenter for both character choices, owner's decision). */",
77|   'export const ownVideoMedia: Readonly<Record<string, ExerciseMedia>> = {',
78|   ...ownLines,
79|   '};',
80|   '',
81| ].join('\n'));
82| console.log(`${ownIds.length} own library videos (${selectionIds.size} from the Higgsfield selection)`);
```

### FILE: scripts/check-qa-config.cjs (commit ffab79de)
```js
  1| const assert = require('node:assert/strict');
  2| const { spawnSync } = require('node:child_process');
  3| 
  4| const inheritedKeys = ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'ComSpec'];
  5| const cleanEnv = Object.fromEntries(inheritedKeys.filter((key) => process.env[key]).map((key) => [key, process.env[key]]));
  6| 
  7| function expoConfig(overrides = {}, type = 'public') {
  8|   const env = { ...cleanEnv, EXPO_NO_DOTENV: '1', EXPO_OFFLINE: '1', CI: '1', ...overrides };
  9|   const result = spawnSync(
 10|     process.execPath,
 11|     ['node_modules/expo/bin/cli', 'config', '--type', type, '--json'],
 12|     { env, encoding: 'utf8' },
 13|   );
 14|   if (result.status !== 0) throw new Error(result.stderr || result.stdout);
 15|   return JSON.parse(result.stdout);
 16| }
 17| 
 18| const QA_ENV = {
 19|   APP_VARIANT: 'qa',
 20|   EXPO_PUBLIC_API_URL: '',
 21|   EXPO_PUBLIC_REVENUECAT_IOS_KEY: '',
 22|   EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: '',
 23|   EXPO_PUBLIC_ADMOB_BANNER_IOS: '',
 24|   EXPO_PUBLIC_ADMOB_BANNER_ANDROID: '',
 25|   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: '',
 26|   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: '',
 27|   EXPO_PUBLIC_PLANS_PREVIEW: '0',
 28|   EXPO_PUBLIC_INCLUDE_REPDB: '0',
 29|   COME_FELIZ_CHAT: '0',
 30| };
 31| // QA_LOCAL_NOTIFICATIONS=1 (the qa profile of eas.json sets it): local reminders on the QA app, no push. Both modes are
 32| // checked; the variable is passed explicitly because the environment above is a whitelist.
 33| const QA_LOCAL_ENV = { ...QA_ENV, QA_LOCAL_NOTIFICATIONS: '1' };
 34| const qa = expoConfig(QA_ENV);
 35| const qaLocal = expoConfig(QA_LOCAL_ENV);
 36| const development = expoConfig({ APP_VARIANT: 'development' });
 37| const production = expoConfig();
 38| 
 39| assert.equal(qa.name, 'Come Feliz QA');
 40| assert.equal(qa.android.package, 'com.marcosfeliz.comefeliz.qa');
 41| assert.equal(qa.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz.qa');
 42| assert.equal(qa.scheme, 'comefeliz-qa');
 43| assert.equal(qa.updates.enabled, false);
 44| assert.equal(qa.extra?.eas, undefined);
 45| // QA keeps INTERNET (QA encargo 32, A2): without it the first network request closes the app. The qa
 46| // profile leaves every Come Feliz URL and key empty (checked below), so no Come Feliz server is contacted.
 47| assert(!qa.android.blockedPermissions.includes('android.permission.INTERNET'));
 48| for (const permission of [
 49|   'android.permission.ACCESS_NETWORK_STATE',
 50|   'android.permission.CAMERA',
 51|   'android.permission.READ_EXTERNAL_STORAGE',
 52|   'android.permission.WRITE_EXTERNAL_STORAGE',
 53|   'android.permission.READ_MEDIA_IMAGES',
 54|   'com.android.vending.BILLING',
 55| ]) assert(qa.android.blockedPermissions.includes(permission));
 56| 
 57| const qaPlugins = qa.plugins.map((plugin) => typeof plugin === 'string' ? plugin : plugin[0]);
 58| for (const unsafe of [
 59|   'react-native-google-mobile-ads',
 60|   'expo-apple-authentication',
 61|   '@react-native-google-signin/google-signin',
 62|   'expo-notifications',
 63|   'expo-tracking-transparency',
 64|   'expo-audio',
 65|   './plugins/withBackupRules',
 66| ]) assert(!qaPlugins.includes(unsafe));
 67| assert(qaPlugins.includes('./plugins/withQaIsolation.cjs'));
 68| assert.equal(qaPlugins[0], './plugins/withQaNoPush.cjs');
 69| // The memory relief (docs/MEMORIA_ANDROID.md) is in every variant: QA is the build Android kills for memory.
 70| for (const variant of [qa, qaLocal, development, production]) {
 71|   assert(variant.plugins.some((plugin) => (typeof plugin === 'string' ? plugin : plugin[0]) === './plugins/withLowMemoryRelief'));
 72| }
 73| assert(qa.android.blockedPermissions.includes('android.permission.POST_NOTIFICATIONS'));
 74| 
 75| // QA with local notifications: the expo-notifications plugin and POST_NOTIFICATIONS stay; everything else is as above,
 76| // and nothing sets up push (no google-services file, no EAS project id for a push token).
 77| const qaLocalPlugins = qaLocal.plugins.map((plugin) => typeof plugin === 'string' ? plugin : plugin[0]);
 78| assert(qaLocalPlugins.includes('expo-notifications'));
 79| for (const unsafe of [
 80|   'react-native-google-mobile-ads',
 81|   'expo-apple-authentication',
 82|   '@react-native-google-signin/google-signin',
 83|   'expo-tracking-transparency',
 84|   'expo-audio',
 85|   './plugins/withBackupRules',
 86| ]) assert(!qaLocalPlugins.includes(unsafe));
 87| assert(qaLocalPlugins.includes('./plugins/withQaIsolation.cjs'));
 88| assert.equal(qaLocalPlugins[0], './plugins/withQaNoPush.cjs');
 89| assert(!qaLocal.android.blockedPermissions.includes('android.permission.POST_NOTIFICATIONS'));
 90| assert.deepEqual(
 91|   [...qaLocal.android.blockedPermissions].sort(),
 92|   qa.android.blockedPermissions.filter((permission) => permission !== 'android.permission.POST_NOTIFICATIONS').sort(),
 93| );
 94| assert.equal(qaLocal.android.googleServicesFile, undefined);
 95| assert.equal(qaLocal.ios.googleServicesFile, undefined);
 96| assert.equal(qaLocal.extra?.eas, undefined);
 97| assert.equal(qaLocal.android.package, 'com.marcosfeliz.comefeliz.qa');
 98| 
 99| // The app manifest after the config mods (introspect; the Gradle merge applies these directives to the libraries'
100| // manifests): AdMob's init provider is removed and the SDK gets Google's sample app id
101| // (QA encargo 32, A1: «Invalid application ID» at launch), INTERNET is not removed.
102| const QA_ADMOB_PROVIDER = 'com.google.android.gms.ads.MobileAdsInitProvider';
103| const QA_ADMOB_SAMPLE_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
104| const manifestOf = (introspected) => introspected._internal.modResults.android.manifest.manifest;
105| const qaManifest = manifestOf(expoConfig(QA_ENV, 'introspect'));
106| const qaApp = qaManifest.application[0];
107| const removedPermissions = (qaManifest['uses-permission'] ?? [])
108|   .filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']);
109| assert(!removedPermissions.includes('android.permission.INTERNET'));
110| assert(removedPermissions.includes('android.permission.ACCESS_NETWORK_STATE'));
111| assert((qaApp.provider ?? []).some((item) => item.$['android:name'] === QA_ADMOB_PROVIDER && item.$['tools:node'] === 'remove'));
112| const qaMeta = Object.fromEntries((qaApp['meta-data'] ?? []).map((item) => [item.$['android:name'], item.$]));
113| assert.equal(qaMeta['com.google.android.gms.ads.APPLICATION_ID']['android:value'], QA_ADMOB_SAMPLE_ANDROID_APP_ID);
114| assert.equal(qaMeta['com.google.android.gms.ads.APPLICATION_ID']['tools:replace'], 'android:value');
115| assert.equal(qaApp.$['android:allowBackup'], 'false');
116| const qaIntrospect = expoConfig(QA_ENV, 'introspect');
117| assert.equal(qaIntrospect._internal.modResults.ios.entitlements['aps-environment'], undefined);
118| const qaLocalIntrospect = expoConfig(QA_LOCAL_ENV, 'introspect');
119| const qaLocalManifest = manifestOf(qaLocalIntrospect);
120| const qaLocalRemoved = (qaLocalManifest['uses-permission'] ?? [])
121|   .filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']);
122| assert(!qaLocalRemoved.includes('android.permission.POST_NOTIFICATIONS'));
123| assert(qaLocalRemoved.includes('android.permission.ACCESS_NETWORK_STATE'));
124| assert.equal(qaLocalManifest.application[0].$['android:allowBackup'], 'false');
125| // No push entitlement on iOS, even with the notifications plugin.
126| assert.equal(qaLocalIntrospect._internal.modResults.ios.entitlements['aps-environment'], undefined);
127| 
128| const productionIntrospect = expoConfig({}, 'introspect');
129| const productionApp = manifestOf(productionIntrospect).application[0];
130| assert(!(productionApp.provider ?? []).some((item) => item.$['android:name'] === QA_ADMOB_PROVIDER));
131| // The flag means nothing outside QA: the normal app's config is byte for byte the same with it.
132| assert.deepEqual(expoConfig({ QA_LOCAL_NOTIFICATIONS: '1' }, 'introspect'), productionIntrospect);
133| 
134| assert.equal(development.name, 'Come Feliz (Dev)');
135| assert.equal(development.android.package, 'com.marcosfeliz.comefeliz.dev');
136| assert.equal(development.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz.dev');
137| assert.equal(development.extra.eas.projectId, 'd8152fd0-b4a4-443e-a16c-11dd449dec35');
138| 
139| assert.equal(production.name, 'Come Feliz');
140| assert.equal(production.android.package, 'com.marcosfeliz.comefeliz');
141| assert.equal(production.ios.bundleIdentifier, 'com.marcosfeliz.comefeliz');
142| assert.equal(production.extra.eas.projectId, 'd8152fd0-b4a4-443e-a16c-11dd449dec35');
143| 
144| const eas = require('../eas.json');
145| assert.equal(eas.build.qa.android.buildType, 'apk');
146| assert.equal(eas.build.qa.env.APP_VARIANT, 'qa');
147| for (const key of [
148|   'EXPO_PUBLIC_API_URL',
149|   'EXPO_PUBLIC_REVENUECAT_IOS_KEY',
150|   'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY',
151|   'EXPO_PUBLIC_ADMOB_BANNER_IOS',
152|   'EXPO_PUBLIC_ADMOB_BANNER_ANDROID',
153|   'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
154|   'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
155| ]) assert.equal(eas.build.qa.env[key], '');
156| assert.equal(eas.build.qa.env.QA_LOCAL_NOTIFICATIONS, '1');
157| // Example content and code redemption (src/config.ts PREVIEW_BUILD): kept in the QA app with its own flag (its
158| // EXPO_PUBLIC_PLANS_PREVIEW stays '0' for the offline Macros fixture); never in the store profile (audit of 7 Dec 2026).
159| assert.equal(eas.build.qa.env.EXPO_PUBLIC_PLANS_PREVIEW, '0');
160| assert.equal(eas.build.qa.env.EXPO_PUBLIC_PREVIEW_CONTENT, '1');
161| assert.equal(eas.build.production.env?.EXPO_PUBLIC_PREVIEW_CONTENT, undefined);
162| assert.notEqual(eas.build.production.env?.EXPO_PUBLIC_PLANS_PREVIEW, '1');
163| // The coach chat has its own switch (src/config.ts FEATURES.chat, decision of 8 Dec 2026, L1-05): on in the internal
164| // «preview» profile, never in the offline QA app; the store profile turns it on only with a new version that sells plans.
165| assert.equal(eas.build.preview.env?.EXPO_PUBLIC_CHAT_ENABLED, '1');
166| assert.notEqual(eas.build.qa.env.EXPO_PUBLIC_CHAT_ENABLED, '1');
167| assert.notEqual(eas.build.production.env?.EXPO_PUBLIC_CHAT_ENABLED, '1');
168| for (const [profile, build] of Object.entries(eas.build)) {
169|   if (profile !== 'qa') assert.equal(build.env?.EXPO_PUBLIC_PREVIEW_CONTENT, undefined);
170| }
171| for (const [profile, build] of Object.entries(eas.build)) {
172|   if (profile !== 'qa') assert.equal(build.env?.QA_LOCAL_NOTIFICATIONS, undefined);
173| }
174| 
175| console.log(JSON.stringify({
176|   qa: {
177|     name: qa.name,
178|     package: qa.android.package,
179|     scheme: qa.scheme,
180|     updates: qa.updates,
181|     blockedPermissions: qa.android.blockedPermissions,
182|     removedProviders: (qaApp.provider ?? []).filter((item) => item.$['tools:node'] === 'remove').map((item) => item.$['android:name']),
183|     admobAppId: qaMeta['com.google.android.gms.ads.APPLICATION_ID']['android:value'],
184|   },
185|   qaLocalNotifications: {
186|     plugins: qaLocalPlugins.filter((plugin) => plugin === 'expo-notifications' || plugin.startsWith('./plugins/')),
187|     blockedPermissions: qaLocal.android.blockedPermissions,
188|   },
189|   development: { name: development.name, package: development.android.package },
190|   production: { name: production.name, package: production.android.package },
191|   qaProfile: eas.build.qa,
192| }, null, 2));
```

### FILE: scripts/check-supplement-links.mjs (commit ca271897)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Audit point 34: checks every source link of the supplement catalog (src/data/supplements/batch-*.json) and writes a report
  4|  * to docs/reportes/enlaces-suplementos-<fecha>.md. It never edits the data: a person reads the report and, for each source
  5|  * they have checked, updates `checkedAt` (YYYY-MM-DD) by hand.
  6|  *
  7|  *   npm run check:supplement-links [-- --date=2026-12-07 --concurrency=6 --timeout=15000 --limit=50 --out=<file> --fail-on-broken]
  8|  *
  9|  * Every URL is requested once (HEAD, then GET when HEAD is refused or fails), with a concurrency ceiling and a timeout, and
 10|  * redirects are not followed so the report can name where each one goes. Result per URL:
 11|  *   ok          2xx.
 12|  *   redirected  3xx (the first Location is reported).
 13|  *   broken      404, 410, other 4xx and 5xx: the page is gone or the server fails.
 14|  *   unverified  timeout, network error, 401, 403, 408, 429: the check could not tell (a bot block is not a broken link).
 15|  * The functions are exported with an injectable fetch, clock and file system so tests run with no network.
 16|  */
 17| import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
 18| import { dirname, join } from 'node:path';
 19| import { fileURLToPath, pathToFileURL } from 'node:url';
 20| 
 21| export const DEFAULT_CONCURRENCY = 6;
 22| export const DEFAULT_TIMEOUT_MS = 15000;
 23| const UNVERIFIED_STATUS = new Set([401, 403, 408, 429]);
 24| const USER_AGENT = 'Mozilla/5.0 (compatible; ComeFelizLinkCheck/1.0)';
 25| 
 26| /** Every distinct source URL of the batches with the entries that cite it and the stored `checkedAt` dates. */
 27| export function collectSources(batches) {
 28|   const byUrl = new Map();
 29|   let sourceCount = 0;
 30|   let withDate = 0;
 31|   let oldest = null;
 32|   for (const entries of batches) {
 33|     for (const entry of entries) {
 34|       for (const src of entry.sources ?? []) {
 35|         sourceCount += 1;
 36|         if (typeof src.checkedAt === 'string') {
 37|           withDate += 1;
 38|           if (oldest === null || src.checkedAt < oldest) oldest = src.checkedAt;
 39|         }
 40|         const row = byUrl.get(src.url) ?? { url: src.url, ids: [] };
 41|         if (!row.ids.includes(entry.id)) row.ids.push(entry.id);
 42|         byUrl.set(src.url, row);
 43|       }
 44|       // The citations of the per-field blocks (points 29, 31, 32) are links too; they are checked but not counted as sources.
 45|       const refs = [...(entry.evidenceByUse ?? []).map((u) => u.source), entry.upperLimit?.source, ...(entry.pregnancy?.sources ?? [])];
 46|       for (const ref of refs) {
 47|         if (!ref || typeof ref.url !== 'string') continue;
 48|         const row = byUrl.get(ref.url) ?? { url: ref.url, ids: [] };
 49|         if (!row.ids.includes(entry.id)) row.ids.push(entry.id);
 50|         byUrl.set(ref.url, row);
 51|       }
 52|     }
 53|   }
 54|   return { urls: [...byUrl.values()], sourceCount, withDate, oldest };
 55| }
 56| 
 57| /** The class of an HTTP status: see the header. `location` is the (already resolved) target of a redirect. */
 58| export function classifyStatus(status, location) {
 59|   if (status >= 200 && status < 300) return { kind: 'ok', status };
 60|   if (status >= 300 && status < 400) return { kind: 'redirected', status, target: location ?? null };
 61|   if (UNVERIFIED_STATUS.has(status)) return { kind: 'unverified', status, reason: `HTTP ${status}` };
 62|   return { kind: 'broken', status, reason: `HTTP ${status}` };
 63| }
 64| 
 65| async function request(fetchImpl, url, method, timeoutMs) {
 66|   const controller = new AbortController();
 67|   const timer = setTimeout(() => controller.abort(), timeoutMs);
 68|   try {
 69|     const res = await fetchImpl(url, { method, redirect: 'manual', signal: controller.signal, headers: { 'user-agent': USER_AGENT, accept: '*/*' } });
 70|     try {
 71|       // The body is never read: drop it so the connection is released.
 72|       await res.body?.cancel?.();
 73|     } catch {
 74|       /* nothing to release */
 75|     }
 76|     const location = res.headers?.get?.('location');
 77|     let target = null;
 78|     if (location) {
 79|       try {
 80|         target = new URL(location, url).href;
 81|       } catch {
 82|         target = location;
 83|       }
 84|     }
 85|     return { ok: true, status: res.status, target };
 86|   } catch (error) {
 87|     return { ok: false, timeout: controller.signal.aborted, message: error instanceof Error ? error.message : String(error) };
 88|   } finally {
 89|     clearTimeout(timer);
 90|   }
 91| }
 92| 
 93| /** Checks one URL: HEAD first, GET when HEAD is refused (status >= 400) or fails. Never throws. */
 94| export async function checkUrl(url, { fetch: fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
 95|   let res = await request(fetchImpl, url, 'HEAD', timeoutMs);
 96|   if (!res.ok || res.status >= 400) {
 97|     const second = await request(fetchImpl, url, 'GET', timeoutMs);
 98|     // Keep the GET answer; if both failed, keep the more informative failure (the GET one).
 99|     res = second;
100|   }
101|   if (!res.ok) return { url, kind: 'unverified', reason: res.timeout ? `sin respuesta en ${Math.round(timeoutMs / 1000)} s` : `error de red: ${res.message}` };
102|   return { url, ...classifyStatus(res.status, res.target) };
103| }
104| 
105| /** Runs `worker` over `items` with at most `limit` in flight at once; keeps the order of the results. */
106| export async function mapWithLimit(items, limit, worker) {
107|   const out = new Array(items.length);
108|   let next = 0;
109|   const lane = async () => {
110|     while (next < items.length) {
111|       const i = next++;
112|       out[i] = await worker(items[i], i);
113|     }
114|   };
115|   await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, lane));
116|   return out;
117| }
118| 
119| /** Checks all the URLs (see `collectSources`) and returns one result per URL with the entry ids that cite it. */
120| export async function checkAll(urls, { fetch: fetchImpl, concurrency = DEFAULT_CONCURRENCY, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
121|   return mapWithLimit(urls, concurrency, async (row) => ({ ...(await checkUrl(row.url, { fetch: fetchImpl, timeoutMs })), ids: row.ids }));
122| }
123| 
124| const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
125| const ids = (row) => row.ids.map((id) => `\`${id}\``).join(', ');
126| 
127| /** The report, in Spanish, as Markdown. `date` is YYYY-MM-DD. */
128| export function renderReport(results, { date, sourceCount = 0, withDate = 0, oldest = null } = {}) {
129|   const by = (kind) => results.filter((r) => r.kind === kind);
130|   const [ok, redirected, broken, unverified] = ['ok', 'redirected', 'broken', 'unverified'].map(by);
131|   const lines = [
132|     `# Enlaces de las fuentes de suplementos · ${date}`,
133|     '',
134|     'Informe generado por `npm run check:supplement-links`. **No modifica los datos**: se revisa a mano y, por cada fuente comprobada, se actualiza `checkedAt` (AAAA-MM-DD) en `src/data/supplements/batch-*.json`.',
135|     '',
136|     '## Resumen',
137|     '',
138|     `- Enlaces distintos comprobados: ${results.length} (fuentes en el catálogo: ${sourceCount})`,
139|     `- Bien (2xx): ${ok.length}`,
140|     `- Redirigidos (3xx): ${redirected.length}`,
141|     `- Rotos (404, 410, otros 4xx, 5xx): ${broken.length}`,
142|     `- Sin poder verificar (tiempo agotado, error de red, 401, 403, 408, 429): ${unverified.length}`,
143|     `- Fuentes con \`checkedAt\`: ${withDate} de ${sourceCount}${oldest ? ` (la más antigua: ${oldest})` : ''}`,
144|     '',
145|   ];
146|   const table = (title, rows, header, line, empty) => {
147|     lines.push(`## ${title}`, '');
148|     if (rows.length === 0) lines.push(empty, '');
149|     else lines.push(header, header.replace(/[^|]/g, '-'), ...rows.map(line), '');
150|   };
151|   table('Rotos', broken, '| Enlace | Motivo | Fichas |', (r) => `| ${cell(r.url)} | ${cell(r.reason)} | ${ids(r)} |`, 'Ninguno.');
152|   table('Redirigidos', redirected, '| Enlace | Código | Destino | Fichas |', (r) => `| ${cell(r.url)} | ${r.status} | ${cell(r.target ?? '(sin destino)')} | ${ids(r)} |`, 'Ninguno.');
153|   table('Sin poder verificar', unverified, '| Enlace | Motivo | Fichas |', (r) => `| ${cell(r.url)} | ${cell(r.reason)} | ${ids(r)} |`, 'Ninguno.');
154|   lines.push('Un 403 o 429 suele ser el sitio bloqueando a un programa, no un enlace roto: ábrelo en un navegador antes de cambiar nada.', '');
155|   return lines.join('\n');
156| }
157| 
158| /** Reads every batch of the catalog under `root`. */
159| export function readBatches(root) {
160|   const dir = join(root, 'src/data/supplements');
161|   return readdirSync(dir)
162|     .filter((f) => /^batch-\d+\.json$/.test(f))
163|     .sort()
164|     .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
165| }
166| 
167| export function reportPath(root, date) {
168|   return join(root, 'docs/reportes', `enlaces-suplementos-${date}.md`);
169| }
170| 
171| export function parseArgs(argv) {
172|   const opts = { concurrency: DEFAULT_CONCURRENCY, timeoutMs: DEFAULT_TIMEOUT_MS, limit: Infinity, failOnBroken: false };
173|   for (const arg of argv) {
174|     const [k, v] = arg.split('=');
175|     if (k === '--date') opts.date = v;
176|     else if (k === '--concurrency') opts.concurrency = Math.max(1, Number(v) || DEFAULT_CONCURRENCY);
177|     else if (k === '--timeout') opts.timeoutMs = Math.max(1000, Number(v) || DEFAULT_TIMEOUT_MS);
178|     else if (k === '--limit') opts.limit = Math.max(1, Number(v) || Infinity);
179|     else if (k === '--out') opts.out = v;
180|     else if (k === '--fail-on-broken') opts.failOnBroken = true;
181|   }
182|   return opts;
183| }
184| 
185| /** The whole run, with every outside thing injectable. Returns the results and the path written. */
186| export async function run({ root, argv = [], fetch: fetchImpl = globalThis.fetch, today = () => new Date().toISOString().slice(0, 10), log = console.log } = {}) {
187|   const opts = parseArgs(argv);
188|   const date = opts.date ?? today();
189|   if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Fecha no válida: ${date}`);
190|   const { urls, sourceCount, withDate, oldest } = collectSources(readBatches(root));
191|   const chosen = urls.slice(0, opts.limit);
192|   log(`Comprobando ${chosen.length} enlaces (concurrencia ${opts.concurrency}, tiempo máximo ${opts.timeoutMs} ms)...`);
193|   const results = await checkAll(chosen, { fetch: fetchImpl, concurrency: opts.concurrency, timeoutMs: opts.timeoutMs });
194|   const path = opts.out ?? reportPath(root, date);
195|   mkdirSync(dirname(path), { recursive: true });
196|   writeFileSync(path, renderReport(results, { date, sourceCount, withDate, oldest }));
197|   const count = (kind) => results.filter((r) => r.kind === kind).length;
198|   log(`Informe: ${path}\nbien ${count('ok')} · redirigidos ${count('redirected')} · rotos ${count('broken')} · sin verificar ${count('unverified')}`);
199|   return { results, path, failOnBroken: opts.failOnBroken };
200| }
201| 
202| if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
203|   const root = fileURLToPath(new URL('..', import.meta.url));
204|   run({ root, argv: process.argv.slice(2) })
205|     .then(({ results, failOnBroken }) => {
206|       if (failOnBroken && results.some((r) => r.kind === 'broken')) process.exit(1);
207|     })
208|     .catch((error) => {
209|       console.error(error instanceof Error ? error.message : error);
210|       process.exit(2);
211|     });
212| }
```

### FILE: scripts/check-supplement-photo-rights.mjs (commit 8eb1f34c)
```js
 1| #!/usr/bin/env node
 2| import { fileURLToPath } from 'node:url';
 3| import { categoryPhotoReferences, supplementPhotoRightsBlock } from './supplement-photo-rights.mjs';
 4| 
 5| if (process.argv.includes('--eas-production-only') && process.env.EAS_BUILD_PROFILE !== 'production') {
 6|   console.log(`Skipping production photo-rights gate for EAS profile ${process.env.EAS_BUILD_PROFILE ?? '(unset)'}.`);
 7|   process.exit(0);
 8| }
 9| 
10| const root = fileURLToPath(new URL('..', import.meta.url));
11| const reason = supplementPhotoRightsBlock(root);
12| if (reason) {
13|   console.error(`BLOCKED: ${reason} Obtain written permission covering the exact image files or replace them with cleared assets before a store build.`);
14|   process.exit(3);
15| }
16| console.log(categoryPhotoReferences(root).length === 0
17|   ? 'OK: no category package photo is referenced by the app, so none is shipped (the catalog shows the category icons).'
18|   : 'OK: supplement photo reuse rights cover all shipped category image files.');
```

### FILE: scripts/exercise-names.js (commit 9770723f)
```js
  1| /*
  2|  * The names the app shows for the library's exercises (owner's request, 4 October 2026: Claude takes
  3|  * care of the names). RepDB's Spanish names come in English-style capitals («Prensa de Piernas»), some
  4|  * stay in English («Push-Up») and some carry brand names (TRX, SkiErg). Here they become Spanish
  5|  * sentence case, with the names Spanish-speaking gyms use; loanwords gyms use as they are (curl,
  6|  * press, crunch, hip thrust, face pull) stay. Used by scripts/import-exercises.js.
  7|  */
  8| 
  9| /** Words that keep their capital inside a name: people, the Smith machine, Pilates, letters and numerals. */
 10| const KEEP = new Set(['Smith', 'Z', 'V', 'T', 'Y', 'I', 'II', 'III', 'Arnold', 'Pallof', 'Zottman', 'Pendlay', 'Spoto', 'Svend', 'Scott', 'Jefferson', 'Pilates']);
 11| 
 12| /** Whole names, by exercise id: English left in Spanish, brand names, or a clearer gym name. */
 13| const ES = {
 14|   // Push-ups are «flexiones».
 15|   'push-up': 'Flexiones',
 16|   'knee-push-ups': 'Flexiones con rodillas apoyadas',
 17|   'archer-push-ups': 'Flexiones arquero',
 18|   'incline-push-ups': 'Flexiones inclinadas',
 19|   'pseudo-planche-push-ups': 'Flexiones en pseudoplancha',
 20|   'stability-ball-push-up': 'Flexiones con pelota de estabilidad',
 21|   'wall-push-ups': 'Flexiones en la pared',
 22|   // Core.
 23|   crunches: 'Crunch abdominal',
 24|   'reverse-crunches': 'Crunch inverso',
 25|   cocoons: 'Abdominal recogido (cocoon)',
 26|   'dead-bug': 'Bicho muerto (dead bug)',
 27|   'dead-bug-hold': 'Bicho muerto isométrico',
 28|   'mountain-climbers': 'Escaladores (mountain climbers)',
 29|   'flutter-kicks': 'Patadas alternas (flutter kicks)',
 30|   'v-ups': 'Abdominales en V (V-ups)',
 31|   'toes-to-bar': 'Pies a la barra (toes to bar)',
 32|   'dragon-flag': 'Bandera del dragón (dragon flag)',
 33|   'human-flag': 'Bandera humana',
 34|   // Legs.
 35|   'step-ups': 'Subidas al banco (step-up)',
 36|   'hack-squat': 'Sentadilla hack',
 37|   'hack-squat-calf-raise': 'Elevación de talones en máquina hack',
 38|   'rack-pull': 'Peso muerto desde el rack (rack pull)',
 39|   'reverse-nordic-curl': 'Curl nórdico inverso',
 40|   thruster: 'Thruster (sentadilla con press)',
 41|   // Chest and arms.
 42|   'pec-deck': 'Contractora de pecho (pec deck)',
 43|   'skull-crusher': 'Press francés',
 44|   'db-skull-crusher': 'Press francés con mancuernas',
 45|   'kettlebell-skull-crusher': 'Press francés con pesa rusa',
 46|   'drag-curl': 'Curl arrastrado (drag curl)',
 47|   // Olympic lifts: their Spanish names.
 48|   clean: 'Cargada',
 49|   'clean-and-jerk': 'Dos tiempos (cargada y envión)',
 50|   'hang-power-clean': 'Cargada de potencia desde colgado',
 51|   'muscle-snatch': 'Arrancada de fuerza (muscle snatch)',
 52|   'dumbbell-snatch': 'Arrancada con mancuerna',
 53|   'push-jerk': 'Envión de empuje',
 54|   'split-jerk': 'Envión en tijera',
 55|   'double-kettlebell-clean': 'Cargada con dos pesas rusas',
 56|   'double-kettlebell-clean-and-press': 'Cargada y press con dos pesas rusas',
 57|   'double-kettlebell-dead-clean': 'Cargada desde el suelo con dos pesas rusas',
 58|   'double-kettlebell-dead-split-snatch': 'Arrancada en tijera desde el suelo con dos pesas rusas',
 59|   'double-kettlebell-jerk': 'Envión con dos pesas rusas',
 60|   'double-kettlebell-push-press': 'Push press con dos pesas rusas',
 61|   'double-kettlebell-split-jerk': 'Envión en tijera con dos pesas rusas',
 62|   'double-kettlebell-swing-snatch': 'Swing y arrancada con dos pesas rusas',
 63|   // No brand names: suspension straps and the ski machine.
 64|   'ski-erg': 'Máquina de esquí',
 65|   'trx-bicep-curl': 'Curl de bíceps en suspensión',
 66|   'trx-chest-press': 'Press de pecho en suspensión',
 67|   'trx-face-pull': 'Face pull en suspensión',
 68|   'trx-hamstring-curl': 'Curl de isquiotibiales en suspensión',
 69|   'trx-lunge': 'Zancada en suspensión',
 70|   'trx-pistol-squat': 'Sentadilla pistola en suspensión',
 71|   'trx-plank': 'Plancha en suspensión',
 72|   'trx-row': 'Remo en suspensión',
 73|   'trx-side-plank': 'Plancha lateral en suspensión',
 74|   'trx-squat': 'Sentadilla en suspensión',
 75|   'trx-tricep-extension': 'Extensión de tríceps en suspensión',
 76|   'trx-y-fly': 'Aperturas en Y en suspensión',
 77| };
 78| 
 79| /** English names keep RepDB's style; only the brand names go. */
 80| const EN = {
 81|   'ski-erg': 'Ski Machine',
 82| };
 83| 
 84| /** «Prensa de Piernas con Kettlebell» → «Prensa de piernas con pesa rusa». */
 85| function spanishName(id, name) {
 86|   if (ES[id]) return ES[id];
 87|   const text = name
 88|     .replace(/\bdoble kettlebell\b/gi, 'dos pesas rusas')
 89|     .replace(/\bkettlebells\b/gi, 'pesas rusas')
 90|     .replace(/\bkettlebell\b/gi, 'pesa rusa')
 91|     .replace(/\bbarra EZ\b/gi, 'barra Z');
 92|   return text
 93|     .split(' ')
 94|     .map((word, i) => {
 95|       if (KEEP.has(word)) return word;
 96|       if (i === 0) return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
 97|       return word.toLowerCase();
 98|     })
 99|     .join(' ');
100| }
101| 
102| function englishName(id, name) {
103|   if (EN[id]) return EN[id];
104|   return name.replace(/^TRX /, 'Suspension ');
105| }
106| 
107| module.exports = { spanishName, englishName, ES_NAMES: ES };
```

### FILE: scripts/food-groups.js (commit 9770723f)
```js
  1| /*
  2|  * Food groups of the generic list (USDA categories), following the 2026 food pyramid of the Dietary
  3|  * Guidelines for Americans 2025–2030: protein foods and dairy, vegetables and fruits, and healthy
  4|  * fats first; grains and starchy foods smaller; highly processed foods, sweets and sugary drinks to
  5|  * limit. Used by scripts/build-generic-foods.js; the app reads the group from the database and
  6|  * decides the traffic light with src/lib/foodQuality.ts.
  7|  *
  8|  * Groups: protein, processed (cured and processed meats), dairy, veg, fruit, starch (grains,
  9|  * bread, roots and plantains), fat, treat (sweets, desserts and packaged snacks), drink, plantDrink
 10|  * (oat, almond, soy, rice and coconut drinks), mixed (mixed dishes, fast food, soups, sandwiches) and
 11|  * other (spices, condiments, baby food, formula…).
 12|  *
 13|  * Besides the group (what it is, nutritionally), each food gets its format and how it was made, kept
 14|  * apart (review of 3 October 2026): `liquid` (drunk: juices, milk, drinks), `preparation` (deepFried,
 15|  * fried or noAddedFat, from the record's own words), `addedSugar` (none, all or unknown: FDA's added
 16|  * sugars are not in the data) and `alcohol` (by its alcohol content when the record has it).
 17|  */
 18| 
 19| /** Same normalization as src/lib/search.ts (no accents, lower case). */
 20| const norm = (s) =>
 21|   String(s ?? '')
 22|     .normalize('NFD')
 23|     .replace(/[̀-ͯ]/g, '')
 24|     .toLowerCase();
 25| 
 26| /** First match wins: specific categories before general ones. */
 27| const CATEGORY_RULES = [
 28|   [/alimentos para bebes|formula infantil|jugo para bebes|agua para bebes|bebidas nutricionales|proteinas y polvos|barras nutricionales/, 'other'],
 29|   [/no incluido|especias|sustitutos de azucar|condimento|mostaza|aceitunas|dips, salsas|salsas de pasta|indios americanos/, 'other'],
 30|   [/platos mixtos|comida rapida|sopas|sandwich|hamburguesa|pizza|burrito|taco|mexicano|rollitos|macarrones con queso|ramen|salteados|comidas, platos fuertes|restaurante|empanizados|nuggets|nachos|arroz frito|empanadas/, 'mixed'],
 31|   [/salchicha|embutido|fiambre|tocineta|carnes curadas/, 'processed'],
 32|   [/leche saborizada|batidos de leche|helados|postres|pudin|gelatinas|mermeladas|azucares y miel|dulces|galletas dulces|brownies|pasteles|tartas|donas|reposteria|barras de cereal|snacks|pretzels|papitas|palomitas|chips|mayor en azucar/, 'treat'],
 33|   [/^frutas y jugos de frutas$/, 'fruit'],
 34|   [/bebida|cafe|^te$|refresco|jugo|agua|licores|cocteles|vino|cerveza|batidos y bebidas de granos/, 'drink'],
 35|   [/mantequilla y grasas animales|margarina/, 'fat'],
 36|   [/grasas y aceites|aderezos para ensalada|mayonesa|nueces|semillas|crema y sustitutos de crema|queso crema/, 'fat'],
 37|   [/productos lacteos y huevos/, 'dairy'],
 38|   [/huevo|tortillas de huevo/, 'protein'],
 39|   [/leche vegetal|yogur|queso|lacteo|leche/, 'dairy'],
 40|   [/\b(carnes?|res|cordero|ternera|caza|aves|pollo|pavo|pato|cerdo|pescados?|mariscos?|higado|visceras|legumbres?)\b|habichuelas, guisantes|soya y sustitutos/, 'protein'],
 41|   [/papa|almidon|maiz|vegetales fritos/, 'starch'],
 42|   [/vegetal|lechuga|brocoli|espinaca|repollo|zanahoria|tomate|cebolla|habichuelas verdes|ensalada de repollo/, 'veg'],
 43|   [/fruta|guineo|manzana|citrico|melon|mango|lechosa|pina|pera|uva|fresa|arandano|bayas|melocoton/, 'fruit'],
 44|   [/cereal|grano|pasta|fideos|arroz|pan|bagel|muffin|tortillas|avena|grits|galletas|panqueque|waffle|tostadas francesas|panaderia/, 'starch'],
 45| ];
 46| 
 47| /** Names that move a food to another group (roots and plantains are starch; avocado and coconut, fat…). */
 48| const NAME_RULES = [
 49|   [/\b(tocineta|tocino|bacon|jamon|salchicha|salchichas|chorizo|salami|longaniza|mortadela|pepperoni|fiambre|embutido|hot dog)\b/, ['protein', 'other'], 'processed'],
 50|   [/^(?!hojas)(.*\b(yuca|mandioca|platano|platanos|name|yautia|malanga|batata|papa|papas|camote|taro)\b)/, ['veg', 'fruit', 'other'], 'starch'],
 51|   [/^(jugo|nectar|bebida|batido|ponche|limonada)/, ['fruit'], 'drink'],
 52|   [/\bhuevos?\b|yema|clara de huevo/, ['dairy'], 'protein'],
 53|   [/\b(aguacate|aguacates|coco|aceituna|aceitunas)\b/, ['fruit'], 'fat'],
 54|   [/(saborizad|endulzad|con azucar|chocolate|helado|batido|dulce de leche)/, ['dairy'], 'treat'],
 55| ];
 56| 
 57| const SWEET_BAKERY = /\b(galletas? dulces?|pastel|pasteles|bizcocho|donas?|brownies?|tartas?|pie de|croissant|panecillos? dulces?|glaseado|bunuelo|churro)\b|chocolate|azucarad|merengue|caramelo|frosting|cubierta/;
 58| 
 59| /*
 60|  * Foods that the category and the first word misplace (review of 3 October 2026), decided first:
 61|  * coconut water is a drink, not a fat; plant drinks are their own group; nut and seed butters are
 62|  * fats wherever USDA files them; butter, margarine and lard are fats, not dairy.
 63|  */
 64| const COCONUT_WATER = /^((nueces|bebidas), )?agua de coco\b/;
 65| const PLANT_DRINK = /\bleche de (avena|almendras?|arroz|soya|soja|anacardo|maranon|canamo|guisantes|nueces)\b/;
 66| // Coconut milk is a drink only where USDA files it with drinks (31 kcal); the cooking one is a fat.
 67| const COCONUT_MILK = /\bleche de coco\b/;
 68| const DRINK_CATEGORY = /^(bebidas|leche vegetal)$/;
 69| const NOT_PLANT_DRINK = /yogur|para cocinar|extraido de la pulpa|helado|postre|cocido con|preparad[oa] con/;
 70| // Juices keep their nutritional group (fruit or vegetables) and are liquids, whatever data set or
 71| // category USDA files them under (lemon juice is a fruit juice in SR Legacy and a condiment in FNDDS).
 72| const JUICE = /^jugos? de\b/;
 73| const NOT_PLAIN_JUICE = /bebida|coctel|ponche|refresco|nectar|mezcla|polvo|con leche|batido|almeja|carne|pescado/;
 74| const VEG_JUICE = /^jugos? de (tomate|vegetales|zanahoria|remolacha|apio|pepino|repollo|chucrut|vegetal)/;
 75| // Drunk rather than eaten (not on the plate), by category or name; powders and cooking milks aside.
 76| const LIQUID_CATEGORY = /^(agua|batidos|bebidas|cafe$|cerveza$|jugo|otros jugos|otras bebidas|leche saborizada|leche,|leche vegetal$|licores|refrescos|te$|vino$)/;
 77| const NOT_LIQUID = /en polvo(?!.*reconstitu)|polvo(?!.*reconstitu)|evaporada|condensada|mezcla seca|concentrado congelado|granos de cafe|hojas de te|helad/;
 78| // Broth and stock (ready to serve, not cubes or powder): a liquid in a recipe, already in the cooked weight.
 79| const BROTH = /^(sopa, )?((sopa o |swanson, )?caldo|consome)\b/;
 80| const NOT_BROTH = /\bsec[oa]s?\b|\bdry\b|cubo|cubito|polvo|deshidratad|granulad|concentrad|pasta|sopa de|con (fideos|arroz|vegetales|verduras|pollo y|carne)/;
 81| const NUT_BUTTER = /^mantequillas? de (mani|almendras?|anacardo|sesamo|semillas|girasol|avellanas?|nueces|cacahuate|pistacho)\b/;
 82| const DAIRY_FAT = /^(mantequilla|margarina|manteca|ghee|sebo)\b(?! de)/;
 83| 
 84| /** How it was cooked, from the record's own words (es and en): never «frito» alone for deep-frying. */
 85| const NO_ADDED_FAT = /sin grasa (anadida|agregada)|sin aceite|without (added )?fat|no added fat|cooked without fat/;
 86| const DEEP_FRIED = /empanizad|rebozad|apanad|capead|tempura|papitas|papas fritas|chicharr|frituras?\b|bunuelos?\b|croquetas?\b|nuggets?\b|tostones|bacalaitos?|falafel|hush pupp|aros de cebolla|onion rings|breaded|battered|deep[- ]?fried|french[- ]fr(ied|ies)|fried, coated|coated, fried|(potato|tortilla|corn|plantain|banana) chips/;
 87| const FRIED = /\b(frit[oa]s?|sofrit[oa]s?|refrit[oa]s?|salteados?)\b|\b(fried|sauteed|stir[- ]fried|pan[- ]fried)\b|with added fat|made with (oil|butter|margarine)|cooked with (oil|fat|butter)/;
 88| 
 89| /** Added sugars (FDA): which foods are sweeteners, which have only their own sugar. */
 90| const SWEETENER = /^(azucar|azucares|miel|sirope|jarabes?|melaza|panela|raspadura)\b(?!.*(sustituto|edulcorante|sin azucar))/;
 91| const SWEETENER_EN = /^(sugars?|honey|syrups?|molasses)(,|$)(?!.*(substitute|sugar[- ]free|reduced[- ]sugar|sugar substitute))/;
 92| const REGULAR_SODA_EN = /^(beverages, )?(carbonated|soft drink|cola\b|soda\b|ginger ale|lemon-lime soda|root beer|tonic water)/;
 93| const NOT_REGULAR_SODA = /low calorie|diet|sugar[- ]free|zero|without sugar|unsweetened|club soda|seltzer|(?<!tonic )\bwater\b/;
 94| const SWEET_WORDS = /almibar|endulzad|azucarad|con azucar|azucar(es)? anadid|anadid[oa]s? de azucar|receta dulce|added sugar|sugar added|confitad|glasead|escarchad|en jarabe|saborizad|chocolate|\bdulces? de\b|\ben dulce\b|\bcon dulce\b|salsa dulce|caramel|miel\b|garapinad|frosted|sweetened|syrup|honey|candied|glazed|flavored/;
 95| // Flavoured dairy and cereals: some of their sugar is likely added (fruit yogurt, vanilla, «sabor a…»).
 96| const FLAVORED = /\bde frutas?\b|con frutas?\b|frutos rojos|\bsabor(es)?\b|vainilla|fresa|melocoton|arandano|parfait|postre|batido|sundae|fruit|vanilla|strawberry|blueberry/;
 97| const UNSWEETENED = /sin azucar|sin endulzar|no endulzad|unsweetened|no sugar added|without added sugar|en agua\b|water pack/;
 98| const WHOLE_STARCH = /\b(yuca|mandioca|platanos?|batatas?|camote|papas?|name|yautia|malanga|taro|arroz|avena|quinoa|quinua|maiz|elote|cebada|trigo|bulgur|mijo|amaranto|cuscus|pasta|fideos|espaguetis?|macarrones|casabe|polenta|semola)\b/;
 99| const MADE_STARCH = /\b(pan|panes|galletas?|cereal(es)?|bizcochos?|panecillos?|muffins?|bagels?|cookies?|panqueques?|waffles?|barras?|pastel(es)?|bollos?|rosquillas?|tostadas?|croissants?|pretzels?|mezcla|tortillas? de harina|granola|instantane[oa])\b/;
100| const PLAIN_DRINK = /^jugo de .*(crudo|natural|exprimido|100)|^agua\b(?!.*(tonica|saborizad|con gas y sabor|vitamin|energ))|^cafe\b.*(colado|preparado|negro)|^te\b.*(preparado|infusion)|brewed|juice, (raw|fresh)|100% juice/;
101| const SAUCE_OR_DRESSING = /aderezo|mayonesa|salsa|dressing|mayonnaise|sauce|ketchup|relish|encurtid|pickle/;
102| const CANNED_FRUIT = /enlatad|canned|en jugo|juice pack|en almibar|syrup|confitad|candied/;
103| 
104| /** Added sugar of a generic food (see src/lib/foodQuality.ts, AddedSugar). */
105| function addedSugarOf(group, name, nameEn) {
106|   if (SWEETENER.test(name) || SWEETENER_EN.test(nameEn)) return 'all';
107|   if (COCONUT_WATER.test(name)) return SWEET_WORDS.test(name) && !UNSWEETENED.test(name) ? 'unknown' : 'none';
108|   // A 100 % juice's sugar is its own (FDA); a juice that doesn't say so may be sweetened.
109|   if (JUICE.test(name) && (group === 'fruit' || group === 'veg')) {
110|     if (SWEET_WORDS.test(name) && !UNSWEETENED.test(name)) return 'unknown';
111|     return group === 'veg' || /\b100\b|crud[oa]|exprimid|natural|sin azucar|sin endulzar/.test(name) ? 'none' : 'unknown';
112|   }
113|   if (group === 'drink' && REGULAR_SODA_EN.test(nameEn) && !NOT_REGULAR_SODA.test(nameEn)) return 'all';
114|   const sweet = SWEET_WORDS.test(name) && !UNSWEETENED.test(name);
115|   switch (group) {
116|     case 'fruit':
117|       return sweet || (CANNED_FRUIT.test(name) && !UNSWEETENED.test(name)) ? 'unknown' : 'none';
118|     case 'veg':
119|       return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
120|     case 'dairy':
121|       return sweet || FLAVORED.test(name) || FLAVORED.test(nameEn) || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
122|     case 'protein':
123|       return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
124|     case 'fat':
125|       if (NUT_BUTTER.test(name)) return UNSWEETENED.test(name) ? 'none' : 'unknown';
126|       return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
127|     case 'starch':
128|       return WHOLE_STARCH.test(name) && !MADE_STARCH.test(name) && !sweet && !FLAVORED.test(name) ? 'none' : 'unknown';
129|     case 'drink':
130|       return PLAIN_DRINK.test(name) && !sweet ? 'none' : 'unknown';
131|     case 'plantDrink':
132|       return UNSWEETENED.test(name) || /unsweetened/.test(nameEn) ? 'none' : 'unknown';
133|     default:
134|       return 'unknown';
135|   }
136| }
137| 
138| /** { group, preparation, addedSugar, liquid, solidFat, sweetened, alcohol } for one generic food. */
139| function groupOf(food) {
140|   const cat = norm(food.category_es);
141|   const name = norm(food.name_es);
142|   const nameEn = norm(food.name_en);
143|   let group = 'other';
144|   if (COCONUT_WATER.test(name)) group = 'drink';
145|   else if (PLANT_DRINK.test(name) && !NOT_PLANT_DRINK.test(name)) group = 'plantDrink';
146|   else if (COCONUT_MILK.test(name) && DRINK_CATEGORY.test(cat) && !NOT_PLANT_DRINK.test(name)) group = 'plantDrink';
147|   else if (COCONUT_MILK.test(name) && /para cocinar|extraido de la pulpa/.test(name)) group = 'fat';
148|   else if (JUICE.test(name) && !NOT_PLAIN_JUICE.test(name)) group = VEG_JUICE.test(name) ? 'veg' : 'fruit';
149|   else if (NUT_BUTTER.test(name)) group = 'fat';
150|   else if (DAIRY_FAT.test(name)) group = 'fat';
151|   else {
152|     for (const [re, g] of CATEGORY_RULES) {
153|       if (re.test(cat)) {
154|         group = g;
155|         break;
156|       }
157|     }
158|     for (const [re, from, to] of NAME_RULES) {
159|       if (from.includes(group) && re.test(name)) {
160|         group = to;
161|         break;
162|       }
163|     }
164|     // Sweet bakery in the general bakery categories is a treat, not bread.
165|     if (group === 'starch' && SWEET_BAKERY.test(name)) group = 'treat';
166|   }
167|   const words = `${name} ${nameEn}`;
168|   const cookingFat = group === 'fat' && /^(aceite|grasa|manteca|margarina|shortening|oil|lard)\b/.test(name);
169|   const preparation = cookingFat
170|     ? null
171|     : NO_ADDED_FAT.test(words)
172|     ? 'noAddedFat'
173|     : DEEP_FRIED.test(words)
174|       ? 'deepFried'
175|       : FRIED.test(words) || /vegetales fritos|papas fritas/.test(cat)
176|         ? 'fried'
177|         : null;
178|   const solidFat = group === 'fat' && DAIRY_FAT.test(name);
179|   const sweetened = /almibar|endulzad|azucarad|con azucar|confitad|glasead|escarchad|en jarabe|syrup|frosted|sugar[- ]coated/.test(`${name} ${nameEn}`);
180|   const liquid =
181|     group === 'drink' ||
182|     group === 'plantDrink' ||
183|     (JUICE.test(name) && (group === 'fruit' || group === 'veg')) ||
184|     (group === 'dairy' && /^(leche|bebida lactea|yogur bebible|kefir|suero de leche)\b/.test(name) && (/reconstitu/.test(name) || !/en polvo|condensada|evaporada|dulce|seca|polvo|helad/.test(name))) ||
185|     (BROTH.test(name) && !NOT_BROTH.test(name)) ||
186|     (group !== 'fat' && LIQUID_CATEGORY.test(cat) && !NOT_LIQUID.test(name));
187|   // Alcohol by content where the record has it (half a gram per 100 g or more), else by name.
188|   const alcoholGrams = Number(food.alcohol_g);
189|   const byContent = food.alcohol_g !== undefined && food.alcohol_g !== '' && Number.isFinite(alcoholGrams);
190|   const alcoholName = /licores|cocteles|vino|cerveza/.test(cat) || /\b(alcoholica|ron|cerveza|vino|whisky|vodka|tequila|ginebra|licor|brandy|sangria|margarita|daiquiri)\b/.test(name);
191|   const alcohol = liquid && (byContent ? alcoholGrams >= 0.5 : alcoholName && !/sin alcohol|no alcoholic|non-?alcoholic/.test(words));
192|   return { group, preparation, addedSugar: addedSugarOf(group, name, nameEn), liquid, solidFat, sweetened, alcohol };
193| }
194| 
195| module.exports = { groupOf, norm };
```

### FILE: scripts/import-exercises.js (commit 9770723f)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Brings the exercise library into the app from the RepDB free tier (https://repdb.co,
  4|  * https://github.com/RepDB/exercise-dataset): 609 exercises with Spanish and English names, steps and
  5|  * tips, flat-style drawings (start and end of the movement, or one drawing) and muscle maps.
  6|  *
  7|  *   node scripts/import-exercises.js <folder of the RepDB exercise-dataset clone>
  8|  *
  9|  * Writes src/data/exercises.json, src/data/exerciseImages.ts, assets/exercises/ and a copy of the
 10|  * licence in docs/licencias/repdb/. German texts and RepDB's tags are left out.
 11|  *
 12|  * Licence (free tier v1.0, read in full in docs/licencias/repdb/LICENSE-DATA.md), in short:
 13|  * - free inside the app, also when the app is sold, with the visible credit
 14|  *   «Exercise data by RepDB (repdb.co)» (the app shows it in the library, on each exercise and in
 15|  *   Settings);
 16|  * - never republished as a dataset, repository or API (this repository must stay private);
 17|  * - the drawings may be resized, cropped or recoloured, but NEVER given to an AI image tool
 18|  *   (ChatGPT, Higgsfield, …) to restyle them or as a reference: that breaks the licence;
 19|  * - the animations in premium-samples/ are for evaluation only and are not copied.
 20|  */
 21| /* global __dirname */
 22| const fs = require('node:fs');
 23| const path = require('node:path');
 24| 
 25| const { englishName, spanishName } = require('./exercise-names');
 26| 
 27| const ROOT = path.join(__dirname, '..');
 28| const OUT_JSON = path.join(ROOT, 'src/data/exercises.json');
 29| const OUT_TS = path.join(ROOT, 'src/data/exerciseImages.ts');
 30| const OUT_IMG = path.join(ROOT, 'assets/exercises');
 31| const OUT_MUSCLES = path.join(OUT_IMG, 'muscles');
 32| const OUT_LICENCE = path.join(ROOT, 'docs/licencias/repdb');
 33| 
 34| const source = process.argv[2];
 35| if (!source || !fs.existsSync(path.join(source, 'exercises.json'))) {
 36|   console.error('Usage: node scripts/import-exercises.js <folder of the RepDB exercise-dataset clone>');
 37|   process.exit(1);
 38| }
 39| 
 40| const data = JSON.parse(fs.readFileSync(path.join(source, 'exercises.json'), 'utf8'));
 41| const list = data.exercises;
 42| if (!Array.isArray(list) || list.length !== data.count) throw new Error(`expected ${data.count} exercises, found ${list?.length}`);
 43| 
 44| const text = (value, field) => {
 45|   if (typeof value !== 'string' || value.trim() === '') throw new Error(`missing ${field}`);
 46|   return value.trim();
 47| };
 48| const lines = (value, field) => {
 49|   if (!Array.isArray(value) || value.length === 0) throw new Error(`missing ${field}`);
 50|   return value.map((line, i) => text(line, `${field}[${i}]`));
 51| };
 52| 
 53| fs.rmSync(OUT_IMG, { recursive: true, force: true });
 54| fs.mkdirSync(OUT_MUSCLES, { recursive: true });
 55| 
 56| const exercises = [];
 57| const frames = [];
 58| for (const e of list) {
 59|   if (!/^[a-z0-9-]+$/.test(e.id)) throw new Error(`odd id ${e.id}`);
 60|   const flat = e.images?.flat ?? {};
 61|   const files = flat.start && flat.peak ? [flat.start, flat.peak] : flat.main ? [flat.main] : null;
 62|   if (!files) throw new Error(`${e.id}: no drawing`);
 63|   const names = files.map((file) => {
 64|     const name = path.basename(file);
 65|     fs.copyFileSync(path.join(source, file), path.join(OUT_IMG, name));
 66|     return name;
 67|   });
 68|   frames.push([e.id, names]);
 69|   exercises.push({
 70|     id: e.id,
 71|     name: { es: spanishName(e.id, text(e.name_es, `${e.id}.name_es`)), en: englishName(e.id, text(e.name_en, `${e.id}.name_en`)) },
 72|     about: { es: text(e.description_es, `${e.id}.description_es`), en: text(e.description_en, `${e.id}.description_en`) },
 73|     steps: { es: lines(e.instructions_es, `${e.id}.instructions_es`), en: lines(e.instructions_en, `${e.id}.instructions_en`) },
 74|     tips: { es: e.tips_es?.length ? lines(e.tips_es, `${e.id}.tips_es`) : [], en: e.tips_en?.length ? lines(e.tips_en, `${e.id}.tips_en`) : [] },
 75|     category: text(e.category, `${e.id}.category`),
 76|     part: text(e.body_part, `${e.id}.body_part`),
 77|     equipment: e.equipment ?? 'none',
 78|     level: text(e.difficulty, `${e.id}.difficulty`),
 79|     primary: e.primary_muscles ?? [],
 80|     secondary: e.secondary_muscles ?? [],
 81|     unilateral: Boolean(e.is_unilateral),
 82|   });
 83| }
 84| 
 85| const muscles = fs
 86|   .readdirSync(path.join(source, 'images/muscles'))
 87|   .filter((f) => f.endsWith('.webp'))
 88|   .sort();
 89| for (const file of muscles) fs.copyFileSync(path.join(source, 'images/muscles', file), path.join(OUT_MUSCLES, file));
 90| 
 91| fs.writeFileSync(OUT_JSON, `${JSON.stringify({ source: 'RepDB free tier (repdb.co)', count: exercises.length, exercises })}\n`);
 92| 
 93| const ts = [
 94|   '// Generated by scripts/import-exercises.js from the RepDB free tier: do not edit by hand.',
 95|   "import type { ImageSourcePropType } from 'react-native';",
 96|   '',
 97|   '/** Each exercise\'s drawings, RepDB flat style, 512 px WebP: start and end of the movement, or a single one. */',
 98|   'export const EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]> = {',
 99|   ...frames.map(([id, names]) => `  '${id}': [${names.map((n) => `require('../../assets/exercises/${n}')`).join(', ')}],`),
100|   '};',
101|   '',
102|   '/** Muscle maps (transparent background), by muscle id with underscores. */',
103|   'export const MUSCLE_IMAGES: Record<string, ImageSourcePropType> = {',
104|   ...muscles.map((f) => `  ${f.replace('.webp', '').replace(/-/g, '_')}: require('../../assets/exercises/muscles/${f}'),`),
105|   '};',
106|   '',
107| ];
108| fs.writeFileSync(OUT_TS, ts.join('\n'));
109| 
110| fs.mkdirSync(OUT_LICENCE, { recursive: true });
111| for (const file of ['LICENSE-DATA.md', 'ATTRIBUTION.md']) fs.copyFileSync(path.join(source, file), path.join(OUT_LICENCE, file));
112| 
113| console.log(`${exercises.length} exercises, ${frames.reduce((n, [, f]) => n + f.length, 0)} drawings, ${muscles.length} muscle maps`);
```

### FILE: scripts/measure-size.mjs (commit 58dce997)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Size (and, optionally, cold start) of a candidate build (L2-18, docs/MEDIR_TAMANO.md). Node only, no dependencies, so it
  4|  * runs on the Windows PC as it is: it reads the APK/AAB as a zip (central directory), adds up the bytes by kind, and writes
  5|  * one JSON line per run to a results file, so successive candidates can be compared.
  6|  *
  7|  *   node scripts/measure-size.mjs --label candidata-18 --file build.aab [--file build.apk]
  8|  *   node scripts/measure-size.mjs --label candidata-18 --dir dist-export          (an `npx expo export` folder)
  9|  *   node scripts/measure-size.mjs --label candidata-18 --file build.aab \
 10|  *        --bundletool C:\herramientas\bundletool-all.jar [--device-spec zte.json]     (Google Play's real download size)
 11|  *   node scripts/measure-size.mjs --label candidata-18 --cold-start com.marcosfeliz.comefeliz.qa [--runs 5]
 12|  *
 13|  * Options: --out <file> (default docs/reportes/tamanos.jsonl), --json (print the JSON line only), --top <n> (largest
 14|  * files listed, default 15). It never changes the build. bundletool and adb are only called when asked for, and only with
 15|  * fixed arguments (no shell).
 16|  */
 17| import { Buffer } from 'node:buffer';
 18| import { spawnSync } from 'node:child_process';
 19| import { appendFileSync, closeSync, existsSync, fstatSync, mkdirSync, openSync, readdirSync, readSync, rmSync, statSync } from 'node:fs';
 20| import { tmpdir } from 'node:os';
 21| import { dirname, extname, join, relative, resolve } from 'node:path';
 22| import { fileURLToPath } from 'node:url';
 23| 
 24| const root = fileURLToPath(new URL('..', import.meta.url));
 25| 
 26| /* ---------- arguments ---------- */
 27| 
 28| export function parseArgs(argv) {
 29|   const out = { files: [], dirs: [], runs: 5, top: 15, json: false };
 30|   for (let i = 0; i < argv.length; i++) {
 31|     const a = argv[i];
 32|     const next = () => {
 33|       const v = argv[++i];
 34|       if (v === undefined || v.startsWith('--')) throw new Error(`Falta el valor de ${a}`);
 35|       return v;
 36|     };
 37|     if (a === '--label') out.label = next();
 38|     else if (a === '--file') out.files.push(next());
 39|     else if (a === '--dir') out.dirs.push(next());
 40|     else if (a === '--out') out.out = next();
 41|     else if (a === '--bundletool') out.bundletool = next();
 42|     else if (a === '--device-spec') out.deviceSpec = next();
 43|     else if (a === '--cold-start') out.coldStart = next();
 44|     else if (a === '--activity') out.activity = next();
 45|     else if (a === '--runs') out.runs = Math.max(1, Math.min(20, Number(next()) || 5));
 46|     else if (a === '--top') out.top = Math.max(0, Math.min(100, Number(next()) || 0));
 47|     else if (a === '--json') out.json = true;
 48|     else throw new Error(`Opción desconocida: ${a}`);
 49|   }
 50|   if (!out.label) throw new Error('Falta --label (por ejemplo --label candidata-18)');
 51|   if (!out.files.length && !out.dirs.length && !out.coldStart) throw new Error('Nada que medir: usa --file, --dir o --cold-start');
 52|   return out;
 53| }
 54| 
 55| /* ---------- kinds ---------- */
 56| 
 57| /**
 58|  * The kind of a file inside an APK/AAB or an export folder. The order matters: the JS bundle and native libraries are
 59|  * recognised by path before the generic extension groups.
 60|  */
 61| export function kindOf(path) {
 62|   const p = path.replace(/\\/g, '/').toLowerCase();
 63|   if (/(^|\/)index\.android\.bundle$/.test(p) || /\.(hbc|jsbundle)$/.test(p) || (/(^|\/)_expo\/static\/js\//.test(p) && p.endsWith('.js'))) return 'js';
 64|   if (p.endsWith('.so')) {
 65|     const abi = /(?:^|\/)lib\/([^/]+)\//.exec(p)?.[1];
 66|     return abi ? `native:${abi}` : 'native';
 67|   }
 68|   if (p.endsWith('.dex')) return 'dex';
 69|   if (p.endsWith('resources.arsc') || p.endsWith('resources.pb')) return 'resources-table';
 70|   const ext = extname(p);
 71|   if (['.mp4', '.mov', '.webm', '.m4v'].includes(ext)) return 'video';
 72|   if (['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif'].includes(ext)) return 'image';
 73|   if (['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) return 'font';
 74|   if (['.mp3', '.m4a', '.aac', '.wav', '.ogg'].includes(ext)) return 'audio';
 75|   if (['.db', '.sqlite', '.sqlite3'].includes(ext)) return 'database';
 76|   if (ext === '.json') return 'json';
 77|   if (ext === '.xml') return 'xml';
 78|   if (p.startsWith('meta-inf/') || p.includes('/meta-inf/')) return 'signature';
 79|   return 'other';
 80| }
 81| 
 82| /* ---------- zip (APK / AAB) ---------- */
 83| 
 84| const EOCD = 0x06054b50;
 85| const ZIP64_LOCATOR = 0x07064b50;
 86| const ZIP64_EOCD = 0x06064b50;
 87| const CENTRAL = 0x02014b50;
 88| 
 89| function readAt(fd, position, length) {
 90|   const buf = Buffer.alloc(length);
 91|   let done = 0;
 92|   while (done < length) {
 93|     const n = readSync(fd, buf, done, length - done, position + done);
 94|     if (n === 0) break;
 95|     done += n;
 96|   }
 97|   return buf.subarray(0, done);
 98| }
 99| 
100| /** The entries of a zip file (name, compressed and uncompressed bytes), from its central directory. */
101| export function zipEntries(file) {
102|   const fd = openSync(file, 'r');
103|   try {
104|     const size = fstatSync(fd).size;
105|     const tailLen = Math.min(size, 0xffff + 22);
106|     const tail = readAt(fd, size - tailLen, tailLen);
107|     let eocd = -1;
108|     for (let i = tail.length - 22; i >= 0; i--) {
109|       if (tail.readUInt32LE(i) === EOCD) {
110|         eocd = i;
111|         break;
112|       }
113|     }
114|     if (eocd < 0) throw new Error(`${file} no es un zip (APK/AAB) válido`);
115|     let count = tail.readUInt16LE(eocd + 10);
116|     let cdSize = tail.readUInt32LE(eocd + 12);
117|     let cdOffset = tail.readUInt32LE(eocd + 16);
118|     const locAt = eocd - 20;
119|     if ((count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) && locAt >= 0 && tail.readUInt32LE(locAt) === ZIP64_LOCATOR) {
120|       const z64At = Number(tail.readBigUInt64LE(locAt + 8));
121|       const z64 = readAt(fd, z64At, 56);
122|       if (z64.readUInt32LE(0) !== ZIP64_EOCD) throw new Error(`${file}: ZIP64 dañado`);
123|       count = Number(z64.readBigUInt64LE(32));
124|       cdSize = Number(z64.readBigUInt64LE(40));
125|       cdOffset = Number(z64.readBigUInt64LE(48));
126|     }
127|     const cd = readAt(fd, cdOffset, cdSize);
128|     const entries = [];
129|     let at = 0;
130|     for (let n = 0; n < count && at + 46 <= cd.length; n++) {
131|       if (cd.readUInt32LE(at) !== CENTRAL) throw new Error(`${file}: directorio central dañado`);
132|       let compressed = cd.readUInt32LE(at + 20);
133|       let uncompressed = cd.readUInt32LE(at + 24);
134|       const nameLen = cd.readUInt16LE(at + 28);
135|       const extraLen = cd.readUInt16LE(at + 30);
136|       const commentLen = cd.readUInt16LE(at + 32);
137|       const name = cd.toString('utf8', at + 46, at + 46 + nameLen);
138|       // ZIP64 extra field: the 64-bit sizes, in this order, for the fields that are 0xffffffff.
139|       let x = at + 46 + nameLen;
140|       const xEnd = x + extraLen;
141|       while (x + 4 <= xEnd) {
142|         const id = cd.readUInt16LE(x);
143|         const len = cd.readUInt16LE(x + 2);
144|         if (id === 0x0001) {
145|           let p = x + 4;
146|           if (uncompressed === 0xffffffff) {
147|             uncompressed = Number(cd.readBigUInt64LE(p));
148|             p += 8;
149|           }
150|           if (compressed === 0xffffffff) compressed = Number(cd.readBigUInt64LE(p));
151|         }
152|         x += 4 + len;
153|       }
154|       if (!name.endsWith('/')) entries.push({ name, compressed, uncompressed });
155|       at += 46 + nameLen + extraLen + commentLen;
156|     }
157|     return { size, entries };
158|   } finally {
159|     closeSync(fd);
160|   }
161| }
162| 
163| /* ---------- folders (expo export) ---------- */
164| 
165| export function folderEntries(dir) {
166|   const out = [];
167|   const walk = (d) => {
168|     for (const name of readdirSync(d, { withFileTypes: true })) {
169|       const full = join(d, name.name);
170|       if (name.isDirectory()) walk(full);
171|       else if (name.isFile()) {
172|         const bytes = statSync(full).size;
173|         out.push({ name: relative(dir, full).replace(/\\/g, '/'), compressed: bytes, uncompressed: bytes });
174|       }
175|     }
176|   };
177|   walk(dir);
178|   return out;
179| }
180| 
181| /* ---------- summary ---------- */
182| 
183| /** Bytes by kind (compressed = what it weighs inside the package; uncompressed = on the phone once installed). */
184| export function summarize(entries, top = 15) {
185|   const byKind = {};
186|   let compressed = 0;
187|   let uncompressed = 0;
188|   for (const e of entries) {
189|     const k = kindOf(e.name);
190|     const row = (byKind[k] ??= { files: 0, compressed: 0, uncompressed: 0 });
191|     row.files++;
192|     row.compressed += e.compressed;
193|     row.uncompressed += e.uncompressed;
194|     compressed += e.compressed;
195|     uncompressed += e.uncompressed;
196|   }
197|   const largest = [...entries].sort((a, b) => b.compressed - a.compressed).slice(0, top).map((e) => ({ name: e.name, compressed: e.compressed, kind: kindOf(e.name) }));
198|   return { files: entries.length, compressed, uncompressed, byKind, largest };
199| }
200| 
201| export const mib = (n) => `${(n / 1048576).toFixed(2)} MiB`;
202| 
203| /* ---------- bundletool (Google Play's download size) ---------- */
204| 
205| /**
206|  * `bundletool get-size total`: the bytes Google Play would send to a phone (min and max over the device configurations, or
207|  * for the one in --device-spec). Needs Java and bundletool's jar; it builds the APK set in a temporary file first.
208|  */
209| function playDownloadSize(aab, jar, deviceSpec) {
210|   const tmp = join(tmpdir(), `come-feliz-${Date.now()}.apks`);
211|   mkdirSync(dirname(tmp), { recursive: true });
212|   const build = spawnSync('java', ['-jar', jar, 'build-apks', `--bundle=${aab}`, `--output=${tmp}`, '--overwrite', ...(deviceSpec ? [`--device-spec=${deviceSpec}`] : [])], { encoding: 'utf8' });
213|   if (build.status !== 0) return { error: `bundletool build-apks falló: ${(build.stderr || build.stdout || '').trim().slice(0, 400)}` };
214|   const size = spawnSync('java', ['-jar', jar, 'get-size', 'total', `--apks=${tmp}`, ...(deviceSpec ? [`--device-spec=${deviceSpec}`] : [])], { encoding: 'utf8' });
215|   rmSync(tmp, { force: true });
216|   if (size.status !== 0) return { error: `bundletool get-size falló: ${(size.stderr || '').trim().slice(0, 400)}` };
217|   // Output: "MIN,MAX\n123,456"
218|   const line = size.stdout.trim().split(/\r?\n/).pop() ?? '';
219|   const [min, max] = line.split(',').map(Number);
220|   return Number.isFinite(min) && Number.isFinite(max) ? { min, max, deviceSpec: deviceSpec ?? null } : { error: `respuesta inesperada de bundletool: ${line}` };
221| }
222| 
223| /* ---------- cold start (adb) ---------- */
224| 
225| /** `am start -W` after `am force-stop`, `runs` times: the TotalTime of each launch, in ms. */
226| function coldStart(pkg, activity, runs) {
227|   // --activity takes a whole component («pkg/.MainActivity», as adb prints it) or just the activity («.MainActivity»).
228|   const component = activity?.includes('/') ? activity : `${pkg}/${activity ?? '.MainActivity'}`;
229|   const times = [];
230|   for (let i = 0; i < runs; i++) {
231|     spawnSync('adb', ['shell', 'am', 'force-stop', pkg]);
232|     const r = spawnSync('adb', ['shell', 'am', 'start', '-W', '-n', component], { encoding: 'utf8' });
233|     if (r.error || r.status !== 0) return { error: `adb falló: ${(r.error?.message ?? r.stderr ?? '').trim().slice(0, 300)}` };
234|     const ms = Number(/TotalTime:\s*(\d+)/.exec(r.stdout)?.[1]);
235|     if (!Number.isFinite(ms)) return { error: `adb no dio TotalTime: ${r.stdout.trim().slice(0, 300)}` };
236|     times.push(ms);
237|     // Let the app settle before the next stop (a launch still drawing would skew the next one).
238|     Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
239|   }
240|   const sorted = [...times].sort((a, b) => a - b);
241|   return { component, runs: times, medianMs: sorted[Math.floor(sorted.length / 2)], minMs: sorted[0], maxMs: sorted[sorted.length - 1] };
242| }
243| 
244| /* ---------- main ---------- */
245| 
246| function git(args) {
247|   const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
248|   return r.status === 0 ? r.stdout.trim() : null;
249| }
250| 
251| export function main(argv) {
252|   const opts = parseArgs(argv);
253|   const result = { label: opts.label, at: new Date().toISOString(), commit: git(['rev-parse', '--short', 'HEAD']), packages: [] };
254|   for (const f of opts.files) {
255|     const file = resolve(f);
256|     if (!existsSync(file)) throw new Error(`No existe ${file}`);
257|     const { size, entries } = zipEntries(file);
258|     const row = { file: f, type: extname(file).slice(1).toLowerCase(), bytes: size, ...summarize(entries, opts.top) };
259|     if (opts.bundletool && row.type === 'aab') row.playDownload = playDownloadSize(file, opts.bundletool, opts.deviceSpec);
260|     result.packages.push(row);
261|   }
262|   for (const d of opts.dirs) {
263|     const dir = resolve(d);
264|     if (!existsSync(dir)) throw new Error(`No existe ${dir}`);
265|     const entries = folderEntries(dir);
266|     result.packages.push({ file: d, type: 'export', bytes: entries.reduce((s, e) => s + e.compressed, 0), ...summarize(entries, opts.top) });
267|   }
268|   if (opts.coldStart) result.coldStart = coldStart(opts.coldStart, opts.activity, opts.runs);
269| 
270|   const out = resolve(opts.out ?? join(root, 'docs', 'reportes', 'tamanos.jsonl'));
271|   mkdirSync(dirname(out), { recursive: true });
272|   appendFileSync(out, `${JSON.stringify(result)}\n`);
273| 
274|   if (opts.json) {
275|     console.log(JSON.stringify(result));
276|     return result;
277|   }
278|   console.log(`Candidata ${result.label} (${result.commit ?? 'sin git'}) → ${out}`);
279|   for (const p of result.packages) {
280|     console.log(`\n${p.file} (${p.type}): ${mib(p.bytes)} en disco, ${p.files} archivos, ${mib(p.uncompressed)} sin comprimir`);
281|     for (const [k, v] of Object.entries(p.byKind).sort((a, b) => b[1].compressed - a[1].compressed)) {
282|       console.log(`  ${k.padEnd(22)} ${mib(v.compressed).padStart(12)}  (${v.files} archivos, ${mib(v.uncompressed)} sin comprimir)`);
283|     }
284|     if (p.largest.length) {
285|       console.log('  Los más pesados:');
286|       for (const e of p.largest) console.log(`    ${mib(e.compressed).padStart(12)}  ${e.name}`);
287|     }
288|     if (p.playDownload) {
289|       console.log(p.playDownload.error ? `  Descarga de Google Play: ${p.playDownload.error}` : `  Descarga de Google Play: ${mib(p.playDownload.min)} a ${mib(p.playDownload.max)}${p.playDownload.deviceSpec ? ` (${p.playDownload.deviceSpec})` : ''}`);
290|     }
291|   }
292|   if (result.coldStart) {
293|     const c = result.coldStart;
294|     console.log(c.error ? `\nArranque en frío: ${c.error}` : `\nArranque en frío (${c.component}): mediana ${c.medianMs} ms, de ${c.minMs} a ${c.maxMs} ms en ${c.runs.length} intentos`);
295|   }
296|   return result;
297| }
298| 
299| if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
300|   try {
301|     main(process.argv.slice(2));
302|   } catch (e) {
303|     console.error(e instanceof Error ? e.message : String(e));
304|     process.exit(2);
305|   }
306| }
```

### FILE: scripts/migrate-higgsfield-selection.js (commit 016be9ce)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Brings the owner-approved selection of existing Higgsfield media (curation of 7 December 2026, contact sheets
  4|  * approved by the owner) into the app. No generation, no credits: it only re-encodes files already downloaded.
  5|  *
  6|  *   node scripts/migrate-higgsfield-selection.js <curado dir>
  7|  *
  8|  * <curado dir> holds SELECCION.csv (pipe-delimited: verdict per asset), seleccion/<id>/{start,end}.jpg and video.mp4
  9|  * (diptychs already split) and raw/<short generation id>.<ext> (the original downloads, hashed for provenance).
 10|  *
 11|  * Included: photo pairs whose start and end verdicts are APROBAR or APROBAR CON RESERVA; videos whose verdict is APROBAR
 12|  * or APROBAR CON RESERVA (not «OPCIONAL»: those exercises already have a good clip, so it stays). Every «con reserva»
 13|  * asset is listed in MEDIA_PROVISIONAL so it can be replaced later (3D violet CGI, subtle start/end difference, framing).
 14|  * The 31 pairs approved earlier (APPROVED_POSES, SW15_APPROVED_CATALOG_POSES) are never touched.
 15|  *
 16|  * Photos: WebP at real quality 0.92 through Chromium's canvas encoder (ImageMagick's -quality is not honoured on this
 17|  * machine), long side at most 1600 px (never upscaled), plus a 384 px thumbnail of the start photo for lists.
 18|  * Videos: H.264 yuv420p, at most 1280 px wide, CRF 23, preset slow, faststart, no audio; poster = first frame (POSTER_AT) as WebP
 19|  * 0.92 and a square 336 px list thumbnail (centre cut of the poster).
 20|  *
 21|  * Writes assets/exercises/higgsfield-selection/ (files + manifest.json) and src/data/higgsfieldSelection.ts. Then run
 22|  * `node scripts/bundle-exercise-media.js` so the videos join src/data/ownVideoMedia.ts.
 23|  */
 24| /* global __dirname, Buffer */
 25| const crypto = require('node:crypto');
 26| const fs = require('node:fs');
 27| const os = require('node:os');
 28| const path = require('node:path');
 29| const { execFileSync } = require('node:child_process');
 30| 
 31| const ROOT = path.join(__dirname, '..');
 32| const OUT = path.join(ROOT, 'assets/exercises/higgsfield-selection');
 33| const PHOTO_LONG = 1600;
 34| const THUMB_LONG = 384;
 35| const VIDEO_THUMB = 336;
 36| const QUALITY = 0.92;
 37| /** Poster frame (seconds) where the first frame is a poor still: caminata starts far away and small. */
 38| const POSTER_AT = { 'caminata-con-mancuernas': 6.5 };
 39| 
 40| const curado = process.argv[2];
 41| if (!curado || !fs.existsSync(path.join(curado, 'SELECCION.csv'))) {
 42|   console.error('usage: node scripts/migrate-higgsfield-selection.js <dir with SELECCION.csv>');
 43|   process.exit(2);
 44| }
 45| 
 46| const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 47| const approved = (verdict) => /^APROBAR\b/.test(verdict);
 48| const reserved = (verdict) => /^APROBAR CON RESERVA\b/.test(verdict);
 49| 
 50| function parseCsv(file) {
 51|   const [head, ...lines] = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
 52|   const keys = head.split('|');
 53|   return lines.map((line) => {
 54|     const cells = line.split('|');
 55|     if (cells.length !== keys.length) throw new Error(`bad row: ${line.slice(0, 80)}`);
 56|     return Object.fromEntries(keys.map((k, i) => [k, cells[i].trim()]));
 57|   });
 58| }
 59| 
 60| /** «<uuid> <url> [note]» → its parts; the original download is raw/<first 8 of the uuid>.<ext>. */
 61| function source(field) {
 62|   const m = field.match(/^([0-9a-f-]{36}) (https:\/\/\S+)(?: \[(.+)\])?$/);
 63|   if (!m) throw new Error(`unparsed source: ${field}`);
 64|   const ext = path.extname(new URL(m[2]).pathname);
 65|   const raw = path.join(curado, 'raw', m[1].slice(0, 8) + ext);
 66|   return {
 67|     generation_id: m[1],
 68|     source_url: m[2],
 69|     ...(m[3] ? { extraction: m[3] } : {}),
 70|     source_sha256: fs.existsSync(raw) ? sha256(raw) : null,
 71|   };
 72| }
 73| 
 74| function provisionalReason(verdict) {
 75|   if (!reserved(verdict)) return null;
 76|   if (/CGI violeta/i.test(verdict)) return 'cgi-violeta';
 77|   if (/diferencia sutil/i.test(verdict)) return 'diferencia-sutil';
 78|   if (/fuera de cuadro/i.test(verdict)) return 'encuadre';
 79|   return 'reserva';
 80| }
 81| 
 82| const probe = (file) => {
 83|   const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).toString().trim().split(',').map(Number);
 84|   const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
 85|   return { width: w, height: h, duration };
 86| };
 87| 
 88| async function main() {
 89|   const rows = parseCsv(path.join(curado, 'SELECCION.csv'));
 90|   fs.mkdirSync(path.join(OUT, 'videos'), { recursive: true });
 91|   fs.mkdirSync(path.join(OUT, 'posters'), { recursive: true });
 92|   fs.mkdirSync(path.join(OUT, 'video-thumbs'), { recursive: true });
 93| 
 94|   const { chromium } = require('playwright');
 95|   const browser = await chromium.launch();
 96|   const page = await browser.newPage();
 97|   await page.setContent('<html><body></body></html>');
 98| 
 99|   /** Encodes an image (data URL in) as WebP through the canvas: `long` caps the long side, `square` cuts a centred square. */
100|   const encode = (file, { long, square }) => page.evaluate(async ({ url, long, square, quality }) => {
101|     const img = new Image();
102|     img.src = url;
103|     await img.decode();
104|     let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
105|     if (square) {
106|       const side = Math.min(sw, sh);
107|       sx = Math.round((sw - side) / 2);
108|       sy = Math.round((sh - side) / 2);
109|       sw = sh = side;
110|     }
111|     const scale = Math.min(1, long / Math.max(sw, sh));
112|     const w = Math.round(sw * scale), h = Math.round(sh * scale);
113|     // Halve step by step for big reductions, then one high-quality draw: no aliasing in the small thumbnails.
114|     let canvas = document.createElement('canvas');
115|     canvas.width = sw; canvas.height = sh;
116|     canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
117|     while (canvas.width / 2 >= w && canvas.height / 2 >= h && canvas.width > w * 1.5) {
118|       const half = document.createElement('canvas');
119|       half.width = Math.round(canvas.width / 2); half.height = Math.round(canvas.height / 2);
120|       const ctx = half.getContext('2d');
121|       ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
122|       ctx.drawImage(canvas, 0, 0, half.width, half.height);
123|       canvas = half;
124|     }
125|     const out = document.createElement('canvas');
126|     out.width = w; out.height = h;
127|     const ctx = out.getContext('2d');
128|     ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
129|     ctx.drawImage(canvas, 0, 0, w, h);
130|     return { data: out.toDataURL('image/webp', quality), width: w, height: h };
131|   }, { url: `data:image/${path.extname(file) === '.png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`, long, square: !!square, quality: QUALITY });
132| 
133|   const writeWebp = async (input, output, options) => {
134|     const { data, width, height } = await encode(input, options);
135|     if (!data.startsWith('data:image/webp;base64,')) throw new Error(`${input}: the canvas did not encode WebP`);
136|     fs.writeFileSync(output, Buffer.from(data.slice('data:image/webp;base64,'.length), 'base64'));
137|     return { output: path.relative(ROOT, output), output_sha256: sha256(output), bytes: fs.statSync(output).size, width, height };
138|   };
139| 
140|   const manifest = {
141|     description: 'Owner-approved selection of existing Higgsfield media (curation of 7 December 2026). Written by scripts/migrate-higgsfield-selection.js; no generation or credits.',
142|     encoding: {
143|       photos: `WebP via Chromium canvas toDataURL quality ${QUALITY}, long side <= ${PHOTO_LONG} px (no upscaling); list thumbnail ${THUMB_LONG} px long side of the start photo`,
144|       videos: `H.264 yuv420p, width <= 1280, CRF 23, preset slow, +faststart, audio removed; poster = first frame (or POSTER_AT) WebP ${QUALITY}; list thumbnail ${VIDEO_THUMB} px square centre cut`,
145|     },
146|     exercises: {},
147|   };
148| 
149|   for (const row of rows) {
150|     const id = row.exercise_id;
151|     const dir = path.join(curado, 'seleccion', id);
152|     const entry = {};
153|     if (approved(row.verdict_photo_start) && approved(row.verdict_photo_end)) {
154|       const reason = provisionalReason(row.verdict_photo_start) ?? provisionalReason(row.verdict_photo_end);
155|       const pose = async (which, field, verdict) => {
156|         const input = path.join(dir, `${which}.jpg`);
157|         return { verdict, ...source(field), input_sha256: sha256(input), ...(await writeWebp(input, path.join(OUT, `${id}-${which}.webp`), { long: PHOTO_LONG })) };
158|       };
159|       entry.photos = {
160|         provisional: reason !== null,
161|         ...(reason ? { provisional_reason: reason } : {}),
162|         start: await pose('start', row.photo_start, row.verdict_photo_start),
163|         end: await pose('end', row.photo_end, row.verdict_photo_end),
164|         thumb: await writeWebp(path.join(dir, 'start.jpg'), path.join(OUT, `${id}-thumb.webp`), { long: THUMB_LONG }),
165|       };
166|     }
167|     if (approved(row.verdict_video)) {
168|       const reason = provisionalReason(row.verdict_video);
169|       const input = path.join(dir, 'video.mp4');
170|       const output = path.join(OUT, 'videos', `${id}.mp4`);
171|       execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', input, '-an', '-vf', "scale='min(1280,iw)':-2:flags=lanczos,format=yuv420p", '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-profile:v', 'high', '-movflags', '+faststart', output]);
172|       const frame = path.join(os.tmpdir(), `hf-poster-${id}.png`);
173|       execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(POSTER_AT[id] ?? 0), '-i', output, '-frames:v', '1', frame]);
174|       entry.video = {
175|         verdict: row.verdict_video,
176|         provisional: reason !== null,
177|         ...(reason ? { provisional_reason: reason } : {}),
178|         ...source(row.video.replace(/ \(\d+x\d+ [\d.]+s\)$/, '')),
179|         input_sha256: sha256(input),
180|         output: path.relative(ROOT, output),
181|         output_sha256: sha256(output),
182|         bytes: fs.statSync(output).size,
183|         ...probe(output),
184|         poster: await writeWebp(frame, path.join(OUT, 'posters', `${id}.webp`), { long: 1280 }),
185|         list_thumb: await writeWebp(frame, path.join(OUT, 'video-thumbs', `${id}.webp`), { long: VIDEO_THUMB, square: true }),
186|       };
187|       fs.rmSync(frame);
188|     }
189|     if (entry.photos || entry.video) manifest.exercises[id] = entry;
190|   }
191|   await browser.close();
192| 
193|   fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
194| 
195|   const ids = Object.keys(manifest.exercises).sort();
196|   const req = (file) => `require('../../${file}')`;
197|   const pairs = ids.filter((id) => manifest.exercises[id].photos).map((id) => {
198|     const p = manifest.exercises[id].photos;
199|     return [
200|       `  '${id}': {`,
201|       `    start: { source: ${req(p.start.output)}, aspectRatio: ${p.start.width} / ${p.start.height} },`,
202|       `    end: { source: ${req(p.end.output)}, aspectRatio: ${p.end.width} / ${p.end.height} },`,
203|       `    thumb: ${req(p.thumb.output)},`,
204|       '  },',
205|     ].join('\n');
206|   });
207|   const provisional = ids.flatMap((id) => {
208|     const { photos, video } = manifest.exercises[id];
209|     const parts = [photos?.provisional && `photos: '${photos.provisional_reason}'`, video?.provisional && `video: '${video.provisional_reason}'`].filter(Boolean);
210|     return parts.length ? [`  '${id}': { ${parts.join(', ')} },`] : [];
211|   });
212|   fs.writeFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), [
213|     '// Generated by scripts/migrate-higgsfield-selection.js (manifest: assets/exercises/higgsfield-selection/manifest.json): do not edit by hand.',
214|     "import type { ImageSourcePropType } from 'react-native';",
215|     '',
216|     'type SelectionPose = { source: ImageSourcePropType; aspectRatio: number };',
217|     'export type SelectionPair = { start: SelectionPose; end: SelectionPose; thumb: ImageSourcePropType };',
218|     '',
219|     '/**',
220|     ' * The owner-approved start/end photo pairs from the curated Higgsfield selection (7 December 2026), by canonical exercise',
221|     ' * id. They ship in every build, like the approved SW-15 pairs; the alt text is built from the exercise name.',
222|     ' */',
223|     'export const SELECTION_POSES: Readonly<Partial<Record<string, SelectionPair>>> = {',
224|     ...pairs,
225|     '};',
226|     '',
227|     '/** The exercises whose video comes from the selection (registered in src/data/ownVideoMedia.ts; own media, shipped in every build, QA and store included: owner, QA 41). */',
228|     `export const SELECTION_VIDEO_IDS: readonly string[] = [${ids.filter((id) => manifest.exercises[id].video).map((id) => `'${id}'`).join(', ')}];`,
229|     '',
230|     '/**',
231|     ' * Approved «con reserva»: in the app for now, to be replaced when better media exist. cgi-violeta = 3D violet render style;',
232|     ' * diferencia-sutil = start and end look alike; encuadre = head/torso out of frame.',
233|     ' */',
234|     'export const MEDIA_PROVISIONAL: Readonly<Record<string, { photos?: string; video?: string }>> = {',
235|     ...provisional,
236|     '};',
237|     '',
238|   ].join('\n'));
239| 
240|   const photos = ids.filter((id) => manifest.exercises[id].photos);
241|   const videos = ids.filter((id) => manifest.exercises[id].video);
242|   const bytes = ids.reduce((sum, id) => {
243|     const { photos: p, video: v } = manifest.exercises[id];
244|     return sum + (p ? p.start.bytes + p.end.bytes + p.thumb.bytes : 0) + (v ? v.bytes + v.poster.bytes + v.list_thumb.bytes : 0);
245|   }, 0);
246|   console.log(`${photos.length} photo pairs, ${videos.length} videos, ${bytes} bytes written; provisional: ${provisional.length}`);
247| }
248| 
249| main().catch((error) => {
250|   console.error(error);
251|   process.exit(1);
252| });
```

### FILE: scripts/supplement-photo-rights.mjs (commit 8eb1f34c)
```js
 1| import { createHash } from 'node:crypto';
 2| import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
 3| import { isAbsolute, join, relative } from 'node:path';
 4| 
 5| const REQUIRED_CATEGORIES = [
 6|   'proteinas', 'aminoacidos', 'vitaminas', 'minerales', 'acidos-grasos',
 7|   'rendimiento', 'plantas', 'probioticos', 'otros',
 8| ];
 9| 
10| /** Where an app source file references the category package photos (`assets/supplements/category/...`). */
11| const CATEGORY_PHOTO_REF = /assets\/supplements\/category\/(?:thumbs|webp|source)\//;
12| const SOURCE_FILE = /\.(?:[cm]?[jt]sx?)$/;
13| const TEST_FILE = /(?:\.test\.|\.spec\.)[cm]?[jt]sx?$/;
14| 
15| function sourceFiles(dir) {
16|   if (!existsSync(dir)) return [];
17|   return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
18|     const p = join(dir, d.name);
19|     if (d.isDirectory()) return d.name === '__tests__' || d.name === 'node_modules' ? [] : sourceFiles(p);
20|     return SOURCE_FILE.test(d.name) && !TEST_FILE.test(d.name) ? [p] : [];
21|   });
22| }
23| 
24| /**
25|  * App source files (under src/, tests excluded) that reference the category package photos, relative to root. When the list is
26|  * empty no build can bundle them (Metro only packs what a source file requires), so there is nothing whose rights need clearing.
27|  */
28| export function categoryPhotoReferences(root) {
29|   return sourceFiles(join(root, 'src'))
30|     .filter((file) => CATEGORY_PHOTO_REF.test(readFileSync(file, 'utf8')))
31|     .map((file) => relative(root, file));
32| }
33| 
34| /**
35|  * Return a blocking reason until written reuse permission covers each shipped category image and its exact bytes. While no app
36|  * source file references those images (the catalog draws the category icons instead), none is shipped and nothing blocks.
37|  */
38| export function supplementPhotoRightsBlock(root) {
39|   if (categoryPhotoReferences(root).length === 0) return null;
40|   const manifest = JSON.parse(readFileSync(join(root, 'assets/supplements/category/sources.json'), 'utf8'));
41|   const clearance = manifest.reuse_rights_clearance;
42|   if (clearance?.status !== 'cleared' || !Array.isArray(clearance.evidence)
43|     || typeof clearance.reviewed_by !== 'string' || !clearance.reviewed_by.trim()
44|     || typeof clearance.reviewed_at !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(clearance.reviewed_at)) {
45|     return 'Supplement package photos have no recorded reuse-rights clearance.';
46|   }
47| 
48|   if (!Array.isArray(manifest.products) || manifest.products.length !== REQUIRED_CATEGORIES.length
49|     || REQUIRED_CATEGORIES.some((category) => manifest.products.filter((p) => p?.category === category).length !== 1)) {
50|     return 'The image source manifest does not contain exactly one record for each of the nine shipped categories.';
51|   }
52| 
53|   for (const category of REQUIRED_CATEGORIES) {
54|     const product = manifest.products.find((entry) => entry?.category === category);
55|     const proof = clearance.evidence.find((entry) => entry?.category === product.category);
56|     const permitted = Array.isArray(proof?.permitted_uses) && proof.permitted_uses.includes('app') && proof.permitted_uses.includes('store');
57|     const evidenceLocation = typeof proof?.evidence_uri === 'string' && isEvidenceLocation(root, proof.evidence_uri);
58|     if (!proof || !permitted || !evidenceLocation || !Array.isArray(proof.covered_sha256)) {
59|       return `Reuse-rights evidence is incomplete for ${product.category}.`;
60|     }
61| 
62|     const categoryKey = product.category.replaceAll('-', '_');
63|     const expectedFiles = [`${product.category}-384.webp`, `${product.category}-1024.webp`];
64|     const displayHashes = product.display_sha256 ?? {};
65|     if (Object.keys(displayHashes).sort().join('|') !== expectedFiles.sort().join('|')) {
66|       return `Source manifest must list exact 384/1024 image hashes for ${product.category}.`;
67|     }
68|     for (const [filename, expectedHash] of Object.entries(displayHashes)) {
69|       const folder = filename.includes('384') ? 'thumbs' : 'webp';
70|       const assetPath = join(root, 'assets/supplements/category', folder, `${categoryKey}.webp`);
71|       const actualHash = createHash('sha256').update(readFileSync(assetPath)).digest('hex');
72|       if (actualHash !== expectedHash) return `Source manifest hash mismatch for ${product.category}/${filename}.`;
73|       if (!proof.covered_sha256.includes(expectedHash)) return `Reuse-rights evidence does not cover ${product.category}/${filename}.`;
74|     }
75|   }
76|   return null;
77| }
78| 
79| function isEvidenceLocation(root, value) {
80|   const locator = value.trim();
81|   try {
82|     const url = new URL(locator);
83|     return url.protocol === 'https:';
84|   } catch {
85|     if (isAbsolute(locator)) return false;
86|     const resolved = join(root, locator);
87|     return !relative(root, resolved).startsWith('..') && existsSync(resolved) && statSync(resolved).isFile();
88|   }
89| }
```

### FILE: scripts/verify-store-bundle.mjs (commit e60ebc15)
```js
  1| #!/usr/bin/env node
  2| /*
  3|  * Store-bundle check (HARD RULES: RepDB never ships, and unlicensed supplement package photos block store builds).
  4|  * Exports the Android bundle the way a store build is made (NODE_ENV=production, no EXPO_PUBLIC_INCLUDE_REPDB) and
  5|  * scans the whole output (JS/Hermes bundle and assets) for RepDB markers taken from the data itself, and for the exact bytes
  6|  * of the brand package photos listed in assets/supplements/category/sources.json: none may ship unless the cleared
  7|  * `reuse_rights_clearance` record covers that exact file (the display sizes; the original source files never ship). It also
  8|  * looks for the preview-only texts (PREVIEW_MARKERS in src/lib/plansPreviewContent.ts: «Aún no se ofrece en la app», the
  9|  * reference price in USD, the example notes): store builds have the plans preview off and must not carry them (audit of 7 Dec
 10|  * 2026, E6/T4; decision of 8 Dec 2026, L1-06), nor the promise that a nutritionist reviews anything (CLAIM_MARKERS).
 11|  * Exits nonzero if the rights gate blocks, a marker or an uncovered brand photo is found, or the export fails.
 12|  *
 13|  *   npm run verify:store          (or: node scripts/verify-store-bundle.mjs [--dir <existing export>])
 14|  *
 15|  * It does NOT replace checking the signed AAB/IPA by hand (docs/PAQUETE_TIENDA.md).
 16|  */
 17| import { spawnSync } from 'node:child_process';
 18| import { createHash } from 'node:crypto';
 19| import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
 20| import { tmpdir } from 'node:os';
 21| import { join, relative } from 'node:path';
 22| import { fileURLToPath } from 'node:url';
 23| import { supplementPhotoRightsBlock } from './supplement-photo-rights.mjs';
 24| 
 25| const root = fileURLToPath(new URL('..', import.meta.url));
 26| const dirArg = process.argv.indexOf('--dir');
 27| const existing = dirArg > -1 ? process.argv[dirArg + 1] : null;
 28| 
 29| // Real product package images ship only with a cleared reuse-rights record covering their exact bytes.
 30| const rightsBlock = supplementPhotoRightsBlock(root);
 31| if (rightsBlock) {
 32|   console.error(`BLOCKED: ${rightsBlock} Obtain written permission covering the exact image files or replace them with cleared assets before a store bundle.`);
 33|   process.exit(3);
 34| }
 35| 
 36| /** Modules whose videos may ship in every build, allowlisted by the content hash of each .mp4 they require. */
 37| const OWN_VIDEO_MODULES = [
 38|   'src/data/ownVideoMedia.ts', // the own library and the Higgsfield selection (owner, QA 41)
 39|   'src/data/exerciseMediaBundled.ts', // the presenters' clips of «Retos y planes», AI-generated (owner, 7 Dec 2026)
 40| ];
 41| 
 42| /** The preview-only strings (src/lib/plansPreviewContent.ts) a store bundle must not carry. */
 43| function previewMarkers() {
 44|   const text = readFileSync(join(root, 'src/lib/plansPreviewContent.ts'), 'utf8');
 45|   const list = /PREVIEW_MARKERS = \[([^\]]+)\]/.exec(text)?.[1];
 46|   const found = list ? [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
 47|   if (found.length < 3) throw new Error('PREVIEW_MARKERS not found in src/lib/plansPreviewContent.ts');
 48|   return found;
 49| }
 50| 
 51| /**
 52|  * Claims no build may carry (decision of 8 Dec 2026, L1-06): there is no nutritionist review, the coaches prepare the plans.
 53|  * Matched as plain text in the bundle, like the markers above.
 54|  */
 55| const CLAIM_MARKERS = ['revisa una nutricionista', 'revisa un nutricionista', 'las revisa una dietista', 'a dietitian reviews', 'a nutritionist reviews', 'reviewed by a dietitian', 'reviewed by a nutritionist'];
 56| 
 57| /** Distinctive strings of the RepDB data and of the media modules that store builds replace with stand-ins. */
 58| function markers() {
 59|   const out = new Set(['RepDB free tier']);
 60|   const data = JSON.parse(readFileSync(join(root, 'src/data/exercises.json'), 'utf8'));
 61|   const list = data.exercises ?? [];
 62|   const step = Math.max(1, Math.floor(list.length / 12));
 63|   for (let i = 0; i < list.length; i += step) {
 64|     const e = list[i];
 65|     if (e?.name?.en && e.name.en.length >= 10) out.add(e.name.en);
 66|     if (e?.about?.en && e.about.en.length >= 30) out.add(e.about.en.slice(0, 60));
 67|   }
 68|   // exerciseMediaBundled.ts is not here: the presenters' AI-generated clips ship in store builds (owner, 7 Dec 2026). A file
 69|   // that a shipped module also requires (a Library poster that is also a presenter's poster) proves nothing, so it is skipped.
 70|   const fileNames = (text) => [...text.matchAll(/\/([A-Za-z0-9._-]{12,}?)\.(?:mp4|png|jpg|jpeg|webp|gif)'/g)].map((m) => m[1]);
 71|   const shipped = new Set(OWN_VIDEO_MODULES.flatMap((module) => fileNames(readFileSync(join(root, module), 'utf8'))));
 72|   for (const file of ['exerciseImages.ts', 'libraryPosters.ts']) {
 73|     const names = fileNames(readFileSync(join(root, 'src/data', file), 'utf8')).filter((n) => !shipped.has(n));
 74|     for (const n of names.slice(0, 10)) out.add(n);
 75|   }
 76|   return [...out];
 77| }
 78| 
 79| /**
 80|  * sha256 of every brand package photo (both display sizes and the original) listed in the category source manifest that may NOT
 81|  * ship: all of them, minus the display files a cleared reuse-rights record covers (the gate above has checked that record).
 82|  */
 83| function brandPhotoHashes() {
 84|   const manifest = JSON.parse(readFileSync(join(root, 'assets/supplements/category/sources.json'), 'utf8'));
 85|   const clearance = manifest.reuse_rights_clearance;
 86|   const covered = new Set(clearance?.status === 'cleared' && Array.isArray(clearance.evidence) ? clearance.evidence.flatMap((e) => e?.covered_sha256 ?? []) : []);
 87|   const out = new Map();
 88|   for (const p of manifest.products ?? []) {
 89|     for (const [file, hash] of Object.entries(p.display_sha256 ?? {})) if (!covered.has(hash)) out.set(hash, `${p.category}/${file}`);
 90|     if (p.source_sha256) out.set(p.source_sha256, `${p.category}/${p.source_file ?? 'source'}`);
 91|   }
 92|   return out;
 93| }
 94| 
 95| 
 96| /**
 97|  * Clips Dot delivered that were NOT approved, blocked by their exact bytes even though they are not in assets/: tanda 2 of the
 98|  * media stages 3/4 (docs/entregas-dot/2026-12-07/medios-etapas-3-4/tanda-2/registro.csv on chatgpt/entrega-total), the
 99|  * rejected seated calf raise and the 4 held clips, original and silent derivative (Claude's review, 7 Dec 2026).
100|  */
101| const REJECTED_DELIVERED_VIDEOS = new Map([
102|   ['fea04d483204a20e0451976b473f96b4c3ebef79e0228e3cc42f1216e0ea1093', 'tanda-2/pantorrilla-en-maquina-de-pie/original.mp4 (retenido)'],
103|   ['4164bcd8533159cf1c793fd4674a07da6b864e87024446316d0f913c30e2a2e0', 'tanda-2/pantorrilla-en-maquina-de-pie/sin-audio.mp4 (retenido)'],
104|   ['bd66132980c00a25d28600d6c12445071cae07b7b5ebb025542e3d5e1ee1bd7a', 'tanda-2/cf-sw15-banded-lateral-walk/original.mp4 (retenido)'],
105|   ['76550e22ce7021aa9933e5071f7d9edd890a7331882fe0ea725022c31a13567a', 'tanda-2/cf-sw15-banded-lateral-walk/sin-audio.mp4 (retenido)'],
106|   ['d451179f9f7000051e3896b5a38733de27d52bae13408e05f0ece27c676c91f8', 'tanda-2/cf-sw15-step-ups/original.mp4 (retenido)'],
107|   ['1815fd2c33900f233dcd0ccc5b8c6ded8aed9cfe7cec6b9f5106ae0a991c024d', 'tanda-2/cf-sw15-step-ups/sin-audio.mp4 (retenido)'],
108|   ['765334f5887360584372ca3abda32659fc6d2c8a36b9bc272607c565a71cc0a0', 'tanda-2/estiramiento-de-pecho-en-marco/original.mp4 (retenido)'],
109|   ['126a14c8b34d57bcb734ee693675ddc97242d442a7e82e5d1a93bba13efccde1', 'tanda-2/estiramiento-de-pecho-en-marco/sin-audio.mp4 (retenido)'],
110|   ['5e95ef21508c90a2d97a2e31487d1d11b5137f0c45b7b72b7c0a9b2de422ab19', 'tanda-2/pantorrilla-en-maquina-sentado/original.mp4 (rechazado)'],
111|   ['2bae5da7922e3bc104c7f7c262b5eb783d274b1f523e0dca49ad28dc2edbf799', 'tanda-2/pantorrilla-en-maquina-sentado/sin-audio.mp4 (rechazado)'],
112| ]);
113| 
114| /**
115|  * Videos by content hash. Own videos (OWN_VIDEO_MODULES) ship in every build; every other .mp4 in assets/, and every clip in
116|  * REJECTED_DELIVERED_VIDEOS, must not reach a store bundle.
117|  */
118| function videoHashes() {
119|   const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
120|   const ownFiles = new Set(
121|     OWN_VIDEO_MODULES.flatMap((module) =>
122|       [...readFileSync(join(root, module), 'utf8').matchAll(/require\('\.\.\/\.\.\/(assets\/[^']+\.mp4)'\)/g)].map((m) => join(root, m[1])),
123|     ),
124|   );
125|   const own = new Set([...ownFiles].map(sha));
126|   const other = new Map([...REJECTED_DELIVERED_VIDEOS].map(([hash, name]) => [hash, `rejected delivery ${name}`]));
127|   for (const file of walk(join(root, 'assets'))) {
128|     if (!/\.mp4$/i.test(file) || ownFiles.has(file) || file.includes(`${join('assets', 'ui')}`)) continue;
129|     const hash = sha(file);
130|     if (!own.has(hash)) other.set(hash, relative(root, file));
131|   }
132|   return { own, other, ownCount: ownFiles.size };
133| }
134| 
135| function walk(dir) {
136|   return readdirSync(dir).flatMap((n) => {
137|     const p = join(dir, n);
138|     return statSync(p).isDirectory() ? walk(p) : [p];
139|   });
140| }
141| 
142| let dir = existing;
143| let tmp = null;
144| if (!dir) {
145|   tmp = mkdtempSync(join(tmpdir(), 'store-bundle-'));
146|   dir = tmp;
147|   const env = { ...process.env, NODE_ENV: 'production', CI: '1' };
148|   delete env.EXPO_PUBLIC_INCLUDE_REPDB;
149|   // As the «production» profile of eas.json: neither preview flag (src/config.ts PREVIEW_BUILD).
150|   delete env.EXPO_PUBLIC_PLANS_PREVIEW;
151|   delete env.EXPO_PUBLIC_PREVIEW_CONTENT;
152|   console.log(`Exporting a production Android bundle to ${dir} (no EXPO_PUBLIC_INCLUDE_REPDB)...`);
153|   // --clear: Metro's cache does not key on the inlined EXPO_PUBLIC_* values, so a cache left by a preview export would
154|   // otherwise put the preview-only texts (or hide them) in this bundle.
155|   const r = spawnSync('npx', ['expo', 'export', '--clear', '--platform', 'android', '--output-dir', dir], { cwd: root, env, stdio: 'inherit', shell: process.platform === 'win32' });
156|   if (r.status !== 0) {
157|     console.error('The export failed: nothing was verified.');
158|     if (tmp) rmSync(tmp, { recursive: true, force: true });
159|     process.exit(2);
160|   }
161| }
162| 
163| const preview = previewMarkers();
164| const wanted = [...markers(), ...preview, ...CLAIM_MARKERS];
165| const brandHashes = brandPhotoHashes();
166| const videos = videoHashes();
167| let ownVideosShipped = 0;
168| const files = walk(dir);
169| const found = [];
170| for (const file of files) {
171|   const buf = readFileSync(file);
172|   const sha = createHash('sha256').update(buf).digest('hex');
173|   if (brandHashes.has(sha)) found.push(`${relative(dir, file)}: brand package photo ${brandHashes.get(sha)}`);
174|   const latin = buf.toString('latin1');
175|   const utf16 = buf.toString('utf16le');
176|   const asText = buf.toString('utf8');
177|   for (const m of wanted) {
178|     if (latin.includes(m) || asText.includes(m) || utf16.includes(m)) found.push(`${relative(dir, file)}: «${m.slice(0, 50)}»`);
179|   }
180|   // Videos: own ones may ship; any other clip in assets/ (matched by its bytes) or an unknown .mp4 may not.
181|   if (videos.own.has(sha)) ownVideosShipped += 1;
182|   else if (videos.other.has(sha)) found.push(`${relative(dir, file)}: video ${videos.other.get(sha)}`);
183|   else if (/\.mp4$/i.test(file)) found.push(`${relative(dir, file)}: video file not in ${OWN_VIDEO_MODULES.join(' or ')}`);
184| }
185| 
186| if (tmp) rmSync(tmp, { recursive: true, force: true });
187| if (found.length) {
188|   console.error(`FAIL: ${found.length} RepDB or preview-content marker(s), uncovered brand package photo(s) or excluded video(s) in the store bundle:\n  ${found.slice(0, 40).join('\n  ')}`);
189|   process.exit(1);
190| }
191| console.log(`OK: no RepDB marker, no preview-only text, no uncovered brand package photo and no excluded video in ${files.length} files (${wanted.length} markers, ${preview.length} of them preview-only, ${brandHashes.size} excluded photo hashes, ${videos.other.size} excluded video hashes checked; ${ownVideosShipped} of ${videos.ownCount} own videos shipped). Still check the signed AAB/IPA by hand.`);
```

### FILE: src/config.ts (commit eec906cd)
```ts
  1| import { Platform } from 'react-native';
  2| 
  3| import type { ProductId } from './lib/plans';
  4| import { ENTITLEMENTS, SERVICE_ENTRIES } from './lib/serviceCatalog';
  5| 
  6| /**
  7|  * Everything brand- or account-specific lives here so it can be changed in one place.
  8|  * Values read from `process.env.EXPO_PUBLIC_*` are set in `.env` (see `.env.example`)
  9|  * or as EAS environment variables.
 10|  */
 11| export const BRAND = {
 12|   appName: 'Come Feliz',
 13|   coachName: 'Marcos Feliz',
 14|   /** Shown in a round badge instead of a photo until the coach approves one (redesign, HOY05). */
 15|   coachInitials: 'MF',
 16|   /** Country code + number, digits only (wa.me format). */
 17|   whatsappNumber: '18296101655',
 18|   /** The separate WhatsApp line of the 28-day challenges (marcosfeliz.com): never mixed with coaching. */
 19|   whatsappChallenges: '18096717597',
 20|   whatsappDisplay: '+1 (829) 610-1655',
 21|   /**
 22|    * Where refunds of challenges and plans are asked for (owner, 5 October 2026: by email, reviewed one
 23|    * by one outside the app). Given by the owner on 5 October 2026; the server has its own copy
 24|    * (CONTACT_EMAIL in server/wrangler.jsonc) for the terms and /delete-account.
 25|    */
 26|   contactEmail: 'marcos.feliz@gmail.com',
 27| };
 28| // Refunds (owner, 29 November 2026, «Ambos»): by email first (BRAND.contactEmail, the main way) and by WhatsApp
 29| // as the alternative (BRAND.whatsappNumber / whatsappDisplay, +1 829 610 1655, https://wa.me/18296101655).
 30| 
 31| /**
 32|  * The server address as the app will use it: only an https:// address with a host (no spaces, no credentials). Anything
 33|  * else (http://, a typo) becomes '' and the app then makes no call to the server at all, as in a build without one
 34|  * (security audit of 7 December 2026: the address was never checked in code).
 35|  */
 36| export function secureApiUrl(raw: string | undefined): string {
 37|   const url = (raw ?? '').trim().replace(/\/+$/, '');
 38|   return /^https:\/\/[A-Za-z0-9.-]+(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?$/.test(url) ? url : '';
 39| }
 40| 
 41| /**
 42|  * Cloudflare Worker base URL, without trailing slash. Every EAS build sets it in eas.json (the published server,
 43|  * 5 October 2026), so store builds never ship with broken legal links; local runs set it themselves. Must be https://.
 44|  */
 45| export const API_URL = secureApiUrl(process.env.EXPO_PUBLIC_API_URL);
 46| if (__DEV__ && !API_URL && (process.env.EXPO_PUBLIC_API_URL ?? '').trim()) {
 47|   console.warn('EXPO_PUBLIC_API_URL is not an https:// address: the app makes no server calls.');
 48| }
 49| 
 50| export const LEGAL_URLS = {
 51|   privacy: (lang: string) => `${API_URL}/privacy${lang === 'en' ? '?lang=en' : ''}`,
 52|   terms: (lang: string) => `${API_URL}/terms${lang === 'en' ? '?lang=en' : ''}`,
 53|   support: (lang: string) => `${API_URL}/support${lang === 'en' ? '?lang=en' : ''}`,
 54|   /** Sources and licences of the food data (Open Food Facts asks for it). */
 55|   data: (lang: string) => `${API_URL}/data${lang === 'en' ? '?lang=en' : ''}`,
 56|   /** How to delete the account on the server, with or without the app (server/src/pages/legal.ts). */
 57|   deleteAccount: (lang: string) => `${API_URL}/delete-account${lang === 'en' ? '?lang=en' : ''}`,
 58| };
 59| 
 60| export const REVENUECAT = {
 61|   apiKey:
 62|     Platform.OS === 'ios'
 63|       ? (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '')
 64|       : (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? ''),
 65|   /**
 66|    * Tools (non-consumable, one payment; src/lib/serviceCatalog.ts). Only the published ones are requested from the store
 67|    * (Rutina Avanzada waits for Marcos's programmes).
 68|    */
 69|   tools: {
 70|     macrosAvanzada: 'comefeliz_macros_avanzada',
 71|     rutinaAvanzada: 'comefeliz_rutina_avanzada',
 72|     completa: 'comefeliz_completa',
 73|   },
 74|   /** Consumable: 30 AI photo credits, for anyone (the 100-photo pack is retired). */
 75|   photoPack: 'comefeliz_fotos_30',
 76|   /** Entitlement ids configured in RevenueCat: the only two (no ads is computed: src/lib/access.ts). */
 77|   entitlements: ENTITLEMENTS,
 78|   /**
 79|    * RETIRED (owner, 7 Dec 2026: never created in the stores). Kept only to read what QA/test accounts may already have:
 80|    * the old tiers keep no ads and their photo credits (src/lib/access.ts). Never requested, never offered.
 81|    */
 82|   legacy: {
 83|     entitlements: { basic: 'basic', plus: 'plus', coach: 'coach' },
 84|     coachMonth: 'comefeliz_coach_1m',
 85|   },
 86| };
 87| 
 88| /**
 89|  * AdMob banner unit ids. While they are empty (or in development) Google's test ids are used.
 90|  * The AdMob *app* ids go in app.config.ts.
 91|  */
 92| export const ADMOB = {
 93|   bannerIos: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS ?? '',
 94|   bannerAndroid: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID ?? '',
 95| };
 96| 
 97| /**
 98|  * Company that analyzes the AI photos (shown in the consent). Keep it in line with the server's
 99|  * model; changing it asks every user for consent again (src/lib/aiConsent.ts).
100|  */
101| export const AI_PROVIDER = { id: 'anthropic', name: 'Anthropic (Claude)' };
102| 
103| /**
104|  * Builds that may show example and preview content and redeem codes: development, the eas.json «preview» profile
105|  * (EXPO_PUBLIC_PLANS_PREVIEW=1) and the QA app (EXPO_PUBLIC_PREVIEW_CONTENT=1; it keeps EXPO_PUBLIC_PLANS_PREVIEW=0, which its
106|  * offline Macros fixture needs). The «production» profile (store builds) sets neither, so this is false there.
107|  */
108| const PREVIEW_BUILD = __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1';
109| 
110| /**
111|  * The preview-only texts (src/lib/plansPreviewContent.ts), or null in a store build. The condition is written out (not
112|  * PREVIEW_BUILD) so the build folds it to a constant and Metro leaves the module out of the store bundle; verify:store
113|  * checks that its markers are not there.
114|  */
115| export const PREVIEW_CONTENT: typeof import('./lib/plansPreviewContent') | null =
116|   __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1'
117|     ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- conditional so store bundles leave it out
118|       (require('./lib/plansPreviewContent') as typeof import('./lib/plansPreviewContent'))
119|     : null;
120| 
121| export const FEATURES = {
122|   /**
123|    * Offline-only Macros Advanced fixture for the internal QA APK. It cannot be enabled by the
124|    * public flag alone: the build must also have no API or store keys and both preview payloads off.
125|    * Production and preview profiles deliberately omit EXPO_PUBLIC_QA_MACROS_ADVANCED.
126|    */
127|   qaMacrosAdvanced:
128|     process.env.EXPO_PUBLIC_QA_MACROS_ADVANCED === '1'
129|     && process.env.EXPO_PUBLIC_API_URL === ''
130|     && (process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '') === ''
131|     && (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '') === ''
132|     && process.env.EXPO_PUBLIC_PLANS_PREVIEW === '0'
133|     && process.env.EXPO_PUBLIC_CHAT_ENABLED !== '1'
134|     && process.env.EXPO_PUBLIC_INCLUDE_REPDB === '0',
135|   /**
136|    * In-app redemption of official Apple offer codes / Google Play promo codes for Coach months
137|    * (Plans screen and Coach tab). The app's own MF-XXXX codes stay off on the server.
138|    * Off in store builds (audit of 7 Dec 2026, E14 and T3: the product it was for is being retired, and redeeming codes
139|    * of clients who paid outside would be selling outside the store); on only where the preview content is (PREVIEW_BUILD).
140|    */
141|   codeRedemption: PREVIEW_BUILD,
142|   /**
143|    * Messages from the coach sent from the server's panel, and their notifications (src/lib/coachMessages.ts).
144|    * Off until the server is deployed with COACH_MESSAGES_ENABLED = "true" (docs/API.md). The 200 reserve
145|    * messages of src/data/coachTips.ts don't need it.
146|    */
147|   coachMessages: false,
148|   /**
149|    * «Retos y planes», phase A of the proposal of 3 October 2026: the two paths of the first screen, the
150|    * products and their health requirements, with example content («contenido de ejemplo»), reference prices and no real
151|    * purchase (buying needs plansStore, still false). Only in preview builds (PREVIEW_BUILD): development, the internal
152|    * «preview» profile and the QA app. Store builds have it off (audit of 7 Dec 2026, E6 and T4: Apple asks to scrub
153|    * example content and not to show a price that cannot be paid); the owner had it on in every build from 29 November.
154|    * It does NOT decide whether RepDB ships: that is EXPO_PUBLIC_INCLUDE_REPDB (metro.store-stubs.js).
155|    */
156|   plansPreview: PREVIEW_BUILD,
157|   /**
158|    * «Retos y planes», phase B (docs/FASE_B.md): buying a challenge with a linked account, syncing it with
159|    * the server and the signed validity. Off until the products exist in the stores, the server has
160|    * PLANS_ENABLED = "true" with its signing key, and PLANS_PUBLIC_KEY below is filled in.
161|    */
162|   plansStore: false,
163|   /**
164|    * Encrypted chat with the coach (docs/CENTRAL_COACH.md, batch C3): needs a linked account, CHAT_ENABLED on the
165|    * server and the coach's keys there. Its own switch, EXPO_PUBLIC_CHAT_ENABLED === '1' (decision of 8 Dec 2026, L1-05):
166|    * it no longer follows the plans preview, so a store build can turn the chat on (and with plansStore sell the plans,
167|    * whose form travels through the chat) without showing any preview content. The eas.json «preview» profile sets it;
168|    * the «production» profile does not yet. The server only lets in clients with a personalized plan
169|    * (docs/CHAT_PLANES_PDF.md): the others see «Disponible con un plan». The microphone is a separate build switch
170|    * (COME_FELIZ_CHAT in app.config.ts).
171|    */
172|   chat: process.env.EXPO_PUBLIC_CHAT_ENABLED === '1',
173|   /**
174|    * The rotating 3D muscle atlas (owner's decision, 24 November 2026; built by ChatGPT, docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md).
175|    * Only in development and preview builds until the model ships without internal or reproductive organs and Marcos
176|    * approves it; elsewhere the 2D map is shown.
177|    */
178|   atlas3d: __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1',
179|   /**
180|    * `freezeOnBlur` on both Stacks (decision of 8 Dec 2026, L2-17; src/lib/screenFreeze.ts). Off in every eas.json profile:
181|    * only a build made with EXPO_PUBLIC_FREEZE_ON_BLUR=1 turns it on, so the PC can measure memory before and after
182|    * (docs/MEMORIA_ANDROID.md). It is turned on for good only if the measurement lowers the PSS without breaking the rest
183|    * timer or the restore.
184|    */
185|   freezeOnBlur: process.env.EXPO_PUBLIC_FREEZE_ON_BLUR === '1',
186| };
187| 
188| /**
189|  * Public key (Ed25519, base64url) that checks the server's signature on each service. It comes from
190|  * `node server/scripts/plans-signing-key.mjs`; empty, the app never stores a bought service. This one pairs
191|  * with the PLANS_SIGNING_KEY stored on the server on 5 October 2026 (docs/SERVIDOR_PASO_A_PASO.md). A new
192|  * pair needs a new app version. Phase B stays off while `plansStore` is false.
193|  */
194| export const PLANS_PUBLIC_KEY = '3H3LHm-JBfTnijCkmpStdVRy2tyefWEBgYeV7YCpmuY';
195| 
196| /**
197|  * The coach's chat key (X25519, base64url, 43 characters): COACH_BOX_KEY as the Central de Marcos shows it, with its
198|  * safety code (docs/CENTRAL_COACH.md). Set, the phone refuses any other coach key the server offers and seals nothing
199|  * for it (security audit of 7 December 2026, B1; src/lib/coachKeyPin.ts). Empty (the default), each install trusts the
200|  * first key it sees and refuses a different one later. A new key needs a new app version once it is pinned.
201|  */
202| export const COACH_BOX_PUBLIC_KEY = (process.env.EXPO_PUBLIC_COACH_BOX_KEY ?? '').trim();
203| 
204| /**
205|  * Store product of each challenge and plan that can be bought, from the one catalogue (src/lib/serviceCatalog.ts): the 10
206|  * SKUs. The retired 16-week plans have none (owner, 7 Dec 2026), so they can never be requested from the store.
207|  */
208| export const PLAN_STORE_PRODUCTS: Readonly<Partial<Record<ProductId, string>>> = Object.fromEntries(
209|   SERVICE_ENTRIES.filter((e) => !e.retired && e.appId).map((e) => [e.appId, e.storeId]),
210| );
211| 
212| /** Days of history available on the free tier (today included). */
213| export const FREE_HISTORY_DAYS = 7;
214| 
215| /** Open Food Facts asks apps to identify themselves. */
216| export const OFF_USER_AGENT = `ComeFeliz/1.0 (https://wa.me/${BRAND.whatsappNumber})`;
```

### FILE: src/data/store-stubs/exerciseImages.ts (commit 9770723f)
```ts
1| import type { ImageSourcePropType } from 'react-native';
2| 
3| /*
4|  * Stands in for src/data/exerciseImages.ts in store builds (metro.config.js): the RepDB drawings belong
5|  * to «Retos y planes», which store builds never carry (EXPO_PUBLIC_INCLUDE_REPDB), so a store build does not
6|  * carry them. Same exports, empty.
7|  */
8| export const EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]> = {};
9| export const MUSCLE_IMAGES: Record<string, ImageSourcePropType> = {};
```

### FILE: src/data/store-stubs/libraryPosters.ts (commit 9770723f)
```ts
1| import type { ImageSourcePropType } from 'react-native';
2| 
3| /*
4|  * Stands in for src/data/libraryPosters.ts in store builds (metro.config.js): the Library only shows in
5|  * builds with EXPO_PUBLIC_INCLUDE_REPDB=1, so a store build does not carry its posters. Same export, empty.
6|  */
7| export const LIBRARY_POSTERS: Record<string, ImageSourcePropType> = {};
```

### FILE: tsconfig.json (commit 9770723f)
```json
1| {
2|   "extends": "expo/tsconfig.base",
3|   "compilerOptions": {
4|     "strict": true
5|   },
6|   "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"],
7|   "exclude": ["node_modules", "server", "coach-app"]
8| }
```

## Pruebas existentes (solo nombres, sin contenido)
- src/lib/__tests__/libraryPosters.test.ts

