# Come Feliz — paquete 13-resto-app-a: Resto de la app (navegación, tema, UI compartida)

Candidato: `wt/cand18` (65185ba7). Parte 1 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- src/app/+native-intent.ts
- src/app/_layout.tsx
- src/app/new-phone.tsx
- src/components/AdvancedTools.tsx
- src/components/AppHeader.tsx
- src/components/AppNavigationShell.tsx
- src/components/Confetti.tsx
- src/components/EdTabBar.tsx
- src/components/Galaxy.tsx
- src/components/GalaxyParts.tsx
- src/components/GlobalBottomNav.tsx
- src/components/ListScreen.tsx
- src/components/LogoCEntrance.tsx
- src/components/RegistrarGlyph.tsx
- src/components/RetoDayCard.tsx
- src/components/ScanOverlay.tsx
- src/components/ScreenImage.tsx
- src/components/TabIcon.tsx
- src/components/TopInsetCover.tsx
- src/components/ajustesEditorial.tsx
- src/components/approvedObjects.ts
- src/components/areaHeader.tsx
- src/components/editorial.tsx
- src/components/editorialPhotos.ts
- src/components/formEditorial.tsx
- src/components/higgsfieldFotos.ts
- src/components/keyboardReveal.tsx
- src/components/paqueteUnico.ts
- src/components/tabPhotos.ts
- src/components/typography.tsx
- src/components/ui.tsx
- src/components/useStackedHeader.ts
- src/data/reviewDemoPlan.ts
- src/lib/aiReport.ts
- src/lib/aiRows.ts
- src/lib/api.ts
- src/lib/appearance.ts
- src/lib/base64.ts
- src/lib/bottomTabs.ts
- src/lib/brandText.ts
- src/lib/creditSources.ts
- src/lib/decorativeSvg.ts
- src/lib/e2e.ts
- src/lib/files.ts
- src/lib/headerLayout.ts
- src/lib/keyboardReveal.ts
- src/lib/links.ts
- src/lib/loadGuard.ts
- src/lib/navigation.ts
- src/lib/newPhone.ts
- src/lib/pendingPhotos.ts
- src/lib/pendingServerDelete.ts
- src/lib/plansSelling.ts
- src/lib/registrarIcons.ts
- src/lib/restTimer.ts
- src/lib/screenFreeze.ts
- src/lib/startup.ts

---

### FILE: src/app/+native-intent.ts (commit 33b4458f)
```ts
 1| import { noteStartupLink } from '../lib/startupLink';
 2| 
 3| /**
 4|  * expo-router calls this for every link that opens the app (not a route). It only notes the link so the root layout can
 5|  * open it once the app has finished starting (src/lib/startupLink.ts); the path itself goes on unchanged and is never
 6|  * awaited, so the first render is not held up.
 7|  */
 8| export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
 9|   try {
10|     noteStartupLink(path);
11|   } catch {
12|     // Noting is best effort: the link still goes to expo-router as before.
13|   }
14|   return path;
15| }
```

### FILE: src/app/_layout.tsx (commit 451d5db1)
```tsx
  1| import '../i18n';
  2| 
  3| import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider, usePathname, type Href } from 'expo-router';
  4| import * as SplashScreen from 'expo-splash-screen';
  5| import * as SystemUI from 'expo-system-ui';
  6| import { StatusBar } from 'expo-status-bar';
  7| import { useCallback, useEffect, useRef, useState } from 'react';
  8| import { useTranslation } from 'react-i18next';
  9| import { ActivityIndicator, AppState, Appearance, BackHandler, Platform, View } from 'react-native';
 10| import { SafeAreaProvider } from 'react-native-safe-area-context';
 11| 
 12| import { Body, Button } from '../components/ui';
 13| import { useStartup } from '../lib/startup';
 14| import { installWebAlert } from '../lib/webAlert';
 15| import { isStorageBusyError, webThemeColor } from '../lib/webLayout';
 16| import { FEATURES } from '../config';
 17| import { FREEZE_ON_BLUR, KEEP_RUNNING } from '../lib/screenFreeze';
 18| import { sweepChatAudioLeftovers } from '../lib/chatAudioSweep';
 19| import { clearChatPdfCache } from '../lib/chatFiles';
 20| import { clearStaleExports } from '../lib/files';
 21| import { migrateIntakeDraft } from '../lib/intakeDraftSecure';
 22| import { retryPendingServerDeleteOnce } from '../lib/pendingServerDelete';
 23| import { expireUndoCopy } from '../lib/undoRetention';
 24| import { listenChatPushTaps, openLastChatPushTap } from '../lib/chatPush';
 25| import { listenRetoTipTaps, openLastRetoTipTap } from '../lib/retoTipTaps';
 26| import { samePath, takeStartupLink } from '../lib/startupLink';
 27| import { useApp } from '../store/app';
 28| import { AppHeader } from '../components/AppHeader';
 29| import { AppNavigationShell } from '../components/AppNavigationShell';
 30| import { handleAndroidBack, rootNavigatorKey } from '../lib/navigation';
 31| import { useReducedMotion } from '../lib/motion';
 32| import { useActiveSessionIdentity } from '../lib/useActiveSessionIdentity';
 33| import { FONT_FAMILY, palettes, readNativeSystemScheme, spacing, useColors, useScheme } from '../theme';
 34| import { loadAppFonts } from '../theme/loadFonts';
 35| 
 36| SplashScreen.preventAutoHideAsync().catch(() => {});
 37| // The window behind the app takes the theme's background from the very first frame (no white flash in dark mode while
 38| // the diary loads or between screens); the root layout repeats it once the chosen appearance is known.
 39| // Read from the native module, not `Appearance.getColorScheme()`: that call caches its first answer, and at bundle load (before
 40| // the activity is attached) Android can answer «light» in dark mode (QA 41 flash, src/theme/index.ts).
 41| SystemUI.setBackgroundColorAsync(((readNativeSystemScheme() ?? Appearance.getColorScheme()) === 'dark' ? palettes.dark : palettes.light).background).catch(() => {});
 42| loadAppFonts();
 43| installWebAlert();
 44| 
 45| export default function RootLayout() {
 46|   const { t } = useTranslation();
 47|   const scheme = useScheme();
 48|   const c = useColors();
 49|   const pathname = usePathname();
 50|   const ready = useApp((s) => s.ready);
 51|   const hasProfile = useApp((s) => s.profile !== null);
 52|   const activeAppUserId = useActiveSessionIdentity(ready);
 53|   // Re-render text tokens without remounting the navigator or resetting the active route to its index.
 54|   useApp((s) => s.textSize);
 55|   // The system's «reduce motion»: screens change at once, with no slide.
 56|   const reducedMotion = useReducedMotion();
 57|   const load = useApp((s) => s.load);
 58|   const [error, setError] = useState(false);
 59|   const [otherTab, setOtherTab] = useState(false);
 60| 
 61|   const start = useCallback(() => {
 62|     load().catch((e) => {
 63|       console.error('Startup failed', e);
 64|       setOtherTab(isStorageBusyError(e));
 65|       setError(true);
 66|     });
 67|   }, [load]);
 68| 
 69|   useEffect(start, [start]);
 70| 
 71|   const retry = () => {
 72|     setError(false);
 73|     setOtherTab(false);
 74|     start();
 75|   };
 76| 
 77|   useEffect(() => {
 78|     if (ready || error) SplashScreen.hideAsync().catch(() => {});
 79|   }, [ready, error]);
 80| 
 81|   // The appearance chosen in Ajustes (or the phone's): the root view and, on the web, the page body follow it.
 82|   useEffect(() => {
 83|     SystemUI.setBackgroundColorAsync(c.background).catch(() => {});
 84|   }, [c.background]);
 85| 
 86|   // Guest Home does not initialize purchases, reminders, plan sync or private drafts.
 87|   useStartup(ready && hasProfile);
 88| 
 89|   useEffect(() => {
 90|     if (!ready || Platform.OS !== 'android') return;
 91|     const subscription = BackHandler.addEventListener('hardwareBackPress', () =>
 92|       handleAndroidBack(pathname, {
 93|         canGoBack: () => router.canGoBack(),
 94|         replace: () => router.replace('/'),
 95|       }),
 96|     );
 97|     return () => subscription.remove();
 98|   }, [pathname, ready]);
 99| 
100|   // Browser only: the address bar colour follows the light/dark scheme (the manifest has one fixed colour).
101|   useEffect(() => {
102|     if (Platform.OS !== 'web' || typeof document === 'undefined') return;
103|     let meta = document.querySelector('meta[name="theme-color"]');
104|     if (!meta) {
105|       meta = document.createElement('meta');
106|       meta.setAttribute('name', 'theme-color');
107|       document.head.appendChild(meta);
108|     }
109|     meta.setAttribute('content', webThemeColor(scheme));
110|   }, [scheme]);
111| 
112|   // A decrypted PDF left in the cache by an app that was closed while the system viewer had it: gone at the next start.
113|   useEffect(() => {
114|     if (FEATURES.chat && Platform.OS !== 'web') clearChatPdfCache();
115|   }, []);
116| 
117|   // Diary exports (JSON/CSV) left in the cache by an app closed while the share sheet was open: gone at the next start.
118|   useEffect(() => {
119|     if (Platform.OS !== 'web') clearStaleExports();
120|   }, []);
121| 
122|   // Decrypted voice notes (and recorder files) left in the cache by an app closed in the middle of a clip: gone at the
123|   // next start, whatever the chat flag says (an earlier build may have had it on). Only files older than a few minutes.
124|   useEffect(() => {
125|     if (Platform.OS !== 'web') sweepChatAudioLeftovers();
126|   }, []);
127| 
128|   // «Borrar todos mis datos» whose server step failed (GPT-C03): tried again first thing at launch, before anything new reaches
129|   // the server, and each time the app comes back to the foreground (src/lib/pendingServerDelete.ts).
130|   useEffect(() => {
131|     if (Platform.OS === 'web') return undefined;
132|     void retryPendingServerDeleteOnce();
133|     const sub = AppState.addEventListener('change', (state) => {
134|       if (state === 'active') void retryPendingServerDeleteOnce();
135|     });
136|     return () => sub.remove();
137|   }, []);
138| 
139|   // A health-form draft an older version kept in the kv table moves to the secure storage once the database is open.
140|   useEffect(() => {
141|     if (ready && Platform.OS !== 'web') void migrateIntakeDraft();
142|   }, [ready]);
143| 
144|   // The copy kept before a restore («Deshacer la restauración») holds the whole diary: it goes by itself after 30 days.
145|   useEffect(() => {
146|     if (ready && Platform.OS !== 'web') void expireUndoCopy();
147|   }, [ready]);
148| 
149|   // The only listener of taps on «Marcos te respondió»: a tap while the app runs opens the chat (or the coach tab for a plan).
150|   useEffect(() => (hasProfile && FEATURES.chat ? listenChatPushTaps() : undefined), [hasProfile]);
151|   // Taps on the challenge's daily tip (local, no push): open the challenge on that day, whatever the chat flag says.
152|   useEffect(() => (hasProfile && (FEATURES.plansPreview || FEATURES.plansStore) ? listenRetoTipTaps() : undefined), [hasProfile]);
153| 
154|   // A link opened while the app was starting (QA 40 D1): held by +native-intent until the root Stack is mounted with its
155|   // final key (diary loaded and session identity known; the re-key resets the Stack to Inicio), then opened over Inicio.
156|   const pathnameRef = useRef(pathname);
157|   useEffect(() => {
158|     pathnameRef.current = pathname;
159|   }, [pathname]);
160|   const navigatorSettled = ready && activeAppUserId !== undefined;
161|   useEffect(() => {
162|     if (!navigatorSettled) return;
163|     const timer = setTimeout(() => {
164|       const href = takeStartupLink();
165|       if (href && !samePath(href, pathnameRef.current)) router.push(href as Href);
166|     }, 0);
167|     return () => clearTimeout(timer);
168|   }, [navigatorSettled]);
169| 
170|   // A tap that started the app from closed: once the app is ready, the same screen opens (src/lib/chatPush.ts).
171|   useEffect(() => {
172|     if (ready && hasProfile && FEATURES.chat) void openLastChatPushTap();
173|   }, [hasProfile, ready]);
174|   useEffect(() => {
175|     if (ready && hasProfile && (FEATURES.plansPreview || FEATURES.plansStore)) void openLastRetoTipTap();
176|   }, [hasProfile, ready]);
177| 
178|   if (error) {
179|     return (
180|       <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl, backgroundColor: c.background }}>
181|         <Body center>{t(otherTab ? 'common.webOtherTab' : 'common.error')}</Body>
182|         <Button title={t('common.retry')} onPress={retry} />
183|       </View>
184|     );
185|   }
186|   // While the diary loads: the theme's background instead of an empty (white) page. On the phone the splash screen
187|   // still covers it; the web version has no splash, so it says that the app is loading.
188|   if (!ready) {
189|     return (
190|       <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, backgroundColor: c.background }}>
191|         {Platform.OS === 'web' && (
192|           <>
193|             <ActivityIndicator color={c.primary} accessibilityLabel={t('common.loadingApp')} />
194|             <Body center muted>
195|               {t('common.loadingApp')}
196|             </Body>
197|           </>
198|         )}
199|       </View>
200|     );
201|   }
202| 
203|   const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
204|   const p = scheme === 'dark' ? palettes.dark : palettes.light;
205|   const navTheme = {
206|     ...base,
207|     colors: { ...base.colors, primary: p.primary, background: p.background, card: p.background, text: p.text, border: p.border },
208|   };
209| 
210|   return (
211|     <SafeAreaProvider>
212|       <ThemeProvider value={navTheme}>
213|         <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
214|         <AppNavigationShell pathname={pathname} hasProfile={hasProfile}>
215|           <Stack
216|           key={rootNavigatorKey(activeAppUserId)}
217|           screenOptions={{
218|             headerTintColor: p.primary,
219|             headerTitleStyle: { color: p.text, fontFamily: FONT_FAMILY, fontWeight: '600' },
220|             // The redesign boards' bar on every screen: «Come Feliz», back arrow and profile.
221|             header: ({ back, options }) => (
222|               <AppHeader
223|                 back={!!back}
224|                 title={typeof options.title === 'string' ? options.title : undefined}
225|                 right={options.headerRight?.({ canGoBack: !!back, tintColor: p.primary })}
226|               />
227|             ),
228|             headerStyle: { backgroundColor: p.background },
229|             headerShadowVisible: false,
230|             headerBackTitle: t('common.back'),
231|             animation: reducedMotion ? 'none' : 'default',
232|             contentStyle: { backgroundColor: p.background },
233|             // L2-17: off unless the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (memory measurement, docs/MEMORIA_ANDROID.md).
234|             freezeOnBlur: FREEZE_ON_BLUR,
235|           }}
236|         >
237|           <Stack.Screen name="index" options={{ headerShown: false }} />
238|           <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
239|           <Stack.Screen name="onboarding" options={{ headerShown: false }} />
240|           <Stack.Protected guard={hasProfile}>
241|             <Stack.Screen name="add" />
242|             <Stack.Screen name="food" options={{ title: '' }} />
243|             <Stack.Screen name="scan" options={{ title: t('scan.title') }} />
244|             <Stack.Screen name="photo" options={{ title: t('photo.title') }} />
245|             <Stack.Screen name="chat" options={{ title: '', ...KEEP_RUNNING }} />
246|             <Stack.Screen name="my-plan" options={{ title: '' }} />
247|             <Stack.Screen name="voice" options={{ title: t('voice.title') }} />
248|             <Stack.Screen name="share" options={{ title: '' }} />
249|             <Stack.Screen name="custom-food" />
250|             <Stack.Screen name="recipe" />
251|             <Stack.Screen name="my-foods" options={{ title: t('settings.myFoods') }} />
252|             <Stack.Screen name="weight" options={{ title: '' }} />
253|             <Stack.Screen name="profile" options={{ title: t('settings.profile') }} />
254|             <Stack.Screen name="goals" options={{ title: t('settings.goals') }} />
255|             <Stack.Screen name="reminders" options={{ title: '' }} />
256|             <Stack.Screen name="diagnostics" options={{ title: t('diagnostics.title') }} />
257|             <Stack.Screen name="what-to-eat" options={{ title: t('whatToEat.title') }} />
258|             <Stack.Screen name="meal" options={{ title: '' }} />
259|             <Stack.Screen name="plate" options={{ title: '' }} />
260|             <Stack.Screen name="compare" options={{ title: '' }} />
261|             <Stack.Screen name="wins" options={{ title: '' }} />
262|             <Stack.Screen name="supplements" options={{ headerShown: false }} />
263|             <Stack.Screen name="supplement" options={{ headerShown: false }} />
264|             <Stack.Screen name="my-supplements" options={{ headerShown: false }} />
265|             <Stack.Screen name="habits" options={{ title: '' }} />
266|             <Stack.Screen name="workout" options={{ title: '' }} />
267|             <Stack.Screen name="workout-library" options={{ title: '' }} />
268|             <Stack.Screen name="workout-map" options={{ headerShown: false }} />
269|             <Stack.Screen name="workout-agenda" options={{ title: '' }} />
270|             <Stack.Screen name="workout-tools" options={{ title: '' }} />
271|             <Stack.Screen name="workout-exercise" options={{ title: '' }} />
272|             <Stack.Screen name="records" options={{ title: '' }} />
273|             <Stack.Screen name="records-compare" options={{ title: '' }} />
274|             <Stack.Screen name="routines" options={{ title: '' }} />
275|             <Stack.Screen name="routine-edit" options={{ title: '' }} />
276|             <Stack.Screen name="routine-run" options={{ title: '', ...KEEP_RUNNING }} />
277|             <Stack.Screen name="training-in-progress" options={{ title: '', ...KEEP_RUNNING }} />
278|             <Stack.Screen name="checkin" options={{ title: '' }} />
279|             <Stack.Screen name="pending-photos" options={{ title: '' }} />
280|             <Stack.Screen name="fasting" options={{ title: '', ...KEEP_RUNNING }} />
281|             <Stack.Screen name="protein-split" options={{ title: '' }} />
282|             <Stack.Screen name="weekly-review" options={{ title: '' }} />
283|             <Stack.Screen name="consistency" options={{ title: '' }} />
284|             <Stack.Screen name="copy-meal" />
285|             <Stack.Screen name="saved-meals" options={{ title: t('savedMeals.title') }} />
286|             <Stack.Screen name="save-meal" options={{ title: t('saveMeal.title') }} />
287|             <Stack.Screen name="measurements" options={{ title: t('measurements.title') }} />
288|             <Stack.Screen name="month" options={{ title: '' }} />
289|             <Stack.Screen name="privacy-info" options={{ title: '' }} />
290|             <Stack.Screen name="new-phone" options={{ title: '' }} />
291|             <Stack.Screen name="progress-photos" options={{ title: t('progressPhotos.title') }} />
292|             <Stack.Screen name="premium" options={{ title: '' }} />
293|             <Stack.Screen name="redeem" options={{ title: '' }} />
294|             <Stack.Screen name="coach-send" options={{ title: '' }} />
295|             <Stack.Screen name="plan-product" options={{ headerShown: false }} />
296|             <Stack.Screen name="plan-eligibility" options={{ headerShown: false }} />
297|             <Stack.Screen name="intake" options={{ headerShown: false }} />
298|             <Stack.Screen name="guide" options={{ headerShown: false, ...KEEP_RUNNING }} />
299|             <Stack.Screen name="exercise" options={{ headerShown: false }} />
300|             <Stack.Screen name="exercises" options={{ headerShown: false }} />
301|           </Stack.Protected>
302|           </Stack>
303|         </AppNavigationShell>
304|       </ThemeProvider>
305|     </SafeAreaProvider>
306|   );
307| }
```

### FILE: src/app/new-phone.tsx (commit 451d5db1)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { router, Stack, useFocusEffect } from 'expo-router';
 3| import { useCallback, useState } from 'react';
 4| import { useTranslation } from 'react-i18next';
 5| import { View } from 'react-native';
 6| 
 7| import { Text } from '../components/typography';
 8| import { Button, Card, ErrorNote, PageHeader, Screen } from '../components/ui';
 9| import { currentLocale } from '../i18n';
10| import { formatDateLongInline } from '../lib/format';
11| import { newPhoneStatus, type NewPhoneStatus, type StepState } from '../lib/newPhone';
12| import { spacing, type, useColors } from '../theme';
13| 
14| const ICON: Record<StepState, 'checkmark-circle' | 'ellipse-outline' | 'remove-circle-outline'> = {
15|   done: 'checkmark-circle',
16|   todo: 'ellipse-outline',
17|   none: 'remove-circle-outline',
18| };
19| 
20| /**
21|  * L2-22: «Antes de cambiar de teléfono». The four things to do before moving to another phone, each with where it stands on
22|  * this phone (src/lib/newPhone.ts) and a button to the screen that does it. Nothing is done from here.
23|  */
24| export default function NewPhoneScreen() {
25|   const { t } = useTranslation();
26|   const c = useColors();
27|   const [status, setStatus] = useState<NewPhoneStatus | null>(null);
28|   const [error, setError] = useState(false);
29|   const load = useCallback(() => {
30|     newPhoneStatus().then(
31|       (s) => {
32|         setStatus(s);
33|         setError(false);
34|       },
35|       () => setError(true),
36|     );
37|   }, []);
38|   useFocusEffect(load);
39| 
40|   const step = (n: number, key: string, state: StepState, statusText: string, action: { title: string; href: '/settings' | '/progress-photos' | '/my-plan' } | null) => (
41|     <Card key={key} style={{ gap: spacing.sm }}>
42|       <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
43|         <Ionicons name={ICON[state]} size={24} color={state === 'done' ? c.success : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
44|         <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
45|           <Text accessibilityRole="header" style={{ color: c.text, ...type.bodyStrong }}>{t('newPhone.step', { n, title: t(`newPhone.${key}.title`) })}</Text>
46|           <Text style={{ color: c.textMuted, ...type.bodySmall }}>{t(`newPhone.${key}.why`)}</Text>
47|           <Text testID={`new-phone-${key}`} style={{ color: c.text, ...type.body }}>{statusText}</Text>
48|         </View>
49|       </View>
50|       {action ? <Button title={action.title} variant={state === 'done' ? 'secondary' : 'primary'} onPress={() => router.push(action.href)} /> : null}
51|     </Card>
52|   );
53| 
54|   return (
55|     <Screen dense>
56|       <Stack.Screen options={{ title: '' }} />
57|       <PageHeader title={t('newPhone.title')} subtitle={t('newPhone.subtitle')} />
58|       {error && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
59|       {status && (
60|         <>
61|           {step(
62|             1,
63|             'backup',
64|             status.backup.state,
65|             status.backup.date ? t('newPhone.backup.done', { date: formatDateLongInline(status.backup.date, currentLocale()) }) : t('newPhone.backup.todo'),
66|             { title: t('newPhone.backup.action'), href: '/settings' },
67|           )}
68|           {step(
69|             2,
70|             'photos',
71|             status.photos.state,
72|             status.photos.state === 'none' ? t('newPhone.photos.none') : t('newPhone.photos.todo', { count: status.photos.count }),
73|             status.photos.state === 'none' ? null : { title: t('newPhone.photos.action'), href: '/progress-photos' },
74|           )}
75|           {step(
76|             3,
77|             'plan',
78|             status.plan.state,
79|             status.plan.state === 'none' ? t('newPhone.plan.none') : t('newPhone.plan.todo'),
80|             status.plan.state === 'none' ? null : { title: t('newPhone.plan.action'), href: '/my-plan' },
81|           )}
82|           {step(
83|             4,
84|             'account',
85|             status.account.state,
86|             status.account.provider ? t('newPhone.account.done', { provider: status.account.provider === 'apple' ? 'Apple' : 'Google' }) : t('newPhone.account.todo'),
87|             status.account.state === 'done' ? null : { title: t('newPhone.account.action'), href: '/settings' },
88|           )}
89|         </>
90|       )}
91|     </Screen>
92|   );
93| }
```

### FILE: src/components/AdvancedTools.tsx (commit 75649bb4)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { useTranslation } from 'react-i18next';
  4| import { Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
  5| import { Text } from './typography';
  6| 
  7| import { currentLocale } from '../i18n';
  8| import { fastStatus, splitDuration, windowLabel, type Fast } from '../lib/fasting';
  9| import { splitTotal, type ProteinSplit } from '../lib/proteinSplit';
 10| import { useNow } from '../lib/useNow';
 11| import { useApp } from '../store/app';
 12| import { font, radius, spacing, useColors } from '../theme';
 13| import { TOOL_OBJECTS } from './approvedObjects';
 14| import { Card, SectionTitle, type IconName } from './ui';
 15| import { ScreenImage } from './ScreenImage';
 16| 
 17| /**
 18|  * Hoy avanzado: the tools that only Avanzado shows, each a row that opens its screen. The fast's
 19|  * time moves once a minute (no animation).
 20|  */
 21| export function AdvancedTools({
 22|   fast,
 23|   proteinSplit,
 24|   review,
 25| }: {
 26|   fast: Fast | null;
 27|   proteinSplit: ProteinSplit | null;
 28|   /**
 29|    * The weekly review: ready this week, paused, or the day it will be ready. `known: false` while Hoy still reads it (after
 30|    * the diary): the row stays in place and says it is loading.
 31|    */
 32|   review: { due: boolean; paused: boolean; day: number; ready: boolean; known?: boolean };
 33| }) {
 34|   const { t } = useTranslation();
 35|   // «Ocultar calorías y números»: the protein split is said without its grams.
 36|   const hideNumbers = useApp((s) => s.hideNumbers);
 37|   // Weekday names are capitalized on their own (chips) but not inside a Spanish sentence.
 38|   const weekday = currentLocale() === 'es' ? t(`review.weekday.${review.day}`).toLowerCase() : t(`review.weekday.${review.day}`);
 39|   const now = useNow(60000, !!fast, fast?.startedAt);
 40| 
 41|   let fastLine = t('fasting.todayIdle');
 42|   if (fast) {
 43|     const s = fastStatus(fast, now);
 44|     const { hours: h, minutes: m } = splitDuration(s.elapsedMs);
 45|     fastLine = s.reached
 46|       ? t('fasting.reached', { count: fast.targetHours })
 47|       : t('fasting.todayRunning', { elapsed: t('fasting.duration', { h, m }), window: windowLabel(fast.targetHours) });
 48|   }
 49| 
 50|   return (
 51|     <View style={{ gap: spacing.md }}>
 52|       <SectionTitle>{t('tools.title')}</SectionTitle>
 53|       <Card style={{ paddingVertical: spacing.xs }}>
 54|         <ToolRow
 55|           icon="analytics-outline"
 56|           image={TOOL_OBJECTS.review}
 57|           title={t('review.title')}
 58|           subtitle={
 59|             review.known === false
 60|               ? t('common.loading')
 61|               : review.paused
 62|                 ? t('review.todayPaused')
 63|                 : !review.ready
 64|                   ? t('review.todayNeedsData')
 65|                   : review.due
 66|                     ? t('review.todayDue')
 67|                     : t('review.todayNext', { day: weekday })
 68|           }
 69|           active={review.due}
 70|           onPress={() => router.push('/weekly-review')}
 71|           first
 72|         />
 73|         <ToolRow icon="timer-outline" image={TOOL_OBJECTS.fasting} title={t('fasting.title')} subtitle={fastLine} active={!!fast} onPress={() => router.push('/fasting')} />
 74|         <ToolRow
 75|           icon="barbell-outline"
 76|           image={TOOL_OBJECTS.proteinSplit}
 77|           title={t('proteinSplit.title')}
 78|           subtitle={proteinSplit ? (hideNumbers ? t('proteinSplit.subtitle') : t('proteinSplit.todaySet', { total: splitTotal(proteinSplit) })) : t('proteinSplit.todayOff')}
 79|           onPress={() => router.push('/protein-split')}
 80|         />
 81|         <ToolRow icon="list-outline" image={TOOL_OBJECTS.routines} title={t('routines.title')} subtitle={t('routines.rowHint')} onPress={() => router.push('/routines')} />
 82|       </Card>
 83|     </View>
 84|   );
 85| }
 86| 
 87| function ToolRow({
 88|   icon,
 89|   image,
 90|   title,
 91|   subtitle,
 92|   onPress,
 93|   active,
 94|   first,
 95| }: {
 96|   icon: IconName;
 97|   /** An approved object picture (decorative) that replaces the icon tile. */
 98|   image?: ImageSourcePropType;
 99|   title: string;
100|   subtitle: string;
101|   onPress: () => void;
102|   active?: boolean;
103|   first?: boolean;
104| }) {
105|   const c = useColors();
106|   return (
107|     <Pressable
108|       onPress={onPress}
109|       accessibilityRole="button"
110|       accessibilityLabel={`${title}. ${subtitle}`}
111|       style={({ pressed }) => ({
112|         flexDirection: 'row',
113|         alignItems: 'center',
114|         gap: spacing.md,
115|         minHeight: 64,
116|         paddingVertical: spacing.sm,
117|         borderTopWidth: first ? 0 : StyleSheet.hairlineWidth,
118|         borderTopColor: c.border,
119|         opacity: pressed ? 0.7 : 1,
120|       })}
121|     >
122|       {/* A 56 cell for every row, so the texts line up whether the leading mark is an approved object picture or an icon tile. */}
123|       <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
124|         {image ? (
125|           <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
126|         ) : (
127|           <View style={{ width: 44, height: 44, borderRadius: radius.lg, backgroundColor: active ? c.primary : c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
128|             <Ionicons name={icon} size={22} color={active ? c.onPrimary : c.primary} />
129|           </View>
130|         )}
131|       </View>
132|       <View style={{ flex: 1, minWidth: 0 }}>
133|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
134|         <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text>
135|       </View>
136|       <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
137|     </Pressable>
138|   );
139| }
```

### FILE: src/components/AppHeader.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import type { ReactNode } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, useWindowDimensions, View } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { BRAND } from '../config';
  9| import { backOrHome, goHome } from '../lib/navigation';
 10| import { useApp } from '../store/app';
 11| import { CONTENT_MAX_WIDTH, font, radius, screenPadding, spacing, useColors } from '../theme';
 12| import { Text } from './typography';
 13| 
 14| const TOUCH = 48;
 15| 
 16| /**
 17|  * The bar at the top of every screen in the redesign boards: the leaf and «Come Feliz» on the left,
 18|  * the profile on the right. The brand is always the stable Inicio action; when history exists,
 19|  * a separate back arrow appears before it. A screen may put its own button on the right (a favourite).
 20|  */
 21| export function BrandBar({ back, onBack, right }: { back?: boolean; onBack?: () => void; right?: ReactNode }) {
 22|   const { t } = useTranslation();
 23|   const c = useColors();
 24|   const name = useApp((s) => s.profile?.name);
 25|   const initials = (name ?? '')
 26|     .trim()
 27|     .split(/\s+/)
 28|     .filter(Boolean)
 29|     .slice(0, 2)
 30|     .map((w) => w[0]?.toUpperCase())
 31|     .join('');
 32|   return (
 33|     <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TOUCH }}>
 34|       <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 }}>
 35|         {back ? (
 36|           <Pressable
 37|             onPress={
 38|               onBack ??
 39|               (() =>
 40|                 backOrHome({
 41|                   canGoBack: () => router.canGoBack(),
 42|                   back: () => router.back(),
 43|                   replace: () => router.replace('/'),
 44|                 }))
 45|             }
 46|             accessibilityRole="button"
 47|             accessibilityLabel={t('common.back')}
 48|             hitSlop={4}
 49|             style={({ pressed }) => ({ width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
 50|           >
 51|             <Ionicons name="arrow-back" size={24} color={c.primary} />
 52|           </Pressable>
 53|         ) : null}
 54|         <Pressable
 55|           onPress={() => goHome({ dismissTo: () => router.dismissTo('/') })}
 56|           accessibilityRole="button"
 57|           accessibilityLabel={t('common.home', { defaultValue: 'Inicio' })}
 58|           style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, opacity: pressed ? 0.6 : 1 })}
 59|         >
 60|           <Ionicons name="leaf-outline" size={22} color={c.primary} />
 61|           <Text numberOfLines={1} accessibilityRole="header" style={{ flexShrink: 1, color: c.text, fontSize: font.large, fontWeight: '600' }}>
 62|             {BRAND.appName}
 63|           </Text>
 64|         </Pressable>
 65|       </View>
 66|       {right ?? (
 67|         <Pressable
 68|           onPress={() => router.push('/profile')}
 69|           accessibilityRole="button"
 70|           accessibilityLabel={t('diary.openProfile')}
 71|           style={({ pressed }) => ({
 72|             width: TOUCH,
 73|             height: TOUCH,
 74|             borderRadius: radius.lg,
 75|             backgroundColor: c.primarySoft,
 76|             alignItems: 'center',
 77|             justifyContent: 'center',
 78|             opacity: pressed ? 0.7 : 1,
 79|           })}
 80|         >
 81|           {initials ? (
 82|             <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{initials}</Text>
 83|           ) : (
 84|             <Ionicons name="person-outline" size={22} color={c.primary} />
 85|           )}
 86|         </Pressable>
 87|       )}
 88|     </View>
 89|   );
 90| }
 91| 
 92| /**
 93|  * The same bar as the stack screens' header (src/app/_layout.tsx): below the safe area, with the
 94|  * page's side margins. A screen that is not one of the boards may still give a title, shown big
 95|  * under the bar; the screens of the boards show their own title in the page, so it scrolls.
 96|  */
 97| export function AppHeader({ back, right, title }: { back?: boolean; right?: ReactNode; title?: string }) {
 98|   const c = useColors();
 99|   const insets = useSafeAreaInsets();
100|   const { width } = useWindowDimensions();
101|   const pad = screenPadding(width);
102|   return (
103|     <View style={{ backgroundColor: c.background, paddingTop: insets.top + spacing.sm, paddingBottom: spacing.xs, paddingHorizontal: pad }}>
104|       <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: spacing.xs }}>
105|         <BrandBar back={back} right={right} />
106|         {title ? (
107|           <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '600', letterSpacing: -0.4, paddingTop: spacing.xs }}>
108|             {title}
109|           </Text>
110|         ) : null}
111|       </View>
112|     </View>
113|   );
114| }
```

### FILE: src/components/AppNavigationShell.tsx (commit c6feed03)
```tsx
 1| import type { ReactNode } from 'react';
 2| import { View } from 'react-native';
 3| 
 4| import { GlobalBottomNav } from './GlobalBottomNav';
 5| 
 6| export function AppNavigationShell({ children, pathname, hasProfile }: { children: ReactNode; pathname: string; hasProfile: boolean }) {
 7|   return (
 8|     <View style={{ flex: 1 }}>
 9|       {children}
10|       <GlobalBottomNav pathname={pathname} hasProfile={hasProfile} />
11|     </View>
12|   );
13| }
```

### FILE: src/components/Confetti.tsx (commit 9770723f)
```tsx
 1| import { useEffect, useMemo, useRef, useState } from 'react';
 2| import { Animated, Easing, useWindowDimensions, View } from 'react-native';
 3| 
 4| import { NATIVE_DRIVER } from '../lib/motion';
 5| import { useColors } from '../theme';
 6| 
 7| const PIECES = 36;
 8| const DURATION_MS = 2600;
 9| 
10| /** Scattered but fixed values in [0, 1) for piece `i` (render stays pure, no Math.random). */
11| const scatter = (i: number, k: number) => {
12|   const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
13|   return x - Math.floor(x);
14| };
15| 
16| /**
17|  * A short burst of falling confetti over the screen. Purely decorative: it ignores touches, is
18|  * hidden from screen readers and ends by itself. Callers skip it when the system asks for less
19|  * motion or the user turned celebrations off.
20|  */
21| export function Confetti({ onDone }: { onDone: () => void }) {
22|   const c = useColors();
23|   const { width, height } = useWindowDimensions();
24|   const [progress] = useState(() => new Animated.Value(0));
25|   const done = useRef(onDone);
26|   useEffect(() => {
27|     done.current = onDone;
28|   });
29| 
30|   const pieces = useMemo(() => {
31|     const colors = [c.primary, c.carbs, c.protein, c.fat, c.water, c.success];
32|     return Array.from({ length: PIECES }, (_, i) => ({
33|       x: scatter(i, 1) * width,
34|       drift: (scatter(i, 2) - 0.5) * 120,
35|       delay: scatter(i, 3) * 0.25,
36|       spin: (i % 2 === 0 ? -1 : 1) * (360 + scatter(i, 4) * 540),
37|       size: 7 + scatter(i, 5) * 6,
38|       round: i % 3 === 0,
39|       color: colors[i % colors.length],
40|     }));
41|   }, [c, width]);
42| 
43|   useEffect(() => {
44|     const animation = Animated.timing(progress, {
45|       toValue: 1,
46|       duration: DURATION_MS,
47|       easing: Easing.out(Easing.quad),
48|       useNativeDriver: NATIVE_DRIVER,
49|     });
50|     animation.start(() => done.current());
51|     return () => animation.stop();
52|   }, [progress]);
53| 
54|   return (
55|     <View
56|       pointerEvents="none"
57|       accessibilityElementsHidden
58|       importantForAccessibility="no-hide-descendants"
59|       style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}
60|     >
61|       {pieces.map((p, i) => {
62|         // Each piece starts a little later (delay) and still lands before the end.
63|         const local = progress.interpolate({
64|           inputRange: [0, p.delay, 1],
65|           outputRange: [0, 0, 1],
66|           extrapolate: 'clamp',
67|         });
68|         return (
69|           <Animated.View
70|             key={i}
71|             style={{
72|               position: 'absolute',
73|               left: p.x,
74|               top: -20,
75|               width: p.size,
76|               height: p.round ? p.size : p.size * 1.6,
77|               borderRadius: p.round ? p.size / 2 : 2,
78|               backgroundColor: p.color,
79|               opacity: local.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
80|               transform: [
81|                 { translateY: local.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
82|                 { translateX: local.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
83|                 { rotate: local.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
84|               ],
85|             }}
86|           />
87|         );
88|       })}
89|     </View>
90|   );
91| }
```

### FILE: src/components/EdTabBar.tsx (commit 33b4458f)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import type { BottomTabBarProps } from 'expo-router/js-tabs';
  3| import { useRef, useState } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import {
  6|   AccessibilityInfo,
  7|   findNodeHandle,
  8|   Image,
  9|   Modal,
 10|   Pressable,
 11|   ScrollView,
 12|   StyleSheet,
 13|   useWindowDimensions,
 14|   View,
 15| } from 'react-native';
 16| import { useSafeAreaInsets } from 'react-native-safe-area-context';
 17| 
 18| import {
 19|   DIRECT_TAB_ROUTES,
 20|   MORE_TAB_ROUTES,
 21|   SW16_TAB_BAR_HEIGHT,
 22|   SW16_TAB_LABEL_SIZE,
 23|   sw16BarLabelSize,
 24|   sw16Layout,
 25| } from '../lib/bottomTabs';
 26| import { useReducedMotion } from '../lib/motion';
 27| import { edType, useColors } from '../theme';
 28| import { TabIcon } from './TabIcon';
 29| import { TAB_PHOTOS } from './tabPhotos';
 30| import { Text } from './typography';
 31| 
 32| /**
 33|  * SW-16 option 2 (selected by Marcos, 1 Dec 2026): five direct destinations plus More.
 34|  * Every direct destination keeps a one-line visible name at 16 dp or more.
 35|  * The direct rail scrolls when needed while More remains fixed and exposes Progress and Settings.
 36|  */
 37| export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
 38|   const c = useColors();
 39|   const { i18n } = useTranslation();
 40|   const insets = useSafeAreaInsets();
 41|   const { fontScale, width } = useWindowDimensions();
 42|   const [moreOpen, setMoreOpen] = useState(false);
 43|   const reducedMotion = useReducedMotion();
 44|   const moreRef = useRef<React.ElementRef<typeof Pressable> | null>(null);
 45|   const firstMenuRef = useRef<React.ElementRef<typeof Pressable> | null>(null);
 46|   const language = i18n.resolvedLanguage ?? i18n.language ?? 'es';
 47|   const spanish = !language.toLowerCase().startsWith('en');
 48|   const moreLabel = spanish ? 'Más opciones' : 'More options';
 49|   const moreVisibleLabel = spanish ? 'Más' : 'More';
 50| 
 51|   const directRoutes = DIRECT_TAB_ROUTES.flatMap((name) => {
 52|     const route = state.routes.find((candidate) => candidate.name === name);
 53|     return route ? [route] : [];
 54|   });
 55|   const moreRoutes = MORE_TAB_ROUTES.flatMap((name) => {
 56|     const route = state.routes.find((candidate) => candidate.name === name);
 57|     return route ? [route] : [];
 58|   });
 59|   const current = state.routes[state.index];
 60|   const moreSelected = moreRoutes.some((route) => route.key === current?.key);
 61|   const labelSize = Math.max(SW16_TAB_LABEL_SIZE, edType('tab').fontSize ?? SW16_TAB_LABEL_SIZE);
 62|   const labelLineHeight = Math.ceil(labelSize * 1.3);
 63|   const systemScale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
 64|   const directLabels = directRoutes.map((route) => String(descriptors[route.key]?.options.title ?? route.name));
 65|   // The bar follows the app text preference only while all destinations still fit (16 at Normal, so unchanged there);
 66|   // the More menu below keeps the full preferred size.
 67|   const barLabelSize = sw16BarLabelSize(directLabels, width, systemScale, moreVisibleLabel, labelSize);
 68|   const barLabelLineHeight = Math.ceil(barLabelSize * 1.3);
 69|   const layout = sw16Layout(directLabels, width, systemScale, moreVisibleLabel, barLabelSize);
 70|   const barHeight = Math.max(SW16_TAB_BAR_HEIGHT, Math.ceil(54 + barLabelLineHeight * systemScale));
 71| 
 72|   const accessibilityFocus = (ref: React.RefObject<React.ElementRef<typeof Pressable> | null>) => {
 73|     const node = findNodeHandle(ref.current);
 74|     if (node) AccessibilityInfo.setAccessibilityFocus(node);
 75|   };
 76|   const closeMore = () => {
 77|     setMoreOpen(false);
 78|     requestAnimationFrame(() => accessibilityFocus(moreRef));
 79|   };
 80|   const openMore = () => setMoreOpen(true);
 81|   const pressRoute = (route: (typeof state.routes)[number], fromMenu = false) => {
 82|     const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
 83|     if (!event.defaultPrevented && route.key !== current?.key) {
 84|       const params = route.name === 'settings' ? { ...(route.params ?? {}), fromTabMenu: '1' } : route.params;
 85|       navigation.navigate(route.name, params);
 86|     }
 87|     if (fromMenu) {
 88|       if (route.key === current?.key) closeMore();
 89|       else setMoreOpen(false);
 90|     }
 91|   };
 92| 
 93|   return (
 94|     <>
 95|       <View
 96|         accessibilityRole="tablist"
 97|         style={{
 98|           minHeight: barHeight + insets.bottom,
 99|           backgroundColor: c.edTabBar,
100|           borderTopWidth: 1,
101|           borderTopColor: c.edBorder,
102|           paddingBottom: insets.bottom,
103|         }}
104|       >
105|         <View style={{ flex: 1, flexDirection: 'row', alignItems: 'stretch' }}>
106|           <ScrollView
107|             horizontal
108|             scrollEnabled={layout.scrollDirect}
109|             showsHorizontalScrollIndicator={false}
110|             bounces={false}
111|             style={{ flex: 1 }}
112|             contentContainerStyle={{ flexGrow: layout.scrollDirect ? 0 : 1, alignItems: 'stretch' }}
113|           >
114|             {directRoutes.map((route, index) => {
115|               const focused = route.key === current?.key;
116|               const options = descriptors[route.key].options;
117|               const fullTitle = String(options.title ?? route.name);
118|               const isLog = route.name === 'log';
119| 
120|               return (
121|                 <Pressable
122|                   key={route.key}
123|                   onPress={() => pressRoute(route)}
124|                   accessibilityRole="tab"
125|                   accessibilityState={{ selected: focused }}
126|                   accessibilityLabel={String(options.tabBarAccessibilityLabel ?? fullTitle)}
127|                   style={({ pressed }) => ({
128|                     flexGrow: layout.scrollDirect ? 0 : 1,
129|                     flexShrink: 0,
130|                     flexBasis: layout.directWidths[index],
131|                     minWidth: layout.directWidths[index],
132|                     minHeight: 48,
133|                     marginHorizontal: 1,
134|                     marginVertical: 2,
135|                     paddingHorizontal: 8,
136|                     borderRadius: 14,
137|                     borderWidth: focused ? 2 : 0,
138|                     borderColor: focused ? c.edPeach : 'transparent',
139|                     backgroundColor: focused ? c.edPeach : 'transparent',
140|                     alignItems: 'center',
141|                     justifyContent: 'center',
142|                     opacity: pressed ? 0.76 : 1,
143|                     transform: [{ scale: pressed ? 0.96 : 1 }],
144|                   })}
145|                 >
146|                   {isLog ? (
147|                     <View style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}>
148|                       <Image source={TAB_PHOTOS.log} accessible={false} style={{ position: 'absolute', width: 36, height: 36 }} />
149|                       <View
150|                         style={{
151|                           width: 20,
152|                           height: 20,
153|                           borderRadius: 10,
154|                           backgroundColor: focused ? c.edOnPeach : c.edPeach,
155|                           alignItems: 'center',
156|                           justifyContent: 'center',
157|                         }}
158|                       >
159|                         <TabIcon name="registrar" size={13} color={focused ? c.edPeach : c.edOnPeach} focused />
160|                       </View>
161|                     </View>
162|                   ) : (
163|                     <Image source={TAB_PHOTOS[route.name]} accessible={false} style={{ width: 36, height: 36 }} />
164|                   )}
165|                   <Text
166|                     numberOfLines={1}
167|                     maxFontSizeMultiplier={2}
168|                     style={{
169|                       color: focused ? c.edOnPeach : c.text,
170|                       fontSize: barLabelSize,
171|                       lineHeight: barLabelLineHeight,
172|                       fontWeight: '700',
173|                     }}
174|                   >
175|                     {fullTitle}
176|                   </Text>
177|                 </Pressable>
178|               );
179|             })}
180|           </ScrollView>
181|           <Pressable
182|             ref={moreRef}
183|             onPress={moreOpen ? closeMore : openMore}
184|             accessibilityRole="button"
185|             accessibilityState={{ expanded: moreOpen, selected: moreSelected }}
186|             accessibilityLabel={moreLabel}
187|             style={({ pressed }) => ({
188|               width: layout.moreWidth,
189|               minWidth: layout.moreWidth,
190|               minHeight: 48,
191|               marginHorizontal: 1,
192|               marginVertical: 2,
193|               // The highlighted state draws a 2 dp border inside the fixed width: the padding gives those 2 dp back so
194|               // «Más» keeps the same 32 dp of text room as the plain state (QA 41: «M…» on Ajustes at Normal).
195|               paddingHorizontal: moreSelected || moreOpen ? 6 : 8,
196|               borderRadius: 14,
197|               borderWidth: moreSelected || moreOpen ? 2 : 0,
198|               borderColor: moreSelected || moreOpen ? c.edPeach : 'transparent',
199|               backgroundColor: moreSelected || moreOpen ? c.edPeach : 'transparent',
200|               alignItems: 'center',
201|               justifyContent: 'center',
202|               opacity: pressed ? 0.76 : 1,
203|               transform: [{ scale: pressed ? 0.96 : 1 }],
204|             })}
205|           >
206|             <View
207|               style={{
208|                 width: 36,
209|                 height: 36,
210|                 borderRadius: 18,
211|                 alignItems: 'center',
212|                 justifyContent: 'center',
213|                 backgroundColor: moreSelected || moreOpen ? c.edOnPeach : c.surfaceAlt,
214|               }}
215|             >
216|               <Ionicons
217|                 name="ellipsis-horizontal"
218|                 size={24}
219|                 color={moreSelected || moreOpen ? c.edPeach : c.text}
220|                 accessibilityElementsHidden
221|                 importantForAccessibility="no"
222|               />
223|             </View>
224|             <Text
225|               numberOfLines={1}
226|               maxFontSizeMultiplier={2}
227|               style={{
228|                 color: moreSelected || moreOpen ? c.edOnPeach : c.text,
229|                 fontSize: barLabelSize,
230|                 lineHeight: barLabelLineHeight,
231|                 fontWeight: '700',
232|               }}
233|             >
234|               {moreVisibleLabel}
235|             </Text>
236|           </Pressable>
237|         </View>
238|       </View>
239| 
240|       <Modal
241|         visible={moreOpen}
242|         transparent
243|         animationType={reducedMotion ? 'none' : 'fade'}
244|         onRequestClose={closeMore}
245|         onShow={() => accessibilityFocus(firstMenuRef)}
246|         statusBarTranslucent
247|       >
248|         <View style={{ flex: 1, justifyContent: 'flex-end' }}>
249|           <Pressable
250|             accessibilityRole="button"
251|             accessibilityLabel={spanish ? 'Cerrar Más opciones' : 'Close More options'}
252|             onPress={closeMore}
253|             style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8, 20, 16, 0.42)' }]}
254|           />
255|           <View
256|             accessibilityViewIsModal
257|             style={{
258|               marginHorizontal: 12,
259|               marginBottom: barHeight + insets.bottom + 8,
260|               padding: 8,
261|               gap: 4,
262|               borderRadius: 20,
263|               borderWidth: 1,
264|               borderColor: c.edBorder,
265|               backgroundColor: c.surface,
266|               shadowColor: '#000',
267|               shadowOpacity: 0.2,
268|               shadowRadius: 16,
269|               shadowOffset: { width: 0, height: 8 },
270|               elevation: 12,
271|             }}
272|           >
273|             {moreRoutes.map((route, index) => {
274|               const focused = route.key === current?.key;
275|               const options = descriptors[route.key].options;
276|               const fullTitle = String(options.title ?? route.name);
277|               return (
278|                 <Pressable
279|                   key={route.key}
280|                   ref={index === 0 ? firstMenuRef : undefined}
281|                   onPress={() => pressRoute(route, true)}
282|                   accessibilityRole="button"
283|                   accessibilityState={{ selected: focused }}
284|                   accessibilityLabel={String(options.tabBarAccessibilityLabel ?? fullTitle)}
285|                   style={({ pressed }) => ({
286|                     minHeight: Math.max(56, Math.ceil(labelLineHeight * systemScale + 12)),
287|                     flexDirection: 'row',
288|                     alignItems: 'center',
289|                     gap: 12,
290|                     paddingHorizontal: 12,
291|                     borderRadius: 14,
292|                     borderWidth: focused ? 2 : 0,
293|                     borderColor: focused ? c.edPeach : 'transparent',
294|                     backgroundColor: focused ? c.edPeach : pressed ? c.surfaceAlt : 'transparent',
295|                     opacity: pressed ? 0.78 : 1,
296|                   })}
297|                 >
298|                   <Image source={TAB_PHOTOS[route.name]} accessible={false} style={{ width: 40, height: 40 }} />
299|                   <Text
300|                     numberOfLines={1}
301|                     maxFontSizeMultiplier={2}
302|                     style={{
303|                       flex: 1,
304|                       color: focused ? c.edOnPeach : c.text,
305|                       fontSize: labelSize,
306|                       lineHeight: labelLineHeight,
307|                       fontWeight: '700',
308|                     }}
309|                   >
310|                     {fullTitle}
311|                   </Text>
312|                   {focused && (
313|                     <Ionicons
314|                       name="checkmark-circle"
315|                       size={22}
316|                       color={c.edOnPeach}
317|                       accessibilityElementsHidden
318|                       importantForAccessibility="no"
319|                     />
320|                   )}
321|                 </Pressable>
322|               );
323|             })}
324|           </View>
325|         </View>
326|       </Modal>
327|     </>
328|   );
329| }
```

### FILE: src/components/Galaxy.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import { StatusBar } from 'expo-status-bar';
  4| import { useEffect, useState, type ReactNode } from 'react';
  5| import { useTranslation } from 'react-i18next';
  6| import {
  7|   ActivityIndicator,
  8|   Animated,
  9|   Easing,
 10|   Image,
 11|   Platform,
 12|   Pressable,
 13|   ScrollView,
 14|   StyleSheet,
 15|   Switch,
 16|   useWindowDimensions,
 17|   View,
 18|   type ImageSourcePropType,
 19|   type NativeScrollEvent,
 20|   type NativeSyntheticEvent,
 21|   type StyleProp,
 22|   type ViewStyle,
 23| } from 'react-native';
 24| import { useSafeAreaInsets } from 'react-native-safe-area-context';
 25| import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
 26| 
 27| import { BRAND } from '../config';
 28| import { NATIVE_DRIVER, useReducedMotion } from '../lib/motion';
 29| import { CONTENT_MAX_WIDTH, font, screenPadding, spacing, useScheme } from '../theme';
 30| import { ACCENTS, galaxy, galaxyRadius, type GalaxyAccent } from '../theme/galaxy';
 31| import { Text } from './typography';
 32| import { TopInsetCover } from './TopInsetCover';
 33| import { SWITCH_THUMB, type IconName } from './ui';
 34| 
 35| /*
 36|  * The pieces of the «Retos y planes» style (src/theme/galaxy.ts): a dark, quiet galaxy behind solid
 37|  * cards, materials instead of neon, and the meaning of the colors kept. No blur, video or particles:
 38|  * it must stay smooth on modest Android phones, and still when the system asks for reduced motion.
 39|  */
 40| 
 41| /** The area's page background: the app's own background (the old violet galaxy was removed on 25 Nov 2026). */
 42| export function GalaxyBackground() {
 43|   return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: galaxy.bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
 44| }
 45| 
 46| /**
 47|  * A screen of the area: the galaxy behind, light status bar, its own top bar (the stack's header is
 48|  * hidden for these screens) and the content scrolling with the page's margins.
 49|  */
 50| export function GalaxyScreen({
 51|   children,
 52|   header = true,
 53|   contentStyle,
 54|   onScroll,
 55| }: {
 56|   children: ReactNode;
 57|   header?: boolean;
 58|   contentStyle?: StyleProp<ViewStyle>;
 59|   /** For a screen that must know what is on view (the guide pauses a video that scrolls away). */
 60|   onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
 61| }) {
 62|   const insets = useSafeAreaInsets();
 63|   const { width } = useWindowDimensions();
 64|   const pad = screenPadding(width);
 65|   const scheme = useScheme();
 66|   return (
 67|     <View style={{ flex: 1, backgroundColor: galaxy.bg }}>
 68|       <StatusBar style="auto" />
 69|       <GalaxyBackground />
 70|       <TopInsetCover color={galaxy.bg} />
 71|       <ScrollView
 72|         // The area's colors are read when it renders: a change of the phone's theme redraws it.
 73|         key={scheme ?? 'light'}
 74|         keyboardShouldPersistTaps="handled"
 75|         onScroll={onScroll}
 76|         scrollEventThrottle={onScroll ? 100 : undefined}
 77|         contentContainerStyle={[
 78|           {
 79|             paddingTop: insets.top + spacing.sm,
 80|             paddingHorizontal: pad,
 81|             paddingBottom: insets.bottom + spacing.xxl * 2,
 82|             gap: spacing.lg,
 83|             width: '100%',
 84|             maxWidth: CONTENT_MAX_WIDTH + pad * 2,
 85|             alignSelf: 'center',
 86|           },
 87|           contentStyle,
 88|         ]}
 89|       >
 90|         {header && <GalaxyHeader />}
 91|         {children}
 92|       </ScrollView>
 93|     </View>
 94|   );
 95| }
 96| 
 97| const TOUCH = 48;
 98| 
 99| /** «Come Feliz» with the back arrow (or the brand's smile when there is nowhere to go back to) and the profile. */
100| export function GalaxyHeader() {
101|   const { t } = useTranslation();
102|   const back = router.canGoBack();
103|   return (
104|     <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TOUCH }}>
105|       <Pressable
106|         onPress={back ? () => router.back() : undefined}
107|         disabled={!back}
108|         accessibilityRole={back ? 'button' : 'header'}
109|         accessibilityLabel={back ? t('common.back') : BRAND.appName}
110|         accessibilityState={{ disabled: !back }}
111|         style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, opacity: pressed ? 0.7 : 1 })}
112|       >
113|         <View style={squareButton()}>
114|           <Ionicons name={back ? 'arrow-back' : 'happy-outline'} size={22} color={galaxy.food} />
115|         </View>
116|         <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>{BRAND.appName}</Text>
117|       </Pressable>
118|       <Pressable
119|         onPress={() => router.push('/profile')}
120|         accessibilityRole="button"
121|         accessibilityLabel={t('diary.openProfile')}
122|         style={({ pressed }) => [squareButton(), { opacity: pressed ? 0.7 : 1 }]}
123|       >
124|         <Ionicons name="person-outline" size={22} color={galaxy.food} />
125|       </Pressable>
126|     </View>
127|   );
128| }
129| 
130| const squareButton = (): ViewStyle => ({
131|   width: TOUCH,
132|   height: TOUCH,
133|   borderRadius: 15,
134|   borderWidth: 1,
135|   borderColor: galaxy.border,
136|   backgroundColor: galaxy.card,
137|   alignItems: 'center',
138|   justifyContent: 'center',
139| });
140| 
141| /* ---------- text ---------- */
142| 
143| export function GEyebrow({ children, color = galaxy.food }: { children: ReactNode; color?: string }) {
144|   return <Text style={{ color, fontSize: font.small, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' }}>{children}</Text>;
145| }
146| 
147| export function GTitle({ children, size = font.page, center }: { children: ReactNode; size?: number; center?: boolean }) {
148|   return (
149|     <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: size, fontWeight: '600', letterSpacing: -0.4, textAlign: center ? 'center' : 'left' }}>
150|       {children}
151|     </Text>
152|   );
153| }
154| 
155| export function GBody({ children, muted, center, size = font.body }: { children: ReactNode; muted?: boolean; center?: boolean; size?: number }) {
156|   return <Text style={{ color: muted ? galaxy.textMuted : galaxy.text, fontSize: size, lineHeight: Math.round(size * 1.45), textAlign: center ? 'center' : 'left' }}>{children}</Text>;
157| }
158| 
159| /* ---------- surfaces and controls ---------- */
160| 
161| /**
162|  * A card: solid, with a thin border; an accent adds its color to the border and a bar on the left.
163|  * With `onPress` the whole card is the button.
164|  */
165| export function GCard({
166|   children,
167|   accent,
168|   onPress,
169|   disabled,
170|   accessibilityLabel,
171|   style,
172| }: {
173|   children: ReactNode;
174|   accent?: GalaxyAccent;
175|   onPress?: () => void;
176|   disabled?: boolean;
177|   accessibilityLabel?: string;
178|   style?: StyleProp<ViewStyle>;
179| }) {
180|   const line = accent ? ACCENTS[accent].line : null;
181|   const base: ViewStyle = {
182|     backgroundColor: galaxy.card,
183|     borderRadius: galaxyRadius.card,
184|     borderWidth: 1,
185|     borderColor: line ? `${line}66` : galaxy.border,
186|     padding: spacing.lg,
187|     gap: spacing.md,
188|     overflow: 'hidden',
189|     shadowColor: '#000000',
190|     shadowOpacity: 0.06,
191|     shadowRadius: 12,
192|     shadowOffset: { width: 0, height: 4 },
193|     elevation: 1,
194|   };
195|   const bar = line ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: line }} /> : null;
196|   if (!onPress) {
197|     return (
198|       <View style={[base, style]}>
199|         {bar}
200|         {children}
201|       </View>
202|     );
203|   }
204|   return (
205|     <Pressable
206|       onPress={onPress}
207|       disabled={disabled}
208|       accessibilityRole="button"
209|       accessibilityLabel={accessibilityLabel}
210|       accessibilityState={{ disabled: !!disabled }}
211|       style={({ pressed }) => [base, style, { opacity: pressed ? 0.85 : 1 }]}
212|     >
213|       {bar}
214|       {children}
215|     </Pressable>
216|   );
217| }
218| 
219| type GButtonProps = {
220|   title: string;
221|   onPress?: () => void;
222|   icon?: IconName;
223|   variant?: 'primary' | 'secondary' | 'ghost';
224|   disabled?: boolean;
225|   loading?: boolean;
226|   small?: boolean;
227|   accessibilityLabel?: string;
228|   style?: StyleProp<ViewStyle>;
229| };
230| 
231| export function GButton({ title, onPress, icon, variant = 'primary', disabled, loading, small, accessibilityLabel, style }: GButtonProps) {
232|   const off = !!disabled && !loading;
233|   const bg = off ? galaxy.raised : variant === 'primary' ? galaxy.button : variant === 'secondary' ? galaxy.raised : 'transparent';
234|   const fg = off ? galaxy.textMuted : variant === 'ghost' ? galaxy.food : galaxy.onButton;
235|   return (
236|     <Pressable
237|       onPress={onPress}
238|       disabled={disabled || loading}
239|       accessibilityRole="button"
240|       accessibilityLabel={accessibilityLabel}
241|       accessibilityState={{ disabled: !!disabled, busy: !!loading }}
242|       style={({ pressed }) => [
243|         {
244|           minHeight: small ? 48 : 52,
245|           paddingHorizontal: small ? spacing.lg : spacing.xl,
246|           borderRadius: galaxyRadius.control,
247|           backgroundColor: bg,
248|           borderWidth: variant === 'secondary' || off ? 1 : 0,
249|           borderColor: galaxy.border,
250|           flexDirection: 'row',
251|           alignItems: 'center',
252|           justifyContent: 'center',
253|           gap: spacing.sm,
254|           opacity: pressed ? 0.85 : 1,
255|         },
256|         style,
257|       ]}
258|     >
259|       {loading ? (
260|         <ActivityIndicator color={fg} />
261|       ) : (
262|         <>
263|           {icon && <Ionicons name={icon} size={20} color={fg} />}
264|           <Text style={{ color: fg, fontSize: font.body, fontWeight: '600', textAlign: 'center' }}>{title}</Text>
265|         </>
266|       )}
267|     </Pressable>
268|   );
269| }
270| 
271| /** A choice among a few (Secado/Aumento, a portion, a set): the chosen one in deep coral, announced. */
272| export function GChip({
273|   label,
274|   selected,
275|   onPress,
276|   icon,
277|   accessibilityLabel,
278|   grow,
279| }: {
280|   label: string;
281|   selected: boolean;
282|   onPress: () => void;
283|   icon?: IconName;
284|   accessibilityLabel?: string;
285|   grow?: boolean;
286| }) {
287|   return (
288|     <Pressable
289|       onPress={onPress}
290|       accessibilityRole="button"
291|       accessibilityState={{ selected }}
292|       accessibilityLabel={accessibilityLabel}
293|       {...(Platform.OS === 'web' ? ({ 'aria-pressed': selected } as object) : null)}
294|       style={({ pressed }) => ({
295|         flexGrow: grow ? 1 : 0,
296|         flexDirection: 'row',
297|         alignItems: 'center',
298|         justifyContent: 'center',
299|         gap: 6,
300|         minHeight: 48,
301|         minWidth: 48,
302|         paddingHorizontal: spacing.lg,
303|         borderRadius: galaxyRadius.control,
304|         borderWidth: 1,
305|         borderColor: selected ? galaxy.chosen : galaxy.border,
306|         backgroundColor: selected ? galaxy.chosen : galaxy.raised,
307|         opacity: pressed ? 0.8 : 1,
308|       })}
309|     >
310|       {icon && <Ionicons name={icon} size={18} color={selected ? galaxy.onButton : galaxy.textMuted} />}
311|       <Text style={{ color: selected ? galaxy.onButton : galaxy.text, fontSize: font.body, fontWeight: selected ? '600' : '600' }}>{label}</Text>
312|     </Pressable>
313|   );
314| }
315| 
316| /** A small label on a card, in its accent. */
317| export function GPill({ label, accent = 'food', icon }: { label: string; accent?: GalaxyAccent; icon?: IconName }) {
318|   const a = ACCENTS[accent];
319|   return (
320|     <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: `${a.line}66`, backgroundColor: a.soft }}>
321|       {icon && <Ionicons name={icon} size={14} color={a.text} />}
322|       <Text style={{ color: a.text, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
323|     </View>
324|   );
325| }
326| 
327| /** A switch row in the area's colors. */
328| export function GSwitchRow({ title, subtitle, value, onValueChange }: { title: string; subtitle?: string; value: boolean; onValueChange: (v: boolean) => void }) {
329|   return (
330|     <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
331|       <View style={{ flex: 1, gap: 2 }}>
332|         <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
333|         {subtitle ? <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{subtitle}</Text> : null}
334|       </View>
335|       <Switch
336|         value={value}
337|         onValueChange={onValueChange}
338|         trackColor={{ true: galaxy.button, false: galaxy.border }}
339|         {...SWITCH_THUMB}
340|         accessibilityLabel={title}
341|         accessibilityHint={subtitle}
342|       />
343|     </View>
344|   );
345| }
346| 
347| /* ---------- art ---------- */
348| 
349| /**
350|  * A decorative illustration that floats gently (± `amplitude`, `period` ms), still with reduced
351|  * motion. Hidden from screen readers. `framed`: art with its own background goes in a rounded window
352|  * whose edges fade to dark, instead of showing as a rectangle on the galaxy.
353|  */
354| export function FloatingArt({
355|   source,
356|   aspectRatio,
357|   maxHeight,
358|   amplitude = 3,
359|   period = 6000,
360|   framed = false,
361| }: {
362|   source: ImageSourcePropType;
363|   aspectRatio: number;
364|   maxHeight?: number;
365|   amplitude?: number;
366|   period?: number;
367|   framed?: boolean;
368| }) {
369|   const reduced = useReducedMotion();
370|   const [y] = useState(() => new Animated.Value(0));
371|   useEffect(() => {
372|     if (reduced) {
373|       y.setValue(0);
374|       return;
375|     }
376|     const loop = Animated.loop(
377|       Animated.sequence([
378|         Animated.timing(y, { toValue: -amplitude, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE_DRIVER }),
379|         Animated.timing(y, { toValue: amplitude, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE_DRIVER }),
380|       ]),
381|     );
382|     loop.start();
383|     return () => loop.stop();
384|   }, [reduced, y, amplitude, period]);
385|   return (
386|     <View
387|       accessibilityElementsHidden
388|       importantForAccessibility="no-hide-descendants"
389|       style={[
390|         { width: '100%', aspectRatio, maxHeight, alignSelf: 'center' },
391|         framed && { borderRadius: galaxyRadius.card, borderWidth: 1, borderColor: galaxy.border, overflow: 'hidden', backgroundColor: galaxy.bg },
392|       ]}
393|     >
394|       {/* Framed art has its own background: a little larger, so floating never shows an edge. */}
395|       <Animated.View style={{ flex: 1, transform: [{ translateY: y }, { scale: framed ? 1.05 : 1 }] }}>
396|         <Image source={source} accessible={false} style={{ width: '100%', height: '100%' }} resizeMode={framed ? 'cover' : 'contain'} />
397|       </Animated.View>
398|       {framed && <EdgeFade />}
399|     </View>
400|   );
401| }
402| 
403| /** Soft edges inside a frame: from the background color to transparent. */
404| function EdgeFade() {
405|   return (
406|     <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
407|       <Defs>
408|         <LinearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
409|           <Stop offset="0" stopColor={galaxy.bg} stopOpacity="1" />
410|           <Stop offset="0.12" stopColor={galaxy.bg} stopOpacity="0" />
411|           <Stop offset="0.88" stopColor={galaxy.bg} stopOpacity="0" />
412|           <Stop offset="1" stopColor={galaxy.bg} stopOpacity="1" />
413|         </LinearGradient>
414|         <LinearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1">
415|           <Stop offset="0" stopColor={galaxy.bg} stopOpacity="0.9" />
416|           <Stop offset="0.15" stopColor={galaxy.bg} stopOpacity="0" />
417|           <Stop offset="0.85" stopColor={galaxy.bg} stopOpacity="0" />
418|           <Stop offset="1" stopColor={galaxy.bg} stopOpacity="1" />
419|         </LinearGradient>
420|       </Defs>
421|       <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeX)" />
422|       <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeY)" />
423|     </Svg>
424|   );
425| }
426| 
427| /** The calm heartbeat line under the welcome's title: coral into violet, still. */
428| export function HeartbeatLine() {
429|   return (
430|     <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 28, marginVertical: spacing.xs }}>
431|       <Svg width="100%" height="28" viewBox="0 0 342 28" preserveAspectRatio="none">
432|         <Defs>
433|           <LinearGradient id="beat" x1="0" y1="0" x2="1" y2="0">
434|             <Stop offset="0" stopColor={galaxy.food} stopOpacity="0" />
435|             <Stop offset="0.35" stopColor={galaxy.food} stopOpacity="0.9" />
436|             <Stop offset="0.65" stopColor={galaxy.move} stopOpacity="0.9" />
437|             <Stop offset="1" stopColor={galaxy.health} stopOpacity="0" />
438|           </LinearGradient>
439|         </Defs>
440|         <Path d="M0 15H140l7-9 8 17 7-13 5 5h175" stroke="url(#beat)" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
441|       </Svg>
442|     </View>
443|   );
444| }
445| 
446| /** A round medallion picture (a welcome option). */
447| export function Medallion({ source, size = 60 }: { source: ImageSourcePropType; size?: number }) {
448|   return (
449|     <Image
450|       source={source}
451|       accessible={false}
452|       accessibilityElementsHidden
453|       importantForAccessibility="no-hide-descendants"
454|       style={{ width: size, height: size, borderRadius: size / 2 }}
455|     />
456|   );
457| }
```

### FILE: src/components/GalaxyParts.tsx (commit f14a5655)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { Pressable, View } from 'react-native';
 3| import Svg, { Circle } from 'react-native-svg';
 4| 
 5| import { font, spacing, type } from '../theme';
 6| import { galaxy } from '../theme/galaxy';
 7| import { Text } from './typography';
 8| 
 9| /** A checkbox with its sentence, in the area's colors (a consent that must be ticked to go on). */
10| export function GCheckLine({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
11|   return (
12|     <Pressable
13|       onPress={() => onChange(!checked)}
14|       accessibilityRole="checkbox"
15|       accessibilityState={{ checked }}
16|       aria-checked={checked}
17|       accessibilityLabel={label}
18|       style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingVertical: spacing.xs }}
19|     >
20|       <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={26} color={checked ? galaxy.food : galaxy.textMuted} />
21|       <Text style={{ color: galaxy.text, fontSize: font.body, flex: 1, lineHeight: Math.round(font.body * 1.4) }}>{label}</Text>
22|     </Pressable>
23|   );
24| }
25| 
26| /**
27|  * The day's two rings (the proposal's «anillo doble»): outside, the meals logged; inside, the sets
28|  * done. The number in the middle is the day, not a percentage. Drawn at its real value (no animation),
29|  * and read out as one sentence.
30|  */
31| export function DayRing({ day, meals, routine, label, dayWord, ofTotal }: { day: number; meals: number; routine: number; label: string; dayWord: string; ofTotal: string }) {
32|   const size = 196;
33|   const stroke = 12;
34|   const outer = (size - stroke) / 2;
35|   const inner = outer - stroke - 6;
36|   const arc = (r: number, share: number) => {
37|     const length = 2 * Math.PI * r;
38|     const done = Math.max(0, Math.min(1, share)) * length;
39|     return { strokeDasharray: `${done} ${length}` };
40|   };
41|   return (
42|     <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignSelf: 'center', width: size, height: size }}>
43|       <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
44|         <Circle cx={size / 2} cy={size / 2} r={outer} stroke={galaxy.raised} strokeWidth={stroke} fill="none" />
45|         {meals > 0 && <Circle cx={size / 2} cy={size / 2} r={outer} stroke={galaxy.food} strokeWidth={stroke} fill="none" strokeLinecap="round" {...arc(outer, meals)} />}
46|         <Circle cx={size / 2} cy={size / 2} r={inner} stroke={galaxy.raised} strokeWidth={stroke} fill="none" />
47|         {routine > 0 && <Circle cx={size / 2} cy={size / 2} r={inner} stroke={galaxy.move} strokeWidth={stroke} fill="none" strokeLinecap="round" {...arc(inner, routine)} />}
48|       </Svg>
49|       <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
50|         <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{dayWord}</Text>
51|         <Text style={{ color: galaxy.text, ...type.display }}>{day}</Text>
52|         <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{ofTotal}</Text>
53|       </View>
54|     </View>
55|   );
56| }
```

### FILE: src/components/GlobalBottomNav.tsx (commit c6feed03)
```tsx
 1| import type { BottomTabBarProps } from 'expo-router/js-tabs';
 2| import { router } from 'expo-router';
 3| import { useTranslation } from 'react-i18next';
 4| 
 5| import {
 6|   ALL_TAB_ROUTES,
 7|   activeGlobalTab,
 8|   globalTabDestination,
 9|   showsGlobalTabBar,
10|   type AppTabRoute,
11| } from '../lib/bottomTabs';
12| import { EdTabBar } from './EdTabBar';
13| 
14| type GlobalBottomNavProps = {
15|   pathname: string;
16|   hasProfile: boolean;
17| };
18| 
19| /**
20|  * Mounts SW-16 under the root Stack without turning area-owned routes into tabs.
21|  * The synthetic tab state is intentional: route files and their history stay in
22|  * the root Stack, while the global shell remains a small, route-gated control.
23|  */
24| export function GlobalBottomNav({ pathname, hasProfile }: GlobalBottomNavProps) {
25|   const { t } = useTranslation();
26|   if (!showsGlobalTabBar(pathname)) return null;
27| 
28|   const active = activeGlobalTab(pathname);
29|   const names = active ? ALL_TAB_ROUTES : (['home', ...ALL_TAB_ROUTES] as const);
30|   const routes = names.map((name) => ({ key: `global-${name}`, name }));
31|   const activeName = active ?? 'home';
32|   const index = routes.findIndex((route) => route.name === activeName);
33|   const title = (name: string) => {
34|     if (name === 'home') return t('common.home');
35|     if (name === 'index') return t('tabs.macros');
36|     if (name === 'training') return t('tabs.exercises');
37|     // «Añadir» is the compact label approved for SW-16; screen readers retain «Registrar».
38|     if (name === 'log') return t('tabs.log');
39|     return t(`tabs.${name}` as 'tabs.plans' | 'tabs.coach' | 'tabs.progress' | 'tabs.settings');
40|   };
41|   const descriptors = Object.fromEntries(
42|     routes.map((route) => [
43|       route.key,
44|       {
45|         options: {
46|           title: title(route.name),
47|           tabBarAccessibilityLabel: title(route.name),
48|         },
49|       },
50|     ]),
51|   );
52|   const navigation = {
53|     emit: () => ({ defaultPrevented: false }),
54|     navigate: (name: string, params?: Record<string, unknown>) => {
55|       if ((ALL_TAB_ROUTES as readonly string[]).includes(name)) {
56|         const destination = globalTabDestination(name as AppTabRoute, hasProfile);
57|         if (typeof destination === 'string' && params) router.navigate({ pathname: destination, params } as never);
58|         else router.navigate(destination as never);
59|       }
60|     },
61|   };
62| 
63|   const props = {
64|     state: {
65|       stale: false,
66|       type: 'tab',
67|       key: 'global-bottom-nav',
68|       index: Math.max(0, index),
69|       routeNames: routes.map((route) => route.name),
70|       history: [],
71|       routes,
72|     },
73|     descriptors,
74|     navigation,
75|     insets: { top: 0, right: 0, bottom: 0, left: 0 },
76|   } as unknown as BottomTabBarProps;
77| 
78|   return <EdTabBar {...props} />;
79| }
```

### FILE: src/components/ListScreen.tsx (commit 45f8a3a1)
```tsx
 1| import type { ReactNode, Ref } from 'react';
 2| import { FlatList, StyleSheet, View, type FlatListProps, type StyleProp, type ViewStyle } from 'react-native';
 3| 
 4| import { radius, spacing, useColors } from '../theme';
 5| import { Divider } from './ui';
 6| 
 7| /**
 8|  * Virtualized counterpart of `Screen`: same background and padding, but rows are rendered on demand.
 9|  * Never nest it inside `Screen` (or any vertical ScrollView), that disables virtualization.
10|  * There is no `gap` here: FlatList would apply it between every row, so headers and sections space themselves.
11|  */
12| export function ListScreen<T>({ contentStyle, ref, ...rest }: FlatListProps<T> & { contentStyle?: StyleProp<ViewStyle>; ref?: Ref<FlatList<T>> }) {
13|   const c = useColors();
14|   return (
15|     <FlatList
16|       ref={ref}
17|       style={{ flex: 1, backgroundColor: c.background }}
18|       contentContainerStyle={[{ padding: spacing.lg, paddingBottom: spacing.xxl * 2 }, contentStyle]}
19|       keyboardShouldPersistTaps="handled"
20|       initialNumToRender={12}
21|       maxToRenderPerBatch={10}
22|       windowSize={11}
23|       {...rest}
24|     />
25|   );
26| }
27| 
28| /** One row of a `Card` split across list cells, so a long card can be virtualized row by row. */
29| export function CardRow({ first, last, children }: { first: boolean; last: boolean; children: ReactNode }) {
30|   const c = useColors();
31|   const edge = StyleSheet.hairlineWidth;
32|   return (
33|     <View
34|       style={[
35|         { backgroundColor: c.surface, borderColor: c.border, borderLeftWidth: edge, borderRightWidth: edge, paddingHorizontal: spacing.lg },
36|         first && { borderTopWidth: edge, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingTop: spacing.xs },
37|         last && { borderBottomWidth: edge, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, paddingBottom: spacing.xs },
38|       ]}
39|     >
40|       {!first && <Divider />}
41|       {children}
42|     </View>
43|   );
44| }
```

### FILE: src/components/LogoCEntrance.tsx (commit 9770723f)
```tsx
 1| import { useEffect, useState } from 'react';
 2| import { Animated, Easing, Image, View } from 'react-native';
 3| 
 4| import { NATIVE_DRIVER, useReducedMotionKnown } from '../lib/motion';
 5| import { useIsLight } from '../theme';
 6| import { LOGO_C_LAYERS } from './paqueteUnico';
 7| 
 8| /**
 9|  * Entrance of the logo C (guion C2: assets/ui/paquete-unico-2026-11-30/A-C/SPEC-MOVIMIENTO-LOGO-C.md), 560 ms, once, no loop:
10|  *   0-120 ms    the shadow goes from 0 to 0.55 of opacity, without moving;
11|  *   60-300 ms   C and frame: scale 0.96 -> 1 and opacity 0 -> 1, curve cubic-bezier(.2,.8,.2,1);
12|  *   180-420 ms  F: scale 0.97 -> 1 and opacity 0 -> 1, same centre and final position;
13|  *   340-560 ms  the glint crosses once, at most 0.18 of opacity;
14|  *   560 ms      the sum of the layers gives way to the exact master, so the last frame is the approved file.
15|  * With «Reducir movimiento» (the person's setting or the phone's) nothing runs: the exact master is shown from the first frame.
16|  * On a dark background the logo sits on the cream safety disc of `B-logo-C-contraste/aplicacion-dark-1024.png` (the green F is lost on forest green);
17|  * the geometry and colours of the layers never change. Decorative: the brand name sits next to it as text.
18|  *
19|  * It uses React Native's `Animated` (like ExerciseImage and Confetti) and the app's `useReducedMotion`; the app does not animate with Reanimated.
20|  */
21| export const LOGO_C_DURATION_MS = 560;
22| /** The master canvas is 1024 px; the cream disc of the dark application is 800 px wide, centred. */
23| const DISC = 800 / 1024;
24| const CREAM = '#F4EBDD';
25| const SPREAD = Easing.bezier(0.2, 0.8, 0.2, 1);
26| 
27| export function LogoCEntrance({ size = 120 }: { size?: number }) {
28|   // null until the phone has said whether it wants less motion: nothing is drawn for that instant, so a «Remove animations»
29|   // phone never sees a first animated frame (ChatGPT review, 30 Nov).
30|   const known = useReducedMotionKnown();
31|   const reduced = known === true;
32|   const light = useIsLight();
33|   const [done, setDone] = useState(false);
34|   const [t] = useState(() => new Animated.Value(0));
35| 
36|   useEffect(() => {
37|     if (known !== false) return;
38|     t.setValue(0);
39|     const run = Animated.timing(t, { toValue: LOGO_C_DURATION_MS, duration: LOGO_C_DURATION_MS, easing: Easing.linear, useNativeDriver: NATIVE_DRIVER });
40|     run.start(({ finished }) => finished && setDone(true));
41|     return () => run.stop();
42|   }, [known, t]);
43| 
44|   const layer = { position: 'absolute', left: 0, top: 0, width: size, height: size } as const;
45|   // The native driver ignores `easing` in interpolate («Interpolation property 'easing' is not supported», Android, 30 Nov):
46|   // the curve is sampled into 12 linear steps instead, which the native driver supports.
47|   const range = (from: number, to: number, a: number, b: number, easing?: (x: number) => number) => {
48|     if (!easing) return t.interpolate({ inputRange: [from, to], outputRange: [a, b], extrapolate: 'clamp' });
49|     const steps = 12;
50|     const xs = Array.from({ length: steps + 1 }, (_, i) => i / steps);
51|     return t.interpolate({ inputRange: xs.map((x) => from + (to - from) * x), outputRange: xs.map((x) => a + (b - a) * easing(x)), extrapolate: 'clamp' });
52|   };
53|   const hide = { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
54| 
55|   return (
56|     <View {...hide} style={{ width: size, height: size }} testID="logo-c-entrance">
57|       {!light && (
58|         <View style={{ position: 'absolute', left: size * (1 - DISC) / 2, top: size * (1 - DISC) / 2 + size * 0.001, width: size * DISC, height: size * DISC, borderRadius: size, backgroundColor: CREAM }} />
59|       )}
60|       {known === null ? null : reduced || done ? (
61|         <Image accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={LOGO_C_LAYERS.master} style={layer} testID="logo-c-master" />
62|       ) : (
63|         <>
64|           <Animated.Image accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={LOGO_C_LAYERS.shadow} style={[layer, { opacity: range(0, 120, 0, 0.55) }]} testID="logo-c-shadow" />
65|           <Animated.Image
66|             {...hide}
67|             source={LOGO_C_LAYERS.c}
68|             style={[layer, { opacity: range(60, 300, 0, 1, SPREAD), transform: [{ scale: range(60, 300, 0.96, 1, SPREAD) }] }]}
69|             testID="logo-c-c"
70|           />
71|           <Animated.Image
72|             {...hide}
73|             source={LOGO_C_LAYERS.f}
74|             style={[layer, { opacity: range(180, 420, 0, 1, SPREAD), transform: [{ scale: range(180, 420, 0.97, 1, SPREAD) }] }]}
75|             testID="logo-c-f"
76|           />
77|           <Animated.Image
78|             {...hide}
79|             source={LOGO_C_LAYERS.glint}
80|             style={[layer, { opacity: t.interpolate({ inputRange: [340, 450, 560], outputRange: [0, 0.18, 0], extrapolate: 'clamp' }) }]}
81|             testID="logo-c-glint"
82|           />
83|         </>
84|       )}
85|     </View>
86|   );
87| }
```

### FILE: src/components/RegistrarGlyph.tsx (commit 9770723f)
```tsx
  1| import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
  2| 
  3| // GENERATED from the approved SVGs in assets/icons/registrar/ (owner-approved bytes). Path data and
  4| // numbers are unchanged; only gradient ids are prefixed per icon (ids are document-wide on the web).
  5| // The glyphs are decorative: the button's text is its accessible name.
  6| 
  7| export type GlyphProps = { size: number };
  8| 
  9| const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const, focusable: false };
 10| 
 11| /** registrar-arma-tu-plato: registrar-arma-tu-plato/registrar-arma-tu-plato.svg (sha256 954faff3aa82231c4531ee950abf214523ea1b2952d245b58f9fbfa6ccf06c69). */
 12| function ArmaTuPlato({ size }: GlyphProps) {
 13|   return (
 14|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 15|       <Defs><RadialGradient id="armatuplato-c" cx="35%" cy="28%"><Stop offset="0" stopColor="#fffdf7" /><Stop offset="1" stopColor="#d9cdbd" /></RadialGradient><LinearGradient id="armatuplato-m" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f3ebde" /><Stop offset=".5" stopColor="#9f9589" /><Stop offset="1" stopColor="#ddd2c5" /></LinearGradient></Defs><Circle cx="12" cy="12" r="7.3" fill="url(#armatuplato-c)" stroke="#a89c8d" strokeWidth="1.4" /><Circle cx="12" cy="12" r="4.5" fill="none" stroke="#c3b6a6" /><Path d="M3.2 5v14M1.8 5v5M4.6 5v5M20.8 5v14M19.2 5v6.2c0 1 .7 1.8 1.6 1.8" fill="none" stroke="url(#armatuplato-m)" strokeWidth="1.3" strokeLinecap="round" /><Path d="M8.5 12h7" stroke="#bd4425" strokeWidth="1.2" strokeLinecap="round" />
 16|     </Svg>
 17|   );
 18| }
 19| 
 20| /** registrar-foto-para-despues: registrar-foto-para-despues/registrar-foto-para-despues.svg (sha256 f04a9cd08befade44e2d8e91356b474a9849061f58a6a2dd7f8d5600f9977040). */
 21| function FotoParaDespues({ size }: GlyphProps) {
 22|   return (
 23|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 24|       <Defs><LinearGradient id="fotoparadesp-c" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#fffaf0" /><Stop offset="1" stopColor="#dcd1c1" /></LinearGradient><LinearGradient id="fotoparadesp-g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2b604d" /><Stop offset="1" stopColor="#123a2f" /></LinearGradient></Defs><Rect x="3" y="5" width="13" height="15" rx="1.5" fill="url(#fotoparadesp-c)" stroke="#a3998c" transform="rotate(-6 9.5 12.5)" /><Rect x="5" y="7" width="9" height="8" rx=".8" fill="#dce7df" /><Path d="m6 14 2.7-3 1.8 1.8 2.5-3 1 1.2" fill="none" stroke="#648775" strokeWidth="1.1" /><Circle cx="17.2" cy="9.2" r="4.4" fill="url(#fotoparadesp-g)" stroke="#a99d8e" /><Path d="M17.2 6.5v3l2 1.2" fill="none" stroke="#fff8ed" strokeWidth="1.25" strokeLinecap="round" /><Circle cx="17.2" cy="9.2" r=".7" fill="#bd4425" />
 25|     </Svg>
 26|   );
 27| }
 28| 
 29| /** registrar-favoritos: registrar-favoritos/registrar-favoritos.svg (sha256 9dadcd8d1f90020a7f3fa69a359f67c6c18516ceb875938e9c98f357abf38ef7). */
 30| function Favoritos({ size }: GlyphProps) {
 31|   return (
 32|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 33|       <Defs><LinearGradient id="favoritos-m" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f5eee2" /><Stop offset=".5" stopColor="#a89b8d" /><Stop offset="1" stopColor="#ddd3c5" /></LinearGradient><LinearGradient id="favoritos-t" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#d35b3a" /><Stop offset="1" stopColor="#a9341d" /></LinearGradient></Defs><Path d="M12 20.1 4.1 12.7C.2 9.1 2.7 3.2 7.5 3.2c2 0 3.4 1 4.5 2.3 1.1-1.3 2.5-2.3 4.5-2.3 4.8 0 7.3 5.9 3.4 9.5Z" fill="url(#favoritos-m)" /><Path d="M12 18.1 5.5 12C2.7 9.4 4.4 5.2 7.7 5.2c1.8 0 3.1 1 4.3 2.7 1.2-1.7 2.5-2.7 4.3-2.7 3.3 0 5 4.2 2.2 6.8Z" fill="url(#favoritos-t)" />
 34|     </Svg>
 35|   );
 36| }
 37| 
 38| /** registrar-comidas-guardadas: registrar-comidas-guardadas/registrar-comidas-guardadas.svg (sha256 78007e8c644de031ebc16fe98879c8118bb108687a1cb97171e7db5691216d9c). */
 39| function ComidasGuardadas({ size }: GlyphProps) {
 40|   return (
 41|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 42|       <Defs><LinearGradient id="comidasguard-c" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#fffaf0" /><Stop offset="1" stopColor="#ded2c1" /></LinearGradient><LinearGradient id="comidasguard-g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2c604d" /><Stop offset="1" stopColor="#123a2f" /></LinearGradient></Defs><Rect x="3" y="5" width="18" height="15" rx="3" fill="url(#comidasguard-c)" stroke="#9e9285" /><Path d="M3.8 9h16.4" stroke="#a89b8c" strokeWidth="1.5" /><Circle cx="11" cy="14" r="3.2" fill="none" stroke="#bd4425" strokeWidth="1.4" /><Path d="M16 3v14l-2.2-1.7-2.2 1.7V3Z" fill="url(#comidasguard-g)" stroke="#0c2d25" />
 43|     </Svg>
 44|   );
 45| }
 46| 
 47| /** registrar-copiar-dia: registrar-copiar-dia/registrar-copiar-dia.svg (sha256 a6e4d9649f9c285303c59cd2360ddce15e3c6e0f1fa0900385279b5bcf9c94a0). */
 48| function CopiarDia({ size }: GlyphProps) {
 49|   return (
 50|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 51|       <Defs><LinearGradient id="copiardia-c" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#fffaf0" /><Stop offset="1" stopColor="#ddd2c2" /></LinearGradient><LinearGradient id="copiardia-g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2b604d" /><Stop offset="1" stopColor="#123a2f" /></LinearGradient></Defs><Rect x="6" y="3" width="14" height="15" rx="2" fill="url(#copiardia-g)" opacity=".72" /><Rect x="3" y="6" width="15" height="15" rx="2.2" fill="url(#copiardia-c)" stroke="#9f9486" /><Path d="M3 10h15" stroke="#bd4425" strokeWidth="1.7" /><Path d="M7 4v4M14 4v4" stroke="#ded5c8" strokeWidth="2.2" strokeLinecap="round" /><Circle cx="7" cy="14" r="1.2" fill="#2a5c49" /><Circle cx="11" cy="14" r="1.2" fill="#bd4425" /><Circle cx="15" cy="14" r="1.2" fill="#2a5c49" />
 52|     </Svg>
 53|   );
 54| }
 55| 
 56| /** registrar-crear-alimento: registrar-crear-alimento/registrar-crear-alimento.svg (sha256 b5a87039b46e43d9c2f0a1bb42e90fe99f91a2332a6b7b58cf0205bbd0f350bc). */
 57| function CrearAlimento({ size }: GlyphProps) {
 58|   return (
 59|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 60|       <Defs><LinearGradient id="crearaliment-g" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#6f9f86" /><Stop offset="1" stopColor="#2b624e" /></LinearGradient><LinearGradient id="crearaliment-m" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f2eadc" /><Stop offset=".5" stopColor="#9b9185" /><Stop offset="1" stopColor="#ddd2c5" /></LinearGradient></Defs><Rect x="3" y="3" width="14" height="18" rx="2.4" fill="url(#crearaliment-g)" stroke="#d8d5ca" strokeWidth=".8" /><Path d="M6 3v18" stroke="#b9cbbf" /><Path d="m10 15 8.8-8.8 2 2-8.8 8.8-3 .9Z" fill="url(#crearaliment-m)" /><Path d="m18.8 6.2 2 2" stroke="#bd4425" strokeWidth="1.4" />
 61|     </Svg>
 62|   );
 63| }
 64| 
 65| /** registrar-crear-receta: registrar-crear-receta/registrar-crear-receta.svg (sha256 5bb3081f104c2d0304f7c3ce06001524ce4e041f026eabfdf7becf7bc842c64a). */
 66| function CrearReceta({ size }: GlyphProps) {
 67|   return (
 68|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 69|       <Defs><LinearGradient id="crearreceta-c" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#fffaf0" /><Stop offset="1" stopColor="#ded2c0" /></LinearGradient><LinearGradient id="crearreceta-g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2b604d" /><Stop offset="1" stopColor="#12392e" /></LinearGradient></Defs><Path d="M3 4.3C6.6 3.3 9.6 4 12 6v15c-2.5-2-5.5-2.7-9-1.7Z" fill="url(#crearreceta-c)" stroke="#a99d8f" /><Path d="M21 4.3C17.4 3.3 14.4 4 12 6v15c2.5-2 5.5-2.7 9-1.7Z" fill="url(#crearreceta-c)" stroke="#a99d8f" /><Path d="M12 6v15" stroke="url(#crearreceta-g)" strokeWidth="1.5" /><Path d="M7 9h2.8M14.2 9H17M6.5 12h3.3M14.2 12h3.3" stroke="#687a70" strokeLinecap="round" /><Path d="M17.5 4.4v5l-1.5-1-1.5 1v-5" fill="#bd4425" />
 70|     </Svg>
 71|   );
 72| }
 73| 
 74| /** registrar-buscar: registrar-buscar/registrar-buscar.svg (sha256 175501a3893f53b07b0ac1501abd24a4eb4be12fdb7c391415798e21aa7483f5). */
 75| function Buscar({ size }: GlyphProps) {
 76|   return (
 77|     <Svg width={size} height={size} viewBox="0 0 24 24" {...HIDDEN}>
 78|       <Defs><LinearGradient id="buscar-m" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#f1e9dc" /><Stop offset=".48" stopColor="#9d9387" /><Stop offset="1" stopColor="#d9cec0" /></LinearGradient><LinearGradient id="buscar-g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#285b49" /><Stop offset="1" stopColor="#123a2f" /></LinearGradient></Defs><Circle cx="10" cy="10" r="6.8" fill="none" stroke="url(#buscar-m)" strokeWidth="2.7" /><Circle cx="10" cy="10" r="4.9" fill="#dce8e3" fillOpacity=".35" /><Path d="m14.9 14.9 5.7 5.7" stroke="url(#buscar-m)" strokeWidth="3.1" strokeLinecap="round" /><Path d="m16.3 16.3 4.3 4.3" stroke="url(#buscar-g)" strokeWidth="2" strokeLinecap="round" /><Path d="M16 16.1h1.9" stroke="#bd4425" strokeWidth="1.2" />
 79|     </Svg>
 80|   );
 81| }
 82| 
 83| export const REGISTRAR_GLYPHS = {
 84|   'registrar-arma-tu-plato': ArmaTuPlato,
 85|   'registrar-foto-para-despues': FotoParaDespues,
 86|   'registrar-favoritos': Favoritos,
 87|   'registrar-comidas-guardadas': ComidasGuardadas,
 88|   'registrar-copiar-dia': CopiarDia,
 89|   'registrar-crear-alimento': CrearAlimento,
 90|   'registrar-crear-receta': CrearReceta,
 91|   'registrar-buscar': Buscar,
 92| } as const;
 93| 
 94| export type RegistrarGlyphId = keyof typeof REGISTRAR_GLYPHS;
 95| 
 96| /** One of the approved 24-unit glyphs at `size` points (20 to 24 in «Añadir comida»). */
 97| export function RegistrarGlyph({ id, size = 22 }: { id: RegistrarGlyphId; size?: number }) {
 98|   const Glyph = REGISTRAR_GLYPHS[id];
 99|   return <Glyph size={size} />;
100| }
```

### FILE: src/components/RetoDayCard.tsx (commit 92511914)
```tsx
 1| import { useTranslation } from 'react-i18next';
 2| import { View } from 'react-native';
 3| 
 4| import { Text } from './typography';
 5| import { Button, Card } from './ui';
 6| import { type, useColors } from '../theme';
 7| 
 8| /**
 9|  * L2-23: «Día N de tu reto» on Hoy, while a challenge is running: the day, the meal of that day that fits this time and its
10|  * foods, and a button that opens the challenge on that day. The day's tip is the 8:00 notification's: it is not repeated here.
11|  */
12| export function RetoDayCard({ day, mealLabel, foods, onOpen }: { day: number; mealLabel: string | null; foods: string[]; onOpen: () => void }) {
13|   const { t } = useTranslation();
14|   const c = useColors();
15|   return (
16|     <View testID="reto-day-card">
17|     <Card style={{ gap: 8 }}>
18|       <Text accessibilityRole="header" style={{ color: c.text, ...type.title }}>
19|         {t('retoToday.title', { day })}
20|       </Text>
21|       {mealLabel ? (
22|         <View style={{ gap: 2 }}>
23|           <Text style={{ color: c.textMuted, ...type.label }}>{t('retoToday.meal', { meal: mealLabel })}</Text>
24|           {foods.length > 0 ? <Text style={{ color: c.text, ...type.body }}>{foods.join(', ')}</Text> : null}
25|         </View>
26|       ) : null}
27|       <Button title={t('retoToday.open', { day })} icon="calendar-outline" variant="secondary" onPress={onOpen} />
28|     </Card>
29|     </View>
30|   );
31| }
```

### FILE: src/components/ScanOverlay.tsx (commit 9770723f)
```tsx
 1| import { useEffect, useState } from 'react';
 2| import { Animated, Easing, View, type LayoutChangeEvent } from 'react-native';
 3| 
 4| import { NATIVE_DRIVER, useReducedMotion } from '../lib/motion';
 5| 
 6| const NEON = '#35F0D0';
 7| const CORNER = 26;
 8| 
 9| /**
10|  * Scanner drawn over the photo while it is analyzed: a sweeping neon line and a radar pulse. It only
11|  * says "working"; there is no percentage because the server doesn't report progress. Decorative:
12|  * hidden from screen readers (the status text below the photo is what they read). With reduced
13|  * motion only the still frame is drawn.
14|  */
15| export function ScanOverlay() {
16|   const reduced = useReducedMotion();
17|   const [height, setHeight] = useState(0);
18|   const [sweep] = useState(() => new Animated.Value(0));
19|   const [pulse] = useState(() => new Animated.Value(0));
20| 
21|   useEffect(() => {
22|     if (reduced) return;
23|     const loop = Animated.parallel([
24|       Animated.loop(
25|         Animated.sequence([
26|           Animated.timing(sweep, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
27|           Animated.timing(sweep, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
28|         ]),
29|       ),
30|       Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER })),
31|     ]);
32|     loop.start();
33|     return () => loop.stop();
34|   }, [reduced, sweep, pulse]);
35| 
36|   const onLayout = (e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height);
37|   const corner = (position: object, edges: object) => (
38|     <View style={{ position: 'absolute', width: CORNER, height: CORNER, borderColor: NEON, ...position, ...edges }} />
39|   );
40| 
41|   return (
42|     <View
43|       onLayout={onLayout}
44|       pointerEvents="none"
45|       accessibilityElementsHidden
46|       importantForAccessibility="no-hide-descendants"
47|       style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.22)' }}
48|     >
49|       {corner({ top: 12, left: 12 }, { borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 })}
50|       {corner({ top: 12, right: 12 }, { borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 })}
51|       {corner({ bottom: 12, left: 12 }, { borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 })}
52|       {corner({ bottom: 12, right: 12 }, { borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 })}
53| 
54|       {!reduced && height > 0 && (
55|         <>
56|           <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
57|             <Animated.View
58|               style={{
59|                 width: height * 0.7,
60|                 height: height * 0.7,
61|                 borderRadius: height,
62|                 borderWidth: 2,
63|                 borderColor: NEON,
64|                 opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
65|                 transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
66|               }}
67|             />
68|           </View>
69|           <Animated.View
70|             style={{
71|               position: 'absolute',
72|               left: 16,
73|               right: 16,
74|               top: 0,
75|               height: 3,
76|               borderRadius: 2,
77|               backgroundColor: NEON,
78|               shadowColor: NEON,
79|               shadowOpacity: 0.9,
80|               shadowRadius: 10,
81|               shadowOffset: { width: 0, height: 0 },
82|               elevation: 6,
83|               transform: [{ translateY: sweep.interpolate({ inputRange: [0, 1], outputRange: [16, height - 19] }) }],
84|             }}
85|           />
86|         </>
87|       )}
88|     </View>
89|   );
90| }
```

### FILE: src/components/ScreenImage.tsx (commit 9ca91ecf)
```tsx
 1| import { Image, View, type ImageProps, type StyleProp, type ViewStyle } from 'react-native';
 2| 
 3| import { useHeavyMediaVisible } from '../lib/heavyMedia';
 4| 
 5| /**
 6|  * React Native's Image, drawn only while it can be seen (src/lib/heavyMedia.ts): while its screen is under another one,
 7|  * or another app is open on top, an empty box with the same style keeps the layout and the decoded bitmap is let go.
 8|  * Android only; on iOS and the web it is always the Image.
 9|  */
10| export function ScreenImage(props: ImageProps) {
11|   const visible = useHeavyMediaVisible();
12|   if (visible) return <Image {...props} />;
13|   return (
14|     <View
15|       style={props.style as StyleProp<ViewStyle>}
16|       testID={props.testID}
17|       accessible={false}
18|       importantForAccessibility="no-hide-descendants"
19|     />
20|   );
21| }
```

### FILE: src/components/TabIcon.tsx (commit 9770723f)
```tsx
 1| import type { ColorValue } from 'react-native';
 2| import Svg, { Circle, Path, Rect } from 'react-native-svg';
 3| 
 4| import { decorativeSvgProps } from '../lib/decorativeSvg';
 5| 
 6| /**
 7|  * The tab bar icons, v2 (ChatGPT, approved 26 Nov 2026; assets/ui/revision-editorial-2026-11-26/tipo-nav-v2/iconos/*.svg,
 8|  * viewBox 24, no text). One outline per tab, the same shape in both states: the active one is drawn at 2.3 and the inactive
 9|  * at 1.8, in the tab's tint, so the state does not rely on color alone. Calendar (Hoy), bars with a trend line (Progreso),
10|  * conversation with a person (Coach), gear (Ajustes) and plus (Registrar, inside its round button).
11|  */
12| export type TabIconName = 'hoy' | 'progreso' | 'coach' | 'ajustes' | 'registrar';
13| 
14| function Shape({ name }: { name: TabIconName }) {
15|   switch (name) {
16|     case 'hoy':
17|       return (
18|         <>
19|           <Rect x={3} y={4.5} width={18} height={16.5} rx={3} />
20|           <Path d="M7.5 2.5v4M16.5 2.5v4M3 9.5h18" />
21|           <Path d="M7.5 13.5h3v3h-3zM14 13.5h3v3h-3z" />
22|         </>
23|       );
24|     case 'progreso':
25|       return (
26|         <>
27|           <Path d="M3 20.5h18" />
28|           <Rect x={4.5} y={13} width={3} height={7.5} rx={1} />
29|           <Rect x={10.5} y={9} width={3} height={11.5} rx={1} />
30|           <Rect x={16.5} y={4.5} width={3} height={16} rx={1} />
31|           <Path d="m5 10 6-5 4 2 4-4" />
32|         </>
33|       );
34|     case 'coach':
35|       return (
36|         <>
37|           <Path d="M4 4.5h16v13H9.5L4 21v-16.5Z" />
38|           <Circle cx={12} cy={9} r={2.1} />
39|           <Path d="M8.2 15c.45-1.7 1.8-2.6 3.8-2.6s3.35.9 3.8 2.6" />
40|         </>
41|       );
42|     case 'ajustes':
43|       return (
44|         <>
45|           <Path d="M10.2 2.5h3.6l.55 2.1 1.8.75 1.9-1.1 2.55 2.55-1.1 1.9.75 1.8 2.1.55v3.6l-2.1.55-.75 1.8 1.1 1.9-2.55 2.55-1.9-1.1-1.8.75-.55 2.1h-3.6l-.55-2.1-1.8-.75-1.9 1.1-2.55-2.55 1.1-1.9-.75-1.8-2.1-.55v-3.6l2.1-.55.75-1.8-1.1-1.9 2.55-2.55 1.9 1.1 1.8-.75.55-2.1Z" />
46|           <Circle cx={12} cy={12} r={3} />
47|         </>
48|       );
49|     case 'registrar':
50|       return <Path d="M12 4v16M4 12h16" />;
51|   }
52| }
53| 
54| export function TabIcon({
55|   name,
56|   color,
57|   size = 24,
58|   focused = false,
59| }: {
60|   name: TabIconName;
61|   color: ColorValue;
62|   size?: number;
63|   focused?: boolean;
64| }) {
65|   return (
66|     <Svg width={size} height={size} viewBox="0 0 24 24" {...decorativeSvgProps} fill="none" stroke={color} strokeWidth={focused ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
67|       <Shape name={name} />
68|     </Svg>
69|   );
70| }
```

### FILE: src/components/TopInsetCover.tsx (commit 9770723f)
```tsx
 1| import { View } from "react-native";
 2| import { useSafeAreaInsets } from "react-native-safe-area-context";
 3| 
 4| /**
 5|  * A solid strip the height of the top safe-area inset, laid over the top of a full screen that scrolls under a
 6|  * translucent status bar (Android, no native header). Without it the content, which starts below the inset, scrolls up
 7|  * behind the clock and icons. Touches pass through; nothing moves, because it is absolute.
 8|  */
 9| export function TopInsetCover({ color }: { color: string }) {
10|   const { top } = useSafeAreaInsets();
11|   if (top <= 0) return null;
12|   return (
13|     <View
14|       pointerEvents="none"
15|       accessibilityElementsHidden
16|       importantForAccessibility="no-hide-descendants"
17|       testID="top-inset-cover"
18|       style={{
19|         position: "absolute",
20|         top: 0,
21|         left: 0,
22|         right: 0,
23|         height: top,
24|         backgroundColor: color,
25|         zIndex: 10,
26|         elevation: 10,
27|       }}
28|     />
29|   );
30| }
```

### FILE: src/components/ajustesEditorial.tsx (commit 81abab8b)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { createContext, useContext, type ReactNode } from 'react';
  3| import type { ImageSourcePropType } from 'react-native';
  4| import { Pressable, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| 
  7| import { edType, FONT_FAMILY, isWide, useColors, useIsLight } from '../theme';
  8| import { CoverPhoto, DisplayText, ED, EdCard, EdSectionTitle } from './editorial';
  9| import { ED_PHOTOS } from './editorialPhotos';
 10| import { Text } from './typography';
 11| import { ScreenImage } from './ScreenImage';
 12| 
 13| /** The band that holds ChatGPT's approved photo of «Ajustes» (10: phone, glass and notebook), in the dark design. */
 14| export function SettingsPhotoBand() {
 15|   const c = useColors();
 16|   return (
 17|     <View style={{ height: 190, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder }}>
 18|       <CoverPhoto source={ED_PHOTOS.settings.large} ratio={ED_PHOTOS.settings.ratio} focusX={0.5} focusY={0.5} />
 19|     </View>
 20|   );
 21| }
 22| 
 23| /** The top of the light «Ajustes»: the same photo across the full width (under the status bar), then the title and subtitle. */
 24| export function SettingsHeroLight({ title, subtitle }: { title: string; subtitle: string }) {
 25|   const c = useColors();
 26|   const insets = useSafeAreaInsets();
 27|   const { width } = useWindowDimensions();
 28|   return (
 29|     <View style={{ gap: 4 }}>
 30|       <View style={{ height: 190 + insets.top, backgroundColor: c.edTile }}>
 31|         <CoverPhoto source={ED_PHOTOS.settings.large} ratio={ED_PHOTOS.settings.ratio} focusX={0.5} focusY={0.3} />
 32|       </View>
 33|       <View style={{ paddingHorizontal: ED.inset, paddingTop: 12, gap: 4 }}>
 34|         <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle', { wide: isWide(width) })]}>
 35|           {title}
 36|         </DisplayText>
 37|         <Text style={[{ color: c.textMuted }, edType('body')]}>{subtitle}</Text>
 38|       </View>
 39|     </View>
 40|   );
 41| }
 42| 
 43| /**
 44|  * A section. Dark: its serif title in mint and a card with its rows. Light: a bold sans title and the rows on the page,
 45|  * separated by fine lines, as in the approved light design.
 46|  */
 47| /** With `leadCell` every row of the section keeps its mark in a 56 dp wide cell, so a row with an object picture lines up with the others. */
 48| const SectionLeadCell = createContext(false);
 49| 
 50| export function SettingsSection({ title, children, leadCell }: { title: string; children: ReactNode; leadCell?: boolean }) {
 51|   const inner = <SettingsSectionBody title={title}>{children}</SettingsSectionBody>;
 52|   return leadCell ? <SectionLeadCell.Provider value>{inner}</SectionLeadCell.Provider> : inner;
 53| }
 54| 
 55| function SettingsSectionBody({ title, children }: { title: string; children: ReactNode }) {
 56|   const c = useColors();
 57|   const light = useIsLight();
 58|   if (light) {
 59|     return (
 60|       <View style={{ gap: 4 }}>
 61|         <Text accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), { fontFamily: FONT_FAMILY, fontWeight: '600' }]}>
 62|           {title}
 63|         </Text>
 64|         <View style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.edBorder }}>{children}</View>
 65|       </View>
 66|     );
 67|   }
 68|   return (
 69|     <View style={{ gap: ED.gap }}>
 70|       <EdSectionTitle style={{ color: c.edMint }}>{title}</EdSectionTitle>
 71|       <EdCard style={{ paddingVertical: 4, paddingHorizontal: ED.padCompact }}>{children}</EdCard>
 72|     </View>
 73|   );
 74| }
 75| 
 76| /** A row that opens something: icon, title, chevron (48+ tall). */
 77| export function SettingsRow({
 78|   icon,
 79|   title,
 80|   onPress,
 81|   last = false,
 82|   image,
 83| }: {
 84|   icon: keyof typeof Ionicons.glyphMap;
 85|   title: string;
 86|   onPress: () => void;
 87|   last?: boolean;
 88|   /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon (kept as the fallback). */
 89|   image?: ImageSourcePropType;
 90| }) {
 91|   const c = useColors();
 92|   const cell = useContext(SectionLeadCell) || !!image;
 93|   return (
 94|     <Pressable
 95|       onPress={onPress}
 96|       accessibilityRole="button"
 97|       accessibilityLabel={title}
 98|       style={({ pressed }) => ({
 99|         minHeight: 56,
100|         flexDirection: 'row',
101|         alignItems: 'center',
102|         gap: 16,
103|         borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
104|         borderBottomColor: c.edBorder,
105|         opacity: pressed ? 0.7 : 1,
106|       })}
107|     >
108|       {cell ? (
109|         <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
110|           {image ? (
111|             <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
112|           ) : (
113|             <Ionicons name={icon} size={28} color={c.text} />
114|           )}
115|         </View>
116|       ) : (
117|         <Ionicons name={icon} size={28} color={c.text} />
118|       )}
119|       <Text style={[{ flex: 1, color: c.text }, edType('label')]}>{title}</Text>
120|       <Ionicons name="chevron-forward" size={24} color={c.text} />
121|     </Pressable>
122|   );
123| }
124| 
125| /**
126|  * A row with a switch that only shows a setting the phone owns (reduce motion, dark appearance): the app follows the phone,
127|  * so the switch is read-only and the row says where it is changed. The state is also said in words for screen readers.
128|  */
129| export function SystemSettingRow({
130|   icon,
131|   title,
132|   hint,
133|   on,
134|   stateLabel,
135|   last = false,
136|   image,
137| }: {
138|   icon: keyof typeof Ionicons.glyphMap;
139|   /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon. */
140|   image?: ImageSourcePropType;
141|   title: string;
142|   hint: string;
143|   on: boolean;
144|   stateLabel: string;
145|   last?: boolean;
146| }) {
147|   const c = useColors();
148|   const light = useIsLight();
149|   return (
150|     <View
151|       // One stop for TalkBack (QA 39/41 D3): the row is the switch, named by its text, with its state; the native Switch
152|       // below is hidden and carries no name of its own, so the name is not heard twice.
153|       accessible
154|       accessibilityLabel={title}
155|       accessibilityHint={`${stateLabel}. ${hint}`}
156|       accessibilityRole="switch"
157|       accessibilityState={{ checked: on, disabled: true }}
158|       style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.edBorder }}
159|     >
160|       {image ? (
161|         <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
162|           <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
163|         </View>
164|       ) : (
165|         <Ionicons name={icon} size={28} color={c.text} accessible={false} importantForAccessibility="no" />
166|       )}
167|       <View style={{ flex: 1, gap: 2 }}>
168|         <Text style={[{ color: c.text }, edType('label')]}>{title}</Text>
169|         <Text style={[{ color: c.textMuted }, edType('note')]}>{hint}</Text>
170|       </View>
171|       <Switch
172|         value={on}
173|         disabled
174|         accessible={false}
175|         importantForAccessibility="no-hide-descendants"
176|         trackColor={{ true: c.edMint, false: light ? c.edBorder : c.edTile }}
177|         thumbColor={light ? '#FFFFFF' : c.edCream}
178|       />
179|     </View>
180|   );
181| }
```

### FILE: src/components/approvedObjects.ts (commit 9770723f)
```ts
  1| import type { ImageSourcePropType } from 'react-native';
  2| 
  3| /*
  4|  * Approved object pictures (ChatGPT, owner's approvals of 29 Nov 2026; assets/ui/fase2-calidad-global/ENTREGA-APROBADA-OBJETOS-01.md).
  5|  * The bytes are the delivered production files, never recompressed; the large originals and masters are not bundled.
  6|  * Decorative: the text label always sits next to them. the V1 «comidas-guardadas» picture is replaced by V2 and never used.
  7|  */
  8| 
  9| /**
 10|  * Hoy «Herramientas»: Ayuno (ChatGPT's 512 px WebP derivative, delivered 29 Nov in place of the 1.5 MB PNG), Rutinas (Higgsfield icon, 30 Nov),
 11|  * and P-REV-PROT V1 (approved 29 Nov): Revisión semanal and Proteína por comida, the 168 px files (sharp up to density 3 at 56 dp).
 12|  */
 13| export const TOOL_OBJECTS = {
 14|   fasting: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v1/ayuno-512.webp') as ImageSourcePropType,
 15|   review: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/revision-semanal-168.png') as ImageSourcePropType,
 16|   proteinSplit: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/proteina-por-comida-168.png') as ImageSourcePropType,
 17|   routines: require('../../assets/ui/higgsfield-iconos-2026-11-30/rutinas.webp') as ImageSourcePropType,
 18| };
 19| 
 20| export type EmptyObject = { size1x: ImageSourcePropType; size2x: ImageSourcePropType };
 21| 
 22| /** Empty states, V2: shown at 112 dp, the 112 px file at density 1 and the 168 px file above it. */
 23| export const EMPTY_OBJECTS: Record<'savedMeals' | 'recipe', EmptyObject> = {
 24|   savedMeals: {
 25|     size1x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/comidas-guardadas-v2-112.png'),
 26|     size2x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/comidas-guardadas-v2-168.png'),
 27|   },
 28|   recipe: {
 29|     size1x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/crear-receta-v2-112.png'),
 30|     size2x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/crear-receta-v2-168.png'),
 31|   },
 32| };
 33| 
 34| export const EMPTY_OBJECT_SIZE = 112;
 35| 
 36| /**
 37|  * H7 V4 (approved «Aprobado», 29 Nov 2026): 48 and 56 px ICONS (not square scene photos) for Ácidos grasos and Probióticos
 38|  * (the `-clean` files only). The app has no compact row that shows a category icon, and the catalog cards stay as they are,
 39|  * so they are registered here and not shown anywhere yet.
 40|  */
 41| export const H7_V4_ICONS = {
 42|   acidos_grasos: {
 43|     48: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/derivados/acidos-grasos-48.png'),
 44|     56: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/derivados/acidos-grasos-56.png'),
 45|   },
 46|   probioticos: {
 47|     48: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-48.png'),
 48|     56: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-56.png'),
 49|   },
 50| } as const;
 51| 
 52| /*
 53|  * Higgsfield photoreal objects (gpt_image_2_6, approved by Marcos 29 Nov 2026; assets/ui/higgsfield-objetos-2026-11-29/FICHA.md).
 54|  * Decorative: the label always sits next to them. `row` files are 168 px (56 dp, sharp up to density 3), `empty` files 336 px (112 dp).
 55|  * The 1024 px masters stay in `masters/` and are never required, so they are not bundled.
 56|  */
 57| 
 58| /** Leading pictures for list rows (56 dp). */
 59| export const HIGGSFIELD_OBJECTS = {
 60|   wins: require('../../assets/ui/higgsfield-objetos-2026-11-29/logros-168.webp') as ImageSourcePropType,
 61|   supplements: require('../../assets/ui/higgsfield-objetos-2026-11-29/suplementos-168.webp') as ImageSourcePropType,
 62|   workout: require('../../assets/ui/higgsfield-objetos-2026-11-29/entrenamiento-168.webp') as ImageSourcePropType,
 63|   measurements: require('../../assets/ui/higgsfield-objetos-2026-11-29/medidas-168.webp') as ImageSourcePropType,
 64|   nutritionGoals: require('../../assets/ui/higgsfield-objetos-2026-11-29/metas-nutricion-168.webp') as ImageSourcePropType,
 65|   backupUp: require('../../assets/ui/higgsfield-objetos-2026-11-29/respaldo-subir-168.webp') as ImageSourcePropType,
 66|   backupDown: require('../../assets/ui/higgsfield-objetos-2026-11-29/respaldo-bajar-168.webp') as ImageSourcePropType,
 67|   privacy: require('../../assets/ui/higgsfield-objetos-2026-11-29/privacidad-168.webp') as ImageSourcePropType,
 68|   news: require('../../assets/ui/higgsfield-objetos-2026-11-29/novedades-168.webp') as ImageSourcePropType,
 69|   legal: require('../../assets/ui/higgsfield-objetos-2026-11-29/legal-168.webp') as ImageSourcePropType,
 70|   advancedOptions: require('../../assets/ui/higgsfield-objetos-2026-11-29/opciones-avanzadas-168.webp') as ImageSourcePropType,
 71|   healthNotice: require('../../assets/ui/higgsfield-objetos-2026-11-29/aviso-salud-168.webp') as ImageSourcePropType,
 72| };
 73| 
 74| const both = (src: ImageSourcePropType): EmptyObject => ({ size1x: src, size2x: src });
 75| 
 76| /** Empty states (112 dp): the 336 px file for every density. */
 77| export const HIGGSFIELD_EMPTY: Record<
 78|   | 'wins' | 'workout' | 'stats' | 'favorites' | 'recent' | 'createFood' | 'emptyPlate' | 'pendingPhotos' | 'records'
 79|   | 'recordsCompare' | 'copyMeal' | 'whatToEat' | 'measurements',
 80|   EmptyObject
 81| > = {
 82|   wins: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/logros-336.webp')),
 83|   workout: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/entrenamiento-336.webp')),
 84|   stats: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/estadisticas-336.webp')),
 85|   favorites: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/favoritos-336.webp')),
 86|   recent: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/recientes-336.webp')),
 87|   createFood: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/crear-alimento-336.webp')),
 88|   emptyPlate: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/plato-vacio-336.webp')),
 89|   pendingPhotos: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/fotos-pendientes-336.webp')),
 90|   records: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/record-336.webp')),
 91|   recordsCompare: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/records-comparar-336.webp')),
 92|   copyMeal: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/copiar-comida-336.webp')),
 93|   whatToEat: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/que-comer-336.webp')),
 94|   measurements: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/medidas-vacio-336.webp')),
 95| };
 96| 
 97| const t3 = (row: ImageSourcePropType, empty: ImageSourcePropType) => ({ row, empty: both(empty) });
 98| 
 99| /** Photoreal objects, tanda 3 (Higgsfield, approved by Marcos 29 Nov 2026), keyed by row of the phone inventory. One table so any item can be swapped (ChatGPT, plugin). */
100| export const TANDA3_OBJECTS = {
101|   inv01: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/agenda-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/agenda-336.webp')), // agenda
102|   inv02: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/bombilla-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/bombilla-336.webp')), // bombilla
103|   inv03: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatillas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatillas-336.webp')), // zapatillas
104|   inv04: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/fosforo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/fosforo-336.webp')), // fosforo
105|   inv05: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/campana-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/campana-336.webp')), // campana
106|   inv08: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/foto-plato-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/foto-plato-336.webp')), // foto-plato
107|   inv09: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/recipiente-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/recipiente-336.webp')), // recipiente
108|   inv13: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/calendario-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/calendario-336.webp')), // calendario
109|   inv14: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cadena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cadena-336.webp')), // cadena
110|   inv15: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-casillas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-casillas-336.webp')), // libreta-casillas
111|   inv16: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-mancuerna-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-mancuerna-336.webp')), // cuaderno-mancuerna
112|   inv17: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/camara-instantanea-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/camara-instantanea-336.webp')), // camara-instantanea
113|   inv18: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatilla-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatilla-336.webp')), // zapatilla
114|   inv19: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/dos-cuadernos-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/dos-cuadernos-336.webp')), // dos-cuadernos
115|   inv20: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-marcador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-marcador-336.webp')), // cuaderno-marcador
116|   inv21: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/vaso-agua-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/vaso-agua-336.webp')), // vaso-agua
117|   inv22: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-proteina-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-proteina-336.webp')), // plato-proteina
118|   inv25: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tabla-plan-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tabla-plan-336.webp')), // tabla-plan
119|   inv26: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/copa-bronce-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/copa-bronce-336.webp')), // copa-bronce
120|   inv27: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/telefono-mensaje-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/telefono-mensaje-336.webp')), // telefono-mensaje
121|   inv28: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-mancuerna-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-mancuerna-336.webp')), // libro-mancuerna
122|   inv29: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-id-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-id-336.webp')), // tarjeta-id
123|   inv30: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/llave-escudo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/llave-escudo-336.webp')), // llave-escudo
124|   inv31: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/archivador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/archivador-336.webp')), // archivador
125|   inv32: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-arena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-arena-336.webp')), // reloj-arena
126|   inv33: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/lampara-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/lampara-336.webp')), // lampara
127|   inv34: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/estrella-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/estrella-336.webp')), // estrella
128|   inv35: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/toalla-botella-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/toalla-botella-336.webp')), // toalla-botella
129|   inv36: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/bascula-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/bascula-336.webp')), // bascula
130|   inv37: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-recetas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-recetas-336.webp')), // libro-recetas
131|   inv38: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/despertador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/despertador-336.webp')), // despertador
132|   inv39: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/confeti-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/confeti-336.webp')), // confeti
133|   inv40: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/semaforo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/semaforo-336.webp')), // semaforo
134|   inv41: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/antifaz-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/antifaz-336.webp')), // antifaz
135|   inv43a: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/taza-desayuno-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/taza-desayuno-336.webp')), // taza-desayuno
136|   inv43b: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-almuerzo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-almuerzo-336.webp')), // plato-almuerzo
137|   inv43c: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cena-336.webp')), // cena
138|   inv45: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/almohada-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/almohada-336.webp')), // almohada
139|   inv46: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-pulsera-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-pulsera-336.webp')), // reloj-pulsera
140|   inv47: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/usb-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/usb-336.webp')), // usb
141|   inv48: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/lupa-plato-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/lupa-plato-336.webp')), // lupa-plato
142|   inv49: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/marco-vacio-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/marco-vacio-336.webp')), // marco-vacio
143|   inv50: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/despensa-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/despensa-336.webp')), // despensa
144|   inv51: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/ingredientes-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/ingredientes-336.webp')), // ingredientes
145|   inv52: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-blanco-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-blanco-336.webp')), // libreta-blanco
146|   inv53: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-regalo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-regalo-336.webp')), // tarjeta-regalo
147|   inv54: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/etiqueta-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/etiqueta-336.webp')), // etiqueta
148| };
149| 
150| /** Higgsfield icons (30 Nov 2026, assets/ui/higgsfield-iconos-2026-11-30/FICHA.md): 168 px, shown at 56 dp (32 dp in buttons). «rutinas» is TOOL_OBJECTS.routines. */
151| export const HIGGSFIELD_ICONS = {
152|   soporte: require('../../assets/ui/higgsfield-iconos-2026-11-30/soporte.webp') as ImageSourcePropType,
153|   queSale: require('../../assets/ui/higgsfield-iconos-2026-11-30/que-sale.webp') as ImageSourcePropType,
154|   politica: require('../../assets/ui/higgsfield-iconos-2026-11-30/politica.webp') as ImageSourcePropType,
155|   fuentes: require('../../assets/ui/higgsfield-iconos-2026-11-30/fuentes.webp') as ImageSourcePropType,
156|   termineDia: require('../../assets/ui/higgsfield-iconos-2026-11-30/termine-dia.webp') as ImageSourcePropType,
157|   pesoHoy: require('../../assets/ui/higgsfield-iconos-2026-11-30/peso-hoy.webp') as ImageSourcePropType,
158|   resumenEnviar: require('../../assets/ui/higgsfield-iconos-2026-11-30/resumen-enviar.webp') as ImageSourcePropType,
159|   eligesCompartir: require('../../assets/ui/higgsfield-iconos-2026-11-30/eliges-compartir.webp') as ImageSourcePropType,
160|   comoFunciona: require('../../assets/ui/higgsfield-iconos-2026-11-30/como-funciona.webp') as ImageSourcePropType,
161|   mensajes: require('../../assets/ui/higgsfield-iconos-2026-11-30/mensajes.webp') as ImageSourcePropType,
162|   verPlanes: require('../../assets/ui/higgsfield-iconos-2026-11-30/ver-planes.webp') as ImageSourcePropType,
163|   codigo: require('../../assets/ui/higgsfield-iconos-2026-11-30/codigo.webp') as ImageSourcePropType,
164|   avisoCoach: require('../../assets/ui/higgsfield-iconos-2026-11-30/aviso-coach.webp') as ImageSourcePropType,
165| };
166| 
167| /**
168|  * Servicios V3 icons (ChatGPT/Higgsfield, approved by Marcos; assets/plans/servicios-v3/ENTREGA-CLAUDE.md). Official 56/112/168 px RGBA PNGs, byte-exact,
169|  * served by density through runtime/<name>.png, @2x, @3x (copies of the 56/112/168 files). Decorative: the row title stays next to them.
170|  */
171| export const SERVICIOS_V3: Record<'trofeo' | 'checklist' | 'gluteos', ImageSourcePropType> = {
172|   trofeo: require('../../assets/plans/servicios-v3/runtime/trofeo.png'),
173|   checklist: require('../../assets/plans/servicios-v3/runtime/checklist.png'),
174|   gluteos: require('../../assets/plans/servicios-v3/runtime/gluteos.png'),
175| };
```

### FILE: src/components/areaHeader.tsx (commit 07612608)
```tsx
 1| import { Ionicons } from '@expo/vector-icons';
 2| import { router } from 'expo-router';
 3| import { useTranslation } from 'react-i18next';
 4| import { Pressable, View } from 'react-native';
 5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
 6| 
 7| import { edType, useColors } from '../theme';
 8| import { ED, EdIconButton } from './editorial';
 9| import { Text } from './typography';
10| import { Segmented } from './ui';
11| 
12| /** The gear of the areas' headers: Ajustes no longer has a place in the bottom bar. */
13| export function SettingsGear() {
14|   const { t } = useTranslation();
15|   return <EdIconButton icon="settings-outline" label={t('tabs.settings')} onPress={() => router.push('/settings')} />;
16| }
17| 
18| /**
19|  * «‹ Atrás» of Ajustes, which is reached from the gear and has no place in the bottom bar. `overPhoto` lays it over the
20|  * light design's photo, on a backing so it reads.
21|  */
22| export function SettingsBack({ overPhoto = false }: { overPhoto?: boolean }) {
23|   const { t } = useTranslation();
24|   const c = useColors();
25|   const insets = useSafeAreaInsets();
26|   if (!router.canGoBack()) return null;
27|   return (
28|     <Pressable
29|       onPress={() => router.back()}
30|       accessibilityRole="button"
31|       accessibilityLabel={t('common.back')}
32|       style={({ pressed }) => [
33|         { alignSelf: 'flex-start', minHeight: 48, minWidth: 48, marginLeft: ED.margin - 8, paddingLeft: 4, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 24, opacity: pressed ? 0.6 : 1 },
34|         overPhoto && { position: 'absolute', top: insets.top + 8, left: 0, zIndex: 1, backgroundColor: `${c.edBackground}D9` },
35|       ]}
36|     >
37|       <Ionicons name="chevron-back" size={24} color={c.text} />
38|       <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
39|     </Pressable>
40|   );
41| }
42| 
43| /** «Hoy | Progreso», at the top of both screens of the Macros area. */
44| export function MacrosSwitch({ value }: { value: 'today' | 'progress' }) {
45|   const { t } = useTranslation();
46|   return (
47|     <View style={{ paddingHorizontal: ED.margin, paddingVertical: 8 }}>
48|       <Segmented<'today' | 'progress'>
49|         value={value}
50|         onChange={(next) => {
51|           if (next !== value) router.navigate(next === 'today' ? '/today' : '/progress');
52|         }}
53|         options={[
54|           { value: 'today', label: t('tabs.today') },
55|           { value: 'progress', label: t('tabs.progress') },
56|         ]}
57|       />
58|     </View>
59|   );
60| }
```

### FILE: src/components/editorial.tsx (commit 33b50202)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { useTranslation } from 'react-i18next';
  3| import { useId, useState, type ReactNode, type Ref } from 'react';
  4| import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewProps, type ViewProps, type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
  5| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  6| import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
  7| 
  8| import { BRAND } from '../config';
  9| import { brandCaps, brandSplit } from '../lib/brandText';
 10| import { BRAND_EM, fitMultiplier } from '../lib/headerLayout';
 11| import { useReducedMotion } from '../lib/motion';
 12| import { relief } from '../lib/relief';
 13| import { CONTENT_MAX_WIDTH, DENSITY, ED_RADIUS, edType, font, isWide, useColors, useIsLight, WIDE_CONTENT_MAX_WIDTH } from '../theme';
 14| import { Text } from './typography';
 15| import { TopInsetCover } from './TopInsetCover';
 16| import { DenseContext } from './ui';
 17| import { ScreenImage } from './ScreenImage';
 18| 
 19| /**
 20|  * Building blocks of the five editorial screens (Hoy, Registrar, Progreso, Coach, Ajustes), built to match
 21|  * ChatGPT's approved dark designs of 26 Nov 2026 (assets/ui/revision-editorial-2026-11-26/*.png). Sizes, radii, spacing and
 22|  * touch areas are ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md); it supersedes the earlier measurements
 23|  * (docs/DISENO_PANTALLAS_MEDIDAS.md). Colors come from the theme's `ed*` tokens; type from `edType`.
 24|  */
 25| export const ED = {
 26|   /** Side margin: 390 wide screen, 350 usable column. */
 27|   margin: 20,
 28|   /** Space between a card and its neighbour (12-16). */
 29|   gap: 12,
 30|   /** Space between groups of a screen. */
 31|   group: 32,
 32|   /** Left inset of the header texts (title, subtitle): the same column as the cards. */
 33|   inset: 20,
 34|   /** Photo cards, and cards with data. */
 35|   photoRadius: ED_RADIUS.photo,
 36|   cardRadius: ED_RADIUS.card,
 37|   /** Padding inside a card (16 when compact). */
 38|   pad: 20,
 39|   padCompact: 16,
 40| } as const;
 41| 
 42| /** Text with the display serif (titles), Source Serif 4 semibold; the size comes from the caller (`edType`). */
 43| export function DisplayText({ style, ...props }: React.ComponentProps<typeof Text>) {
 44|   return <Text {...props} style={[{ fontFamily: font.display, fontWeight: '600' }, style]} />;
 45| }
 46| 
 47| /** A scrolling editorial screen: deep page color, side margins of 8, content kept to a phone-like column. */
 48| export function EdScreen({ children, contentStyle, scrollRef, dense, wide, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle>; scrollRef?: Ref<ScrollView>; dense?: boolean; wide?: boolean }) {
 49|   const c = useColors();
 50|   const insets = useSafeAreaInsets();
 51|   const { width } = useWindowDimensions();
 52|   return (
 53|     <View style={{ flex: 1, backgroundColor: c.edBackground }}>
 54|       <TopInsetCover color={c.edBackground} />
 55|       <ScrollView
 56|         ref={scrollRef}
 57|         style={{ flex: 1, backgroundColor: c.edBackground }}
 58|         contentContainerStyle={[
 59|           { paddingTop: insets.top + 8, paddingBottom: ED.group, gap: ED.gap, width: '100%', maxWidth: wide && isWide(width) ? WIDE_CONTENT_MAX_WIDTH : CONTENT_MAX_WIDTH, alignSelf: 'center' },
 60|           // Dense (owner, Dec 2026): 4 on top, 32 at the bottom and 8 between blocks; its ui.tsx cards take the DENSITY paddings.
 61|           dense ? { paddingTop: insets.top + 4, paddingBottom: DENSITY.bottom, gap: DENSITY.item } : null,
 62|           contentStyle,
 63|         ]}
 64|         keyboardShouldPersistTaps="handled"
 65|         {...rest}
 66|       >
 67|         {dense ? <DenseContext.Provider value>{children}</DenseContext.Provider> : children}
 68|       </ScrollView>
 69|     </View>
 70|   );
 71| }
 72| 
 73| /**
 74|  * «COME FELIZ» in the display serif. `default`: capitals with the leaf (before or after the name). `plain`: «Come Feliz» as
 75|  * written (light «Hoy»). `split`: COME in ink and FELIZ in terracotta (light «Progreso»). An optional button goes on the right.
 76|  */
 77| export function EdBrand({ leafFirst = false, right, spaced = false, look = 'default', maxFontMultiplier }: { leafFirst?: boolean; right?: ReactNode; spaced?: boolean; look?: 'default' | 'plain' | 'split' | 'caps'; maxFontMultiplier?: number }) {
 78|   const c = useColors();
 79|   const light = useIsLight();
 80|   const leaf = <Ionicons name="leaf" size={24} color={c.edMint} />;
 81|   // Premium V1 brand: Source Serif 4 25/25, tracking -0.035em, the same in every look (only the case and the color change).
 82|   const type = edType('brand');
 83|   // One line always (320 wide, large text): room left by the margins, up to two header buttons and the leaf.
 84|   const { width } = useWindowDimensions();
 85|   const room = width - 2 * ED.inset - (right ? 96 : 0) - (look === 'default' ? 32 : 0);
 86|   // BRAND_EM runs about 4 % short of the web measure (5.18 em): 10 % of margin.
 87|   const em = BRAND_EM * 1.1;
 88|   const base = { ...type, fontSize: Math.min(Number(type.fontSize), Math.floor(room / em)) };
 89|   const maxScale = maxFontMultiplier ?? fitMultiplier(base.fontSize, em, room);
 90|   return (
 91|     <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: look === 'split' ? 28 : 48, paddingHorizontal: ED.inset }}>
 92|       {/* The key re-mounts the text on a theme change (Android did not re-measure it); flexShrink lets it wrap instead of clipping. */}
 93|       <View key={light ? 'light' : 'dark'} accessible accessibilityLabel={BRAND.appName} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
 94|         {look === 'default' && leafFirst && leaf}
 95|         {look === 'caps' ? (
 96|           <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base }}>{brandCaps(BRAND.appName)}</DisplayText>
 97|         ) : look === 'split' ? (
 98|           <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base }}>
 99|             {brandSplit(BRAND.appName).first}
100|             <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.edPeach, ...base }}>{brandSplit(BRAND.appName).rest}</DisplayText>
101|           </DisplayText>
102|         ) : (
103|           <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base, ...(spaced ? { letterSpacing: 3 } : null) }}>{look === 'plain' ? BRAND.appName : brandCaps(BRAND.appName)}</DisplayText>
104|         )}
105|         {look === 'default' && !leafFirst && leaf}
106|       </View>
107|       {right}
108|     </View>
109|   );
110| }
111| 
112| /** Round 48 pt icon button used in the header (bell). */
113| export function EdIconButton({ icon, label, onPress, image }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; image?: ImageSourcePropType }) {
114|   const c = useColors();
115|   return (
116|     <Pressable
117|       onPress={onPress}
118|       accessibilityRole="button"
119|       accessibilityLabel={label}
120|       style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
121|     >
122|       {image ? (
123|         <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 40, height: 40 }} />
124|       ) : (
125|         <Ionicons name={icon} size={28} color={c.text} />
126|       )}
127|     </Pressable>
128|   );
129| }
130| 
131| /** Page title: Source Serif 4 semibold 42/46 (38/43 on the narrowest phones), at most two lines, with an optional subtitle. */
132| export function EdTitle({ title, subtitle, italicSubtitle = false }: { title: string; subtitle?: string; italicSubtitle?: boolean }) {
133|   const c = useColors();
134|   const { width } = useWindowDimensions();
135|   // One step up on a laptop or tablet (h1 42/44 at Normal), as the type system says.
136|   const base = edType('screenTitle', { wide: isWide(width) });
137|   const narrow = width < 340 ? { fontSize: Math.round(Number(base.fontSize) * (38 / 42)), lineHeight: Math.round(Number(base.lineHeight) * (43 / 46)) } : null;
138|   return (
139|     <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingBottom: 8 }}>
140|       <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, base, narrow]}>
141|         {title}
142|       </DisplayText>
143|       {subtitle ? (
144|         <Text style={[{ color: c.text }, italicSubtitle ? { ...edType('cardTitle'), fontStyle: 'italic', fontWeight: '400' } : edType('body')] as StyleProp<TextStyle>}>
145|           {subtitle}
146|         </Text>
147|       ) : null}
148|     </View>
149|   );
150| }
151| 
152| /** A vertical or horizontal fade of one color (the dark veil over photos). Decorative. */
153| export function Fade({ color, from = 0, to = 1, direction = 'down', style }: { color: string; from?: number; to?: number; direction?: 'down' | 'right' | 'left'; style?: StyleProp<ViewStyle> }) {
154|   const id = useId().replace(/[^a-zA-Z0-9]/g, '');
155|   const vertical = direction === 'down';
156|   const x1 = direction === 'left' ? 1 : 0;
157|   const x2 = direction === 'left' ? 0 : vertical ? 0 : 1;
158|   return (
159|     <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, style]}>
160|       <Svg width="100%" height="100%" preserveAspectRatio="none">
161|         <Defs>
162|           <LinearGradient id={id} x1={x1} y1="0" x2={x2} y2={vertical ? 1 : 0}>
163|             <Stop offset="0" stopColor={color} stopOpacity={from} />
164|             <Stop offset="1" stopColor={color} stopOpacity={to} />
165|           </LinearGradient>
166|         </Defs>
167|         <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
168|       </Svg>
169|     </View>
170|   );
171| }
172| 
173| /**
174|  * One of ChatGPT's approved photos, filling its box like `cover` but with a chosen focus (0 to 1 on each axis; 0.5 is the
175|  * center), so the subject stays in view at any card shape. Decorative: hidden from screen readers. Never retouched.
176|  */
177| export function CoverPhoto({ source, ratio, focusX = 0.5, focusY = 0.5, style }: { source: ImageSourcePropType; ratio: number; focusX?: number; focusY?: number; style?: StyleProp<ViewStyle> }) {
178|   const c = useColors();
179|   const [box, setBox] = useState({ w: 0, h: 0 });
180|   const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
181|   let img: { width: number; height: number; left: number; top: number } | null = null;
182|   if (box.w > 0 && box.h > 0) {
183|     // Displayed size: the smallest one that covers the box at the photo's own proportions.
184|     const width = Math.max(box.w, box.h * safeRatio);
185|     const height = width / safeRatio;
186|     img = { width, height, left: -(width - box.w) * focusX, top: -(height - box.h) * focusY };
187|   }
188|   return (
189|     <View
190|       accessibilityElementsHidden
191|       importantForAccessibility="no-hide-descendants"
192|       onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
193|       style={[StyleSheet.absoluteFill, { backgroundColor: c.edTile, overflow: 'hidden' }, style]}
194|     >
195|       {img && <ScreenImage resizeMethod="resize" source={source} accessible={false} resizeMode="stretch" style={{ position: 'absolute', ...img }} />}
196|     </View>
197|   );
198| }
199| 
200| /** A card of the editorial screens. */
201| export function EdCard({ children, style, radiusValue = ED.cardRadius, ...a11y }: ViewProps & { children: ReactNode; style?: StyleProp<ViewStyle>; radiusValue?: number }) {
202|   const c = useColors();
203|   return (
204|     <View
205|       {...a11y}
206|       style={[
207|         { backgroundColor: c.edCard, borderRadius: radiusValue, borderWidth: 1, borderColor: c.edBorder, padding: ED.pad, overflow: 'hidden' },
208|         style,
209|       ]}
210|     >
211|       {children}
212|     </View>
213|   );
214| }
215| 
216| /**
217|  * Relief of the primary (terracotta / peach) button, from ChatGPT's editorial premium V1 specimen
218|  * (assets/ui/editorial-premium-v1/preview.html): a 1 px bevel, an inner light along the top edge and a short contact shadow
219|  * (a 3 px lip under the face plus a soft blur). Pressed, the face moves down 2 px so the lip shortens to 1 px.
220|  */
221| const RELIEF = {
222|   light: { edge: '#953A25', lip: '#87331E', shine: 'rgba(255,255,255,0.28)', blur: 'rgba(110,47,35,0.17)', focus: '#296D58' },
223|   dark: { edge: '#E99880', lip: '#B97C68', shine: 'rgba(255,255,255,0.55)', blur: 'rgba(0,0,0,0.33)', focus: '#F7F5F1' },
224| } as const;
225| const LIP = 3;
226| const PRESS = 2;
227| 
228| /** True when a focus event came from the keyboard (web: `:focus-visible`); elsewhere every focus counts. */
229| function focusIsVisible(e: { target?: unknown }): boolean {
230|   const el = e.target as { matches?: (q: string) => boolean } | null | undefined;
231|   if (el && typeof el.matches === 'function') {
232|     try {
233|       return el.matches(':focus-visible');
234|     } catch {
235|       return true;
236|     }
237|   }
238|   return true;
239| }
240| 
241| /**
242|  * A button at least 52 tall (ficha editorial 390), radius 16, label 16/22 semibold (mint, peach, cream or outlined).
243|  * The peach tone (the action color) has the relief of the premium V1 specimen: bevel, inner light, contact shadow, a 2 px
244|  * press, a visible focus ring and a flat disabled state. With reduced motion nothing moves: pressed shows an inner shadow only.
245|  */
246| export function EdButton({
247|   title,
248|   onPress,
249|   tone = 'mint',
250|   icon,
251|   accessibilityLabel,
252|   accessibilityHint,
253|   style,
254|   height = 52,
255|   disabled = false,
256| }: {
257|   title: string;
258|   onPress: () => void;
259|   tone?: 'mint' | 'peach' | 'outline' | 'cream' | 'ink';
260|   icon?: keyof typeof Ionicons.glyphMap;
261|   accessibilityLabel?: string;
262|   accessibilityHint?: string;
263|   style?: StyleProp<ViewStyle>;
264|   height?: number;
265|   disabled?: boolean;
266| }) {
267|   const c = useColors();
268|   const light = useIsLight();
269|   const reduced = useReducedMotion();
270|   const [focused, setFocused] = useState(false);
271|   const bg = tone === 'mint' ? c.edMint : tone === 'peach' ? c.edPeach : tone === 'cream' ? c.edCream : tone === 'ink' ? c.text : 'transparent';
272|   const fg = tone === 'mint' ? c.edOnMint : tone === 'peach' ? c.edOnPeach : tone === 'cream' ? c.edOnCream : tone === 'ink' ? c.edBackground : c.text;
273|   const minHeight = Math.max(height, 52);
274|   const content = (color: string) => (
275|     <>
276|       {icon && <Ionicons name={icon} size={24} color={color} />}
277|       <Text style={[{ color, textAlign: 'center', flexShrink: 1 }, edType('button')]}>{title}</Text>
278|     </>
279|   );
280|   const a11y = {
281|     accessibilityHint,
282|     accessibilityState: { disabled },
283|     disabled,
284|   };
285| 
286|   if (tone !== 'peach') {
287|     return (
288|       <Pressable
289|         onPress={onPress}
290|         accessibilityRole="button"
291|         accessibilityLabel={accessibilityLabel ?? title}
292|         {...a11y}
293|         style={({ pressed }) => [
294|           {
295|             minHeight,
296|             paddingHorizontal: 16,
297|             borderRadius: ED_RADIUS.button,
298|             backgroundColor: bg,
299|             borderWidth: tone === 'outline' ? 1.5 : 0,
300|             borderColor: c.edMint,
301|             flexDirection: 'row',
302|             alignItems: 'center',
303|             justifyContent: 'center',
304|             gap: 10,
305|             opacity: disabled ? 0.45 : 1,
306|           },
307|           disabled ? null : relief(tone === 'mint' || tone === 'ink' ? 'forest' : 'neutral', pressed && !reduced, light),
308|           style,
309|         ]}
310|       >
311|         {content(fg)}
312|       </Pressable>
313|     );
314|   }
315| 
316|   const r = light ? RELIEF.light : RELIEF.dark;
317|   const radiusValue = ED_RADIUS.button;
318|   return (
319|     <Pressable
320|       onPress={onPress}
321|       onFocus={(e) => setFocused(focusIsVisible(e))}
322|       onBlur={() => setFocused(false)}
323|       accessibilityRole="button"
324|       accessibilityLabel={accessibilityLabel ?? title}
325|       {...a11y}
326|       style={[{ paddingBottom: disabled ? 0 : LIP, outlineWidth: 0 }, style]}
327|     >
328|       {({ pressed }) => {
329|         const down = pressed && !disabled;
330|         const moves = down && !reduced;
331|         return (
332|           <>
333|             {!disabled && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: LIP, bottom: 0, borderRadius: radiusValue, backgroundColor: r.lip, boxShadow: `0 7px 12px ${r.blur}` }} />}
334|             <View
335|               style={{
336|                 minHeight,
337|                 paddingHorizontal: 16,
338|                 borderRadius: radiusValue,
339|                 backgroundColor: disabled ? c.edTile : bg,
340|                 borderWidth: 1,
341|                 borderColor: disabled ? c.edBorder : r.edge,
342|                 flexDirection: 'row',
343|                 alignItems: 'center',
344|                 justifyContent: 'center',
345|                 gap: 10,
346|                 transform: [{ translateY: moves ? PRESS : 0 }],
347|               }}
348|             >
349|               {!disabled && <View pointerEvents="none" style={{ position: 'absolute', left: radiusValue, right: radiusValue, top: 0, height: 1, backgroundColor: r.shine }} />}
350|               {down && reduced && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: radiusValue - 1, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }} />}
351|               {content(disabled ? c.edMuted : fg)}
352|             </View>
353|             {focused && !disabled && <View pointerEvents="none" style={{ position: 'absolute', left: -5, right: -5, top: -5, bottom: LIP - 5, borderRadius: radiusValue + 5, borderWidth: 3, borderColor: r.focus }} />}
354|           </>
355|         );
356|       }}
357|     </Pressable>
358|   );
359| }
360| 
361| /** «Escena ilustrativa» label on a photo that is an illustration, not a real person or place (v2 designs 25 to 28). */
362| export function SceneChip() {
363|   const { t } = useTranslation();
364|   return (
365|     <View style={{ position: 'absolute', left: 10, bottom: 10, minHeight: 32, paddingHorizontal: 10, borderRadius: 8, justifyContent: 'center', backgroundColor: 'rgba(255,254,250,0.93)' }}>
366|       <Text style={[{ color: '#183E33' }, edType('label')]}>{t('editorial.coachScene')}</Text>
367|     </View>
368|   );
369| }
370| 
371| /** Available width of the content column. */
372| export function useColumnWidth(): number {
373|   const { width } = useWindowDimensions();
374|   return Math.min(width, CONTENT_MAX_WIDTH) - ED.margin * 2;
375| }
376| 
377| /** The display title of a card («Agua», «Nutrición»): Source Serif 4 semibold 22/27. */
378| export function CardTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
379|   const c = useColors();
380|   return (
381|     <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), style]}>
382|       {children}
383|     </DisplayText>
384|   );
385| }
386| 
387| /** The heading of a section of a screen: Source Serif 4 semibold 28/33. */
388| export function EdSectionTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
389|   const c = useColors();
390|   return (
391|     <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('sectionTitle'), style]}>
392|       {children}
393|     </DisplayText>
394|   );
395| }
```

### FILE: src/components/editorialPhotos.ts (commit b347fdbf)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| /**
 4|  * ChatGPT's six approved photos of 26 Nov 2026 (originals and SHA-256 in
 5|  * assets/ui/revision-editorial-2026-11-26/APROBADOS-CLAROS-Y-FOTOS.md), resized to app sizes (WebP, 1024 and 512 wide).
 6|  * The same photo is used in light and dark. Never retouched.
 7|  */
 8| export const ED_PHOTOS = {
 9|   /** 06 · walking on the seafront: «Hoy». */
10|   walk: { large: require('../../assets/ui/fotos/caminata-1024.webp'), small: require('../../assets/ui/fotos/caminata-512.webp'), ratio: 1122 / 1402 },
11|   /** 07 · Dominican plate: «Registrar» and «Tu comida de hoy» when nothing is logged yet. */
12|   plate: { large: require('../../assets/ui/fotos/plato-dominicano-1024.webp'), small: require('../../assets/ui/fotos/plato-dominicano-512.webp'), ratio: 1536 / 1024 },
13|   /** 08 · running: «Progreso». */
14|   run: { large: require('../../assets/ui/fotos/carrera-1024.webp'), small: require('../../assets/ui/fotos/carrera-512.webp'), ratio: 1536 / 1024 },
15|   /** 09 · coach and client with a tablet: «Coach» (generic people, never the coach). */
16|   coach: { large: require('../../assets/ui/fotos/consulta-coach-1024.webp'), small: require('../../assets/ui/fotos/consulta-coach-512.webp'), ratio: 1536 / 1024 },
17|   /** 10 · phone, glass and notebook: «Ajustes». */
18|   settings: { large: require('../../assets/ui/fotos/ajustes-objetos-1024.webp'), small: require('../../assets/ui/fotos/ajustes-objetos-512.webp'), ratio: 1536 / 1024 },
19|   /** 11 · shoe, dumbbell and water: «Metas» in «Progreso». */
20|   goals: { large: require('../../assets/ui/fotos/meta-objetos-1024.webp'), small: require('../../assets/ui/fotos/meta-objetos-512.webp'), ratio: 1536 / 1024 },
21|   /** 23 · jogger on the Malecón (SHA-256 f16513a6…): «Progreso» hero, v2. Illustrative scene. */
22|   progressHero: { large: require('../../assets/ui/fotos/progreso-rd-1024.webp'), ratio: 1536 / 1024 },
23|   /** 24 · illustrative coaching session (SHA-256 0d13f1c1…): «Coach» hero, v2. Fictitious people, never Marcos. */
24|   coachHero: { large: require('../../assets/ui/fotos/coach-consulta-1024.webp'), ratio: 1536 / 1024 },
25|   /** Coach · Marcos and Génesis standing (owner-approved retouch «Coach-de-pie-retoque-atletico», SHA-256 02177fd7…): «Coach» hero, v3. Real people, owner approved for this screen only. */
26|   coachPortrait: { large: require('../../assets/ui/coach-retrato/coach-marcos-genesis-1536.webp'), small: require('../../assets/ui/coach-retrato/coach-marcos-genesis-1024.webp'), ratio: 1536 / 1024 },
27|   /** 21 · woman seen from behind (SHA-256 2a5e58a1…): «Dorsales» hero, v2. */
28|   lats: { large: require('../../assets/ui/fotos/dorsales-espalda-1024.webp'), ratio: 1536 / 1024 },
29|   /** 22 · short side plank (SHA-256 7adc668b…): «Oblicuos» hero. Registered; the app has no obliques view yet. */
30|   obliques: { large: require('../../assets/ui/fotos/oblicuos-corto-1024.webp'), ratio: 1536 / 1024 },
31| } as const satisfies Record<string, { large: ImageSourcePropType; small?: ImageSourcePropType; ratio: number }>;
```

### FILE: src/components/formEditorial.tsx (commit b81cd5c0)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { router } from 'expo-router';
  3| import type { ReactNode } from 'react';
  4| import { useTranslation } from 'react-i18next';
  5| import { Pressable, TextInput as RNTextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
  6| import { useSafeAreaInsets } from 'react-native-safe-area-context';
  7| 
  8| import { BRAND } from '../config';
  9| import { edType, FONT_FAMILY, font, useColors, useIsLight } from '../theme';
 10| import { DisplayText, EdScreen } from './editorial';
 11| import { Text } from './typography';
 12| 
 13| /*
 14|  * Building blocks of the approved editorial «Elegibilidad», «Formulario» and «Seguimiento» screens (Sesión 2, 27 Nov 2026:
 15|  * aprobados/sesion-2-62-pantallas-27 numbers 29 to 34, 43 to 45, 53, 55, 59 and 60; measures from sesion-2-v2/editorial.css).
 16|  * A back link and the brand on a fine line, a serif page title, rows separated by lines and 54 tall choices. Colors come from
 17|  * the theme's `ed*` tokens; sizes follow the text size setting (edType, `font.body`), so nothing is cut at a large size: texts wrap
 18|  * and the rows that share a line wrap too.
 19|  */
 20| 
 21| /** The colors of these screens, in light and dark (the design's `--ink`, `--muted`, `--line`, `--control`, `--soft`). */
 22| export function useFormTokens() {
 23|   const c = useColors();
 24|   const light = useIsLight();
 25|   return {
 26|     bg: c.edBackground,
 27|     surface: c.edCard,
 28|     ink: c.text,
 29|     muted: c.edMuted,
 30|     line: c.edBorder,
 31|     control: light ? '#827564' : '#8EAA98',
 32|     soft: c.edChart,
 33|     action: c.edPeach,
 34|     /** The primary button: deep green with light text; in dark it is cream with dark text. */
 35|     raised: light ? '#1B493D' : '#FFF9EF',
 36|     onRaised: c.edBackground,
 37|     c,
 38|     light,
 39|   };
 40| }
 41| 
 42| /** Scale of the text size setting (1 at normal). */
 43| const scale = () => font.body / 16;
 44| 
 45| /** A serif heading of the design (size and line height at 1x, scaled with the text size). */
 46| export function serif(size: number, line: number, weight: '600' | '700' = '700') {
 47|   const k = scale();
 48|   return { fontFamily: font.display, fontWeight: weight, fontSize: Math.round(size * k), lineHeight: Math.round(line * k), letterSpacing: Math.round(size * k * -0.025 * 100) / 100 } as const;
 49| }
 50| 
 51| /** The screen: page background, back link and brand on a fine line, then the content in a 20 pt column. */
 52| export function FormScreen({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
 53|   const { t } = useTranslation();
 54|   const k = useFormTokens();
 55|   const insets = useSafeAreaInsets();
 56|   const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/coach')));
 57|   const brand = edType('brand');
 58|   const name = BRAND.appName.split(' ');
 59|   return (
 60|     <EdScreen contentStyle={{ paddingBottom: 32 + insets.bottom, gap: 0 }}>
 61|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, minHeight: 58, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: k.line }}>
 62|         <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={t('common.back')} style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}>
 63|           <Ionicons name="chevron-back" size={22} color={k.ink} />
 64|           <Text style={[{ color: k.ink }, edType('label')]}>{t('common.back')}</Text>
 65|         </Pressable>
 66|         <View accessible accessibilityLabel={BRAND.appName} style={{ paddingVertical: 4 }}>
 67|           <DisplayText style={{ color: k.ink, ...brand, fontSize: Math.round(Number(brand.fontSize) * (19 / 17)), lineHeight: Math.round(Number(brand.lineHeight) * (19 / 17)), textTransform: 'uppercase' }}>
 68|             {name[0]}
 69|             <DisplayText style={{ color: k.action, ...brand, fontSize: Math.round(Number(brand.fontSize) * (19 / 17)), lineHeight: Math.round(Number(brand.lineHeight) * (19 / 17)), textTransform: 'uppercase' }}>{` ${name.slice(1).join(' ')}`}</DisplayText>
 70|           </DisplayText>
 71|         </View>
 72|       </View>
 73|       <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 24 }}>{children}</View>
 74|     </EdScreen>
 75|   );
 76| }
 77| 
 78| /** Page title (serif 36) with its subtitle. */
 79| export function FormHeading({ title, subtitle }: { title: string; subtitle?: string }) {
 80|   const k = useFormTokens();
 81|   return (
 82|     <View style={{ gap: 7 }}>
 83|       <DisplayText accessibilityRole="header" style={[{ color: k.ink }, serif(36, 40)]}>
 84|         {title}
 85|       </DisplayText>
 86|       {subtitle ? <Text style={[{ color: k.muted }, edType('body')]}>{subtitle}</Text> : null}
 87|     </View>
 88|   );
 89| }
 90| 
 91| /** The small terracotta line that says the content is an example (design `.badge`). */
 92| export function FormBadge({ label }: { label: string }) {
 93|   const k = useFormTokens();
 94|   return <Text style={[{ color: k.action }, edType('label'), { fontWeight: '600' }]}>{label}</Text>;
 95| }
 96| 
 97| /** A heading inside the page (serif 25 / question 26). */
 98| export function FormSectionTitle({ children, size = 25 }: { children: ReactNode; size?: 25 | 26 }) {
 99|   const k = useFormTokens();
100|   return (
101|     <DisplayText accessibilityRole="header" style={[{ color: k.ink }, size === 26 ? serif(26, 33) : serif(25, 30)]}>
102|       {children}
103|     </DisplayText>
104|   );
105| }
106| 
107| export function FormText({ children, muted = false, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<import('react-native').TextStyle> }) {
108|   const k = useFormTokens();
109|   return <Text style={[{ color: muted ? k.muted : k.ink }, edType('body'), style]}>{children}</Text>;
110| }
111| 
112| /** A 54 tall choice: a ring (radio) or a box (checkbox) at the left; the chosen one is filled and framed in ink, not only colored. */
113| export function FormChoice({ label, selected, onPress, multi = false, grow = false, accessibilityLabel }: { label: string; selected: boolean; onPress: () => void; multi?: boolean; grow?: boolean; accessibilityLabel?: string }) {
114|   const k = useFormTokens();
115|   return (
116|     <Pressable
117|       onPress={onPress}
118|       accessibilityRole={multi ? 'checkbox' : 'radio'}
119|       accessibilityState={{ checked: selected }}
120|       aria-checked={selected}
121|       accessibilityLabel={accessibilityLabel ?? label}
122|       style={({ pressed }) => ({
123|         flexGrow: grow ? 1 : 0,
124|         flexBasis: grow ? 120 : undefined,
125|         minHeight: 54,
126|         flexDirection: 'row',
127|         alignItems: 'center',
128|         gap: 12,
129|         paddingHorizontal: 14,
130|         paddingVertical: 12,
131|         borderRadius: 12,
132|         borderWidth: 1,
133|         borderColor: selected ? k.ink : k.control,
134|         backgroundColor: selected ? k.soft : k.surface,
135|         opacity: pressed ? 0.85 : 1,
136|       })}
137|     >
138|       <View
139|         style={{
140|           width: 22,
141|           height: 22,
142|           borderRadius: multi ? 5 : 11,
143|           borderWidth: 2,
144|           borderColor: selected ? k.ink : k.control,
145|           backgroundColor: selected ? k.ink : k.surface,
146|           alignItems: 'center',
147|           justifyContent: 'center',
148|         }}
149|       >
150|         {selected && (multi ? <Ionicons name="checkmark" size={15} color={k.bg} /> : <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: k.bg }} />)}
151|       </View>
152|       <Text style={[{ color: k.ink, flex: 1, flexShrink: 1 }, edType('body'), { lineHeight: Math.round(23 * scale()) }]}>{label}</Text>
153|     </Pressable>
154|   );
155| }
156| 
157| /** The design's buttons: `primary` (deep green), `secondary` (outlined on the card color) and `quiet` (an underlined link). */
158| export function FormButton({
159|   title,
160|   onPress,
161|   variant = 'primary',
162|   disabled = false,
163|   busy = false,
164|   icon,
165|   accessibilityLabel,
166|   style,
167| }: {
168|   title: string;
169|   onPress?: () => void;
170|   variant?: 'primary' | 'secondary' | 'quiet';
171|   disabled?: boolean;
172|   busy?: boolean;
173|   icon?: keyof typeof Ionicons.glyphMap;
174|   accessibilityLabel?: string;
175|   style?: StyleProp<ViewStyle>;
176| }) {
177|   const k = useFormTokens();
178|   const off = disabled || busy;
179|   const quiet = variant === 'quiet';
180|   const bg = off ? k.soft : variant === 'primary' ? k.raised : quiet ? 'transparent' : k.surface;
181|   const fg = off ? k.muted : variant === 'primary' ? k.onRaised : k.ink;
182|   const border = off ? k.line : variant === 'primary' ? k.raised : k.control;
183|   const type = edType('button');
184|   return (
185|     <Pressable
186|       onPress={off ? undefined : onPress}
187|       accessibilityRole="button"
188|       accessibilityLabel={accessibilityLabel ?? title}
189|       accessibilityState={{ disabled: off, busy }}
190|       style={({ pressed }) => [
191|         {
192|           minHeight: quiet ? 48 : 54,
193|           paddingHorizontal: quiet ? 6 : 16,
194|           paddingVertical: 12,
195|           borderRadius: 13,
196|           borderWidth: quiet ? 0 : 1,
197|           borderBottomWidth: quiet ? 0 : off ? 1 : 2,
198|           borderColor: border,
199|           backgroundColor: bg,
200|           flexDirection: 'row',
201|           alignItems: 'center',
202|           justifyContent: 'center',
203|           gap: 9,
204|           transform: [{ translateY: pressed && !off ? 1 : 0 }],
205|         },
206|         style,
207|       ]}
208|     >
209|       {icon ? <Ionicons name={icon} size={22} color={fg} /> : null}
210|       <Text style={[{ color: fg, textAlign: 'center', flexShrink: 1 }, type, { fontSize: Math.round(17 * scale()), lineHeight: Math.round(23 * scale()) }, quiet && { textDecorationLine: 'underline' }]}>{title}</Text>
211|     </Pressable>
212|   );
213| }
214| 
215| /** Two buttons side by side that stack at a large text size. */
216| export function FormActionPair({ children }: { children: ReactNode }) {
217|   return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{children}</View>;
218| }
219| 
220| /** An alert in the design's style: a terracotta line at the left, a bold title and the text, read out when it appears. */
221| export function FormAlert({ title, text, role = 'alert' }: { title?: string; text: string; role?: 'alert' | 'none' }) {
222|   const k = useFormTokens();
223|   return (
224|     <View accessibilityRole={role === 'alert' ? 'alert' : undefined} accessibilityLiveRegion="polite" style={{ borderLeftWidth: 2, borderLeftColor: k.action, paddingVertical: 10, paddingLeft: 12, gap: 5 }}>
225|       {title ? <Text style={[{ color: k.action }, edType('label'), { fontWeight: '600' }]}>{title}</Text> : null}
226|       <Text style={[{ color: k.action }, edType('body')]}>{text}</Text>
227|     </View>
228|   );
229| }
230| 
231| /** A text field with its label above (the design's `.field`). */
232| export function FormField({ label, ...input }: { label: string } & TextInputProps) {
233|   const k = useFormTokens();
234|   return (
235|     <View style={{ gap: 7 }}>
236|       <Text style={[{ color: k.ink }, edType('label')]}>{label}</Text>
237|       <RNTextInput
238|         accessibilityLabel={label}
239|         placeholderTextColor={k.muted}
240|         {...input}
241|         style={{
242|           minHeight: input.multiline ? 100 : 54,
243|           borderRadius: 11,
244|           borderWidth: 1,
245|           borderColor: k.control,
246|           backgroundColor: k.surface,
247|           color: k.ink,
248|           fontFamily: FONT_FAMILY,
249|           fontSize: Math.round(16 * scale()),
250|           paddingHorizontal: 14,
251|           paddingVertical: 13,
252|           textAlignVertical: input.multiline ? 'top' : 'center',
253|         }}
254|       />
255|     </View>
256|   );
257| }
258| 
259| 
260| /** A result or a state: a 42 pt icon tile, a serif title, the text and what to do (the design's `.empty-state`). */
261| export function FormState({ icon, title, text, tone = 'neutral', children }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; tone?: 'neutral' | 'warning'; children?: ReactNode }) {
262|   const k = useFormTokens();
263|   return (
264|     <View accessibilityLiveRegion="polite" style={{ gap: 12, alignItems: 'flex-start' }}>
265|       <View style={{ width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: k.line, backgroundColor: k.surface, alignItems: 'center', justifyContent: 'center' }}>
266|         <Ionicons name={icon} size={24} color={k.action} accessibilityElementsHidden importantForAccessibility="no" />
267|       </View>
268|       <Text accessibilityRole="header" style={[{ color: tone === 'warning' ? k.action : k.ink }, serif(25, 30)]}>
269|         {title}
270|       </Text>
271|       <Text style={[{ color: k.muted }, edType('body')]}>{text}</Text>
272|       {children ? <View style={{ alignSelf: 'stretch', gap: 12 }}>{children}</View> : null}
273|     </View>
274|   );
275| }
```

### FILE: src/components/higgsfieldFotos.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| import type { FoodArtKind } from '../lib/foodArt';
 4| 
 5| /*
 6|  * Higgsfield photographs, batch 2 (approved by Marcos 29 Nov 2026, «autorizo a todo»; assets/ui/higgsfield-fotos-2026-11-29/FICHA.md).
 7|  * Rule from now on: pictures look like real photographs, never like a game or 3D render. All of them are decorative: the text
 8|  * next to them says what they are. The 1024 px masters live in `masters/` and are never required, so they are not bundled.
 9|  */
10| 
11| export type FoodArtFiles = { small: ImageSourcePropType; large: ImageSourcePropType };
12| 
13| /**
14|  * The photo of each kind of food: what a food without its own photo shows instead of the drawing (src/components/foodArtXml.ts stays only
15|  * as the last resort when the file fails). `small` is 192 px (frames up to 96 dp), `large` 384 px, as the existing food thumbnails.
16|  */
17| export const FOOD_ART_PHOTOS: Record<FoodArtKind, FoodArtFiles> = {
18|   plate: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/plate-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/plate-384.webp') },
19|   rice: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/rice-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/rice-384.webp') },
20|   beans: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/beans-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/beans-384.webp') },
21|   chicken: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/chicken-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/chicken-384.webp') },
22|   eggs: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/eggs-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/eggs-384.webp') },
23|   friedEgg: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/friedEgg-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/friedEgg-384.webp') },
24|   scrambledEgg: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/scrambledEgg-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/scrambledEgg-384.webp') },
25|   fish: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fish-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fish-384.webp') },
26|   meat: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/meat-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/meat-384.webp') },
27|   salad: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/salad-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/salad-384.webp') },
28|   viveres: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/viveres-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/viveres-384.webp') },
29|   tostones: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/tostones-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/tostones-384.webp') },
30|   oats: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oats-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oats-384.webp') },
31|   fruit: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fruit-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fruit-384.webp') },
32|   soup: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/soup-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/soup-384.webp') },
33|   bread: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/bread-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/bread-384.webp') },
34|   dairy: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/dairy-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/dairy-384.webp') },
35|   drink: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/drink-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/drink-384.webp') },
36|   coffee: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/coffee-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/coffee-384.webp') },
37|   sweet: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/sweet-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/sweet-384.webp') },
38|   oil: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oil-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oil-384.webp') },
39| };
40| 
41| /** Progreso «Metas» card (shown at 64 dp; the 192 px file is sharp up to density 3). */
42| export const GOALS_PHOTO = require('../../assets/ui/higgsfield-fotos-2026-11-29/metas/metas-192.webp') as ImageSourcePropType;
43| export const GOALS_PHOTO_SIZE = 64;
44| 
45| /** Share card background (9:16, empty cream wall above a fruit bowl). */
46| export const SHARE_PHOTO = require('../../assets/ui/higgsfield-fotos-2026-11-29/compartir/fruta-fondo-752x1344.webp') as ImageSourcePropType;
47| 
48| /** Premium plan cards (52 dp box; 156 px = density 3). */
49| export const PLAN_PHOTOS = {
50|   basic: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/basico-156.webp') as ImageSourcePropType,
51|   plus: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/plus-156.webp') as ImageSourcePropType,
52|   coach: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/coach-156.webp') as ImageSourcePropType,
53| };
54| 
55| /** Constancia badges, transparent and trimmed (shown at 56 dp; 168 px = density 3). */
56| export const BADGE_PHOTOS = {
57|   streak3: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-3-168.webp') as ImageSourcePropType,
58|   streak7: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-7-168.webp') as ImageSourcePropType,
59|   streak14: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-14-168.webp') as ImageSourcePropType,
60|   streak30: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-30-168.webp') as ImageSourcePropType,
61|   streak60: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-60-168.webp') as ImageSourcePropType,
62|   streak100: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-100-168.webp') as ImageSourcePropType,
63|   firstComplete: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/primer-dia-168.webp') as ImageSourcePropType,
64|   completeWeek: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/semana-completa-168.webp') as ImageSourcePropType,
65|   water7: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/agua-7-168.webp') as ImageSourcePropType,
66| };
```

### FILE: src/components/keyboardReveal.tsx (commit b5d285eb)
```tsx
  1| import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
  2| import { Dimensions, Keyboard, type KeyboardEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from 'react-native';
  3| 
  4| import { keyboardOverlap, keyboardTop, revealScrollDelta } from '../lib/keyboardReveal';
  5| 
  6| type Measurable = Pick<View, 'measureInWindow'> | null | undefined;
  7| 
  8| /** What a form inside a `Screen keyboardReveal` asks for: keep `region` (from its first field to its button) above the keyboard. */
  9| export type KeyboardRevealApi = {
 10|   reveal: (region: RefObject<View | null>, focus?: RefObject<View | null>) => void;
 11|   /** The form's field lost the focus: the keyboard no longer brings it up. */
 12|   release: (region: RefObject<View | null>) => void;
 13| };
 14| 
 15| const KeyboardRevealContext = createContext<KeyboardRevealApi | null>(null);
 16| 
 17| /** The screen's reveal, or null outside a `Screen keyboardReveal` (then a form keeps the default keyboard behaviour). */
 18| export function useKeyboardReveal(): KeyboardRevealApi | null {
 19|   return useContext(KeyboardRevealContext);
 20| }
 21| 
 22| export const KeyboardRevealProvider = KeyboardRevealContext.Provider;
 23| 
 24| const measure = (node: Measurable) =>
 25|   new Promise<{ top: number; bottom: number } | null>((resolve) => {
 26|     if (!node || typeof node.measureInWindow !== 'function') {
 27|       resolve(null);
 28|       return;
 29|     }
 30|     node.measureInWindow((_x, y, _w, h) => resolve(Number.isFinite(y) && Number.isFinite(h) ? { top: y, bottom: y + h } : null));
 31|   });
 32| 
 33| /** Two frames: the padding is laid out (and committed) before the scroll that may need it. */
 34| const afterLayout = (fn: () => void) => {
 35|   if (typeof requestAnimationFrame !== 'function') {
 36|     setTimeout(fn, 0);
 37|     return;
 38|   }
 39|   requestAnimationFrame(() => requestAnimationFrame(fn));
 40| };
 41| 
 42| /**
 43|  * The keyboard handling of a `Screen keyboardReveal` (src/lib/keyboardReveal.ts says why it is needed on Android): while the
 44|  * keyboard is up, `padBottom` is how much of the scrolling area it covers (to be added under the content), and the form a
 45|  * child asked for with `reveal` is scrolled between the top of the area and the keyboard. Does nothing when not enabled.
 46|  */
 47| export function useKeyboardRevealScroll(enabled: boolean) {
 48|   const scrollRef = useRef<ScrollView>(null);
 49|   const scrollY = useRef(0);
 50|   const kbTop = useRef<number | null>(null);
 51|   const pending = useRef<{ region: RefObject<View | null>; focus?: RefObject<View | null> } | null>(null);
 52|   const alive = useRef(true);
 53|   const [padBottom, setPadBottom] = useState(0);
 54| 
 55|   const run = useCallback(async () => {
 56|     const target = pending.current;
 57|     const top = kbTop.current;
 58|     if (!target || top === null) return;
 59|     const [viewport, region, focus] = await Promise.all([
 60|       measure(scrollRef.current as Measurable),
 61|       measure(target.region.current),
 62|       measure((target.focus ?? target.region).current),
 63|     ]);
 64|     if (!alive.current || !viewport || !region || !focus || kbTop.current === null || pending.current !== target) return;
 65|     const delta = revealScrollDelta({
 66|       regionTop: region.top,
 67|       regionBottom: region.bottom,
 68|       focusTop: focus.top,
 69|       focusBottom: focus.bottom,
 70|       viewportTop: viewport.top,
 71|       viewportBottom: viewport.bottom,
 72|       keyboardTop: kbTop.current,
 73|     });
 74|     if (delta !== 0) scrollRef.current?.scrollTo({ y: Math.max(0, scrollY.current + delta), animated: true });
 75|   }, []);
 76| 
 77|   useEffect(() => {
 78|     alive.current = true;
 79|     if (!enabled) return undefined;
 80|     const show = Keyboard.addListener('keyboardDidShow', (e: KeyboardEvent) => {
 81|       const top = keyboardTop(e.endCoordinates ?? {}, Dimensions.get('screen').height);
 82|       kbTop.current = top;
 83|       void measure(scrollRef.current as Measurable).then((viewport) => {
 84|         if (!alive.current || kbTop.current !== top) return;
 85|         if (viewport) setPadBottom(keyboardOverlap(viewport.bottom, top));
 86|         afterLayout(() => void run());
 87|       });
 88|     });
 89|     // The form stays asked for until its field loses the focus: closing the keyboard with Back leaves the field focused, and
 90|     // tapping it again opens the keyboard without a new focus event.
 91|     const hide = Keyboard.addListener('keyboardDidHide', () => {
 92|       kbTop.current = null;
 93|       setPadBottom(0);
 94|     });
 95|     return () => {
 96|       alive.current = false;
 97|       show.remove();
 98|       hide.remove();
 99|     };
100|   }, [enabled, run]);
101| 
102|   const reveal = useCallback<KeyboardRevealApi['reveal']>((region, focus) => {
103|     pending.current = { region, focus };
104|     // Keyboard already up (from another field of the form): now. Otherwise when it shows (keyboardDidShow).
105|     if (kbTop.current !== null) afterLayout(() => void run());
106|   }, [run]);
107| 
108|   const release = useCallback<KeyboardRevealApi['release']>((region) => {
109|     if (pending.current?.region === region) pending.current = null;
110|   }, []);
111| 
112|   const api = useMemo<KeyboardRevealApi | null>(() => (enabled ? { reveal, release } : null), [enabled, reveal, release]);
113|   const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
114|     scrollY.current = e.nativeEvent.contentOffset.y;
115|   }, []);
116| 
117|   return { scrollRef, api, padBottom: enabled ? padBottom : 0, onScroll };
118| }
```

### FILE: src/components/paqueteUnico.ts (commit 9770723f)
```ts
  1| import type { ImageSourcePropType } from 'react-native';
  2| 
  3| import { useIsLight } from '../theme';
  4| import type { EmptyObject } from './approvedObjects';
  5| 
  6| /*
  7|  * P-PAQUETE-UNICO (ChatGPT, 30 Nov 2026; assets/ui/paquete-unico-2026-11-30/FICHA.md). The bytes are the package's files, never recompressed
  8|  * or resized; each one is checked against the package's SHA256SUMS.txt by src/__tests__/paqueteUnico.test.ts. Decorative: the row's text
  9|  * always sits next to them.
 10|  */
 11| 
 12| type Pair = { light: ImageSourcePropType; dark: ImageSourcePropType };
 13| 
 14| /** A1–A3 (P-PC14): transparent objects with a light and a dark variant (the dark one has its floor removed). 168 px, shown at 56 dp. */
 15| export const PAQUETE_THEMED: Record<'tuMes' | 'semaforo' | 'diagnostico', Pair> = {
 16|   tuMes: {
 17|     light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A1-tu-mes/master-transparent-light-168.webp'),
 18|     dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A1-tu-mes/master-transparent-dark-168.webp'),
 19|   },
 20|   semaforo: {
 21|     light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A2-semaforo/master-transparent-light-168.webp'),
 22|     dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A2-semaforo/master-transparent-dark-168.webp'),
 23|   },
 24|   diagnostico: {
 25|     light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A3-diagnostico/master-transparent-light-168.webp'),
 26|     dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A3-diagnostico/master-transparent-dark-168.webp'),
 27|   },
 28| };
 29| 
 30| /**
 31|  * Contraste V2 (ChatGPT, encargo 19; Marcos: «Perfecto! Aprobadas todas», 30 Nov 2026), SOLO para probar en teléfono; ficha en
 32|  * assets/ui/paquete-unico-2026-11-30/contraste-v2/FICHA.md. Each piece replaces only its approved variant; the other variant stays as it was.
 33|  * Metro picks `x.png` (1x) or `x@3x.png` (168 px, the package's own derivative of the same master) by itself.
 34|  * - crear alimento: dark, 44 dp (Registrar chip). - crear receta: light, 44 dp (Registrar chip).
 35|  * - semáforo and diagnóstico: dark, 56 dp (Ajustes). The semáforo V2 is NOT approved at 44 dp: it is only drawn at 56 (SwitchRow of Ajustes).
 36|  */
 37| export const CONTRASTE_V2 = {
 38|   crearAlimentoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/crear-alimento-dark-v2.png') as ImageSourcePropType,
 39|   crearRecetaLight: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/crear-receta-light-v2.png') as ImageSourcePropType,
 40|   semaforoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/semaforo-dark-v2.png') as ImageSourcePropType,
 41|   diagnosticoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/diagnostico-dark-v2.png') as ImageSourcePropType,
 42| };
 43| 
 44| /** The A1–A3 picture of the current scheme. Call it at the top of the component (it reads the theme). */
 45| export function usePaqueteThemed(): Record<keyof typeof PAQUETE_THEMED, ImageSourcePropType> {
 46|   const light = useIsLight();
 47|   const pick = (p: Pair) => (light ? p.light : p.dark);
 48|   return {
 49|     tuMes: pick(PAQUETE_THEMED.tuMes),
 50|     semaforo: light ? PAQUETE_THEMED.semaforo.light : CONTRASTE_V2.semaforoDark,
 51|     diagnostico: light ? PAQUETE_THEMED.diagnostico.light : CONTRASTE_V2.diagnosticoDark,
 52|   };
 53| }
 54| 
 55| /** The «Crear alimento» / «Crear receta» chip pictures (44 dp) of the current scheme: V2 only in the approved variant. */
 56| export function crearChipObjects(light: boolean): { alimento: ImageSourcePropType; receta: ImageSourcePropType } {
 57|   return {
 58|     alimento: light ? PAQUETE_OBJECTS.crearAlimento.row : CONTRASTE_V2.crearAlimentoDark,
 59|     receta: light ? CONTRASTE_V2.crearRecetaLight : PAQUETE_OBJECTS.crearReceta.row,
 60|   };
 61| }
 62| 
 63| const obj = (row: ImageSourcePropType, empty: ImageSourcePropType) => ({ row, empty: { size1x: empty, size2x: empty } as EmptyObject });
 64| 
 65| /** F 60–64 and 67–75: transparent objects, `row` 168 px (56 dp) and `empty` 336 px (112 dp, the same file for every density). */
 66| export const PAQUETE_OBJECTS = {
 67|   /** 60 Arma tu plato (Registrar). */
 68|   plato: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/60-plato-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/60-plato-336.webp')),
 69|   /** 61 Copiar de otro día (Registrar). */
 70|   copiarDia: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/61-copiar-dia-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/61-copiar-dia-336.webp')),
 71|   /** 62 Crear alimento (Registrar). */
 72|   crearAlimento: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/62-crear-alimento-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/62-crear-alimento-336.webp')),
 73|   /** 63 Crear receta (Registrar). */
 74|   crearReceta: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/63-crear-receta-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/63-crear-receta-336.webp')),
 75|   /** 64 Buscar (Registrar). */
 76|   buscar: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/64-buscar-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/64-buscar-336.webp')),
 77|   /** 67 Rama verde decorativa: registered, not used anywhere yet (adorno de cabeceras). */
 78|   rama: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/67-rama-real-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/67-rama-real-336.webp')),
 79|   /** 68 Sin resultados (búsqueda de alimentos). */
 80|   sinResultados: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/68-sin-resultados-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/68-sin-resultados-336.webp')),
 81|   /** 69 Búsqueda vacía (búsqueda de alimentos, antes de escribir). */
 82|   busquedaVacia: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/69-busqueda-vacia-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/69-busqueda-vacia-336.webp')),
 83|   /** 70 Bajar peso (objetivo). */
 84|   bajarPeso: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/70-bajar-peso-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/70-bajar-peso-336.webp')),
 85|   /** 71 Mantener peso (objetivo). */
 86|   mantenerPeso: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/71-mantener-peso-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/71-mantener-peso-336.webp')),
 87|   /** 72 Subir peso o músculo (objetivo). */
 88|   ganarMusculo: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/72-ganar-musculo-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/72-ganar-musculo-336.webp')),
 89|   /** 73 Modo simple (elegir modo). */
 90|   modoSencillo: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/73-modo-sencillo-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/73-modo-sencillo-336.webp')),
 91|   /** 74 Modo avanzado (elegir modo). */
 92|   modoAvanzado: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/74-modo-avanzado-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/74-modo-avanzado-336.webp')),
 93|   /** 75 Plan PDF (Coach → «Mi plan»). */
 94|   planPdf: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/75-plan-pdf-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/75-plan-pdf-336.webp')),
 95| };
 96| 
 97| /**
 98|  * Logo C layers (C1) on the 1024 px canvas of the master, and the master itself. `master` is the exact approved logo; the layers add up to it.
 99|  * Used by `LogoCEntrance` (guion C2 = SPEC-MOVIMIENTO-LOGO-C.md).
100|  */
101| export const LOGO_C_LAYERS = {
102|   master: require('../../assets/brand-c/motion/00-logo-C-exacto-1024.png') as ImageSourcePropType,
103|   c: require('../../assets/brand-c/motion/01-C-sola-1024.png') as ImageSourcePropType,
104|   f: require('../../assets/brand-c/motion/02-F-sola-1024.png') as ImageSourcePropType,
105|   shadow: require('../../assets/brand-c/motion/03-sombra-1024.png') as ImageSourcePropType,
106|   glint: require('../../assets/brand-c/motion/04-brillo-1024.png') as ImageSourcePropType,
107| };
108| 
109| /**
110|  * Registered but NOT wired (and NOT required: large PNGs must not enter the bundle). The files are in the package folder; where they would go
111|  * is in FICHA.md. `path` is relative to assets/ui/paquete-unico-2026-11-30/.
112|  */
113| export const PAQUETE_PENDING = {
114|   /** 65 and 66: 2D muscle maps, front and back (Ejercicios → elegir zona). The 3D atlas stays as it is. */
115|   anatomiaFrontal: { id: '65', path: 'F-anatomia/65-anatomia-frontal.png', next: 'Ejercicios → elegir zona (apoyo 2D junto al atlas)' },
116|   anatomiaPosterior: { id: '66', path: 'F-anatomia/66-anatomia-posterior.png', next: 'Ejercicios → elegir zona (apoyo 2D junto al atlas)' },
117|   /** G2: photo of the Dominican plate for «Tu día, de un vistazo» (G1 puts it full-bleed behind the card: a redesign of Hoy). */
118|   platoDominicano: { id: 'G2', path: 'G/G2-plato-dominicano-1200x800.png', next: 'Hoy → tarjeta «Tu día, de un vistazo» (rediseño de Hoy según G1)' },
119|   platoDominicanoCuadrado: { id: 'G2', path: 'G/G2-plato-dominicano-800x800.png', next: 'recorte cuadrado de G2' },
120| } as const;
121| 
122| /**
123|  * D1: foto de Marcos (aprobada por Marcos, 1 dic 2026: «Usa esta y mándasela a Claude»; assets/ui/foto-marcos-bienvenida/ENTREGA.md). Cuerpo entero.
124|  * La foto va completa (nunca se recorta): 704 × 568 en pantallas anchas, 292 × 200 en las estrechas. Sin texto dentro; decorativa.
125|  */
126| export const D1_CAMINATA = {
127|   light: {
128|     large: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-claro-704x568.webp') as ImageSourcePropType,
129|     compact: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-claro-292x200.webp') as ImageSourcePropType,
130|   },
131|   dark: {
132|     large: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-oscuro-704x568.webp') as ImageSourcePropType,
133|     compact: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-oscuro-292x200.webp') as ImageSourcePropType,
134|   },
135| } as const;
136| /** Ratios of the two files (width / height), so the frame keeps the photo whole. */
137| export const D1_RATIO = { large: 704 / 568, compact: 292 / 200 } as const;
138| /** Below this window width (dp) the compact 292 × 200 file is used. */
139| export const D1_COMPACT_BELOW = 360;
```

### FILE: src/components/tabPhotos.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| /**
 4|  * The seven places of the approved SW-16 B7 bottom bar, by route name.
 5|  * Real photographic/3D objects approved for the app; decorative because the accessible label names every tab.
 6|  */
 7| export const TAB_PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {
 8|   index: require('../../assets/icons/tabs/hoy.webp'),
 9|   progress: require('../../assets/icons/tabs/progreso.webp'),
10|   training: require('../../assets/icons/tabs/ejercicios.webp'),
11|   log: require('../../assets/icons/tabs/registrar.webp'),
12|   plans: require('../../assets/icons/tabs/planes.webp'),
13|   coach: require('../../assets/icons/tabs/coach.webp'),
14|   settings: require('../../assets/icons/tabs/ajustes.webp'),
15| };
```

### FILE: src/components/typography.tsx (commit b81cd5c0)
```tsx
 1| import type { ComponentPropsWithRef } from 'react';
 2| import { StyleSheet, Text as RNText, TextInput as RNTextInput, type StyleProp, type TextStyle } from 'react-native';
 3| 
 4| import { FONT_FAMILY, typeSize, useScheme } from '../theme';
 5| 
 6| /**
 7|  * React Native's Text and TextInput with the app's font. Every screen imports these instead of the
 8|  * plain ones, so the font is set in one place; a style given by the screen (size, weight, color)
 9|  * still applies on top.
10|  *
11|  * The phone's own text size is capped per role (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.4): 1.5 for body, labels and captions;
12|  * 1.25 for text already large (num-lg, h1, display: anything above the h2 size of the current text size setting) and for
13|  * overlines (capitals). A component that passes its own `maxFontSizeMultiplier` (fitted titles, the bottom bar) keeps it.
14|  */
15| const MAX_FONT_SIZE_MULTIPLIER = 1.5;
16| const MAX_LARGE_MULTIPLIER = 1.25;
17| 
18| /** The phone text size cap for a style, by its role (see above). Pure, for tests. */
19| export function maxMultiplierFor(style: StyleProp<TextStyle>): number {
20|   const flat = StyleSheet.flatten(style) as TextStyle | undefined;
21|   if (!flat) return MAX_FONT_SIZE_MULTIPLIER;
22|   if (flat.textTransform === 'uppercase') return MAX_LARGE_MULTIPLIER;
23|   // Some screen tests mock the theme without `typeSize`: then nothing counts as large.
24|   const h2 = typeof typeSize === 'function' ? typeSize('h2') : Infinity;
25|   return typeof flat.fontSize === 'number' && flat.fontSize > h2 ? MAX_LARGE_MULTIPLIER : MAX_FONT_SIZE_MULTIPLIER;
26| }
27| 
28| const LIGHTER: Partial<Record<string, TextStyle['fontWeight']>> = { '800': '700', '700': '600', bold: '600' };
29| 
30| /**
31|  * Dark mode (§3.8): light text on a dark page looks heavier, so small text (the body size or less) is one weight step lighter
32|  * (700 → 600; 600 emphasis and 400 body stay, so emphasis still stands apart) and 0.01 em looser. Larger text, and so the bottom bar's labels (always above the body
33|  * size), is left as it is. Pure, for tests; `null` when nothing changes.
34|  */
35| export function darkSmallText(style: StyleProp<TextStyle>): TextStyle | null {
36|   const flat = StyleSheet.flatten(style) as TextStyle | undefined;
37|   const size = flat?.fontSize;
38|   if (typeof size !== 'number' || typeof typeSize !== 'function' || size > typeSize('body')) return null;
39|   const weight = flat?.fontWeight != null ? LIGHTER[String(flat.fontWeight)] : undefined;
40|   const track = Math.round(((typeof flat?.letterSpacing === 'number' ? flat.letterSpacing : 0) + size * 0.01) * 100) / 100;
41|   return { letterSpacing: track, ...(weight ? { fontWeight: weight } : null) };
42| }
43| 
44| // Some screen tests mock the theme without `useScheme`: then the text is drawn as in light mode.
45| const useDark = typeof useScheme === 'function' ? () => useScheme() === 'dark' : () => false;
46| 
47| export function Text({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNText>) {
48|   const dark = useDark();
49|   return (
50|     <RNText
51|       {...props}
52|       maxFontSizeMultiplier={maxFontSizeMultiplier ?? maxMultiplierFor(style)}
53|       style={[{ fontFamily: FONT_FAMILY }, style, dark ? darkSmallText(style) : null]}
54|     />
55|   );
56| }
57| 
58| export function TextInput({ style, maxFontSizeMultiplier, ...props }: ComponentPropsWithRef<typeof RNTextInput>) {
59|   return (
60|     <RNTextInput
61|       {...props}
62|       maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_FONT_SIZE_MULTIPLIER}
63|       style={[{ fontFamily: FONT_FAMILY }, style]}
64|     />
65|   );
66| }
```

### FILE: src/components/ui.tsx (commit b5d285eb)
```tsx
  1| import { Ionicons } from '@expo/vector-icons';
  2| import { Children, createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react';
  3| import type React from 'react';
  4| import {
  5|   ActivityIndicator,
  6|   type ImageSourcePropType,
  7|   PixelRatio,
  8|   Platform,
  9|   Pressable,
 10|   ScrollView,
 11|   StyleSheet,
 12|   Switch,
 13|   useWindowDimensions,
 14|   View,
 15|   type ScrollViewProps,
 16|   type StyleProp,
 17|   type TextInput as RNTextInput,
 18|   type TextInputProps,
 19|   type TextStyle,
 20|   type ViewStyle,
 21| } from 'react-native';
 22| 
 23| import { relief } from '../lib/relief';
 24| import { fitWordSize } from '../lib/textFit';
 25| import { webPressed } from '../lib/webA11y';
 26| import { CONTENT_MAX_WIDTH, DENSITY, font, isWide, radius, screenPadding, spacing, TOUCH, typeSize, useColors, useIsLight, WIDE_CONTENT_MAX_WIDTH } from '../theme';
 27| import { EMPTY_OBJECT_SIZE, type EmptyObject } from './approvedObjects';
 28| import { Text, TextInput } from './typography';
 29| import { ScreenImage } from './ScreenImage';
 30| import { KeyboardRevealProvider, useKeyboardRevealScroll } from './keyboardReveal';
 31| 
 32| export type IconName = ComponentProps<typeof Ionicons>['name'];
 33| 
 34| /** How much bigger text is than normal: the app's text size setting times the phone's. */
 35| export function useTextScale(): number {
 36|   const { fontScale } = useWindowDimensions();
 37|   return (font.body / 16) * Math.max(1, fontScale);
 38| }
 39| 
 40| /**
 41|  * A white thumb on every platform. Android and the web otherwise pick their own accent color
 42|  * (teal on the web), which is not in the app's palette. `activeThumbColor` is read only on the web.
 43|  */
 44| /** The switch is drawn 40 x 20; this widens what answers to a touch to 44 x 44 (native; the web DOM keeps its drawn size). */
 45| export const SWITCH_HIT_SLOP = { top: 12, bottom: 12, left: 2, right: 2 };
 46| export const SWITCH_THUMB = { thumbColor: '#FFFFFF', activeThumbColor: '#FFFFFF' } as { thumbColor: string };
 47| 
 48| /**
 49|  * A dense screen (owner, Dec 2026: smaller spaces on the working screens): its cards, headers and rows take the DENSITY
 50|  * paddings. Touch targets keep their 48 / 52 minimums.
 51|  */
 52| export const DenseContext = createContext(false);
 53| export const useDense = () => useContext(DenseContext);
 54| 
 55| /**
 56|  * A scrolling screen: 20 of side padding (16 on 320-wide phones), 24 between sections, and the
 57|  * content centered and kept to a phone-like width on tablets and computers. `dense`: 14 between sections, 12 on top and the
 58|  * DENSITY paddings in its cards. `wide`: a card-list screen that may use WIDE_CONTENT_MAX_WIDTH on a laptop or tablet.
 59|  * `keyboardReveal` (opt-in, QA encargo 46): a form inside that calls useKeyboardReveal().reveal is kept above the keyboard,
 60|  * which on Android (edge to edge) is drawn over the screen without resizing it (src/lib/keyboardReveal.ts). Off, the screen
 61|  * is exactly as before.
 62|  */
 63| export function Screen({ children, contentStyle, dense, wide, keyboardReveal = false, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle>; dense?: boolean; wide?: boolean; keyboardReveal?: boolean }) {
 64|   const c = useColors();
 65|   const { width } = useWindowDimensions();
 66|   const pad = screenPadding(width);
 67|   const column = wide && isWide(width) ? WIDE_CONTENT_MAX_WIDTH : CONTENT_MAX_WIDTH;
 68|   const keyboard = useKeyboardRevealScroll(keyboardReveal);
 69|   const userOnScroll = rest.onScroll;
 70|   const revealProps: Partial<ScrollViewProps> & { ref?: typeof keyboard.scrollRef } = keyboardReveal
 71|     ? {
 72|         ref: keyboard.scrollRef,
 73|         scrollEventThrottle: rest.scrollEventThrottle ?? 16,
 74|         onScroll: (e) => {
 75|           keyboard.onScroll(e);
 76|           userOnScroll?.(e);
 77|         },
 78|       }
 79|     : {};
 80|   const body = dense ? <DenseContext.Provider value>{children}</DenseContext.Provider> : children;
 81|   return (
 82|     <ScrollView
 83|       style={{ flex: 1, backgroundColor: c.background }}
 84|       contentContainerStyle={[
 85|         { padding: pad, paddingBottom: spacing.xxl * 2, gap: spacing.xl, width: '100%', maxWidth: column + pad * 2, alignSelf: 'center' },
 86|         dense ? { paddingTop: DENSITY.top, paddingBottom: DENSITY.bottom, gap: DENSITY.section } : null,
 87|         contentStyle,
 88|       ]}
 89|       keyboardShouldPersistTaps="handled"
 90|       {...rest}
 91|       {...revealProps}
 92|     >
 93|       {keyboardReveal ? (
 94|         <KeyboardRevealProvider value={keyboard.api}>
 95|           {body}
 96|           {/* While the keyboard is up: room under the content, so its end can be scrolled above the keyboard. */}
 97|           {keyboard.padBottom > 0 && <View testID="keyboard-reveal-pad" accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: keyboard.padBottom }} />}
 98|         </KeyboardRevealProvider>
 99|       ) : body}
100|     </ScrollView>
101|   );
102| }
103| 
104| /**
105|  * A list of cards: one column on phones, two side by side from WIDE_MIN_WIDTH (laptops, tablets, the web), in reading order
106|  * (left to right, then down). Empty children are skipped.
107|  */
108| export function Columns({ children, gap = DENSITY.item }: { children: ReactNode; gap?: number }) {
109|   const { width } = useWindowDimensions();
110|   const items = Children.toArray(children);
111|   if (!isWide(width)) return <View style={{ gap }}>{items}</View>;
112|   const rows: ReactNode[][] = [];
113|   for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
114|   return (
115|     <View style={{ gap }}>
116|       {rows.map((row, r) => (
117|         <View key={r} style={{ flexDirection: 'row', gap, alignItems: 'stretch' }}>
118|           {row.map((item, i) => (
119|             <View key={i} style={{ flex: 1, minWidth: 0 }}>
120|               {item}
121|             </View>
122|           ))}
123|           {row.length === 1 && <View style={{ flex: 1 }} />}
124|         </View>
125|       ))}
126|     </View>
127|   );
128| }
129| 
130| export function Card({ children, style, leadCell }: { children: ReactNode; style?: StyleProp<ViewStyle>; leadCell?: boolean }) {
131|   const c = useColors();
132|   const dense = useDense();
133|   const body = (
134|     <View
135|       style={[
136|         {
137|           backgroundColor: c.surface,
138|           borderRadius: radius.xl,
139|           padding: dense ? DENSITY.cardPad : spacing.lg + 4,
140|           borderWidth: StyleSheet.hairlineWidth,
141|           borderColor: c.border,
142|         },
143|         style,
144|       ]}
145|     >
146|       {children}
147|     </View>
148|   );
149|   return leadCell ? <LeadCellContext.Provider value>{body}</LeadCellContext.Provider> : body;
150| }
151| 
152| /**
153|  * A list card whose rows may carry a 56 dp object picture: with `leadCell` (Card) every row's leading mark, icon or picture,
154|  * sits in the same 56 dp wide cell, so the texts line up whichever rows have a picture.
155|  */
156| export const LeadCellContext = createContext(false);
157| export const LEAD_CELL = 56;
158| 
159| /** The 56 dp leading cell: the approved object picture (decorative, hidden from screen readers) or, as a fallback, the icon. */
160| export function LeadCell({ image, children }: { image?: ImageSourcePropType; children?: ReactNode }) {
161|   return (
162|     <View style={{ width: LEAD_CELL, height: image ? LEAD_CELL : undefined, alignItems: 'center', justifyContent: 'center' }}>
163|       {image ? (
164|         <ScreenImage resizeMethod="resize"
165|           accessible={false}
166|           accessibilityElementsHidden
167|           importantForAccessibility="no-hide-descendants"
168|           source={image}
169|           style={{ width: LEAD_CELL, height: LEAD_CELL }}
170|           resizeMode="contain"
171|         />
172|       ) : (
173|         children
174|       )}
175|     </View>
176|   );
177| }
178| 
179| /** A decorative object picture of `size` dp (hidden from screen readers; the text label always sits next to it). */
180| export function DecorImage({ source, size = LEAD_CELL }: { source: ImageSourcePropType; size?: number }) {
181|   return (
182|     <ScreenImage resizeMethod="resize"
183|       accessible={false}
184|       accessibilityElementsHidden
185|       importantForAccessibility="no-hide-descendants"
186|       source={source}
187|       style={{ width: size, height: size }}
188|       resizeMode="contain"
189|     />
190|   );
191| }
192| 
193| export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
194|   const c = useColors();
195|   return <Text style={[{ color: c.text, fontSize: font.title, fontWeight: '600', letterSpacing: -0.2 }, style]}>{children}</Text>;
196| }
197| 
198| export function Body({
199|   children,
200|   muted,
201|   style,
202|   center,
203|   accessibilityLiveRegion,
204| }: {
205|   children: ReactNode;
206|   muted?: boolean;
207|   center?: boolean;
208|   style?: StyleProp<TextStyle>;
209|   accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
210| }) {
211|   const c = useColors();
212|   return (
213|     <Text
214|       accessibilityLiveRegion={accessibilityLiveRegion}
215|       style={[{ color: muted ? c.textMuted : c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.5) }, center && { textAlign: 'center' }, style]}
216|     >
217|       {children}
218|     </Text>
219|   );
220| }
221| 
222| export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
223|   const c = useColors();
224|   // Body-small (13), not caption: callers recolor it for errors and headings.
225|   return <Text style={[{ color: c.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.45) }, style]}>{children}</Text>;
226| }
227| 
228| /**
229|  * The top of a screen in the new design: a small label, a big title and a line under it. Tab
230|  * screens use it instead of the navigation bar's title.
231|  */
232| export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
233|   const c = useColors();
234|   const dense = useDense();
235|   return (
236|     <View style={{ gap: dense ? DENSITY.header : 6 }}>
237|       {eyebrow ? (
238|         <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600', letterSpacing: 1.4, textTransform: 'uppercase' }}>{eyebrow}</Text>
239|       ) : null}
240|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
241|         <Text accessibilityRole="header" style={{ color: c.text, fontFamily: font.display, fontSize: font.page, fontWeight: '600', letterSpacing: -0.4, flexShrink: 1 }}>
242|           {title}
243|         </Text>
244|         {right}
245|       </View>
246|       {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.body, lineHeight: Math.round(font.body * (dense ? 1.35 : 1.4)) }}>{subtitle}</Text> : null}
247|     </View>
248|   );
249| }
250| 
251| export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
252|   const c = useColors();
253|   return (
254|     <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md, rowGap: 2 }}>
255|       <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600', flexShrink: 1 }}>
256|         {children}
257|       </Text>
258|       {right}
259|     </View>
260|   );
261| }
262| 
263| type ButtonProps = {
264|   title: string;
265|   onPress?: () => void;
266|   variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
267|   icon?: IconName;
268|   /** A decorative 32 dp picture in place of `icon`. */
269|   image?: ImageSourcePropType;
270|   loading?: boolean;
271|   disabled?: boolean;
272|   style?: StyleProp<ViewStyle>;
273|   small?: boolean;
274|   /** When the title alone doesn't say enough (e.g. which food a button opens). */
275|   accessibilityLabel?: string;
276| };
277| 
278| export function Button({ title, onPress, variant = 'primary', icon, image, loading, disabled, style, small, accessibilityLabel }: ButtonProps) {
279|   const c = useColors();
280|   const light = useIsLight();
281|   // Disabled: secondary text on sage, legible, instead of a faded copy (the reason goes beside it).
282|   const off = !!disabled && !loading;
283|   const bg = off
284|     ? c.surfaceAlt
285|     : variant === 'primary'
286|       ? c.primary
287|       : variant === 'secondary'
288|         ? c.primarySoft
289|         : variant === 'danger'
290|           ? c.danger
291|           : 'transparent';
292|   const fg = off ? c.textMuted : variant === 'primary' ? c.onPrimary : variant === 'danger' ? '#FFFFFF' : c.primary;
293|   const inactive = disabled || loading;
294|   return (
295|     <Pressable
296|       accessibilityRole="button"
297|       // The visible title is the spoken name: without it Android joins the icon glyph and the text, and TalkBack reads
298|       // «, Registrar» with a leading comma (QA 39/41 D1).
299|       accessibilityLabel={accessibilityLabel ?? title}
300|       accessibilityState={{ disabled: !!inactive, busy: !!loading }}
301|       onPress={onPress}
302|       disabled={inactive}
303|       style={({ pressed }) => [
304|         {
305|           backgroundColor: bg,
306|           borderRadius: radius.md,
307|           borderWidth: variant === 'secondary' && !off ? 1 : 0,
308|           borderColor: c.primary,
309|           // A 32 dp picture takes less padding, so the button keeps its height.
310|           paddingVertical: small || image ? spacing.sm : spacing.md,
311|           paddingHorizontal: small ? spacing.md : spacing.xl,
312|           flexDirection: 'row',
313|           alignItems: 'center',
314|           justifyContent: 'center',
315|           gap: spacing.sm,
316|           opacity: loading ? 0.85 : 1,
317|           minHeight: small ? 48 : 52,
318|           minWidth: 48,
319|           maxWidth: '100%',
320|         },
321|         variant === 'ghost' ? { opacity: pressed ? 0.75 : 1 } : relief(off ? 'off' : variant === 'secondary' ? 'neutral' : 'primary', pressed, light),
322|         style,
323|       ]}
324|     >
325|       {loading ? (
326|         <ActivityIndicator color={fg} />
327|       ) : (
328|         <>
329|           {image ? <DecorImage source={image} size={32} /> : icon && <Ionicons name={icon} size={small ? 18 : 20} color={fg} accessible={false} accessibilityElementsHidden importantForAccessibility="no" />}
330|           <Text style={{ color: fg, fontSize: small ? typeSize('label') : font.body, fontWeight: '600', flexShrink: 1, textAlign: 'center' }}>{title}</Text>
331|         </>
332|       )}
333|     </Pressable>
334|   );
335| }
336| 
337| export function IconButton({
338|   icon,
339|   onPress,
340|   label,
341|   color,
342|   size = 24,
343|   disabled = false,
344| }: {
345|   icon: IconName;
346|   onPress: () => void;
347|   label: string;
348|   color?: string;
349|   size?: number;
350|   disabled?: boolean;
351| }) {
352|   const c = useColors();
353|   return (
354|     <Pressable
355|       accessibilityRole="button"
356|       accessibilityLabel={label}
357|       accessibilityState={{ disabled }}
358|       disabled={disabled}
359|       onPress={onPress}
360|       hitSlop={4}
361|       style={({ pressed }) => ({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
362|     >
363|       <Ionicons name={icon} size={size} color={disabled ? c.border : (color ?? c.primary)} accessible={false} importantForAccessibility="no" />
364|     </Pressable>
365|   );
366| }
367| 
368| /** On the web, the field's box shows the focus; the browser's ring around the inner text is removed. */
369| const NO_WEB_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as StyleProp<TextStyle>;
370| 
371| type FieldProps = TextInputProps & {
372|   label?: string;
373|   error?: string | null;
374|   suffix?: string;
375|   containerStyle?: StyleProp<ViewStyle>;
376|   ref?: React.Ref<RNTextInput>;
377|   /** Decorative icon at the start (a magnifier in a search box). */
378|   icon?: IconName;
379|   /** A drawn icon at the start instead of `icon` (the approved «Buscar» glyph); decorative. */
380|   iconNode?: ReactNode;
381|   /** A control at the end, inside the box (e.g. a button to clear the text). */
382|   right?: ReactNode;
383|   /** A stacked row: the label on the left and the numeric box on the right (Metas diarias, 25 Nov 2026). */
384|   row?: boolean;
385|   /** False when the caller shows the error text itself (one message under two side-by-side boxes); the box stays red. */
386|   errorText?: boolean;
387| };
388| 
389| /**
390|  * A short label (a field or macro name) that never breaks inside a word: when its longest word is wider than the box,
391|  * the font shrinks just enough for it to fit (`lib/textFit.ts`). It must sit where it gets the full width of its column.
392|  */
393| export function WordFitText({ text, style, em }: { text: string; style: TextStyle; em?: number }) {
394|   const { fontScale } = useWindowDimensions();
395|   const [width, setWidth] = useState(0);
396|   const size = style.fontSize ?? font.body;
397|   const fitted = fitWordSize(text, size, width, Math.max(1, fontScale), em);
398|   // The line height follows the size, so a shrunk label does not keep the room of the big one.
399|   const line = style.lineHeight !== undefined && fitted < size ? Math.ceil((style.lineHeight * fitted) / size) : style.lineHeight;
400|   return (
401|     <Text style={[style, { fontSize: fitted, lineHeight: line }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
402|       {text}
403|     </Text>
404|   );
405| }
406| 
407| export function Field({ label, error, suffix, containerStyle, style, icon, iconNode, right, row, errorText = true, ...input }: FieldProps) {
408|   const c = useColors();
409|   // The whole box shows the focus (a thicker terracotta border), instead of the browser's own ring
410|   // around the inner text only.
411|   const [focused, setFocused] = useState(false);
412|   return (
413|     <View style={[{ gap: spacing.xs }, containerStyle]}>
414|       {label && !row && <WordFitText text={label} style={{ color: c.text, fontSize: font.small, fontWeight: '600' }} />}
415|       <View style={row ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md } : undefined}>
416|       {label && row && <Text style={{ flex: 1, flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{label}</Text>}
417|       <View
418|         style={{
419|           // The row's box gives way to the label's longest word («Carbohidratos» pushed it off a 320 dp screen at «Muy grande»).
420|           ...(row ? { width: 156, flexShrink: 1, minWidth: 80 } : null),
421|           flexDirection: 'row',
422|           alignItems: 'center',
423|           backgroundColor: c.surface,
424|           borderRadius: radius.md,
425|           borderWidth: focused || error ? 2 : 1,
426|           borderColor: error ? c.danger : focused ? c.primary : c.controlBorder,
427|           // Keeps the text still when the border gets thicker.
428|           paddingHorizontal: focused || error ? spacing.md - 1 : spacing.md,
429|           gap: spacing.sm,
430|         }}
431|       >
432|         {iconNode ?? (icon ? <Ionicons name={icon} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null)}
433|         <TextInput
434|           placeholderTextColor={c.textMuted}
435|           style={[{ flex: 1, minWidth: 0, color: c.text, fontSize: font.body, paddingVertical: spacing.md, minHeight: 48 }, NO_WEB_OUTLINE, style]}
436|           {...input}
437|           onFocus={(e) => {
438|             setFocused(true);
439|             input.onFocus?.(e);
440|           }}
441|           onBlur={(e) => {
442|             setFocused(false);
443|             input.onBlur?.(e);
444|           }}
445|           // After the spread: an error is always read, even when the caller passes its own hint. The
446|           // unit is part of the name («Peso, kg»), so a screen reader says what to type.
447|           accessibilityLabel={input.accessibilityLabel ?? ([label?.trim(), suffix].filter(Boolean).join(', ') || undefined)}
448|           accessibilityHint={error ? [error, input.accessibilityHint].filter(Boolean).join('. ') : input.accessibilityHint}
449|         />
450|         {suffix && <Text style={{ color: c.textMuted, fontSize: font.body }}>{suffix}</Text>}
451|         {right}
452|       </View>
453|       </View>
454|       {error && errorText ? (
455|         <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>
456|           {error}
457|         </Text>
458|       ) : null}
459|     </View>
460|   );
461| }
462| 
463| export function Segmented<T extends string | number>({
464|   options,
465|   value,
466|   onChange,
467|   snug = false,
468|   iconSize = 0,
469| }: {
470|   options: { value: T; label: string; /** A drawn icon before the label (decorative; `iconSize` points wide). */ iconNode?: ReactNode }[];
471|   value: T;
472|   onChange: (value: T) => void;
473|   /** Width reserved for an option's `iconNode`, so the row does not crowd without noticing it. */
474|   iconSize?: number;
475|   /**
476|    * Fewer points reserved per option (72 or what the label needs, about 8 a letter plus padding), so three short
477|    * labels such as «Recientes · Favoritos · Míos» stay in one row at 320. With big text it still wraps into chips.
478|    */
479|   snug?: boolean;
480| }) {
481|   const c = useColors();
482|   const light = useIsLight();
483|   const { width } = useWindowDimensions();
484|   // Room for every label on one line: at least 96 points per option, or what its words need (about
485|   // 9 points a letter plus padding at normal size), more with big text.
486|   const scale = useTextScale();
487|   const want = (o: { label: string; iconNode?: ReactNode }) =>
488|     (snug ? Math.max(72, o.label.length * 8 + 20) : Math.max(96, o.label.length * 9 + 28)) + (o.iconNode ? iconSize + 4 : 0);
489|   const needed = options.reduce((sum, o) => sum + want(o) * scale, 0);
490|   // With an icon in the row, each option takes a share of the width by what it needs (an icon must not cut its label short).
491|   const share = options.some((o) => o.iconNode);
492|   const crowded = needed > width - spacing.lg * 2;
493|   if (crowded) {
494|     return (
495|       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
496|         {options.map((o) => (
497|           <Chip key={String(o.value)} tone="strong" label={o.label} iconNode={o.iconNode} selected={o.value === value} onPress={() => onChange(o.value)} />
498|         ))}
499|       </View>
500|     );
501|   }
502|   return (
503|     <View style={{ flexDirection: 'row', backgroundColor: c.primarySoft, borderRadius: radius.pill, padding: 3 }}>
504|       {options.map((o) => {
505|         const active = o.value === value;
506|         return (
507|           <Pressable
508|             key={String(o.value)}
509|             accessibilityRole="button"
510|             accessibilityState={{ selected: active }}
511|             {...webPressed(active)}
512|             onPress={() => onChange(o.value)}
513|             style={({ pressed }) => ({
514|               flex: share ? want(o) : 1,
515|               minHeight: 48,
516|               justifyContent: 'center',
517|               paddingVertical: spacing.sm,
518|               borderRadius: radius.pill,
519|               backgroundColor: active ? c.primary : 'transparent',
520|               alignItems: 'center',
521|               ...(active ? relief('primary', pressed, light) : null),
522|               marginBottom: 4,
523|             })}
524|           >
525|             <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, maxWidth: '100%' }}>
526|               {o.iconNode}
527|               <Text numberOfLines={1} style={{ flexShrink: 1, color: active ? c.onPrimary : c.text, fontWeight: active ? '600' : '500', fontSize: typeSize('label') }}>
528|                 {o.label}
529|               </Text>
530|             </View>
531|           </Pressable>
532|         );
533|       })}
534|     </View>
535|   );
536| }
537| 
538| export function OptionCard({
539|   title,
540|   subtitle,
541|   selected,
542|   onPress,
543|   icon,
544|   image,
545|   disabled = false,
546| }: {
547|   title: string;
548|   subtitle?: string;
549|   selected: boolean;
550|   onPress: () => void;
551|   icon?: IconName;
552|   /** An approved object picture (decorative) in place of the icon; the title stays the accessible name. */
553|   image?: ImageSourcePropType;
554|   /** Not available right now (e.g. «Bajar» with a BMI under 18.5): dimmed and not pressable; the screen says why. */
555|   disabled?: boolean;
556| }) {
557|   const c = useColors();
558|   return (
559|     <Pressable
560|       accessibilityRole="radio"
561|       accessibilityState={{ checked: selected, disabled }}
562|       aria-checked={selected}
563|       aria-disabled={disabled}
564|       disabled={disabled}
565|       onPress={onPress}
566|       style={{
567|         opacity: disabled ? 0.5 : 1,
568|         flexDirection: 'row',
569|         alignItems: 'center',
570|         gap: spacing.md,
571|         padding: spacing.lg,
572|         minHeight: 56,
573|         borderRadius: radius.xl,
574|         borderWidth: 2,
575|         borderColor: selected ? c.primary : c.border,
576|         backgroundColor: selected ? c.primarySoft : c.surface,
577|       }}
578|     >
579|       {image ? <DecorImage source={image} size={56} /> : icon && <Ionicons name={icon} size={24} color={selected ? c.primary : c.textMuted} accessible={false} importantForAccessibility="no" />}
580|       <View style={{ flex: 1, gap: 2 }}>
581|         <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
582|         {subtitle && <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text>}
583|       </View>
584|       <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? c.primary : c.textMuted} accessible={false} importantForAccessibility="no" />
585|     </Pressable>
586|   );
587| }
588| 
589| export function ListRow({
590|   title,
591|   subtitle,
592|   right,
593|   onPress,
594|   icon,
595|   iconNode,
596|   iconColor,
597|   chevron,
598|   image,
599| }: {
600|   title: string;
601|   subtitle?: string;
602|   right?: ReactNode;
603|   onPress?: () => void;
604|   icon?: IconName;
605|   /** A drawn icon (e.g. an SVG) in place of `icon`. */
606|   iconNode?: ReactNode;
607|   iconColor?: string;
608|   chevron?: boolean;
609|   /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon (kept as the fallback). */
610|   image?: ImageSourcePropType;
611| }) {
612|   const c = useColors();
613|   const cell = useContext(LeadCellContext) || !!image;
614|   const lead = iconNode ?? (icon && <Ionicons name={icon} size={22} color={iconColor ?? c.primary} accessible={false} importantForAccessibility="no" />);
615|   // Enlarged text: a long name («Estiramiento de pantorrilla en pared») gets four lines instead of being cut at two. A subtitle gets two more (at 320 the goals' numbers need three).
616|   const lines = useTextScale() > 1.15 ? 4 : 2;
617|   const dense = useDense();
618|   return (
619|     <Pressable
620|       disabled={!onPress}
621|       onPress={onPress}
622|       accessibilityRole={onPress ? 'button' : undefined}
623|       accessibilityState={{ disabled: !onPress }}
624|       style={({ pressed }) => ({
625|         flexDirection: 'row',
626|         alignItems: 'center',
627|         gap: spacing.md,
628|         minHeight: dense ? 48 : 56,
629|         paddingVertical: image || dense ? spacing.sm : spacing.md,
630|         opacity: pressed ? 0.6 : 1,
631|       })}
632|     >
633|       {cell ? <LeadCell image={image}>{lead}</LeadCell> : lead}
634|       <View style={{ flex: 1, gap: 2 }}>
635|         <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={lines}>
636|           {title}
637|         </Text>
638|         {subtitle ? (
639|           <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={lines + 2}>
640|             {subtitle}
641|           </Text>
642|         ) : null}
643|       </View>
644|       {right}
645|       {chevron && <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessible={false} importantForAccessibility="no" />}
646|     </Pressable>
647|   );
648| }
649| 
650| /**
651|  * A setting with an on/off switch. A plain row (not a button) so the switch stays its own control,
652|  * named by `title`, for screen readers.
653|  */
654| export function SwitchRow({
655|   title,
656|   subtitle,
657|   value,
658|   onValueChange,
659|   icon,
660|   image,
661| }: {
662|   title: string;
663|   subtitle?: string;
664|   value: boolean;
665|   onValueChange: (value: boolean) => void;
666|   icon?: IconName;
667|   /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon. */
668|   image?: ImageSourcePropType;
669| }) {
670|   const c = useColors();
671|   const cell = useContext(LeadCellContext) || !!image;
672|   const mark = icon && <Ionicons name={icon} size={22} color={c.primary} accessible={false} importantForAccessibility="no" />;
673|   return (
674|     // One stop for TalkBack (QA 39/41 D3): the whole row is the switch (name = its text, state = checked) and toggles on a
675|     // double tap; the native Switch stays the visible, touchable control but is hidden from the accessibility tree.
676|     <Pressable
677|       accessible
678|       accessibilityRole="switch"
679|       accessibilityLabel={title}
680|       accessibilityHint={subtitle}
681|       accessibilityState={{ checked: value }}
682|       onPress={() => onValueChange(!value)}
683|       // The whole row is the target, at least 48 tall (point 87: «Terminé de anotar» measured only its 40×20 switch).
684|       style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 48 }}
685|     >
686|       {cell ? <LeadCell image={image}>{mark}</LeadCell> : mark}
687|       <View style={{ flex: 1, gap: 2 }}>
688|         <Text style={{ color: c.text, fontSize: font.body }}>{title}</Text>
689|         {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text> : null}
690|       </View>
691|       <Switch
692|         value={value}
693|         onValueChange={onValueChange}
694|         trackColor={{ true: c.primary, false: c.border }}
695|         {...SWITCH_THUMB}
696|         hitSlop={SWITCH_HIT_SLOP}
697|         accessible={false}
698|         importantForAccessibility="no-hide-descendants"
699|       />
700|     </Pressable>
701|   );
702| }
703| 
704| /**
705|  * A filter or choice chip; its selected state is announced, not only shown. 'soft' (filters): the
706|  * chosen one in light orange; 'strong' (one choice of a few): the chosen one dark.
707|  */
708| export function Chip({
709|   label,
710|   icon,
711|   iconNode,
712|   selected,
713|   onPress,
714|   tone = 'soft',
715|   accessibilityLabel,
716| }: {
717|   label: string;
718|   icon?: IconName;
719|   /** A drawn icon instead of `icon` (decorative). */
720|   iconNode?: ReactNode;
721|   selected: boolean;
722|   onPress: () => void;
723|   tone?: 'soft' | 'strong';
724|   /** When the visible label is abbreviated (e.g. «lun» for Monday). */
725|   accessibilityLabel?: string;
726| }) {
727|   const c = useColors();
728|   const light = useIsLight();
729|   const strong = tone === 'strong';
730|   const bg = selected ? (strong ? c.inverse : c.primarySoft) : c.surface;
731|   const fg = selected ? (strong ? c.onInverse : c.primary) : c.text;
732|   return (
733|     <Pressable
734|       onPress={onPress}
735|       accessibilityRole="button"
736|       accessibilityState={{ selected }}
737|       accessibilityLabel={accessibilityLabel}
738|       // On the web a button's «selected» is not announced; a toggle button's «pressed» is.
739|       {...(Platform.OS === 'web' ? ({ 'aria-pressed': selected } as object) : null)}
740|       style={({ pressed }) => ({
741|         flexDirection: 'row',
742|         alignItems: 'center',
743|         gap: 6,
744|         minHeight: 48,
745|         // A one-character chip («1»…«5» in Chequeo) was 43-44 wide: every chip is at least the 48 target.
746|         minWidth: TOUCH.target,
747|         // A long label wraps between words inside the chip instead of pushing it past the screen edge («I don’t want to weigh myself» at 320, «Muy grande»).
748|         maxWidth: '100%',
749|         paddingVertical: spacing.xs,
750|         paddingHorizontal: spacing.lg,
751|         borderRadius: strong ? radius.pill : radius.md,
752|         borderWidth: 1,
753|         borderColor: selected ? (strong ? c.inverse : c.primary) : c.border,
754|         backgroundColor: bg,
755|         ...relief(selected && strong ? 'forest' : 'neutral', pressed, light),
756|       })}
757|     >
758|       {iconNode ?? (icon && <Ionicons name={icon} size={18} color={selected ? fg : c.primary} accessible={false} importantForAccessibility="no" />)}
759|       <Text style={{ flexShrink: 1, color: fg, fontSize: typeSize('label'), fontWeight: selected ? '600' : '500' }}>{label}</Text>
760|     </Pressable>
761|   );
762| }
763| 
764| export function Divider() {
765|   const c = useColors();
766|   return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border }} />;
767| }
768| 
769| export function Badge({ label, color }: { label: string; color?: string }) {
770|   const c = useColors();
771|   const tint = color ?? c.primary;
772|   return (
773|     <View style={{ backgroundColor: c.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 }}>
774|       <Text style={{ color: tint, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
775|     </View>
776|   );
777| }
778| 
779| /** Nothing here yet: a short explanation and, when there is one, the first useful action. */
780| export function EmptyState({
781|   icon,
782|   title,
783|   text,
784|   action,
785|   object,
786| }: {
787|   icon: IconName;
788|   title?: string;
789|   text: string;
790|   action?: { title: string; onPress: () => void; icon?: IconName };
791|   /** An approved object picture (decorative) shown instead of the icon disc. */
792|   object?: EmptyObject;
793| }) {
794|   const c = useColors();
795|   return (
796|     <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.md }}>
797|       {object ? (
798|         <ScreenImage resizeMethod="resize"
799|           accessible={false}
800|           accessibilityElementsHidden
801|           importantForAccessibility="no-hide-descendants"
802|           source={PixelRatio.get() > 1 ? object.size2x : object.size1x}
803|           style={{ width: EMPTY_OBJECT_SIZE, height: EMPTY_OBJECT_SIZE }}
804|         />
805|       ) : (
806|         <View
807|           accessibilityElementsHidden
808|           importantForAccessibility="no-hide-descendants"
809|           style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
810|         >
811|           <Ionicons name={icon} size={30} color={c.brand} accessible={false} importantForAccessibility="no" />
812|         </View>
813|       )}
814|       {title ? (
815|         <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600', textAlign: 'center' }}>
816|           {title}
817|         </Text>
818|       ) : null}
819|       <Body muted center>
820|         {text}
821|       </Body>
822|       {action && <Button title={action.title} icon={action.icon} onPress={action.onPress} />}
823|     </View>
824|   );
825| }
826| 
827| /**
828|  * Something failed: what failed, that nothing was lost (when true; the caller says so) and a way to
829|  * try again. Announced to screen readers when it appears.
830|  */
831| export function ErrorNote({ text, onRetry, retryLabel }: { text: string; onRetry?: () => void; retryLabel?: string }) {
832|   const c = useColors();
833|   return (
834|     <View
835|       accessibilityLiveRegion="polite"
836|       style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, borderWidth: 1, borderColor: c.danger, backgroundColor: c.surface }}
837|     >
838|       <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
839|         <Ionicons name="alert-circle-outline" size={22} color={c.danger} accessibilityElementsHidden importantForAccessibility="no" accessible={false} />
840|         <Text style={{ flex: 1, color: c.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.45) }}>{text}</Text>
841|       </View>
842|       {onRetry && retryLabel ? <Button title={retryLabel} icon="refresh" variant="secondary" small onPress={onRetry} /> : null}
843|     </View>
844|   );
845| }
846| 
847| /**
848|  * A calm note on a sage surface: a tip, what a number means, why something is off. Not a warning
849|  * (those use ErrorNote) and never the only place an action lives.
850|  */
851| export function InfoNote({
852|   icon = 'information-circle-outline',
853|   image,
854|   title,
855|   text,
856|   onPress,
857|   tone = 'sage',
858| }: {
859|   icon?: IconName;
860|   /** An approved object picture (decorative, 56 dp) in place of the icon. */
861|   image?: ImageSourcePropType;
862|   title?: string;
863|   text: string;
864|   onPress?: () => void;
865|   tone?: 'sage' | 'peach';
866| }) {
867|   const c = useColors();
868|   const body = (
869|     <View
870|       style={{
871|         flexDirection: 'row',
872|         alignItems: 'flex-start',
873|         gap: spacing.md,
874|         padding: spacing.lg,
875|         borderRadius: radius.xl,
876|         backgroundColor: tone === 'peach' ? c.primarySoft : c.surfaceAlt,
877|       }}
878|     >
879|       {image ? (
880|         <DecorImage source={image} />
881|       ) : (
882|         <Ionicons name={icon} size={24} color={tone === 'peach' ? c.primary : c.brand} accessibilityElementsHidden importantForAccessibility="no" accessible={false} />
883|       )}
884|       <View style={{ flex: 1, gap: 2, alignSelf: image ? 'center' : undefined }}>
885|         {title ? <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text> : null}
886|         <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.45) }}>{text}</Text>
887|       </View>
888|       {onPress ? <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null}
889|     </View>
890|   );
891|   if (!onPress) return body;
892|   return (
893|     <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={[title, text].filter(Boolean).join('. ')} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
894|       {body}
895|     </Pressable>
896|   );
897| }
898| 
899| /** Initials in a round green badge (the coach is «MF» until there is an approved photo). */
900| export function Avatar({ initials, size = 48, onDark = false }: { initials: string; size?: number; onDark?: boolean }) {
901|   const c = useColors();
902|   return (
903|     <View
904|       accessibilityElementsHidden
905|       importantForAccessibility="no-hide-descendants"
906|       style={{
907|         width: size,
908|         height: size,
909|         borderRadius: size / 2,
910|         backgroundColor: c.brand,
911|         borderWidth: onDark ? 2 : 0,
912|         borderColor: c.onInverse,
913|         alignItems: 'center',
914|         justifyContent: 'center',
915|       }}
916|     >
917|       <Text style={{ color: c.background, fontSize: Math.round(size * 0.38), fontWeight: '600', letterSpacing: 0.5 }}>{initials}</Text>
918|     </View>
919|   );
920| }
921| 
922| /** A short status in a pill, always with words (and an icon when it helps): «Pendiente de revisar». */
923| export function StatusPill({ label, icon, tone = 'peach' }: { label: string; icon?: IconName; tone?: 'peach' | 'sage' | 'neutral' }) {
924|   const c = useColors();
925|   const bg = tone === 'peach' ? c.primarySoft : tone === 'sage' ? c.surfaceAlt : c.background;
926|   const fg = tone === 'peach' ? c.primary : tone === 'sage' ? c.brand : c.textMuted;
927|   return (
928|     <View
929|       style={{
930|         flexDirection: 'row',
931|         alignSelf: 'flex-start',
932|         alignItems: 'center',
933|         gap: 4,
934|         backgroundColor: bg,
935|         borderRadius: radius.pill,
936|         paddingHorizontal: spacing.md,
937|         paddingVertical: 4,
938|       }}
939|     >
940|       {icon ? <Ionicons name={icon} size={14} color={fg} accessibilityElementsHidden importantForAccessibility="no" accessible={false} /> : null}
941|       <Text style={{ color: fg, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
942|     </View>
943|   );
944| }
945| 
946| export function Loading() {
947|   const c = useColors();
948|   return (
949|     <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background }}>
950|       <ActivityIndicator color={c.primary} size="large" />
951|     </View>
952|   );
953| }
```

### FILE: src/components/useStackedHeader.ts (commit 9770723f)
```ts
 1| import { useWindowDimensions } from 'react-native';
 2| 
 3| import { type HeaderBrandPlace, shouldStackHeader } from '../lib/headerLayout';
 4| import { useTextScale } from './ui';
 5| 
 6| /** True when the «Atrás» / brand bar must use two rows at this window width and text scale (app setting × phone). */
 7| export function useStackedHeader(brand: HeaderBrandPlace = 'edge'): boolean {
 8|   const { width } = useWindowDimensions();
 9|   return shouldStackHeader(width, useTextScale(), brand);
10| }
```

### FILE: src/data/reviewDemoPlan.ts (commit 7a1dc719)
```ts
 1| import type { PlanContent } from '../lib/planContent';
 2| 
 3| /*
 4|  * The store-review demo plan (decision of 8 Dec 2026, L2-27; docs/REVISION_TIENDAS_DEMO.md). The server gives a plan bought
 5|  * in the store SANDBOX the template REVIEW_DEMO_TEMPLATE, delivered at once, only while REVIEW_DEMO_ENABLED is on
 6|  * (server/src/lib/planStore.ts ensureServices); a production purchase never gets it. «Mi plan» then shows this sample, always
 7|  * under the label «Plan de demostración». It is the same short sample for everyone: no coach prepared it and it uses no
 8|  * health answers or personal data. Plain foods and bodyweight exercises, no amounts tied to a person.
 9|  */
10| 
11| /** The `template` the server puts on a sandbox plan delivered as the store-review demo (server/src/lib/plans.ts). */
12| export const REVIEW_DEMO_TEMPLATE = 'review_demo';
13| 
14| export function isReviewDemo(template: string | null | undefined): boolean {
15|   return template === REVIEW_DEMO_TEMPLATE;
16| }
17| 
18| const ES: PlanContent = {
19|   v: 2,
20|   kind: 'full',
21|   title: 'Plan de demostración',
22|   notes: 'Muestra de cómo se ve un plan entregado. No está hecho para ti.',
23|   weeks: 4,
24|   days: [
25|     {
26|       label: 'Día 1',
27|       meals: [
28|         { name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }, { food: 'Huevo revuelto', amount: '2 unidades' }] },
29|         { name: 'Almuerzo', items: [{ food: 'Arroz blanco', amount: '1 taza' }, { food: 'Habichuelas guisadas', amount: '½ taza' }, { food: 'Pechuga de pollo a la plancha', amount: '1 porción' }, { food: 'Ensalada verde', amount: 'al gusto' }] },
30|         { name: 'Cena', items: [{ food: 'Yuca hervida', amount: '1 taza' }, { food: 'Pescado al horno', amount: '1 porción' }] },
31|       ],
32|       exercises: [
33|         { name: 'Sentadilla', sets: '3', reps: '12', rest: '60 s' },
34|         { name: 'Flexiones con rodillas apoyadas', sets: '3', reps: '10', rest: '60 s' },
35|         { name: 'Plancha', sets: '3', reps: '30 s', rest: '45 s' },
36|       ],
37|     },
38|     {
39|       label: 'Día 2',
40|       meals: [
41|         { name: 'Desayuno', items: [{ food: 'Avena cocida', amount: '1 taza' }, { food: 'Guineo', amount: '1 unidad' }] },
42|         { name: 'Almuerzo', items: [{ food: 'Moro de guandules', amount: '1 taza' }, { food: 'Carne de res guisada', amount: '1 porción' }] },
43|         { name: 'Cena', items: [{ food: 'Batata asada', amount: '1 unidad' }, { food: 'Queso blanco', amount: '1 lonja' }] },
44|       ],
45|       exercises: [{ name: 'Caminata', sets: '1', reps: '30 min' }],
46|       note: 'Día de descanso activo.',
47|     },
48|   ],
49| };
50| 
51| const EN: PlanContent = {
52|   v: 2,
53|   kind: 'full',
54|   title: 'Demo plan',
55|   notes: 'A sample of how a delivered plan looks. It is not made for you.',
56|   weeks: 4,
57|   days: [
58|     {
59|       label: 'Day 1',
60|       meals: [
61|         { name: 'Breakfast', items: [{ food: 'Mangú (mashed plantain)', amount: '1 cup' }, { food: 'Scrambled eggs', amount: '2' }] },
62|         { name: 'Lunch', items: [{ food: 'White rice', amount: '1 cup' }, { food: 'Stewed beans', amount: '½ cup' }, { food: 'Grilled chicken breast', amount: '1 serving' }, { food: 'Green salad', amount: 'to taste' }] },
63|         { name: 'Dinner', items: [{ food: 'Boiled cassava', amount: '1 cup' }, { food: 'Baked fish', amount: '1 serving' }] },
64|       ],
65|       exercises: [
66|         { name: 'Squat', sets: '3', reps: '12', rest: '60 s' },
67|         { name: 'Knee push-ups', sets: '3', reps: '10', rest: '60 s' },
68|         { name: 'Plank', sets: '3', reps: '30 s', rest: '45 s' },
69|       ],
70|     },
71|     {
72|       label: 'Day 2',
73|       meals: [
74|         { name: 'Breakfast', items: [{ food: 'Cooked oats', amount: '1 cup' }, { food: 'Banana', amount: '1' }] },
75|         { name: 'Lunch', items: [{ food: 'Rice with pigeon peas', amount: '1 cup' }, { food: 'Stewed beef', amount: '1 serving' }] },
76|         { name: 'Dinner', items: [{ food: 'Baked sweet potato', amount: '1' }, { food: 'White cheese', amount: '1 slice' }] },
77|       ],
78|       exercises: [{ name: 'Walking', sets: '1', reps: '30 min' }],
79|       note: 'Active rest day.',
80|     },
81|   ],
82| };
83| 
84| /** The demo plan in the app's language. */
85| export function reviewDemoPlan(locale: string): PlanContent {
86|   return locale.startsWith('en') ? EN : ES;
87| }
```

### FILE: src/lib/aiReport.ts (commit 9770723f)
```ts
 1| import type { AiItem } from './api';
 2| 
 3| /*
 4|  * «Reportar un problema con este resultado» on the AI photo (server: POST /v1/ai/report, docs/API.md).
 5|  * Google Play asks apps with AI-generated content to let people report it from inside the app, and Apple
 6|  * reviews the same. What goes to the server: the reason, the person's optional note and what the AI
 7|  * answered (names, grams, kcal). Never the photo.
 8|  */
 9| 
10| export const AI_REPORT_REASONS = ['wrong_food', 'wrong_amount', 'offensive', 'other'] as const;
11| export type AiReportReason = (typeof AI_REPORT_REASONS)[number];
12| 
13| /** Server limits (server/src/routes/aiReport.ts, AI_REPORT_LIMITS). */
14| export const AI_REPORT_NOTE_MAX = 500;
15| const MAX_ITEMS = 20;
16| const NAME_MAX = 120;
17| const REQUEST_KEY = /^[A-Za-z0-9-]{8,64}$/;
18| 
19| export type AiReportPayload = {
20|   reason: AiReportReason;
21|   note?: string;
22|   requestKey?: string;
23|   items: { name: string; grams: number; kcal: number }[];
24| };
25| 
26| const chars = (text: string, max: number) => [...text].slice(0, max).join('');
27| const clamp = (v: number, max: number) => Math.round(Math.min(max, Math.max(0, v)));
28| 
29| /** What is sent: within the server's limits, so a long note or a big plate never makes the report fail. */
30| export function aiReportPayload(
31|   reason: AiReportReason,
32|   note: string,
33|   requestKey: string | null | undefined,
34|   items: readonly Pick<AiItem, 'name' | 'grams' | 'calories'>[],
35| ): AiReportPayload {
36|   const text = chars(note.trim(), AI_REPORT_NOTE_MAX).trim();
37|   return {
38|     reason,
39|     ...(text ? { note: text } : {}),
40|     ...(requestKey && REQUEST_KEY.test(requestKey) ? { requestKey } : {}),
41|     items: items
42|       .filter((i) => i.name.trim() !== '' && Number.isFinite(i.grams) && Number.isFinite(i.calories))
43|       .slice(0, MAX_ITEMS)
44|       .map((i) => ({ name: chars(i.name.trim(), NAME_MAX), grams: clamp(i.grams, 5000), kcal: clamp(i.calories, 20000) })),
45|   };
46| }
```

### FILE: src/lib/aiRows.ts (commit 9770723f)
```ts
 1| import type { AiItem } from './api';
 2| 
 3| /** One AI item on the photo screen: whether it will be saved and the grams the user typed. */
 4| export type AiRow = AiItem & { selected: boolean; gramsText: string };
 5| 
 6| /**
 7|  * Rows for the items of an analysis. Items the server marked as physically impossible (V10) start
 8|  * unselected, so nothing whose numbers don't add up is saved without the user choosing it.
 9|  */
10| export function initialRows(items: AiItem[]): AiRow[] {
11|   return items.map((i) => ({ ...i, selected: i.check !== 'inconsistent', gramsText: String(Math.round(i.grams)) }));
12| }
```

### FILE: src/lib/api.ts (commit 95b40886)
```ts
  1| import Constants from 'expo-constants';
  2| 
  3| import { API_URL } from '../config';
  4| import type { AiReportPayload } from './aiReport';
  5| import type { ChatWireMessage } from './chatClient';
  6| import type { SealedBox } from './e2e';
  7| import { dropSession, getSessionToken, sessionBelongsTo, type SessionResponse } from './session';
  8| import type { Locale } from './types';
  9| 
 10| /** Client for the Cloudflare Worker. Contract: docs/API.md */
 11| 
 12| export type AiItem = {
 13|   name: string;
 14|   portion: string;
 15|   grams: number;
 16|   calories: number;
 17|   protein: number;
 18|   carbs: number;
 19|   fat: number;
 20|   confidence: 'low' | 'medium' | 'high';
 21|   /** The server found the numbers physically impossible (V10): shown unselected, for review. */
 22|   check?: 'inconsistent';
 23| };
 24| 
 25| export type AnalyzeResult = {
 26|   items: AiItem[];
 27|   notes?: string;
 28|   remainingToday?: number | null;
 29|   creditsRemaining?: number | null;
 30| };
 31| 
 32| export class ApiError extends Error {
 33|   constructor(
 34|     public code: string,
 35|     public status: number,
 36|     message?: string,
 37|     public limit?: number,
 38|     /** The whole error body (e.g. `reason` and `serverTime` of a rejected session). */
 39|     public data?: Record<string, unknown>,
 40|   ) {
 41|     super(message ?? code);
 42|   }
 43| }
 44| 
 45| const appVersion = Constants.expoConfig?.version ?? '1.0.0';
 46| 
 47| async function request<T>(path: string, body: unknown, headers: Record<string, string> = {}, timeoutMs = 60_000): Promise<T> {
 48|   if (!API_URL) throw new ApiError('not_configured', 0);
 49|   const controller = new AbortController();
 50|   const timer = setTimeout(() => controller.abort(), timeoutMs);
 51|   let res: Response;
 52|   try {
 53|     res = await fetch(`${API_URL}${path}`, {
 54|       method: 'POST',
 55|       headers: { 'Content-Type': 'application/json', 'X-App-Version': appVersion, ...headers },
 56|       body: JSON.stringify(body),
 57|       signal: controller.signal,
 58|     });
 59|   } catch {
 60|     throw new ApiError('network', 0);
 61|   } finally {
 62|     clearTimeout(timer);
 63|   }
 64|   let data: unknown = null;
 65|   try {
 66|     data = await res.json();
 67|   } catch {
 68|     // Non-JSON body; handled below.
 69|   }
 70|   if (!res.ok) {
 71|     const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown> & { error?: string; message?: string; limit?: number };
 72|     throw new ApiError(d.error ?? 'server', res.status, d.message, d.limit, d);
 73|   }
 74|   return data as T;
 75| }
 76| 
 77| async function fetchSession(body: unknown): Promise<SessionResponse> {
 78|   const res = await request<Partial<SessionResponse>>('/v1/session', body, {}, 15_000);
 79|   if (typeof res?.token !== 'string' || typeof res.expiresAt !== 'string') throw new ApiError('server', 200);
 80|   return { token: res.token, expiresAt: res.expiresAt };
 81| }
 82| 
 83| async function sessionToken(): Promise<string> {
 84|   const token = await getSessionToken(fetchSession);
 85|   if (!token) throw new ApiError('session_required', 401);
 86|   return token;
 87| }
 88| 
 89| /**
 90|  * A request guard: an `appUserId` string (the renewed session must still belong to that profile)
 91|  * or a predicate (the mounted view that started the request must still be current).
 92|  */
 93| type RequestGuard = string | (() => boolean) | { owner: string; isCurrent: () => boolean };
 94| 
 95| /**
 96|  * POST with `Authorization: Bearer <session>`. If the server says the session expired or is invalid,
 97|  * gets a new one and retries once (safe for analyze-photo: the retry reuses its Idempotency-Key).
 98|  */
 99| async function authorized<T>(path: string, body: unknown, headers: Record<string, string>, timeoutMs: number, guard?: RequestGuard): Promise<T> {
100|   const isCurrent = typeof guard === 'function' ? guard : typeof guard === 'object' ? guard.isCurrent : undefined;
101|   const owner = typeof guard === 'string' ? guard : typeof guard === 'object' ? guard.owner : undefined;
102|   const assertCurrent = () => { if (isCurrent && !isCurrent()) throw new ApiError('account_changed', 409); };
103|   const assertOwner = (token: string) => { if (owner !== undefined && !sessionBelongsTo(token, owner)) throw new ApiError('account_changed', 401); };
104|   assertCurrent();
105|   const token = await sessionToken();
106|   assertCurrent();
107|   assertOwner(token);
108|   try {
109|     return await request<T>(path, body, { ...headers, Authorization: `Bearer ${token}` }, timeoutMs);
110|   } catch (error) {
111|     if (!(error instanceof ApiError) || (error.code !== 'session_expired' && error.code !== 'session_invalid')) throw error;
112|     assertCurrent();
113|     dropSession(token);
114|     const fresh = await sessionToken();
115|     assertCurrent();
116|     assertOwner(fresh);
117|     return request<T>(path, body, { ...headers, Authorization: `Bearer ${fresh}` }, timeoutMs);
118|   }
119| }
120| 
121| /**
122|  * `idempotencyKey` identifies this photo: retrying with the same key never triggers a second
123|  * analysis (the server returns the stored result, or `in_progress` while it's still running).
124|  * The caller is identified by its session (this device's key); the server checks the purchases.
125|  * `_appUserId` is no longer sent (kept for existing callers).
126|  */
127| export function analyzePhoto(imageBase64: string, locale: Locale, idempotencyKey: string, _appUserId?: string | null): Promise<AnalyzeResult> {
128|   return authorized<AnalyzeResult>(
129|     '/v1/analyze-photo',
130|     { image: imageBase64, mediaType: 'image/jpeg', locale },
131|     { 'Idempotency-Key': idempotencyKey },
132|     // Longer than the server's worst case (RevenueCat 8 s + Claude 30 s + storage, about 41 s),
133|     // so we get its answer instead of a timeout. With CLAUDE_TIMEOUT_MS = 15 s this can drop to 35 s.
134|     50_000,
135|   );
136| }
137| 
138| export type CreditsResult = {
139|   tier: 'free' | 'basic' | 'plus' | 'coach';
140|   credits: { granted: number; used: number; remaining: number };
141|   /** What is left of each origin (L2-10); older servers leave it out. */
142|   creditSources?: { macros: number; pack: number; legacy: number };
143|   /** false when the server served cached purchases (refresh limit reached). */
144|   refreshed?: boolean;
145|   coachUntil: string | null;
146| };
147| 
148| /** AI photo credits for this device's user. `refresh` makes the server re-read purchases from RevenueCat. */
149| export function getCredits(refresh = false): Promise<CreditsResult> {
150|   return authorized<CreditsResult>('/v1/credits', refresh ? { refresh: true } : {}, {}, 15_000);
151| }
152| 
153| /* ---------- messages from the coach (docs/API.md «Mensajes del coach») ---------- */
154| 
155| export type CoachMessageResult = {
156|   enabled: boolean;
157|   message: { id: string; text: string; createdAt: string; audience: 'all' | 'coach' } | null;
158| };
159| 
160| /** The coach's current message for this user (all users, or only Coach clients), in their language. */
161| export function getCoachMessage(locale: Locale): Promise<CoachMessageResult> {
162|   return authorized<CoachMessageResult>('/v1/coach/messages', { locale }, {}, 15_000);
163| }
164| 
165| /** Saves this phone's Expo push token so the coach's messages also arrive as notifications. */
166| export function registerPushToken(token: string, locale: Locale): Promise<{ ok: boolean }> {
167|   return authorized<{ ok: boolean }>('/v1/push/register', { token, locale }, {}, 15_000);
168| }
169| 
170| /** Forgets this phone's push token on the server. */
171| export function unregisterPushToken(): Promise<{ ok: boolean }> {
172|   return authorized<{ ok: boolean }>('/v1/push/unregister', {}, {}, 15_000);
173| }
174| 
175| /* ---------- optional linked account (docs/API.md «Cuenta vinculada») ---------- */
176| 
177| export type AccountProviderName = 'apple' | 'google';
178| export type IdentityProof = { provider: AccountProviderName; idToken: string; nonce: string; authorizationCode?: string };
179| 
180| const CF_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;
181| 
182| function checkAppUserId<T extends { appUserId?: unknown }>(res: T): T & { appUserId: string } {
183|   if (typeof res?.appUserId !== 'string' || !CF_ID_RE.test(res.appUserId)) throw new ApiError('server', 200);
184|   return res as T & { appUserId: string };
185| }
186| 
187| /** Single-use nonce (10 minutes) for linking or deleting. Fails with `not_configured` if the server can't use `provider`. */
188| export async function accountNonce(provider: AccountProviderName): Promise<string> {
189|   const res = await authorized<{ nonce?: unknown }>('/v1/account/nonce', { provider }, {}, 15_000);
190|   if (typeof res?.nonce !== 'string') throw new ApiError('server', 200);
191|   return res.nonce;
192| }
193| 
194| /** Links the verified identity to this device. `switched`: the app must now use `appUserId`. */
195| export async function linkAccountRequest(proof: IdentityProof): Promise<{ appUserId: string; switched: boolean }> {
196|   const res = checkAppUserId(await authorized<{ appUserId?: unknown; switched?: unknown }>('/v1/account/link', proof, {}, 20_000));
197|   return { appUserId: res.appUserId, switched: res.switched === true };
198| }
199| 
200| /** Removes this device from its linked account. Returns the device's own id. */
201| export async function unlinkAccountRequest(): Promise<{ appUserId: string }> {
202|   const res = checkAppUserId(await authorized<{ appUserId?: unknown }>('/v1/account/unlink', {}, {}, 15_000));
203|   return { appUserId: res.appUserId };
204| }
205| 
206| /** Deletes the linked account (needs a fresh sign-in). Returns the device's own id. */
207| export async function deleteAccountRequest(proof: IdentityProof): Promise<{ appUserId: string }> {
208|   const res = checkAppUserId(await authorized<{ appUserId?: unknown }>('/v1/account/delete', proof, {}, 25_000));
209|   return { appUserId: res.appUserId };
210| }
211| 
212| export type AccountDevice = { deviceId: string; thisDevice: boolean; createdAt: number; lastSeen: number };
213| 
214| const DEVICE_ID_RE = /^[A-Za-z0-9_-]{16}$/;
215| 
216| /** The phones registered in the linked account (most recently used first). */
217| export async function listDevicesRequest(): Promise<AccountDevice[]> {
218|   const res = await authorized<{ devices?: unknown }>('/v1/account/devices', {}, {}, 15_000);
219|   if (!Array.isArray(res?.devices)) throw new ApiError('server', 200);
220|   return res.devices.flatMap((d: unknown): AccountDevice[] => {
221|     const v = (d ?? {}) as Partial<AccountDevice>;
222|     if (typeof v.deviceId !== 'string' || !DEVICE_ID_RE.test(v.deviceId)) return [];
223|     return [
224|       {
225|         deviceId: v.deviceId,
226|         thisDevice: v.thisDevice === true,
227|         createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0,
228|         lastSeen: typeof v.lastSeen === 'number' ? v.lastSeen : 0,
229|       },
230|     ];
231|   });
232| }
233| 
234| /**
235|  * Removes a phone from the linked account (needs a fresh sign-in). The account and its purchases
236|  * stay. Returns the id this phone uses now (its standalone id if it removed itself).
237|  */
238| export async function revokeDeviceRequest(deviceId: string, proof: IdentityProof): Promise<{ appUserId: string; thisDevice: boolean }> {
239|   const res = checkAppUserId(await authorized<{ appUserId?: unknown; thisDevice?: unknown }>('/v1/account/revoke', { deviceId, ...proof }, {}, 20_000));
240|   return { appUserId: res.appUserId, thisDevice: res.thisDevice === true };
241| }
242| 
243| /* ---------- «Retos y planes», phase B (docs/FASE_B.md; docs/API.md) ---------- */
244| 
245| /** Services come as the server sent them: planSync.parseServerService checks each one and its signature. */
246| export type PlansSyncResult = { serverTime: number; accountEpoch: number; purchasesChecked: boolean; services: unknown[] };
247| export type PlansServiceResult = { serverTime: number; service: unknown };
248| export type PlansEventsResult = { serverTime: number; accepted: string[]; rejected: { id: string; reason: string }[] };
249| export type PlanEventPayload = { id: string; serviceId: string; target: string; done: boolean; epoch: number; at: number };
250| 
251| export function plansSync(): Promise<PlansSyncResult> {
252|   return authorized<PlansSyncResult>('/v1/plans/sync', {}, {}, 20_000);
253| }
254| 
255| /**
256|  * «Borrar todos mis datos de este teléfono» on a phone without a linked account: the server deletes what it holds for this
257|  * device id (AI photo reports, notifications token, photo counters, cached store answer). Refused (`account_linked`) for a
258|  * linked account, whose data goes with the account deletion.
259|  */
260| export function deviceDeleteData(): Promise<{ deleted: true }> {
261|   return authorized<{ deleted: true }>('/v1/device/delete-data', {}, {}, 15_000);
262| }
263| 
264| export type PlansCapacityResult = { serverTime: number; limit: number; used: number; full: boolean; resetsAt: number; held: boolean; limited: boolean };
265| 
266| /** Whether a new coach plan can be bought this week; with `hold`, holds a slot for 30 minutes (server lib/planCapacity.ts). */
267| export function plansCapacity(product: string, hold: boolean): Promise<PlansCapacityResult> {
268|   return authorized<PlansCapacityResult>('/v1/plans/capacity', { product, hold }, {}, 15_000);
269| }
270| 
271| /**
272|  * Gives back this account's weekly slot when the store's payment was cancelled or certainly failed (server
273|  * lib/planCapacity.ts releaseHold; decision of 8 Dec 2026, L1-07). Idempotent; the server picks the hold by the session.
274|  */
275| export function plansReleaseHold(): Promise<{ serverTime: number; released: boolean }> {
276|   return authorized<{ serverTime: number; released: boolean }>('/v1/plans/capacity/release', {}, {}, 15_000);
277| }
278| 
279| export function plansActivate(serviceId: string, startDate: string): Promise<PlansServiceResult> {
280|   return authorized<PlansServiceResult>('/v1/plans/activate', { serviceId, startDate }, {}, 15_000);
281| }
282| 
283| export function plansPause(serviceId: string): Promise<PlansServiceResult> {
284|   return authorized<PlansServiceResult>('/v1/plans/pause', { serviceId }, {}, 15_000);
285| }
286| 
287| export function plansResume(serviceId: string): Promise<PlansServiceResult> {
288|   return authorized<PlansServiceResult>('/v1/plans/resume', { serviceId }, {}, 15_000);
289| }
290| 
291| export function plansEvents(events: PlanEventPayload[]): Promise<PlansEventsResult> {
292|   return authorized<PlansEventsResult>('/v1/plans/events', { events }, {}, 20_000);
293| }
294| 
295| export function plansDelete(serviceId: string): Promise<{ ok: boolean; epoch: number }> {
296|   return authorized<{ ok: boolean; epoch: number }>('/v1/plans/delete', { serviceId }, {}, 15_000);
297| }
298| 
299| /**
300|  * The client's health form for a purchased plan (docs/FASE_C_PLAN_PERSONALIZADO.md): `box` is the answers, sealed
301|  * for Marcos and for this phone (src/lib/intakeSend.ts). The server stores it without reading it and moves the
302|  * service to `in_review`. Errors: `key_required` (the chat key is not on the server yet), `wrong_state`, 404, 429.
303|  */
304| export function plansIntake(serviceId: string, box: SealedBox): Promise<{ ok: boolean; state: string; serverTime: number; intakeAt?: number }> {
305|   return authorized<{ ok: boolean; state: string; serverTime: number; intakeAt?: number }>('/v1/plans/intake', { serviceId, box }, {}, 30_000);
306| }
307| 
308| /** «Reportar un problema con este resultado» of the AI photo (src/lib/aiReport.ts). Never sends the photo. */
309| export function reportAiResult(payload: AiReportPayload): Promise<{ ok: boolean }> {
310|   return authorized<{ ok: boolean }>('/v1/ai/report', payload, {}, 15_000);
311| }
312| 
313| /* ---------- Chat with the coach (docs/CENTRAL_COACH.md, server routes/chat.ts) ---------- */
314| 
315| export type { ChatWireMessage };
316| 
317| export function chatInfo(isCurrent?: () => boolean): Promise<{ coachBoxKey: string; myKey: string | null; coach?: { id?: unknown; name?: unknown } }> {
318|   return authorized('/v1/chat/info', {}, {}, 15_000, isCurrent);
319| }
320| 
321| export function chatRegisterKey(publicKey: string, isCurrent?: () => boolean): Promise<{ ok: boolean }> {
322|   return authorized('/v1/chat/key', { publicKey }, {}, 15_000, isCurrent);
323| }
324| 
325| export function chatSend(id: string, kind: 'text' | 'audio', box: SealedBox, guard?: RequestGuard, isCurrent?: () => boolean): Promise<{ seq: number; createdAt: number }> {
326|   const requestGuard = typeof guard === 'string' && isCurrent ? { owner: guard, isCurrent } : guard;
327|   return authorized('/v1/chat/send', { id, kind, box }, {}, 30_000, requestGuard);
328| }
329| 
330| export function chatList(after: number, window?: { latest?: boolean; before?: number }): Promise<{ messages: ChatWireMessage[]; more: boolean }> {
331|   return authorized('/v1/chat/list', window?.latest ? { latest: true } : window?.before ? { before: window.before } : { after }, {}, 20_000);
332| }
333| 
334| export function chatRead(upTo: number): Promise<{ ok: boolean }> {
335|   return authorized('/v1/chat/read', { upTo }, {}, 15_000);
336| }
337| 
338| /** One sealed part of a check-in photo (point 60). */
339| export function chatPhotoPart(id: string, idx: number, total: number, box: SealedBox, guard?: RequestGuard): Promise<{ ok: boolean }> {
340|   return authorized('/v1/chat/photo-part', { id, idx, total, box }, {}, 60_000, guard);
341| }
342| 
343| export function chatFile(id: string, idx: number): Promise<{ box: SealedBox; total: number }> {
344|   return authorized('/v1/chat/file', { id, idx }, {}, 30_000);
345| }
346| 
347| /** One sealed part of the PDF of a delivered plan (audit point 53): not gated by the chat's plan rule, like chatPlans. */
348| export function chatPlanFile(id: string, idx: number): Promise<{ box: SealedBox; total: number }> {
349|   return authorized('/v1/chat/plan-file', { id, idx }, {}, 30_000);
350| }
351| 
352| export function chatPlans(): Promise<{ plans: { id: string; kind: 'diet' | 'routine' | 'full'; box: SealedBox; createdAt: number; updatedAt: number; version?: number }[] }> {
353|   return authorized('/v1/chat/plans', {}, {}, 20_000);
354| }
355| 
356| /** The versions of one plan, newest first, without content (point 48). */
357| export function chatPlanVersions(id: string): Promise<{ versions: { version: number; createdAt: number }[] }> {
358|   return authorized('/v1/chat/plan-versions', { id }, {}, 20_000);
359| }
360| 
361| /** One version of a plan, sealed as Marcos sent it. */
362| export function chatPlanVersion(id: string, version: number): Promise<{ version: number; box: SealedBox; createdAt: number }> {
363|   return authorized('/v1/chat/plan-version', { id, version }, {}, 20_000);
364| }
```

### FILE: src/lib/appearance.ts (commit 9770723f)
```ts
 1| /*
 2|  * «Apariencia» and «Reducir movimiento» (Ajustes). Both default to `system`, so the app keeps following
 3|  * the phone until the person chooses otherwise. Kept on the phone in kv (`appearance`, `reduceMotion`),
 4|  * so a backup carries them like the other settings; anything unknown reads back as `system`.
 5|  */
 6| 
 7| export const APPEARANCES = ['system', 'light', 'dark'] as const;
 8| export type AppearanceSetting = (typeof APPEARANCES)[number];
 9| export const APPEARANCE_KV = 'appearance';
10| 
11| export const MOTION_SETTINGS = ['system', 'on', 'off'] as const;
12| export type MotionSetting = (typeof MOTION_SETTINGS)[number];
13| export const MOTION_KV = 'reduceMotion';
14| 
15| export type Scheme = 'light' | 'dark';
16| 
17| export const sanitizeAppearance = (raw: unknown): AppearanceSetting =>
18|   (APPEARANCES as readonly unknown[]).includes(raw) ? (raw as AppearanceSetting) : 'system';
19| 
20| export const sanitizeMotionSetting = (raw: unknown): MotionSetting =>
21|   (MOTION_SETTINGS as readonly unknown[]).includes(raw) ? (raw as MotionSetting) : 'system';
22| 
23| /** The scheme to draw: the chosen one, or the phone's (light when the phone does not say). */
24| export function resolveScheme(setting: AppearanceSetting, system: string | null | undefined): Scheme {
25|   if (setting === 'light' || setting === 'dark') return setting;
26|   return system === 'dark' ? 'dark' : 'light';
27| }
28| 
29| /** Whether motion is reduced: `on`/`off` win over the phone's setting, `system` follows it. */
30| export function resolveReducedMotion(setting: MotionSetting, system: boolean): boolean {
31|   if (setting === 'on') return true;
32|   if (setting === 'off') return false;
33|   return system;
34| }
```

### FILE: src/lib/base64.ts (commit 9770723f)
```ts
 1| /** Base64 and base64url without platform APIs: shared by the app, the e2e code and the coach's desktop program. */
 2| 
 3| const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 4| 
 5| /** Character code → 6-bit value: a 10 MB PDF is about 14 million characters, so no indexOf per character. */
 6| const LOOKUP = (() => {
 7|   const t = new Uint8Array(128);
 8|   for (let i = 0; i < ALPHABET.length; i++) t[ALPHABET.charCodeAt(i)] = i;
 9|   return t;
10| })();
11| 
12| export function toBase64(bytes: Uint8Array): string {
13|   let out = '';
14|   for (let i = 0; i < bytes.length; i += 3) {
15|     const n = ((bytes[i] ?? 0) << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
16|     out += ALPHABET.charAt((n >> 18) & 63) + ALPHABET.charAt((n >> 12) & 63);
17|     out += i + 1 < bytes.length ? ALPHABET.charAt((n >> 6) & 63) : '=';
18|     out += i + 2 < bytes.length ? ALPHABET.charAt(n & 63) : '=';
19|   }
20|   return out;
21| }
22| 
23| export function toBase64Url(bytes: Uint8Array): string {
24|   return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
25| }
26| 
27| /** Decodes standard base64; null if the text is not valid base64. */
28| export function fromBase64(text: string): Uint8Array | null {
29|   if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text) || text.length % 4 !== 0) return null;
30|   const clean = text.replace(/=+$/, '');
31|   const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
32|   let bits = 0;
33|   let value = 0;
34|   let o = 0;
35|   for (let i = 0; i < clean.length; i++) {
36|     value = ((value << 6) | (LOOKUP[clean.charCodeAt(i)] ?? 0)) & 0xffffff;
37|     bits += 6;
38|     if (bits >= 8) {
39|       bits -= 8;
40|       out[o++] = (value >> bits) & 0xff;
41|     }
42|   }
43|   return out;
44| }
45| 
46| /** Decodes base64url (no padding); null if it is not valid. */
47| export function fromBase64Url(text: string): Uint8Array | null {
48|   if (!/^[A-Za-z0-9_-]*$/.test(text)) return null;
49|   const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
50|   return fromBase64(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
51| }
```

### FILE: src/lib/bottomTabs.ts (commit 6c3dc721)
```ts
  1| /** SW-16 option 2, selected by Marcos on 1 Dec 2026. */
  2| export const DIRECT_TAB_ROUTES = ['index', 'training', 'log', 'plans', 'coach'] as const;
  3| export const MORE_TAB_ROUTES = ['progress', 'settings'] as const;
  4| export const ALL_TAB_ROUTES = [...DIRECT_TAB_ROUTES, ...MORE_TAB_ROUTES] as const;
  5| 
  6| export type DirectTabRoute = (typeof DIRECT_TAB_ROUTES)[number];
  7| export type MoreTabRoute = (typeof MORE_TAB_ROUTES)[number];
  8| export type AppTabRoute = (typeof ALL_TAB_ROUTES)[number];
  9| 
 10| /** Paths reached by the existing five-plus-More control; Macros is separate from the unique Home. */
 11| export const GLOBAL_TAB_PATHS: Readonly<Record<AppTabRoute, string>> = {
 12|   index: '/macros',
 13|   training: '/training',
 14|   log: '/log',
 15|   plans: '/plans',
 16|   coach: '/coach',
 17|   progress: '/progress',
 18|   settings: '/settings',
 19| };
 20| 
 21| const GLOBAL_BAR_PATHS = new Set(['/', '/training', '/log', '/plans', '/coach', '/progress', '/settings']);
 22| 
 23| export function showsGlobalTabBar(pathname: string): boolean {
 24|   return GLOBAL_BAR_PATHS.has(pathname);
 25| }
 26| 
 27| export function activeGlobalTab(pathname: string): AppTabRoute | null {
 28|   if (pathname === '/training') return 'training';
 29|   if (pathname === '/log') return 'log';
 30|   if (pathname === '/plans') return 'plans';
 31|   if (pathname === '/coach') return 'coach';
 32|   if (pathname === '/progress') return 'progress';
 33|   if (pathname === '/settings') return 'settings';
 34|   return null;
 35| }
 36| 
 37| /** Only Macros Simple is guest-safe in this package; all personal destinations keep onboarding. */
 38| export function globalTabDestination(route: AppTabRoute, hasProfile: boolean) {
 39|   const returnTo = GLOBAL_TAB_PATHS[route];
 40|   if (hasProfile || route === 'index') return returnTo;
 41|   return { pathname: '/onboarding' as const, params: { returnTo } };
 42| }
 43| 
 44| /** Visible height before the phone safe-area inset. */
 45| export const SW16_TAB_BAR_HEIGHT = 82;
 46| 
 47| /** Every direct destination can grow inside the horizontal rail; More stays fixed. */
 48| export const SW16_TAB_MIN_CELL_WIDTH = 48;
 49| 
 50| /** Every destination name remains visible at the product accessibility floor. */
 51| export const SW16_TAB_LABEL_SIZE = 16;
 52| 
 53| /** Conservative IBM Plex Sans estimate used before native text measurement. */
 54| export function sw16LabelWidth(label: string, fontScale = 1, fontSize = SW16_TAB_LABEL_SIZE): number {
 55|   const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
 56|   return Math.max(SW16_TAB_MIN_CELL_WIDTH, Math.ceil(Array.from(label).length * 0.5 * fontSize * scale + 8));
 57| }
 58| 
 59| /** Horizontal padding of each bar cell (EdTabBar `paddingHorizontal: 8` on both sides). */
 60| export const SW16_TAB_CELL_PADDING = 8;
 61| 
 62| /**
 63|  * Width of the fixed More cell. Its text must never be ellipsized («M…» at Grande and Muy grande, QA 35): above the
 64|  * 16 dp / scale 1 baseline it grows with a wider per-letter estimate («M» is wide). At that baseline it is exactly the
 65|  * previous width (48 dp for «Más» and «More»), so Normal does not move.
 66|  */
 67| export function sw16MoreWidth(label: string, fontScale = 1, fontSize = SW16_TAB_LABEL_SIZE): number {
 68|   const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
 69|   const growth = Math.max(0, fontSize * scale - SW16_TAB_LABEL_SIZE);
 70|   return sw16LabelWidth(label, fontScale, fontSize) + Math.ceil(Array.from(label).length * 0.62 * growth);
 71| }
 72| 
 73| export function sw16Layout(
 74|   labels: readonly string[],
 75|   availableWidth: number,
 76|   fontScale = 1,
 77|   moreLabel = 'Más',
 78|   fontSize = SW16_TAB_LABEL_SIZE,
 79| ) {
 80|   const moreWidth = sw16MoreWidth(moreLabel, fontScale, fontSize);
 81|   const directWidths = labels.map((label) => sw16LabelWidth(label, fontScale, fontSize));
 82|   const directAvailable = Math.max(0, availableWidth - moreWidth);
 83|   return {
 84|     moreWidth,
 85|     directWidths,
 86|     directAvailable,
 87|     scrollDirect: directWidths.reduce((sum, width) => sum + width, 0) > directAvailable,
 88|   };
 89| }
 90| 
 91| /**
 92|  * The bar's label size: the app text preference (`preferred`) only as far as the five direct names and More surely fit
 93|  * without scrolling, never below the 16 dp floor. At Normal (16) nothing changes; at Grande/Muy grande on a phone the
 94|  * labels stay at 16 instead of pushing destinations off the rail (QA 35: only Macros, Ejercicios, Registrar and «M…»).
 95|  * The fit check is deliberately conservative (0.6 em a letter, 16 dp padding and 2 dp margin a cell): sw16Layout's estimate
 96|  * undercounts real cells, and a size it wrongly called «fits» would turn the rail's scrolling off and clip Coach.
 97|  */
 98| export function sw16BarLabelSize(
 99|   labels: readonly string[],
100|   availableWidth: number,
101|   fontScale = 1,
102|   moreLabel = 'Más',
103|   preferred = SW16_TAB_LABEL_SIZE,
104| ): number {
105|   const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
106|   const cells = [...labels, moreLabel];
107|   const surelyFits = (size: number) =>
108|     cells.reduce((sum, label) => sum + Math.ceil(Array.from(label).length * 0.6 * size * scale) + 2 * SW16_TAB_CELL_PADDING + 2, 0) <= availableWidth
109|     && !sw16Layout(labels, availableWidth, fontScale, moreLabel, size).scrollDirect;
110|   for (let size = Math.floor(preferred); size > SW16_TAB_LABEL_SIZE; size -= 1) {
111|     if (surelyFits(size)) return size;
112|   }
113|   return SW16_TAB_LABEL_SIZE;
114| }
```

### FILE: src/lib/brandText.ts (commit 9770723f)
```ts
 1| /**
 2|  * The strings of «COME FELIZ». The capitals are written in JS, never with `textTransform: 'uppercase'`: on Android a text with
 3|  * nested runs and `textTransform` was not re-measured after a theme change, and «FELIZ» was cut off until the app restarted
 4|  * (29 Nov 2026, Hoy right after switching Appearance to Oscuro).
 5|  */
 6| 
 7| /** The name in capitals, as one string. */
 8| export function brandCaps(name: string): string {
 9|   return name.toLocaleUpperCase();
10| }
11| 
12| /** The two runs of the split brand: the first word, and the rest with its leading space (so the runs join into «COME FELIZ»). */
13| export function brandSplit(name: string): { first: string; rest: string } {
14|   const [first = '', ...rest] = brandCaps(name).split(' ');
15|   return { first, rest: rest.length ? ` ${rest.join(' ')}` : '' };
16| }
```

### FILE: src/lib/creditSources.ts (commit 95b40886)
```ts
 1| /**
 2|  * L2-10: where the AI photos that are left come from, as the server splits them (POST /v1/credits `creditSources`,
 3|  * server/src/lib/credits.ts creditSource): the photos included with Macros Avanzada / Versión completa, the 30-photo packs,
 4|  * or a retired purchase. The phone only repeats the server's numbers: no dates, no states of its own.
 5|  */
 6| export type CreditSources = { macros: number; pack: number; legacy: number };
 7| 
 8| const count = (v: unknown): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);
 9| 
10| /** The server's split, kept only when it is well formed and adds up to `remaining`; otherwise null (show the total only). */
11| export function sanitizeCreditSources(raw: unknown, remaining: number): CreditSources | null {
12|   if (!raw || typeof raw !== 'object') return null;
13|   const r = raw as Record<string, unknown>;
14|   const macros = count(r.macros);
15|   const pack = count(r.pack);
16|   const legacy = count(r.legacy);
17|   if (macros === null || pack === null || legacy === null || macros + pack + legacy !== remaining) return null;
18|   return { macros, pack, legacy };
19| }
20| 
21| /** The non-empty origins in a fixed order, for «10 de Macros Avanzada · 30 del paquete». */
22| export function creditSourceParts(sources: CreditSources): { key: keyof CreditSources; count: number }[] {
23|   return (['macros', 'pack', 'legacy'] as const).filter((k) => sources[k] > 0).map((key) => ({ key, count: sources[key] }));
24| }
```

### FILE: src/lib/decorativeSvg.ts (commit 9770723f)
```ts
 1| import { Platform } from 'react-native';
 2| 
 3| /**
 4|  * Props that hide a purely decorative `<Svg>` from assistive tech.
 5|  * react-native-svg forwards unknown props to the DOM `<svg>` on web, so `accessible={false}` there makes
 6|  * React warn («Received `false` for a non-boolean attribute `accessible`»); web uses `aria-hidden`.
 7|  */
 8| export const decorativeSvgProps = (
 9|   Platform.OS === 'web' ? { 'aria-hidden': true } : { accessible: false }
10| ) as { accessible?: boolean };
```

### FILE: src/lib/e2e.ts (commit 9770723f)
```ts
  1| import { xchacha20poly1305 } from '@noble/ciphers/chacha';
  2| import { x25519 } from '@noble/curves/ed25519';
  3| import { hkdf } from '@noble/hashes/hkdf';
  4| import { scrypt } from '@noble/hashes/scrypt';
  5| import { sha256 } from '@noble/hashes/sha256';
  6| 
  7| import { fromBase64Url, toBase64Url } from './base64';
  8| 
  9| /*
 10|  * End-to-end encryption shared by the app, the server (which only stores what it cannot read) and the coach's
 11|  * desktop program (docs/CENTRAL_COACH.md, batch C1). Audited libraries only (@noble), no home-made primitives.
 12|  *
 13|  * «cf-box-v1»: the content is encrypted once with a random key (XChaCha20-Poly1305) and that key is wrapped for
 14|  * each recipient with X25519 (an ephemeral key and the sender's static key, both against the recipient's key)
 15|  * and HKDF-SHA256. So a message to the coach can also be read by its sender on a new phone, and the recipient
 16|  * knows which static key sent it: a server that swaps keys or edits a byte makes the box fail to open.
 17|  * Randomness is passed in (the app uses expo-crypto; tests and Node use crypto.getRandomValues).
 18|  */
 19| 
 20| export type Random = (length: number) => Uint8Array;
 21| 
 22| export type BoxKeys = { publicKey: string; secretKey: string };
 23| 
 24| export type SealedBox = {
 25|   v: 1;
 26|   /** Sender's static public key (base64url). */
 27|   from: string;
 28|   /** Ephemeral public key of this box. */
 29|   eph: string;
 30|   nonce: string;
 31|   ct: string;
 32|   keys: { to: string; nonce: string; key: string }[];
 33| };
 34| 
 35| const INFO_KEY = new TextEncoder().encode('come-feliz/cf-box-v1/key');
 36| const HEADER = 'come-feliz/cf-box-v1';
 37| const MAX_RECIPIENTS = 8;
 38| 
 39| const defaultRandom: Random = (n) => {
 40|   const out = new Uint8Array(n);
 41|   globalThis.crypto.getRandomValues(out);
 42|   return out;
 43| };
 44| 
 45| function bytes(text: string, length?: number): Uint8Array {
 46|   const b = fromBase64Url(text);
 47|   if (!b || (length !== undefined && b.length !== length)) throw new Error('bad_box');
 48|   return b;
 49| }
 50| 
 51| function concat(...parts: Uint8Array[]): Uint8Array {
 52|   const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
 53|   let at = 0;
 54|   for (const p of parts) {
 55|     out.set(p, at);
 56|     at += p.length;
 57|   }
 58|   return out;
 59| }
 60| 
 61| const utf8 = (text: string) => new TextEncoder().encode(text);
 62| 
 63| export function generateBoxKeys(random: Random = defaultRandom): BoxKeys {
 64|   const secret = random(32);
 65|   return { secretKey: toBase64Url(secret), publicKey: toBase64Url(x25519.getPublicKey(secret)) };
 66| }
 67| 
 68| export function publicKeyOf(secretKey: string): string {
 69|   return toBase64Url(x25519.getPublicKey(bytes(secretKey, 32)));
 70| }
 71| 
 72| /** The key that wraps the content key for `to`: the same on both sides (X25519 is symmetric). */
 73| function wrapKey(eph: Uint8Array, from: Uint8Array, to: Uint8Array, ephShared: Uint8Array, staticShared: Uint8Array): Uint8Array {
 74|   return hkdf(sha256, concat(ephShared, staticShared), concat(eph, from, to), INFO_KEY, 32);
 75| }
 76| 
 77| const contentAad = (from: string, eph: string) => utf8(`${HEADER}\n${from}\n${eph}`);
 78| 
 79| /** Encrypts `plaintext` from `sender` for every key in `recipients` (include your own to read it later). */
 80| export function seal(plaintext: Uint8Array, sender: BoxKeys, recipients: readonly string[], random: Random = defaultRandom): SealedBox {
 81|   const unique = [...new Set(recipients)];
 82|   if (unique.length === 0 || unique.length > MAX_RECIPIENTS) throw new Error('bad_recipients');
 83|   const senderSecret = bytes(sender.secretKey, 32);
 84|   const from = toBase64Url(x25519.getPublicKey(senderSecret));
 85|   const ephSecret = random(32);
 86|   const ephPub = x25519.getPublicKey(ephSecret);
 87|   const eph = toBase64Url(ephPub);
 88|   const contentKey = random(32);
 89|   const nonce = random(24);
 90|   const ct = xchacha20poly1305(contentKey, nonce, contentAad(from, eph)).encrypt(plaintext);
 91|   const keys = unique.map((to) => {
 92|     const toPub = bytes(to, 32);
 93|     const kek = wrapKey(ephPub, bytes(from, 32), toPub, x25519.getSharedSecret(ephSecret, toPub), x25519.getSharedSecret(senderSecret, toPub));
 94|     const n = random(24);
 95|     return { to, nonce: toBase64Url(n), key: toBase64Url(xchacha20poly1305(kek, n, utf8(to)).encrypt(contentKey)) };
 96|   });
 97|   return { v: 1, from, eph, nonce: toBase64Url(nonce), ct: toBase64Url(ct), keys };
 98| }
 99| 
100| /**
101|  * Opens a box addressed to `me`. With `expectedSender`, also checks who sent it. Throws on anything wrong:
102|  * not for me, other sender, or any byte changed.
103|  */
104| export function open(box: SealedBox, me: BoxKeys, expectedSender?: string): Uint8Array {
105|   if (!box || box.v !== 1 || !Array.isArray(box.keys)) throw new Error('bad_box');
106|   if (expectedSender !== undefined && box.from !== expectedSender) throw new Error('wrong_sender');
107|   const mySecret = bytes(me.secretKey, 32);
108|   const myPub = toBase64Url(x25519.getPublicKey(mySecret));
109|   const entry = box.keys.find((k) => k.to === myPub);
110|   if (!entry) throw new Error('not_for_me');
111|   const ephPub = bytes(box.eph, 32);
112|   const fromPub = bytes(box.from, 32);
113|   const kek = wrapKey(ephPub, fromPub, bytes(myPub, 32), x25519.getSharedSecret(mySecret, ephPub), x25519.getSharedSecret(mySecret, fromPub));
114|   const contentKey = xchacha20poly1305(kek, bytes(entry.nonce, 24), utf8(myPub)).decrypt(bytes(entry.key));
115|   return xchacha20poly1305(contentKey, bytes(box.nonce, 24), contentAad(box.from, box.eph)).decrypt(bytes(box.ct));
116| }
117| 
118| export const sealText = (text: string, sender: BoxKeys, recipients: readonly string[], random?: Random) => seal(utf8(text), sender, recipients, random);
119| export const openText = (box: SealedBox, me: BoxKeys, expectedSender?: string) => new TextDecoder().decode(open(box, me, expectedSender));
120| 
121| /**
122|  * Safety code of a public key: 24 digits in 6 groups. Marcos and the client can compare it (by WhatsApp or in
123|  * person) to be sure nobody swapped a key in between.
124|  */
125| export function safetyCode(publicKey: string): string {
126|   const digest = sha256(concat(utf8('come-feliz/safety/v1\n'), bytes(publicKey, 32)));
127|   const groups: string[] = [];
128|   for (let i = 0; i < 6; i++) {
129|     const n = (((digest[i * 3] ?? 0) << 16) | ((digest[i * 3 + 1] ?? 0) << 8) | (digest[i * 3 + 2] ?? 0)) % 10000;
130|     groups.push(String(n).padStart(4, '0'));
131|   }
132|   return groups.join(' ');
133| }
134| 
135| /** Copy of a secret key protected with a passphrase (scrypt + XChaCha20-Poly1305), for the coach's backup. */
136| export type KeyBackup = { v: 1; kdf: 'scrypt'; N: number; r: 8; p: 1; salt: string; nonce: string; ct: string };
137| 
138| export const BACKUP_SCRYPT_N = 2 ** 17;
139| const MIN_PASSPHRASE = 12;
140| 
141| export function backupSecret(secret: string, passphrase: string, random: Random = defaultRandom, N = BACKUP_SCRYPT_N): KeyBackup {
142|   if ([...passphrase].length < MIN_PASSPHRASE) throw new Error('weak_passphrase');
143|   const salt = random(16);
144|   const nonce = random(24);
145|   const key = scrypt(utf8(passphrase.normalize('NFC')), salt, { N, r: 8, p: 1, dkLen: 32 });
146|   const ct = xchacha20poly1305(key, nonce, utf8('come-feliz/backup/v1')).encrypt(utf8(secret));
147|   return { v: 1, kdf: 'scrypt', N, r: 8, p: 1, salt: toBase64Url(salt), nonce: toBase64Url(nonce), ct: toBase64Url(ct) };
148| }
149| 
150| export function restoreSecret(backup: KeyBackup, passphrase: string): string {
151|   if (!backup || backup.v !== 1 || backup.kdf !== 'scrypt' || !(backup.N >= 2 ** 14 && backup.N <= 2 ** 20)) throw new Error('bad_backup');
152|   const key = scrypt(utf8(passphrase.normalize('NFC')), bytes(backup.salt, 16), { N: backup.N, r: 8, p: 1, dkLen: 32 });
153|   return new TextDecoder().decode(xchacha20poly1305(key, bytes(backup.nonce, 24), utf8('come-feliz/backup/v1')).decrypt(bytes(backup.ct)));
154| }
```

### FILE: src/lib/files.ts (commit 33b50202)
```ts
  1| import * as DocumentPicker from 'expo-document-picker';
  2| import { Directory, File, Paths } from 'expo-file-system';
  3| import * as Sharing from 'expo-sharing';
  4| 
  5| import { withHeavyMediaReleased } from './heavyMedia';
  6| 
  7| /** Folder in the cache that holds the exports (JSON/CSV with the person's diary) while the share sheet is open. */
  8| const EXPORT_FOLDER = 'exports';
  9| 
 10| function removeQuietly(file: File): void {
 11|   try {
 12|     if (file.exists) file.delete();
 13|   } catch {
 14|     // The system clears the cache anyway.
 15|   }
 16| }
 17| 
 18| /**
 19|  * Writes `content` to a temporary file and opens the system share sheet. The temporary copy is deleted when the
 20|  * sheet closes, whatever the outcome (shared, cancelled or failed); the copy the person saves from the sheet is theirs.
 21|  */
 22| export async function shareTextFile(fileName: string, content: string, mimeType: string, dialogTitle?: string): Promise<void> {
 23|   const dir = new Directory(Paths.cache, EXPORT_FOLDER);
 24|   if (!dir.exists) dir.create({ intermediates: true });
 25|   const file = new File(dir, fileName);
 26|   try {
 27|     file.create({ overwrite: true });
 28|     file.write(content);
 29|     if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
 30|     await withHeavyMediaReleased(() => Sharing.shareAsync(file.uri, { mimeType, dialogTitle }));
 31|   } finally {
 32|     removeQuietly(file);
 33|   }
 34| }
 35| 
 36| /** At app start: exports left in the cache by an app closed while the share sheet was open. */
 37| export function clearStaleExports(): void {
 38|   try {
 39|     const dir = new Directory(Paths.cache, EXPORT_FOLDER);
 40|     if (dir.exists) dir.delete();
 41|   } catch {
 42|     // The system clears the cache anyway.
 43|   }
 44| }
 45| 
 46| /** Largest backup file accepted. A backup of years of daily use is a few MB at most. */
 47| export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
 48| 
 49| /**
 50|  * Lets the user pick a JSON file and returns its text, or null if cancelled. Checks the size before
 51|  * reading it into memory → Error('file_too_large').
 52|  */
 53| export async function pickJsonFile(): Promise<string | null> {
 54|   // The app's images are let go while the system picker covers it (src/lib/heavyMedia.ts; QA encargo 44, step 3).
 55|   const result = await withHeavyMediaReleased(() =>
 56|     DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true }));
 57|   const asset = result.canceled ? undefined : result.assets?.[0];
 58|   if (!asset) return null;
 59|   const file = new File(asset.uri);
 60|   try {
 61|     const size = asset.size ?? file.size ?? null;
 62|     if (size !== null && size > MAX_BACKUP_BYTES) throw new Error('file_too_large');
 63|     const text = await file.text();
 64|     // The size isn't always known beforehand; then the text itself is measured.
 65|     if (size === null && text.length > MAX_BACKUP_BYTES) throw new Error('file_too_large');
 66|     return text;
 67|   } finally {
 68|     // The picker copied the chosen file into the cache (copyToCacheDirectory): that copy goes once read. The
 69|     // original the person chose is never touched.
 70|     removeQuietly(file);
 71|   }
 72| }
 73| 
 74| /**
 75|  * Copy of the data taken automatically right before a restore, so it can be undone. It is written to a staging
 76|  * file first (saveAutoBackup) and only moved over the previous copy (commitAutoBackup) once the restore succeeded,
 77|  * so a failed or interrupted restore never costs the person the copy they already had.
 78|  */
 79| function autoBackupDir(): Directory {
 80|   const dir = new Directory(Paths.document, 'respaldos');
 81|   if (!dir.exists) dir.create({ intermediates: true });
 82|   return dir;
 83| }
 84| 
 85| const autoBackupFile = () => new File(autoBackupDir(), 'antes-de-restaurar.json');
 86| const stagedBackupFile = () => new File(autoBackupDir(), 'antes-de-restaurar.json.tmp');
 87| 
 88| /** Writes the new copy to the staging file; the current undo copy is untouched. */
 89| export function saveAutoBackup(content: string): void {
 90|   const file = stagedBackupFile();
 91|   file.create({ overwrite: true });
 92|   file.write(content);
 93| }
 94| 
 95| /** Makes the staged copy the undo copy (a rename: it is whole or it does not happen). */
 96| export function commitAutoBackup(): void {
 97|   stagedBackupFile().moveSync(autoBackupFile(), { overwrite: true });
 98| }
 99| 
100| /** Drops a staged copy whose restore did not happen. */
101| export function discardAutoBackup(): void {
102|   removeQuietly(stagedBackupFile());
103| }
104| 
105| /** Deletes the undo copy and any staged one (the folder stays). Throws if a file could not be deleted. */
106| export function deleteAutoBackup(): void {
107|   // Looked at without creating the folder: this also runs at every start.
108|   if (!new Directory(Paths.document, 'respaldos').exists) return;
109|   for (const file of [autoBackupFile(), stagedBackupFile()]) {
110|     if (file.exists) file.delete();
111|   }
112| }
113| 
114| export async function readAutoBackup(): Promise<string | null> {
115|   const file = autoBackupFile();
116|   return file.exists ? file.text() : null;
117| }
```

### FILE: src/lib/headerLayout.ts (commit 9770723f)
```ts
 1| /**
 2|  * Top bar «Atrás» + «COME FELIZ» at large text. ChatGPT's proposal `assets/ui/qa/sesion2-15909ba/PROPUESTA-CABECERA-200.html`:
 3|  * when the scaled text no longer fits on one line the bar becomes two rows, «Atrás» on top and the brand below.
 4|  * Pure rule so it can be tested without rendering; QA in `assets/ui/qa/cabecera-escala-2026-11-28/`.
 5|  */
 6| 
 7| /** Where the brand sits in the one-row bar: next to «Atrás» at the edge, or centered on the bar (zone detail). */
 8| export type HeaderBrandPlace = 'edge' | 'centered';
 9| 
10| /**
11|  * Width (dp) the one-row bar needs, as `base + perScale × scale`, fitted to the measured widths of the four headers
12|  * (back link, brand, side margins and the gap between them). Centered needs more: the brand has to clear «Atrás» on both sides.
13|  * Refitted on 28 Nov 2026 for the premium V1 brand (25/25): «Atrás» is 30 + 39.6 × scale dp wide, «COME FELIZ» 125 × scale + 5, 8 dp apart.
14|  */
15| const FIT: Record<HeaderBrandPlace, { base: number; perScale: number }> = {
16|   edge: { base: 85, perScale: 150 },
17|   centered: { base: 121, perScale: 204 },
18| };
19| 
20| /**
21|  * True when the bar goes to two rows. `scale` is the effective text scale: the app's text size setting (up to 1.3) times the
22|  * phone's own font scale (about 2.0 on Android). At 1 or below it is never true, so the bar is exactly as it always was.
23|  */
24| export function shouldStackHeader(width: number, scale: number, brand: HeaderBrandPlace = 'edge'): boolean {
25|   const w = Number.isFinite(width) ? width : Infinity;
26|   const s = Number.isFinite(scale) ? scale : 1;
27|   if (!(s > 1)) return false;
28|   const fit = FIT[brand];
29|   return w < fit.base + fit.perScale * s;
30| }
31| 
32| /*
33|  * Large-text caps of the zone-detail header (ChatGPT's `assets/ui/editorial-premium-v1/cabecera-grande.html`, 320 wide at 2.6):
34|  * the header grows and the content flows below it, but no word may be wider than the column, so the eyebrow «MOVIMIENTO / ZONA
35|  * CORPORAL» wraps only between words. React Native multiplies a font by the phone's font scale (up to `maxFontSizeMultiplier`);
36|  * these pure rules give that multiplier. Widths are per-em estimates measured on Plex Sans 700 capitals and Source Serif 4.
37|  */
38| 
39| /** Width of a capital letter of IBM Plex Sans 700 (tracking -0.025em included), in em: «MOVIMIENTO» is 6.11 em for 10 letters, with margin. */
40| export const SANS_CAPS_EM = 0.63;
41| /** Width of a lowercase letter of Source Serif 4 700 at -0.045em, in em («Entrenar» is 3.53 em for 8 letters), with margin. */
42| export const SERIF_LOWER_EM = 0.47;
43| /** Width of «COME FELIZ» in Source Serif 4 700 capitals, in em (4.9 measured on the proposal, with margin). */
44| export const BRAND_EM = 5.0;
45| /** The brand takes this much of the column at 320 wide in the proposal (215 of 276 px at 44 px). */
46| export const BRAND_SHARE = 0.8;
47| 
48| const finite = (n: number, fallback: number) => (Number.isFinite(n) ? n : fallback);
49| 
50| /**
51|  * The most the phone's font scale may enlarge a text so that a run of `em` width at `size` stays within `avail` dp:
52|  * never below 1 (text is never shrunk below its normal size) and never above `ceiling`.
53|  */
54| export function fitMultiplier(size: number, em: number, avail: number, ceiling = Infinity): number {
55|   const s = finite(size, 16);
56|   const room = finite(avail, Infinity);
57|   if (!(s > 0) || !(em > 0)) return 1;
58|   const fit = room / (em * s);
59|   return Math.max(1, Math.min(fit, ceiling));
60| }
61| 
62| /** The longest word of a text, in characters (the unit that must never be split). */
63| export function longestWord(text: string): number {
64|   return text
65|     .split(/\s+/)
66|     .reduce((m, w) => Math.max(m, w.length), 0);
67| }
68| 
69| /** `maxFontSizeMultiplier` of the brand in the large-text header: «COME FELIZ» uses at most BRAND_SHARE of the column. */
70| export function brandMultiplier(width: number, size: number, side = 20): number {
71|   return fitMultiplier(size, BRAND_EM, (finite(width, 320) - 2 * side) * BRAND_SHARE);
72| }
73| 
74| /** `maxFontSizeMultiplier` of the eyebrow: its longest word fits the column, so the line breaks only between words. */
75| export function eyebrowMultiplier(width: number, size: number, text: string, side = 22): number {
76|   // «MOVIMIENTO / ZONA CORPORAL»: the slash stays on the line of the word before it, as in the proposal (« /» is about 0.9 em).
77|   const slash = /\s\/\s/.test(text) ? 0.9 : 0;
78|   return fitMultiplier(size, longestWord(text) * SANS_CAPS_EM + slash, finite(width, 320) - 2 * side);
79| }
80| 
81| /** `maxFontSizeMultiplier` of a screen title: the proposal's 51 at most, and its longest word fits the column. */
82| export function titleMultiplier(width: number, size: number, text: string, side = 22, cap = 51): number {
83|   const byCap = Math.max(1, cap / (finite(size, 16) || 16));
84|   return fitMultiplier(size, longestWord(text) * SERIF_LOWER_EM, finite(width, 320) - 2 * side, byCap);
85| }
```

### FILE: src/lib/keyboardReveal.ts (commit b5d285eb)
```ts
 1| /**
 2|  * Keeping a form above the on-screen keyboard (QA encargo 46, Maestro flow 4: the reps field of «Anotar serie» stayed under
 3|  * the keyboard).
 4|  *
 5|  * The Android app is drawn edge to edge (React Native 0.86 turns it on for targetSdk 35+, ReactActivityDelegate →
 6|  * WindowUtil.updateEdgeToEdgeFeatureFlag), and edge to edge the window is no longer resized for the keyboard
 7|  * (softwareKeyboardLayoutMode «resize» / adjustResize has no effect): the keyboard is drawn over the screen and a ScrollView
 8|  * keeps its full height, so a focused field low on the page stays under it and nothing scrolls. A screen that opts in
 9|  * (Screen `keyboardReveal`) measures how much of it the keyboard covers, pads its content by that much and scrolls the
10|  * focused form into the part that is left. Pure numbers here, so they can be tested without a device.
11|  *
12|  * All values are window coordinates in dp (measureInWindow and the keyboard event's screenY).
13|  */
14| 
15| /** Space kept between the form and the keyboard, and under the top of the scrolling area. */
16| export const KEYBOARD_REVEAL_MARGIN = 12;
17| 
18| /**
19|  * Top of the keyboard in window coordinates. React Native gives it as `screenY`; when that is missing or not above the
20|  * screen's bottom, it is worked out from the keyboard's height (which on Android leaves out the navigation bar, so this is
21|  * at most a navigation bar too low, inside the margin).
22|  */
23| export function keyboardTop(event: { screenY?: number; height?: number }, screenHeight: number): number {
24|   const fromHeight = event.height && event.height > 0 ? screenHeight - event.height : screenHeight;
25|   const screenY = event.screenY;
26|   if (typeof screenY === 'number' && screenY > 0 && screenY < screenHeight) return Math.min(screenY, fromHeight);
27|   return fromHeight;
28| }
29| 
30| /**
31|  * How far the keyboard reaches into the scrolling area (0 when the window was resized and the area already ends above it):
32|  * the padding the content needs so its last part can still be scrolled above the keyboard.
33|  */
34| export function keyboardOverlap(viewportBottom: number, kbTop: number): number {
35|   return Math.max(0, Math.round(viewportBottom - kbTop));
36| }
37| 
38| export type RevealGeometry = {
39|   /** The form to keep visible: from its first field to its button. */
40|   regionTop: number;
41|   regionBottom: number;
42|   /** The focused field (or its row): kept visible first when the whole form does not fit. */
43|   focusTop: number;
44|   focusBottom: number;
45|   /** The scrolling area on the screen. */
46|   viewportTop: number;
47|   viewportBottom: number;
48|   /** Top of the keyboard. */
49|   keyboardTop: number;
50|   margin?: number;
51| };
52| 
53| /**
54|  * How much to scroll (positive: the content moves up) so the whole form sits between the top of the scrolling area and the
55|  * keyboard. When it does not fit (very large text on a small phone), the focused field goes to the top of what is left, so
56|  * it is always the field being typed in that shows, followed by as much of the form as fits. 0 when it is already visible.
57|  */
58| export function revealScrollDelta(g: RevealGeometry): number {
59|   const margin = g.margin ?? KEYBOARD_REVEAL_MARGIN;
60|   const visibleTop = g.viewportTop + margin;
61|   const visibleBottom = Math.min(g.viewportBottom, g.keyboardTop) - margin;
62|   const room = visibleBottom - visibleTop;
63|   if (room <= 0) return 0;
64|   if (g.regionBottom - g.regionTop <= room) {
65|     if (g.regionBottom > visibleBottom) return Math.round(g.regionBottom - visibleBottom);
66|     if (g.regionTop < visibleTop) return Math.round(g.regionTop - visibleTop);
67|     return 0;
68|   }
69|   // Too tall for the room left: the focused field first.
70|   if (g.focusTop < visibleTop || g.focusBottom > visibleBottom) return Math.round(g.focusTop - visibleTop);
71|   // The field already shows: move the rest of the form up as far as the field allows.
72|   return Math.max(0, Math.round(Math.min(g.regionBottom - visibleBottom, g.focusTop - visibleTop)));
73| }
```

### FILE: src/lib/links.ts (commit 9770723f)
```ts
 1| import * as WebBrowser from 'expo-web-browser';
 2| import { Alert } from 'react-native';
 3| 
 4| import i18n from '../i18n';
 5| 
 6| /**
 7|  * Opens a page in the in-app browser. If it can't (this build has no server address, so the link
 8|  * isn't a web address, or the browser fails to open), it says so instead of doing nothing.
 9|  */
10| export async function openPage(url: string): Promise<void> {
11|   if (!/^https?:\/\/[^/]/.test(url)) {
12|     Alert.alert(i18n.t('common.linkFailed'));
13|     return;
14|   }
15|   try {
16|     await WebBrowser.openBrowserAsync(url);
17|   } catch {
18|     Alert.alert(i18n.t('common.linkFailed'));
19|   }
20| }
```

### FILE: src/lib/loadGuard.ts (commit 9770723f)
```ts
 1| /**
 2|  * Reads local data for a screen without ever turning a failed read into "no data".
 3|  * On success the data is applied and the error is cleared; on failure the data already on screen is left
 4|  * untouched and the error is raised, so the screen can say so and offer to try again.
 5|  * `live` lets a screen drop the result of a read it no longer cares about.
 6|  */
 7| export async function loadKeepingData<T>(
 8|   read: () => Promise<T>,
 9|   apply: (value: T) => void,
10|   setError: (failed: boolean) => void,
11|   live: () => boolean = () => true,
12| ): Promise<void> {
13|   try {
14|     const value = await read();
15|     if (!live()) return;
16|     apply(value);
17|     setError(false);
18|   } catch {
19|     if (live()) setError(true);
20|   }
21| }
22| 
23| /**
24|  * Runs a write for a screen: a failure is never silent. The error flag is raised (the screen shows a
25|  * message and the person can try again) and cleared by the next attempt that succeeds. Returns whether
26|  * the write went through.
27|  */
28| export async function runGuarded(task: () => Promise<void>, setError: (failed: boolean) => void): Promise<boolean> {
29|   try {
30|     await task();
31|     setError(false);
32|     return true;
33|   } catch {
34|     setError(true);
35|     return false;
36|   }
37| }
```

### FILE: src/lib/navigation.ts (commit c6feed03)
```ts
 1| export const HOME_ROUTE = '/' as const;
 2| 
 3| export const AREA_ROUTES = {
 4|   macros: '/macros',
 5|   movement: '/training',
 6|   plans: '/plans',
 7|   coach: '/coach',
 8|   progress: '/progress',
 9|   settings: '/settings',
10| } as const;
11| 
12| export type AreaId = keyof typeof AREA_ROUTES;
13| export type AreaRoute = (typeof AREA_ROUTES)[AreaId];
14| export type ReturnRoute = typeof HOME_ROUTE | AreaRoute | '/log';
15| 
16| /** Remount private navigation only when the scoped identity changes, never for visual preferences. */
17| export function rootNavigatorKey(activeAppUserId: string | null | undefined): string {
18|   return activeAppUserId ?? 'no-session';
19| }
20| 
21| const RETURN_ROUTES = new Set<string>([HOME_ROUTE, ...Object.values(AREA_ROUTES), '/log']);
22| // These entries can render a useful guest-safe surface without mounting personal records.
23| // Macros Simple keeps estimates ephemeral; its Advanced entitlement remains an area-owned guard.
24| const PUBLIC_AREAS = new Set<AreaId>(['macros']);
25| 
26| function first(value: string | string[] | undefined): string | undefined {
27|   return Array.isArray(value) ? value[0] : value;
28| }
29| 
30| /** Only internal, non-parameterized shell routes can be restored after profile setup. */
31| export function sanitizeReturnTo(value: string | string[] | undefined): ReturnRoute {
32|   const candidate = first(value);
33|   return candidate && RETURN_ROUTES.has(candidate) ? (candidate as ReturnRoute) : HOME_ROUTE;
34| }
35| 
36| /** Guests enter setup without mounting a private area; returning people go straight to the area. */
37| export function areaEntry(area: AreaId, hasProfile: boolean) {
38|   const returnTo = AREA_ROUTES[area];
39|   return hasProfile || PUBLIC_AREAS.has(area) ? returnTo : { pathname: '/onboarding' as const, params: { returnTo } };
40| }
41| 
42| export type NavigationActions = {
43|   canGoBack: () => boolean;
44|   back: () => void;
45|   replace: (href: typeof HOME_ROUTE) => void;
46|   dismissTo: (href: typeof HOME_ROUTE) => void;
47| };
48| 
49| export function backOrHome(navigation: Pick<NavigationActions, 'canGoBack' | 'back' | 'replace'>): void {
50|   if (navigation.canGoBack()) navigation.back();
51|   else navigation.replace(HOME_ROUTE);
52| }
53| 
54| export function goHome(navigation: Pick<NavigationActions, 'dismissTo'>): void {
55|   navigation.dismissTo(HOME_ROUTE);
56| }
57| 
58| /**
59|  * Let the native stack consume Android Back when it has history. A deep link without history
60|  * returns to Inicio; Back on Inicio is left to Android so the app can close normally.
61|  */
62| export function handleAndroidBack(pathname: string, navigation: Pick<NavigationActions, 'canGoBack' | 'replace'>): boolean {
63|   if (navigation.canGoBack() || pathname === HOME_ROUTE) return false;
64|   navigation.replace(HOME_ROUTE);
65|   return true;
66| }
```

### FILE: src/lib/newPhone.ts (commit 451d5db1)
```ts
 1| import { listBoughtServices } from '../db/planRepo';
 2| import { kvGet } from '../db/repo';
 3| import { getLinkedAccount, type LinkedAccount } from './accountState';
 4| import { isValidDateKey } from './dates';
 5| import { productKind } from './plans';
 6| import { listProgressPhotos } from './progressPhotos';
 7| 
 8| /*
 9|  * L2-22: «Antes de cambiar de teléfono», four steps and where each one stands, from what this phone really knows. Nothing is
10|  * guessed: a step the app cannot check (a PDF already saved elsewhere) says what to do, not that it is done.
11|  *   1. the device backup: the day this phone last prepared one (Ajustes, «Guardar copia»), kv LAST_BACKUP_KV;
12|  *   2. the progress photos, which never go in the backup: how many there are (none: nothing to save);
13|  *   3. the plan's PDF: whether there is a plan with a coach on this account (none: nothing to download);
14|  *   4. the account, with which purchases, challenges and plans come back: linked or not.
15|  */
16| 
17| /** The day (YYYY-MM-DD) the device backup was last prepared and handed to the share sheet on this phone. */
18| export const LAST_BACKUP_KV = 'lastBackupShared';
19| 
20| export type StepState = 'done' | 'todo' | 'none';
21| 
22| export type NewPhoneStatus = {
23|   backup: { state: StepState; date: string | null };
24|   photos: { state: StepState; count: number };
25|   plan: { state: StepState };
26|   account: { state: StepState; provider: LinkedAccount['provider'] | null };
27| };
28| 
29| /** A plan with a coach that has (or had) content to keep: delivered, running, paused or finished. */
30| const PLAN_WITH_CONTENT = new Set(['delivered', 'active', 'paused', 'finished']);
31| 
32| /** Where the four steps stand. A read that fails leaves its step «todo» (never «done» by mistake). */
33| export async function newPhoneStatus(): Promise<NewPhoneStatus> {
34|   const [rawBackup, photos, account] = await Promise.all([
35|     kvGet<unknown>(LAST_BACKUP_KV).catch(() => null),
36|     listProgressPhotos().then((list) => list.length, () => null),
37|     getLinkedAccount().catch(() => null),
38|   ]);
39|   const backupDate = typeof rawBackup === 'string' && isValidDateKey(rawBackup) ? rawBackup : null;
40|   const services = account ? await listBoughtServices(account.appUserId).catch(() => null) : [];
41|   const hasPlan = services === null ? null : services.some((s) => productKind(s.product) === 'plan' && PLAN_WITH_CONTENT.has(s.state));
42|   return {
43|     backup: { state: backupDate ? 'done' : 'todo', date: backupDate },
44|     photos: { state: photos === 0 ? 'none' : 'todo', count: photos ?? 0 },
45|     plan: { state: hasPlan === false ? 'none' : 'todo' },
46|     account: { state: account ? 'done' : 'todo', provider: account?.provider ?? null },
47|   };
48| }
```

### FILE: src/lib/pendingPhotos.ts (commit 9770723f)
```ts
 1| import { deletePendingPhotoRow, insertPendingPhoto, listPendingPhotoRows } from '../db/repo';
 2| import { createPhotoStore, type PhotoSource } from './photoStore';
 3| import type { MealType } from './types';
 4| 
 5| /**
 6|  * Improvement 28, «Foto ahora, anotar después»: a photo of a plate taken when there is no time to
 7|  * log it. It stays private on the phone (src/lib/photoStore.ts) until the user logs that meal and
 8|  * says so; nothing is estimated from it unless the user chooses to analyze it with AI later.
 9|  */
10| export type PendingPhoto = { id: number; date: string; meal: MealType; uri: string };
11| 
12| const store = createPhotoStore({
13|   dirName: 'por-anotar',
14|   listRows: listPendingPhotoRows,
15|   deleteRow: deletePendingPhotoRow,
16| });
17| 
18| export async function addPendingPhoto(source: PhotoSource, date: string, meal: MealType): Promise<void> {
19|   await store.add(source, `${date}-${meal}`, (file) => insertPendingPhoto(date, meal, file));
20| }
21| 
22| /** Photos waiting to be logged, oldest first (the list repairs itself like progress photos). */
23| export async function listPendingPhotos(): Promise<PendingPhoto[]> {
24|   return (await store.list()).map((p) => ({ id: p.id, date: p.date, meal: p.meal, uri: p.uri }));
25| }
26| 
27| /**
28|  * The file of a saved photo, by its id; null for anything else. Screens receive the id, never a file
29|  * address: a link from outside the app (comefeliz://photo?…) could otherwise put any image, from the
30|  * internet or another folder, in front of «Analizar» (security review, 3 October 2026).
31|  */
32| export async function pendingPhotoUri(id: unknown): Promise<string | null> {
33|   if (typeof id !== 'string' || !/^[1-9]\d{0,15}$/.test(id)) return null;
34|   try {
35|     return (await listPendingPhotos()).find((p) => String(p.id) === id)?.uri ?? null;
36|   } catch {
37|     return null;
38|   }
39| }
40| 
41| export function deletePendingPhoto(photo: PendingPhoto): Promise<void> {
42|   return store.remove(photo);
43| }
```

### FILE: src/lib/pendingServerDelete.ts (commit 0811bf60)
```ts
  1| import * as SecureStore from 'expo-secure-store';
  2| import { Platform } from 'react-native';
  3| 
  4| import { ApiError, deviceDeleteData } from './api';
  5| 
  6| /*
  7|  * «Borrar todos mis datos» on a phone without a linked account deletes the server's copy first; if that fails (no network,
  8|  * the server did not answer) the local wipe still goes ahead, never blocked (GPT-C03, decision of 8 Dec 2026). So the
  9|  * server step is remembered in a minimal flag kept on purpose OUTSIDE the database (the secure storage, which the wipe does
 10|  * not empty and which is never in a backup): no personal data, only when it was asked, how many tries and when to try again.
 11|  * The flag is set before the request and cleared once the server confirms, so a crash in the middle leaves it set.
 12|  *
 13|  * The retry runs on the next launch and each time the app comes back to the foreground, with a growing pause because the
 14|  * server limits deletions per hour. The device identity (secure storage) survives the wipe, so the retry signs as the same
 15|  * phone. A refusal that cannot change (the phone has a linked account: that is deleted with «Eliminar cuenta vinculada»; or
 16|  * another 4xx) ends it; after 30 days it stops too, as what is left on the server expires on its own (privacy policy, §8).
 17|  */
 18| 
 19| export const PENDING_SERVER_DELETE_KEY = 'cf_pending_server_delete_v1';
 20| const STORE_OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
 21| /** After this, the flag goes: what the server still holds for the phone expires by itself. */
 22| export const PENDING_MAX_AGE_MS = 30 * 24 * 3_600_000;
 23| const FIRST_PAUSE_MS = 60_000;
 24| const MAX_PAUSE_MS = 6 * 3_600_000;
 25| 
 26| export type PendingServerDelete = { since: number; attempts: number; nextAt: number };
 27| 
 28| /** The storage of the flag (secure storage on a phone; nothing on the web, which has no device identity). */
 29| export type FlagStore = {
 30|   get: () => Promise<string | null>;
 31|   set: (value: string) => Promise<void>;
 32|   remove: () => Promise<void>;
 33| };
 34| 
 35| const secureStore: FlagStore = {
 36|   get: async () => (Platform.OS === 'web' ? null : SecureStore.getItemAsync(PENDING_SERVER_DELETE_KEY, STORE_OPTIONS)),
 37|   set: async (value) => {
 38|     if (Platform.OS !== 'web') await SecureStore.setItemAsync(PENDING_SERVER_DELETE_KEY, value, STORE_OPTIONS);
 39|   },
 40|   remove: async () => {
 41|     if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(PENDING_SERVER_DELETE_KEY, STORE_OPTIONS);
 42|   },
 43| };
 44| 
 45| function parse(raw: string | null): PendingServerDelete | null {
 46|   if (!raw) return null;
 47|   try {
 48|     const v = JSON.parse(raw) as Partial<PendingServerDelete>;
 49|     if (typeof v.since === 'number' && typeof v.attempts === 'number' && typeof v.nextAt === 'number') return { since: v.since, attempts: v.attempts, nextAt: v.nextAt };
 50|   } catch {
 51|     // An unreadable flag is treated as a fresh one below.
 52|   }
 53|   return { since: Date.now(), attempts: 0, nextAt: 0 };
 54| }
 55| 
 56| export async function readPendingServerDelete(store: FlagStore = secureStore): Promise<PendingServerDelete | null> {
 57|   return parse(await store.get());
 58| }
 59| 
 60| /** Remembers that the server step is owed (before asking the server). Never throws: the wipe must go on. */
 61| export async function markServerDeletePending(now = Date.now(), store: FlagStore = secureStore): Promise<void> {
 62|   try {
 63|     const current = parse(await store.get());
 64|     await store.set(JSON.stringify(current ?? { since: now, attempts: 0, nextAt: now }));
 65|   } catch (error) {
 66|     console.warn('Could not remember the pending server deletion', error);
 67|   }
 68| }
 69| 
 70| export async function clearServerDeletePending(store: FlagStore = secureStore): Promise<void> {
 71|   try {
 72|     await store.remove();
 73|   } catch (error) {
 74|     console.warn('Could not clear the pending server deletion', error);
 75|   }
 76| }
 77| 
 78| /** A refusal that a retry cannot change: a linked account (deleted apart) or any other client error but «too many». */
 79| export function isFinalRefusal(error: unknown): boolean {
 80|   if (!(error instanceof ApiError)) return false;
 81|   if (error.code === 'account_linked') return true;
 82|   const status = error.status ?? 0;
 83|   // 401 (no session on this phone right now, or an expired one) and 408/429 can change: tried again later.
 84|   return status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
 85| }
 86| 
 87| export type RetryResult = 'none' | 'waiting' | 'deleted' | 'failed' | 'given_up';
 88| 
 89| /**
 90|  * Tries the owed server deletion once, if one is owed and its pause is over. Never throws.
 91|  * `deleted`: done, flag cleared. `failed`: will try again later. `given_up`: a final refusal or 30 days passed, flag cleared.
 92|  */
 93| export async function retryPendingServerDelete(
 94|   deps: { store?: FlagStore; remove?: () => Promise<unknown>; now?: () => number } = {},
 95| ): Promise<RetryResult> {
 96|   const store = deps.store ?? secureStore;
 97|   const now = (deps.now ?? Date.now)();
 98|   let pending: PendingServerDelete | null;
 99|   try {
100|     pending = await readPendingServerDelete(store);
101|   } catch {
102|     return 'none';
103|   }
104|   if (!pending) return 'none';
105|   if (now - pending.since > PENDING_MAX_AGE_MS) {
106|     await clearServerDeletePending(store);
107|     return 'given_up';
108|   }
109|   if (now < pending.nextAt) return 'waiting';
110|   try {
111|     await (deps.remove ?? deviceDeleteData)();
112|     await clearServerDeletePending(store);
113|     return 'deleted';
114|   } catch (error) {
115|     if (isFinalRefusal(error)) {
116|       await clearServerDeletePending(store);
117|       return 'given_up';
118|     }
119|     const attempts = pending.attempts + 1;
120|     const pause = Math.min(FIRST_PAUSE_MS * 2 ** (attempts - 1), MAX_PAUSE_MS);
121|     try {
122|       await store.set(JSON.stringify({ since: pending.since, attempts, nextAt: now + pause }));
123|     } catch {
124|       // The flag stays as it was: the next launch tries again.
125|     }
126|     return 'failed';
127|   }
128| }
129| 
130| let running: Promise<RetryResult> | null = null;
131| 
132| /** The same, one at a time (launch and foreground can ask together). */
133| export function retryPendingServerDeleteOnce(): Promise<RetryResult> {
134|   if (!running) running = retryPendingServerDelete().finally(() => (running = null));
135|   return running;
136| }
```

### FILE: src/lib/plansSelling.ts (commit ffab79de)
```ts
 1| import { FEATURES, PLAN_STORE_PRODUCTS } from '../config';
 2| import { lineProducts, productKind, type ProductId } from './plans';
 3| import type { ServiceLine } from './serviceCatalog';
 4| 
 5| /*
 6|  * Real selling of retos and plans (decision of 8 Dec 2026, L1-04 and L1-05), apart from the preview. A product can be bought
 7|  * only when buying is on (FEATURES.plansStore) and the product has its store product in the one catalogue
 8|  * (PLAN_STORE_PRODUCTS). A plan also needs the coach chat (FEATURES.chat): its health form travels through it. The plans
 9|  * preview (FEATURES.plansPreview) never makes anything purchasable, and nothing here shows example content.
10|  */
11| 
12| /** This product can really be bought in this build. */
13| export function canSellProduct(product: ProductId): boolean {
14|   if (!FEATURES.plansStore || !PLAN_STORE_PRODUCTS[product]) return false;
15|   return productKind(product) !== 'plan' || FEATURES.chat;
16| }
17| 
18| /** At least one product of this line can really be bought in this build. */
19| export function canSellLine(line: ServiceLine): boolean {
20|   return lineProducts(line).some((o) => canSellProduct(o.id));
21| }
```

### FILE: src/lib/registrarIcons.ts (commit 9770723f)
```ts
 1| import type { ImageSourcePropType } from 'react-native';
 2| 
 3| /**
 4|  * The eleven owner-approved icons of «Añadir comida» (Marcos: «aprobado», sala 948d89c).
 5|  * Files and SHA-256 values: assets/icons/registrar/ and its sha256.json, checked by the tests.
 6|  *
 7|  * - Four 3D objects (PNG 56/112/168 as @1x/@2x/@3x): the three big tiles and «Arma tu plato».
 8|  * - Seven glyphs (SVG, drawn in src/components/RegistrarGlyph.tsx) at 20 to 24 points: five chips,
 9|  *   the Favoritos tab and the search magnifier. «Arma tu plato» also has a glyph, for when it is a chip.
10|  * The images are decorative: the visible text stays the accessible name.
11|  */
12| export const REGISTRAR_ICON_IDS = [
13|   'registrar-voz',
14|   'registrar-foto-ia',
15|   'registrar-escanear',
16|   'registrar-arma-tu-plato',
17|   'registrar-foto-para-despues',
18|   'registrar-favoritos',
19|   'registrar-comidas-guardadas',
20|   'registrar-copiar-dia',
21|   'registrar-crear-alimento',
22|   'registrar-crear-receta',
23|   'registrar-buscar',
24| ] as const;
25| 
26| export type RegistrarIconId = (typeof REGISTRAR_ICON_IDS)[number];
27| 
28| /**
29|  * The three big tiles show Higgsfield photographs (29 Nov 2026, higgsfield-fotos-2026-11-29/registrar: trimmed transparent WebP at 56/112/168 px);
30|  * «Arma tu plato» keeps its approved object. Metro picks @2x/@3x by itself from `registrar-x.webp` / `registrar-x.png`.
31|  */
32| export const REGISTRAR_ART = {
33|   'registrar-escanear': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-escanear.webp') as ImageSourcePropType,
34|   'registrar-foto-ia': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-foto-ia.webp') as ImageSourcePropType,
35|   'registrar-voz': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-voz.webp') as ImageSourcePropType,
36|   'registrar-arma-tu-plato': require('../../assets/icons/registrar/registrar-arma-tu-plato.png') as ImageSourcePropType,
37| } as const;
38| 
39| export type RegistrarArtId = keyof typeof REGISTRAR_ART;
40| 
41| /** Side of the 3D object in a big tile, in points (the 56 px export is @1x). */
42| export const REGISTRAR_TILE_ART = 56;
43| /** Side of the 3D object in the full-width «Arma tu plato» row (the approved sample draws it at 48). */
44| export const REGISTRAR_ROW_ART = 48;
45| /** Side of the glyphs in chips, the tab and the search box (approved range 20 to 24). */
46| export const REGISTRAR_GLYPH = 23;
```

### FILE: src/lib/restTimer.ts (commit ec41999d)
```ts
 1| import { kvDelete, kvGet, kvSet } from '../db/repo';
 2| 
 3| /*
 4|  * L2-05: the routine being done and its rest between sets survive closing the app. The rest is kept as the moment it ends
 5|  * (not as seconds left), with the exercise the person is on and the sets saved in this run, so reopening shows the same
 6|  * exercise, the same «series registradas» and the same end of the rest. While a
 7|  * rest is ahead, the reminder planning (src/lib/notifications.ts) adds one local notice at its end, with the same
 8|  * permission and quiet hours as the other reminders; it is never asked for from here. «Saltar», the next or previous
 9|  * exercise and «Terminar» remove the rest, and the next planning cancels its notice.
10|  *
11|  * This phone only (kv, DEVICE_ONLY_KV in backups), one run at a time, for one profile owner; a run left more than
12|  * RUN_MAX_AGE_MS ago is forgotten.
13|  */
14| 
15| export const ROUTINE_RUN_KV = 'routineRun';
16| /** The notice's `data.type`, so the app can recognise it (src/lib/notifications.ts). */
17| export const REST_NOTICE_TYPE = 'restEnd';
18| export const RUN_MAX_AGE_MS = 12 * 3_600_000;
19| /** The longest rest kept (60 s, plus «+15 s» taps). Anything longer is not a rest between sets. */
20| export const REST_MAX_MS = 30 * 60_000;
21| 
22| /** A set saved in this run: its row id, the exercise (step) it belongs to and its day, so the counter and the summary come back too. */
23| export type RunSet = { id: number; step: number; date: string };
24| export type RoutineRun = { owner: string | null; routineId: string; index: number; restUntil: number | null; at: number; sets: RunSet[] };
25| const MAX_RUN_SETS = 300;
26| const runSet = (v: unknown): RunSet | null => {
27|   if (!v || typeof v !== 'object') return null;
28|   const r = v as Record<string, unknown>;
29|   if (typeof r.id !== 'number' || !Number.isInteger(r.id) || r.id <= 0) return null;
30|   if (typeof r.step !== 'number' || !Number.isInteger(r.step) || r.step < 0 || r.step > 500) return null;
31|   if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
32|   return { id: r.id, step: r.step, date: r.date };
33| };
34| type Stored = RoutineRun & { v: 1 };
35| 
36| /** A stored run, or null when it is malformed or too old. A rest already over (or absurd) is dropped, the run kept. */
37| export function sanitizeRoutineRun(raw: unknown, now: number): RoutineRun | null {
38|   if (!raw || typeof raw !== 'object') return null;
39|   const r = raw as Partial<Stored>;
40|   if (r.v !== 1 || typeof r.routineId !== 'string' || !r.routineId) return null;
41|   if (!(r.owner === null || typeof r.owner === 'string')) return null;
42|   if (typeof r.index !== 'number' || !Number.isInteger(r.index) || r.index < 0 || r.index > 500) return null;
43|   if (typeof r.at !== 'number' || !Number.isFinite(r.at) || r.at > now + 60_000 || now - r.at > RUN_MAX_AGE_MS) return null;
44|   const until = typeof r.restUntil === 'number' && Number.isFinite(r.restUntil) && r.restUntil > now && r.restUntil - now <= REST_MAX_MS ? r.restUntil : null;
45|   const sets = (Array.isArray(r.sets) ? r.sets : []).map(runSet).filter((x): x is RunSet => x !== null).slice(0, MAX_RUN_SETS);
46|   return { owner: r.owner, routineId: r.routineId, index: r.index, restUntil: until, at: r.at, sets };
47| }
48| 
49| /** The run of this owner and routine, or null. Never throws. */
50| export async function loadRoutineRun(owner: string | null, routineId: string, now: number): Promise<RoutineRun | null> {
51|   try {
52|     const run = sanitizeRoutineRun(await kvGet<unknown>(ROUTINE_RUN_KV), now);
53|     return run && run.owner === owner && run.routineId === routineId ? run : null;
54|   } catch {
55|     return null;
56|   }
57| }
58| 
59| /** Keeps where the run is. Never throws (the run itself never depends on it). */
60| export async function saveRoutineRun(run: RoutineRun): Promise<void> {
61|   try {
62|     await kvSet(ROUTINE_RUN_KV, { v: 1, ...run } satisfies Stored);
63|   } catch {
64|     // Only the reopening convenience is lost.
65|   }
66| }
67| 
68| /** The run ended (or was left): nothing to reopen, no notice to plan. Never throws. */
69| export async function clearRoutineRun(): Promise<void> {
70|   try {
71|     await kvDelete(ROUTINE_RUN_KV);
72|   } catch {
73|     // A stale run is dropped by its age anyway.
74|   }
75| }
76| 
77| /** For the reminder planning: when the rest kept on this phone ends, if that is still ahead. */
78| export async function restEndAt(now: number): Promise<number | null> {
79|   return sanitizeRoutineRun(await kvGet<unknown>(ROUTINE_RUN_KV), now)?.restUntil ?? null;
80| }
81| 
82| /**
83|  * Whether the routine screen is showing the rest clock right now. Then the clock itself vibrates and tells the screen reader
84|  * at zero, so the notice is not shown on top (src/lib/notifications.ts, the notification handler).
85|  */
86| let clockShowing = false;
87| export const setRestClockShowing = (showing: boolean) => {
88|   clockShowing = showing;
89| };
90| export const restClockShowing = () => clockShowing;
```

### FILE: src/lib/screenFreeze.ts (commit eec906cd)
```ts
 1| import { FEATURES } from '../config';
 2| 
 3| /*
 4|  * `freezeOnBlur` for the screens under the one in front (decision of 8 Dec 2026, L2-17; docs/MEMORIA_ANDROID.md). Off unless
 5|  * the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (FEATURES.freezeOnBlur), so the PC can measure memory with and without it
 6|  * before anyone turns it on for good. A frozen screen keeps its state but does not render until it comes back.
 7|  *
 8|  * Both navigators are native Stacks (src/app/_layout.tsx and (tabs)/_layout.tsx). On Fabric, react-native-screens' native
 9|  * stack never freezes the screen right under the focused one (it may still be seen during a back gesture), only those two
10|  * or more levels down.
11|  */
12| 
13| /** screenOptions of both Stacks: freeze the screens out of sight, only with the measurement flag. */
14| export const FREEZE_ON_BLUR = FEATURES.freezeOnBlur;
15| 
16| /**
17|  * Screens that keep something live while they are not in front: the rest timer of a routine and the guide (and its vibration
18|  * at 0), the workout in progress, the fasting timer and the chat's polling. They are never frozen.
19|  */
20| export const KEEP_RUNNING = { freezeOnBlur: false } as const;
21| export const KEEP_RUNNING_SCREENS = ['routine-run', 'training-in-progress', 'fasting', 'chat', 'guide'] as const;
22| 
23| // One line in `adb logcat -s ReactNativeJS` proves which build is installed (the flag is inlined when the bundle is made, so
24| // a stale Metro cache could otherwise leave the old value): only the measurement build prints it.
25| if (FREEZE_ON_BLUR) console.info('[memoria] freezeOnBlur=1');
```

### FILE: src/lib/startup.ts (commit a3d8680c)
```ts
  1| import { useEffect, useState } from 'react';
  2| import { useTranslation } from 'react-i18next';
  3| 
  4| import { FEATURES } from '../config';
  5| import { useApp } from '../store/app';
  6| import { useAccess } from '../store/access';
  7| import { restorePlateDraft } from '../store/plateDraft';
  8| import { initAds, refreshAdSignals } from './ads';
  9| import { refreshCredits } from './credits';
 10| import { useForeground } from './foreground';
 11| import { setCheckinReminderSource } from './checkinReminderSlot';
 12| import { checkinReminderPlan } from './checkinReminderSource';
 13| import { applyReminders, reminderTexts } from './notifications';
 14| import { setRetoTipSource } from './retoTips';
 15| import { retoTipPlan } from './retoTipSource';
 16| import { syncPlans } from './planSyncRunner';
 17| import { initPurchases, refreshPurchases } from './purchases';
 18| import { refreshAccessServices } from './accessServices';
 19| import { subscribeLinkedAccount } from './accountState';
 20| 
 21| // The weekly check-in reminder (point 60) is planned with the others.
 22| setCheckinReminderSource(checkinReminderPlan);
 23| // The running challenge's daily tip at 8:00 (retoTips.ts), planned with the others.
 24| setRetoTipSource(retoTipPlan);
 25| 
 26| /** Plan sync with the server: a no-op while the plans store is off; syncPlans never throws (offline is a status). */
 27| export function syncPlansInBackground() {
 28|   if (!FEATURES.plansStore) return;
 29|   // Once the services are saved, the plans and retos that are running grant what they include (src/lib/access.ts).
 30|   void syncPlans().then(() => refreshAccessServices());
 31| }
 32| 
 33| /** Background work once local data is loaded: purchases, coach code refresh, ads, reminders. */
 34| export function useStartup(ready: boolean) {
 35|   const { t, i18n } = useTranslation();
 36|   const access = useAccess();
 37| 
 38|   const coachUntil = useApp((st) => st.coachUntil);
 39| 
 40|   // Purchases (one-time plans, photo packs and Coach months).
 41|   useEffect(() => {
 42|     if (!ready) return;
 43|     initPurchases((state) => {
 44|       useApp.getState().setPurchaseState(state);
 45|     }).then((ok) => {
 46|       if (ok) refreshCredits();
 47|     });
 48|   }, [ready]);
 49| 
 50|   // «Retos y planes»: sync once at startup and again each time the app returns to the front.
 51|   useEffect(() => {
 52|     if (!ready) return;
 53|     void refreshAccessServices();
 54|     syncPlansInBackground();
 55|     // Linked, unlinked or switched account: the previous account's plans must stop granting at once.
 56|     return subscribeLinkedAccount(() => void refreshAccessServices());
 57|   }, [ready]);
 58| 
 59|   // «Arma tu plato»: the plate that was being put together when the app was closed.
 60|   useEffect(() => {
 61|     if (ready) restorePlateDraft();
 62|   }, [ready]);
 63| 
 64|   // Coming back to the app: codes redeemed in the store, expired Coach months, new credits.
 65|   useForeground(() => {
 66|     if (!ready) return;
 67|     useApp.getState().tick();
 68|     void refreshAccessServices();
 69|     syncPlansInBackground();
 70|     refreshPurchases().then((state) => {
 71|       if (state) refreshCredits();
 72|     });
 73|     // The tracking permission may have been changed in iOS Settings.
 74|     refreshAdSignals();
 75|   });
 76| 
 77|   // Re-render exactly when the Coach months run out while the app is open.
 78|   useEffect(() => {
 79|     if (!coachUntil) return;
 80|     const ms = Date.parse(coachUntil) - Date.now();
 81|     if (!Number.isFinite(ms) || ms <= 0) return;
 82|     const id = setTimeout(() => useApp.getState().tick(), Math.min(ms + 1000, 24 * 3600 * 1000));
 83|     return () => clearTimeout(id);
 84|   }, [coachUntil]);
 85| 
 86|   // Re-render when the soonest plan or reto stops granting (its signed «valid until»), so ads and tools follow at once.
 87|   useEffect(() => {
 88|     if (access.nextChange === null) return;
 89|     const ms = access.nextChange - Date.now();
 90|     if (!Number.isFinite(ms) || ms <= 0) return;
 91|     const id = setTimeout(() => useApp.getState().tick(), Math.min(ms + 1000, 24 * 3600 * 1000));
 92|     return () => clearTimeout(id);
 93|   }, [access.nextChange]);
 94| 
 95|   // Ads only while nothing bought removes them (tools, a running plan or reto, a retired tier: src/lib/access.ts).
 96|   useEffect(() => {
 97|     if (ready && !access.noAds) initAds();
 98|   }, [ready, access.noAds]);
 99| 
100|   // Reminders: their texts follow the app language, and they are planned again whenever the diary
101|   // changes (a meal logged today drops today's reminder for it) or the app comes back to the front.
102|   const dataVersion = useApp((st) => st.dataVersion);
103|   const reminders = useApp((st) => st.reminders);
104|   const [foregrounds, setForegrounds] = useState(0);
105|   useForeground(() => setForegrounds((n) => n + 1));
106|   useEffect(() => {
107|     if (!ready) return;
108|     // Planned even with every reminder off: a running fast still has its end notification.
109|     // A short pause so several quick changes (a copied meal, an undo) plan once.
110|     const timer = setTimeout(() => {
111|       applyReminders(reminders, reminderTexts(t)).catch((e) => console.warn('Reminders', e));
112|     }, 1500);
113|     return () => clearTimeout(timer);
114|   }, [ready, i18n.language, t, dataVersion, reminders, foregrounds]);
115| }
```

