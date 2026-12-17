import '../i18n';

import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider, usePathname, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, AppState, Appearance, BackHandler, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Body, Button } from '../components/ui';
import { useStartup } from '../lib/startup';
import { installWebAlert } from '../lib/webAlert';
import { isStorageBusyError, webThemeColor } from '../lib/webLayout';
import { FEATURES } from '../config';
import { trimDailyHistory } from '../db/dailyHistory';
import { FREEZE_ON_BLUR, KEEP_RUNNING } from '../lib/screenFreeze';
import { sweepChatAudioLeftovers } from '../lib/chatAudioSweep';
import { clearChatPdfCache } from '../lib/chatFiles';
import { clearStaleExports } from '../lib/files';
import { migrateIntakeDraft } from '../lib/intakeDraftSecure';
import { retryPendingServerDeleteOnce } from '../lib/pendingServerDelete';
import { expireUndoCopy } from '../lib/undoRetention';
import { listenChatPushTaps, openLastChatPushTap } from '../lib/chatPush';
import { listenRetoTipTaps, openLastRetoTipTap } from '../lib/retoTipTaps';
import { samePath, takeStartupLink } from '../lib/startupLink';
import { useApp } from '../store/app';
import { AppHeader } from '../components/AppHeader';
import { AppNavigationShell } from '../components/AppNavigationShell';
import { handleAndroidBack, rootNavigatorKey } from '../lib/navigation';
import { useReducedMotion } from '../lib/motion';
import { useActiveSessionIdentity } from '../lib/useActiveSessionIdentity';
import { FONT_FAMILY, palettes, readNativeSystemScheme, spacing, useColors, useScheme } from '../theme';
import { loadAppFonts } from '../theme/loadFonts';

SplashScreen.preventAutoHideAsync().catch(() => {});
// The window behind the app takes the theme's background from the very first frame (no white flash in dark mode while
// the diary loads or between screens); the root layout repeats it once the chosen appearance is known.
// Read from the native module, not `Appearance.getColorScheme()`: that call caches its first answer, and at bundle load (before
// the activity is attached) Android can answer «light» in dark mode (QA 41 flash, src/theme/index.ts).
SystemUI.setBackgroundColorAsync(((readNativeSystemScheme() ?? Appearance.getColorScheme()) === 'dark' ? palettes.dark : palettes.light).background).catch(() => {});
loadAppFonts();
installWebAlert();

export default function RootLayout() {
  const { t } = useTranslation();
  const scheme = useScheme();
  const c = useColors();
  const pathname = usePathname();
  const ready = useApp((s) => s.ready);
  const hasProfile = useApp((s) => s.profile !== null);
  const activeAppUserId = useActiveSessionIdentity(ready);
  // Re-render text tokens without remounting the navigator or resetting the active route to its index.
  useApp((s) => s.textSize);
  // The system's «reduce motion»: screens change at once, with no slide.
  const reducedMotion = useReducedMotion();
  const load = useApp((s) => s.load);
  const [error, setError] = useState(false);
  const [otherTab, setOtherTab] = useState(false);

  const start = useCallback(() => {
    const boot = FEATURES.plansPreview && Platform.OS !== 'web'
      ? trimDailyHistory().then(() => load())
      : load();
    boot.catch((e) => {
      console.error('Startup failed', e);
      setOtherTab(isStorageBusyError(e));
      setError(true);
    });
  }, [load]);

  useEffect(start, [start]);

  const retry = () => {
    setError(false);
    setOtherTab(false);
    start();
  };

  useEffect(() => {
    if (ready || error) SplashScreen.hideAsync().catch(() => {});
  }, [ready, error]);

  // The appearance chosen in Ajustes (or the phone's): the root view and, on the web, the page body follow it.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.background).catch(() => {});
  }, [c.background]);

  // Guest Home does not initialize purchases, reminders, plan sync or private drafts.
  useStartup(ready && hasProfile);

  useEffect(() => {
    if (!ready || Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () =>
      handleAndroidBack(pathname, {
        canGoBack: () => router.canGoBack(),
        replace: () => router.replace('/'),
      }),
    );
    return () => subscription.remove();
  }, [pathname, ready]);

  // Browser only: the address bar colour follows the light/dark scheme (the manifest has one fixed colour).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', webThemeColor(scheme));
  }, [scheme]);

  // A decrypted PDF left in the cache by an app that was closed while the system viewer had it: gone at the next start.
  useEffect(() => {
    if (FEATURES.chat && Platform.OS !== 'web') clearChatPdfCache();
  }, []);

  // Diary exports (JSON/CSV) left in the cache by an app closed while the share sheet was open: gone at the next start.
  useEffect(() => {
    if (Platform.OS !== 'web') clearStaleExports();
  }, []);

  // Decrypted voice notes (and recorder files) left in the cache by an app closed in the middle of a clip: gone at the
  // next start, whatever the chat flag says (an earlier build may have had it on). Only files older than a few minutes.
  useEffect(() => {
    if (Platform.OS !== 'web') sweepChatAudioLeftovers();
  }, []);

  // «Borrar todos mis datos» whose server step failed (GPT-C03): tried again first thing at launch, before anything new reaches
  // the server, and each time the app comes back to the foreground (src/lib/pendingServerDelete.ts).
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    void retryPendingServerDeleteOnce();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void retryPendingServerDeleteOnce();
    });
    return () => sub.remove();
  }, []);

  // A health-form draft an older version kept in the kv table moves to the secure storage once the database is open.
  useEffect(() => {
    if (ready && Platform.OS !== 'web') void migrateIntakeDraft();
  }, [ready]);

  // The copy kept before a restore («Deshacer la restauración») holds the whole diary: it goes by itself after 30 days.
  useEffect(() => {
    if (ready && Platform.OS !== 'web') void expireUndoCopy();
  }, [ready]);

  // The only listener of taps on «Marcos te respondió»: a tap while the app runs opens the chat (or the coach tab for a plan).
  useEffect(() => (hasProfile && FEATURES.chat ? listenChatPushTaps() : undefined), [hasProfile]);
  // Taps on the challenge's daily tip (local, no push): open the challenge on that day, whatever the chat flag says.
  useEffect(() => (hasProfile && (FEATURES.plansPreview || FEATURES.plansStore) ? listenRetoTipTaps() : undefined), [hasProfile]);

  // A link opened while the app was starting (QA 40 D1): held by +native-intent until the root Stack is mounted with its
  // final key (diary loaded and session identity known; the re-key resets the Stack to Inicio), then opened over Inicio.
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);
  const navigatorSettled = ready && activeAppUserId !== undefined;
  useEffect(() => {
    if (!navigatorSettled) return;
    const timer = setTimeout(() => {
      const href = takeStartupLink();
      if (href && !samePath(href, pathnameRef.current)) router.push(href as Href);
    }, 0);
    return () => clearTimeout(timer);
  }, [navigatorSettled]);

  // A tap that started the app from closed: once the app is ready, the same screen opens (src/lib/chatPush.ts).
  useEffect(() => {
    if (ready && hasProfile && FEATURES.chat) void openLastChatPushTap();
  }, [hasProfile, ready]);
  useEffect(() => {
    if (ready && hasProfile && (FEATURES.plansPreview || FEATURES.plansStore)) void openLastRetoTipTap();
  }, [hasProfile, ready]);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl, backgroundColor: c.background }}>
        <Body center>{t(otherTab ? 'common.webOtherTab' : 'common.error')}</Body>
        <Button title={t('common.retry')} onPress={retry} />
      </View>
    );
  }
  // While the diary loads: the theme's background instead of an empty (white) page. On the phone the splash screen
  // still covers it; the web version has no splash, so it says that the app is loading.
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, backgroundColor: c.background }}>
        {Platform.OS === 'web' && (
          <>
            <ActivityIndicator color={c.primary} accessibilityLabel={t('common.loadingApp')} />
            <Body center muted>
              {t('common.loadingApp')}
            </Body>
          </>
        )}
      </View>
    );
  }

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const p = scheme === 'dark' ? palettes.dark : palettes.light;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: p.primary, background: p.background, card: p.background, text: p.text, border: p.border },
  };

  return (
    <SafeAreaProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <AppNavigationShell pathname={pathname} hasProfile={hasProfile}>
          <Stack
          key={rootNavigatorKey(activeAppUserId)}
          screenOptions={{
            headerTintColor: p.primary,
            headerTitleStyle: { color: p.text, fontFamily: FONT_FAMILY, fontWeight: '600' },
            // The redesign boards' bar on every screen: «Come Feliz», back arrow and profile.
            header: ({ back, options }) => (
              <AppHeader
                back={!!back}
                title={typeof options.title === 'string' ? options.title : undefined}
                right={options.headerRight?.({ canGoBack: !!back, tintColor: p.primary })}
              />
            ),
            headerStyle: { backgroundColor: p.background },
            headerShadowVisible: false,
            headerBackTitle: t('common.back'),
            animation: reducedMotion ? 'none' : 'default',
            contentStyle: { backgroundColor: p.background },
            // L2-17: off unless the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (memory measurement, docs/MEMORIA_ANDROID.md).
            freezeOnBlur: FREEZE_ON_BLUR,
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="macros" options={{ headerShown: false }} />
          <Stack.Protected guard={hasProfile}>
            <Stack.Screen name="add" options={{ headerShown: false }} />
            <Stack.Screen name="food" options={{ headerShown: false }} />
            <Stack.Screen name="scan" options={{ headerShown: false }} />
            <Stack.Screen name="photo" options={{ headerShown: false }} />
            <Stack.Screen name="chat" options={{ title: '', ...KEEP_RUNNING }} />
            <Stack.Screen name="my-plan" options={{ title: '' }} />
            <Stack.Screen name="voice" options={{ headerShown: false }} />
            <Stack.Screen name="share" options={{ headerShown: false }} />
            <Stack.Screen name="custom-food" options={{ headerShown: false }} />
            <Stack.Screen name="recipe" options={{ headerShown: false }} />
            <Stack.Screen name="my-foods" options={{ headerShown: false }} />
            <Stack.Screen name="weight" options={{ headerShown: false }} />
            <Stack.Screen name="profile" options={{ title: t('settings.profile') }} />
            <Stack.Screen name="goals" options={{ headerShown: false }} />
            <Stack.Screen name="reminders" options={{ title: '' }} />
            <Stack.Screen name="diagnostics" options={{ title: t('diagnostics.title') }} />
            <Stack.Screen name="what-to-eat" options={{ headerShown: false }} />
            <Stack.Screen name="meal" options={{ headerShown: false }} />
            <Stack.Screen name="plate" options={{ headerShown: false }} />
            <Stack.Screen name="compare" options={{ headerShown: false }} />
            <Stack.Screen name="wins" options={{ headerShown: false }} />
            <Stack.Screen name="supplements" options={{ headerShown: false }} />
            <Stack.Screen name="supplement" options={{ headerShown: false }} />
            <Stack.Screen name="my-supplements" options={{ headerShown: false }} />
            <Stack.Screen name="habits" options={{ headerShown: false }} />
            <Stack.Screen name="workout" options={{ title: '' }} />
            <Stack.Screen name="workout-library" options={{ title: '' }} />
            <Stack.Screen name="workout-map" options={{ headerShown: false }} />
            <Stack.Screen name="workout-agenda" options={{ title: '' }} />
            <Stack.Screen name="workout-tools" options={{ title: '' }} />
            <Stack.Screen name="workout-exercise" options={{ title: '' }} />
            <Stack.Screen name="records" options={{ title: '' }} />
            <Stack.Screen name="records-compare" options={{ title: '' }} />
            <Stack.Screen name="routines" options={{ title: '' }} />
            <Stack.Screen name="routine-edit" options={{ title: '' }} />
            <Stack.Screen name="routine-run" options={{ title: '', ...KEEP_RUNNING }} />
            <Stack.Screen name="training-in-progress" options={{ title: '', ...KEEP_RUNNING }} />
            <Stack.Screen name="checkin" options={{ title: '' }} />
            <Stack.Screen name="pending-photos" options={{ headerShown: false }} />
            <Stack.Screen name="fasting" options={{ headerShown: false, ...KEEP_RUNNING }} />
            <Stack.Screen name="protein-split" options={{ headerShown: false }} />
            <Stack.Screen name="weekly-review" options={{ headerShown: false }} />
            <Stack.Screen name="consistency" options={{ headerShown: false }} />
            <Stack.Screen name="copy-meal" options={{ headerShown: false }} />
            <Stack.Screen name="saved-meals" options={{ headerShown: false }} />
            <Stack.Screen name="save-meal" options={{ headerShown: false }} />
            <Stack.Screen name="measurements" options={{ headerShown: false }} />
            <Stack.Screen name="month" options={{ headerShown: false }} />
            <Stack.Screen name="privacy-info" options={{ title: '' }} />
            <Stack.Screen name="new-phone" options={{ title: '' }} />
            <Stack.Screen name="key-check" options={{ headerShown: false }} />
            <Stack.Screen name="export-data" options={{ title: '' }} />
            <Stack.Screen name="progress-photos" options={{ headerShown: false }} />
            <Stack.Screen name="premium" options={{ headerShown: false }} />
            <Stack.Screen name="coach-send" options={{ title: '' }} />
            <Stack.Screen name="plan-product" options={{ headerShown: false }} />
            <Stack.Screen name="plan-eligibility" options={{ headerShown: false }} />
            <Stack.Screen name="intake" options={{ headerShown: false }} />
            <Stack.Screen name="guide" options={{ headerShown: false, ...KEEP_RUNNING }} />
            <Stack.Screen name="exercise" options={{ headerShown: false }} />
            <Stack.Screen name="exercises" options={{ headerShown: false }} />
          </Stack.Protected>
          </Stack>
        </AppNavigationShell>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
